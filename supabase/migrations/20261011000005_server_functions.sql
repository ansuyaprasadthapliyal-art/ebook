-- ========================================================
-- MIGRATION 5: Server-Side Functions (Heartbeat & Telemetry)
-- ========================================================

-- 1. Function: record_heartbeat
create or replace function public.record_heartbeat(
  p_book_id text,
  p_page int,
  p_seconds int
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_uid uuid;
  v_last_session_time timestamptz;
  v_last_session_page int;
  v_book record;
  v_words_per_page numeric;
  v_expected_page_sec numeric;
  v_valid_seconds int;
  v_today_valid int;
  v_max_daily_sec constant int := 21600; -- 6 hours cap
  v_pct numeric;
  v_expected_total_sec numeric;
  v_accumulated_book_sec bigint;
  v_distinct_pages_visited bigint;
  v_is_completed boolean := false;
begin
  -- 1. Validate Authentication
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Unauthorized: Authentication required to record heartbeat' using errcode = '42501';
  end if;

  -- 2. Validate Parameters
  if p_seconds < 1 or p_seconds > 35 then
    raise exception 'Invalid heartbeat duration: must be between 1 and 35 seconds (received %)', p_seconds;
  end if;

  if p_page < 1 then
    raise exception 'Invalid page number: must be greater than or equal to 1';
  end if;

  -- 3. Rate Limit Check: reject if same user sent heartbeat less than 10 seconds ago
  select created_at, page_number
  into v_last_session_time, v_last_session_page
  from public.reading_sessions
  where user_id = v_uid
  order by created_at desc
  limit 1;

  if v_last_session_time is not null and (now() - v_last_session_time) < interval '10 seconds' then
    raise exception 'Rate limit exceeded: heartbeats must be at least 10 seconds apart';
  end if;

  -- 4. Load Book Details
  select id, total_words, total_pages
  into v_book
  from public.books
  where id = p_book_id;

  if not found then
    raise exception 'Book not found: %', p_book_id;
  end if;

  -- 5. Calculate Plausible Reading Time
  -- At ~450 words per minute (7.5 words/sec)
  v_words_per_page := coalesce(v_book.total_words, 45000)::numeric / greatest(1, coalesce(v_book.total_pages, 150));
  v_expected_page_sec := (v_words_per_page / 450.0) * 60.0;

  -- Plausibility heuristics:
  -- If page was changed rapidly from previous heartbeat (< 3 seconds on page) or
  -- duration exceeds what is plausible for this single page slice, count 0 valid seconds.
  if (v_last_session_page is not null and v_last_session_page <> p_page and (now() - v_last_session_time) < interval '3 seconds')
     or (p_seconds > greatest(40, (v_expected_page_sec * 2.5)::int)) then
    v_valid_seconds := 0;
  else
    v_valid_seconds := p_seconds;
  end if;

  -- 6. Cap Total Valid Seconds per User per Day at 6 Hours (21,600s)
  select coalesce(sum(valid_seconds), 0)
  into v_today_valid
  from public.daily_streaks
  where user_id = v_uid
    and day = (now() at time zone 'utc')::date;

  if v_today_valid >= v_max_daily_sec then
    v_valid_seconds := 0;
  elsif (v_today_valid + v_valid_seconds) > v_max_daily_sec then
    v_valid_seconds := greatest(0, v_max_daily_sec - v_today_valid);
  end if;

  -- 7. Insert Reading Session Record
  insert into public.reading_sessions (
    user_id,
    book_id,
    page_number,
    valid_seconds,
    created_at
  ) values (
    v_uid,
    p_book_id,
    p_page,
    v_valid_seconds,
    now()
  );

  -- 8. Upsert Daily Streaks
  insert into public.daily_streaks (
    user_id,
    day,
    valid_seconds
  ) values (
    v_uid,
    (now() at time zone 'utc')::date,
    v_valid_seconds
  )
  on conflict (user_id, day)
  do update set
    valid_seconds = daily_streaks.valid_seconds + excluded.valid_seconds;

  -- 9. Upsert Reading Progress
  v_pct := round((p_page::numeric / greatest(1, coalesce(v_book.total_pages, p_page))) * 100, 2);
  if v_pct > 100 then v_pct := 100; end if;

  insert into public.reading_progress (
    user_id,
    book_id,
    chapter_index,
    page_number,
    pct,
    updated_at
  ) values (
    v_uid,
    p_book_id,
    0,
    p_page,
    v_pct,
    now()
  )
  on conflict (user_id, book_id)
  do update set
    page_number = greatest(reading_progress.page_number, excluded.page_number),
    pct = greatest(reading_progress.pct, excluded.pct),
    updated_at = now();

  -- 10. Check Book Completion Condition:
  -- Valid seconds >= 60% of expected total reading time AND >= 80% pages visited
  v_expected_total_sec := (coalesce(v_book.total_words, 45000)::numeric / 450.0) * 60.0;

  select coalesce(sum(valid_seconds), 0)
  into v_accumulated_book_sec
  from public.reading_sessions
  where user_id = v_uid and book_id = p_book_id;

  select count(distinct page_number)
  into v_distinct_pages_visited
  from public.reading_sessions
  where user_id = v_uid and book_id = p_book_id and page_number > 0;

  if (v_accumulated_book_sec >= (v_expected_total_sec * 0.60))
     and (v_distinct_pages_visited >= (greatest(1, coalesce(v_book.total_pages, p_page)) * 0.80)) then
    insert into public.completions (
      user_id,
      book_id,
      completed_at,
      valid_seconds
    ) values (
      v_uid,
      p_book_id,
      now(),
      v_accumulated_book_sec::int
    )
    on conflict (user_id, book_id) do nothing;
    v_is_completed := true;
  end if;

  return jsonb_build_object(
    'success', true,
    'valid_seconds', v_valid_seconds,
    'page', p_page,
    'pct', v_pct,
    'completed', v_is_completed
  );
end;
$$;

-- 2. Function: log_visit
create or replace function public.log_visit(
  p_visitor_id text,
  p_path text,
  p_device text default null,
  p_referrer text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_clean_visitor text;
  v_clean_path text;
  v_clean_device text;
  v_clean_referrer text;
begin
  -- Input Sanitization & Length Checks
  v_clean_visitor := substring(trim(coalesce(p_visitor_id, '')), 1, 64);
  v_clean_path := substring(trim(coalesce(p_path, '/')), 1, 255);
  v_clean_device := substring(trim(coalesce(p_device, 'unknown')), 1, 64);
  v_clean_referrer := substring(trim(coalesce(p_referrer, '')), 1, 512);

  if v_clean_visitor = '' then
    v_clean_visitor := 'anon_' || substr(md5(random()::text), 1, 16);
  end if;

  -- Rate Limit: Max 1 insert per visitor per path per minute
  if exists (
    select 1
    from public.site_visits
    where visitor_id = v_clean_visitor
      and path = v_clean_path
      and created_at >= (now() - interval '1 minute')
  ) then
    return jsonb_build_object('success', true, 'rate_limited', true);
  end if;

  insert into public.site_visits (
    visitor_id,
    user_id,
    path,
    country,
    device,
    referrer,
    created_at
  ) values (
    v_clean_visitor,
    auth.uid(),
    v_clean_path,
    null,
    v_clean_device,
    v_clean_referrer,
    now()
  );

  return jsonb_build_object('success', true, 'rate_limited', false);
end;
$$;

-- 3. Manage Execution Permissions
revoke all on function public.record_heartbeat(text, int, int) from public;
grant execute on function public.record_heartbeat(text, int, int) to authenticated;

revoke all on function public.log_visit(text, text, text, text) from public;
grant execute on function public.log_visit(text, text, text, text) to anon, authenticated;
