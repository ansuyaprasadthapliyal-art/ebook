# Liréa Books — Supabase Backend Documentation

This document provides a comprehensive technical reference for the **Liréa Books** Supabase backend (`sftskqdgtwllhjtikmeo`, Singapore region).

---

## 1. Architecture Overview

- **Hosting / Frontend**: GitHub Pages (`https://lireabooks.me`), Static PWA
- **Database & Auth**: Supabase PostgreSQL 15+ (Singapore Region `ap-southeast-1`)
- **Security Paradigm**: Row Level Security (RLS) enabled on 100% of tables; least-privilege client access; critical logic encapsulated in `SECURITY DEFINER` functions with fixed `search_path`.
- **Branch**: `backend-v1`
- **Environment Management**: Secrets and keys are strictly kept out of version control. The client only uses `SUPABASE_URL` and `SUPABASE_ANON_KEY` via `.env`.

---

## 2. Database Tables & Schemas

### 1. `admin_users`
Internal whitelist of administrator accounts.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | `PRIMARY KEY`, references `auth.users(id)` ON DELETE CASCADE | Unique Supabase Auth user UUID |
| `created_at` | `timestamptz` | `DEFAULT now()` | Timestamp when user was granted admin role |

### 2. `profiles`
User profiles automatically created upon signup via trigger.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, references `auth.users(id)` ON DELETE CASCADE | User UUID |
| `display_name` | `text` | | Public display name |
| `avatar_url` | `text` | | URL or storage path to avatar |
| `signup_number` | `bigint` | `GENERATED ALWAYS AS IDENTITY` | Sequential user signup number |
| `leaderboard_group` | `int` | | Calculated group: `((signup_number - 1) / 1000) + 1` |
| `created_at` | `timestamptz` | `DEFAULT now()` | Profile creation timestamp |

### 3. `books`
Book catalog containing metadata, word counts, and pricing.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `text` | `PRIMARY KEY` | Unique book slug/identifier (e.g. `atomic-habits`) |
| `title` | `text` | `NOT NULL` | Title of the book |
| `author` | `text` | `NOT NULL` | Author name |
| `category` | `text` | | Genre / Category |
| `format` | `text` | `DEFAULT 'epub'` | File format (`epub`, `pdf`) |
| `is_paid` | `boolean` | `DEFAULT false` | Free (`false`) or Paid (`true`) |
| `price_inr` | `numeric` | `DEFAULT 0` | Price in Indian Rupees |
| `cover_url` | `text` | | Public URL for book cover |
| `total_words` | `int` | `DEFAULT 0` | Total words in book for speed calculation |
| `total_pages` | `int` | `DEFAULT 1` | Total page count |
| `storage_path` | `text` | | Path in `paid-books` storage bucket if paid |
| `created_at` | `timestamptz` | `DEFAULT now()` | Created timestamp |

### 4. `reading_progress`
User's current bookmark/progress in a book.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE CASCADE | Reading user |
| `book_id` | `text` | References `public.books(id)` ON DELETE CASCADE | Book ID |
| `chapter_index` | `int` | `DEFAULT 0` | Current chapter index |
| `page_number` | `int` | `DEFAULT 1` | Current page number |
| `pct` | `numeric` | `DEFAULT 0` | Reading progress percentage (0 - 100) |
| `updated_at` | `timestamptz` | `DEFAULT now()` | Last progress update timestamp |
| **PRIMARY KEY** | | `(user_id, book_id)` | One progress row per user per book |

### 5. `reading_sessions`
Granular reading time logs recorded via heartbeats.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique session event ID |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE CASCADE | Reader UUID |
| `book_id` | `text` | References `public.books(id)` ON DELETE CASCADE | Book ID |
| `page_number` | `int` | | Page being read |
| `valid_seconds` | `int` | `DEFAULT 0` | Plausible reading seconds awarded |
| `created_at` | `timestamptz` | `DEFAULT now()` | Timestamp of heartbeat |

### 6. `daily_streaks`
Aggregated daily reading activity per user.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE CASCADE | Reader UUID |
| `day` | `date` | `NOT NULL` | Calendar date (UTC) |
| `valid_seconds` | `int` | `DEFAULT 0` | Total valid seconds read that day (max 21,600s / 6 hrs) |
| **PRIMARY KEY** | | `(user_id, day)` | Unique day entry per user |

### 7. `completions`
Records verified book completion after anti-cheat validation.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE CASCADE | Reader UUID |
| `book_id` | `text` | References `public.books(id)` ON DELETE CASCADE | Book ID |
| `completed_at` | `timestamptz` | `DEFAULT now()` | Timestamp completion was verified |
| `valid_seconds` | `int` | `DEFAULT 0` | Accumulated valid reading seconds at completion |
| **PRIMARY KEY** | | `(user_id, book_id)` | One completion record per user per book |

### 8. `site_visits`
Telemetry and anonymous analytics.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique log ID |
| `visitor_id` | `text` | `NOT NULL` | Persistent anonymous visitor token |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE SET NULL | Authenticated user UUID if logged in |
| `path` | `text` | `NOT NULL` | Visited URL path |
| `country` | `text` | | Visitor country |
| `device` | `text` | | Device category (`desktop`, `mobile`, `tablet`) |
| `referrer` | `text` | | HTTP Referrer / Traffic source |
| `created_at` | `timestamptz` | `DEFAULT now()` | Timestamp of visit |

### 9. `payments`
Manual UPI / Payment verification logs.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY`, `DEFAULT gen_random_uuid()` | Unique payment order ID |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE CASCADE | Purchasing user UUID |
| `book_id` | `text` | References `public.books(id)` ON DELETE CASCADE | Paid book ID |
| `amount_inr` | `numeric` | `NOT NULL` | Price in INR |
| `upi_utr` | `text` | | UPI 12-digit transaction UTR number |
| `proof_path` | `text` | | Path to screenshot in `payment-proofs` bucket |
| `status` | `text` | `DEFAULT 'pending'` CHECK `in ('pending','approved','rejected')` | Current payment status |
| `created_at` | `timestamptz` | `DEFAULT now()` | Submission timestamp |
| `reviewed_at` | `timestamptz` | | Admin review timestamp |
| `reviewed_by` | `uuid` | References `auth.users(id)` ON DELETE SET NULL | Admin who approved/rejected |

### 10. `purchases`
Granted access entitlements for paid books.
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `user_id` | `uuid` | References `auth.users(id)` ON DELETE CASCADE | Entitled user UUID |
| `book_id` | `text` | References `public.books(id)` ON DELETE CASCADE | Entitled book ID |
| `created_at` | `timestamptz` | `DEFAULT now()` | Date access was granted |
| **PRIMARY KEY** | | `(user_id, book_id)` | One active purchase row per user per book |

---

## 3. Server Functions & Procedures

All server functions are written in PL/pgSQL with `SECURITY DEFINER` and explicit `SET search_path = public, auth`.

### 1. `public.is_admin()`
- **Returns**: `boolean`
- **Purpose**: Helper function to check if the caller (`auth.uid()`) is present in `public.admin_users`.
- **Security**: Can be executed by authenticated users; queries `admin_users` securely.

### 2. `public.handle_new_user()`
- **Trigger**: Executed `AFTER INSERT ON auth.users FOR EACH ROW`.
- **Action**: Automatically inserts a matching row into `public.profiles`, computing:
  $$\text{leaderboard\_group} = \lfloor(\text{signup\_number} - 1) / 1000\rfloor + 1$$

### 3. `public.record_heartbeat(p_book_id text, p_page int, p_seconds int)`
- **Parameters**: `p_book_id` (text), `p_page` (int), `p_seconds` (int)
- **Anti-Cheat & Validation Rules**:
  1. Requires valid `auth.uid()`.
  2. Rejects if $p\_seconds < 1$ or $p\_seconds > 35$ with an exception.
  3. Rejects rapid spam: User cannot send heartbeats less than 10 seconds apart.
  4. Plausibility test: Uses book's average word count per page ($\text{words\_per\_page} = \text{total\_words} / \text{total\_pages}$) at ~450 words/min. If the user switched pages too rapidly or $p\_seconds$ is physically impossible, awards $0$ valid seconds.
  5. 6-Hour Daily Cap: Limits valid seconds to 21,600 seconds (6 hours) per user per calendar day.
  6. Updates `reading_sessions`, upserts `daily_streaks`, and updates `reading_progress`.
  7. Auto-Completion: When accumulated valid seconds $\ge 60\%$ of total expected book reading time AND $\ge 80\%$ of total pages visited, automatically creates a record in `completions`.
- **Permissions**: Revoked from `PUBLIC`; granted exclusively to `authenticated`.

### 4. `public.log_visit(p_visitor_id text, p_path text, p_device text, p_referrer text)`
- **Parameters**: `p_visitor_id`, `p_path`, `p_device`, `p_referrer`
- **Rules**:
  1. Sanitizes string inputs and truncates excessively long strings.
  2. Rate limit: Allows maximum of 1 log entry per visitor per path per 60-second window.
  3. Records `auth.uid()` if caller is logged in, or `NULL` if anonymous.
- **Permissions**: Revoked from `PUBLIC`; granted to `anon` and `authenticated`.

---

## 4. Row Level Security (RLS) Policies

RLS is enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on all 10 tables.

| Table | Action | Role | Policy Name | Rule Summary |
| :--- | :--- | :--- | :--- | :--- |
| **`admin_users`** | `SELECT` | `authenticated` | `Admins can select admin_users` | `is_admin() = true` |
| | `INSERT/UPDATE/DELETE` | - | *None* | Direct client writes blocked |
| **`profiles`** | `SELECT` | `authenticated` | `Users can select own profile` | `auth.uid() = id` |
| | `SELECT` | `authenticated` | `Admins can select all profiles` | `is_admin() = true` |
| | `UPDATE` | `authenticated` | `Users can update own profile` | `auth.uid() = id` |
| | `SELECT` | `anon` | *None* | Anon reads blocked |
| **`books`** | `SELECT` | `anon, authenticated` | `Anyone can view books` | `true` (public catalog) |
| | `INSERT/UPDATE/DELETE` | `authenticated` | `Only admins can manage books` | `is_admin() = true` |
| **`reading_progress`** | `SELECT` | `authenticated` | `Users can view own reading progress` | `auth.uid() = user_id` |
| | `INSERT` | `authenticated` | `Users can insert own reading progress` | `auth.uid() = user_id` |
| | `UPDATE` | `authenticated` | `Users can update own reading progress` | `auth.uid() = user_id` |
| **`reading_sessions`** | `SELECT` | `authenticated` | `Users can view own reading sessions` | `auth.uid() = user_id` |
| | `INSERT/UPDATE` | - | *None* | Direct client writes blocked (written via `record_heartbeat`) |
| **`daily_streaks`** | `SELECT` | `authenticated` | `Users can view own daily streaks` | `auth.uid() = user_id` |
| | `INSERT/UPDATE` | - | *None* | Direct client writes blocked (written via `record_heartbeat`) |
| **`completions`** | `SELECT` | `authenticated` | `Users can view own completions` | `auth.uid() = user_id` |
| | `INSERT/UPDATE` | - | *None* | Direct client writes blocked (written via `record_heartbeat`) |
| **`site_visits`** | `SELECT` | `authenticated` | `Only admins can view site visits` | `is_admin() = true` |
| | `INSERT` | - | *None* | Direct client writes blocked (written via `log_visit`) |
| **`payments`** | `SELECT` | `authenticated` | `Users can select own payments` | `auth.uid() = user_id` |
| | `SELECT` | `authenticated` | `Admins can select all payments` | `is_admin() = true` |
| | `INSERT` | `authenticated` | `Users can insert own pending payments` | `auth.uid() = user_id AND status = 'pending'` |
| | `UPDATE` | `authenticated` | `Only admins can update payments` | `is_admin() = true` |
| **`purchases`** | `SELECT` | `authenticated` | `Users can select own purchases` | `auth.uid() = user_id` |
| | `SELECT` | `authenticated` | `Admins can select all purchases` | `is_admin() = true` |
| | `INSERT/UPDATE/DELETE` | `authenticated` | `Only admins can manage purchases` | `is_admin() = true` |

---

## 5. Storage Buckets & Access Policies

All buckets reside in Supabase Storage (`storage.buckets` and `storage.objects`).

### 1. `covers`
- **Visibility**: Public (`public = true`)
- **Size Limit**: 5 MB
- **Allowed MIME**: `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`
- **Policies**:
  - `Public can read covers`: `bucket_id = 'covers'`
  - `Only admins can upload/update/delete covers`: `bucket_id = 'covers' AND is_admin()`

### 2. `paid-books`
- **Visibility**: Private (`public = false`)
- **Size Limit**: 50 MB
- **Allowed MIME**: `application/epub+zip`, `application/pdf`, `application/octet-stream`
- **Policies**:
  - `Purchasers and admins can read paid books`: Allowed if `is_admin()` OR user exists in `purchases` table for book ID matching filename prefix.
  - `Only admins can upload/update/delete paid books`: `bucket_id = 'paid-books' AND is_admin()`.

### 3. `payment-proofs`
- **Visibility**: Private (`public = false`)
- **Size Limit**: 10 MB
- **Allowed MIME**: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`
- **Policies**:
  - `Users can upload payment proofs to own folder`: Authenticated users can upload if folder matches `auth.uid()`.
  - `Users and admins can read own payment proofs`: Users can read only inside folder matching their `auth.uid()`; admins can read all.
  - `Users and admins can update/delete own payment proofs`: Isolated to user folder or admins.

### 4. `qr-codes`
- **Visibility**: Private (`public = false`)
- **Size Limit**: 2 MB
- **Allowed MIME**: `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`
- **Policies**:
  - `Authenticated users can read qr-codes`: `bucket_id = 'qr-codes'` for any authenticated user.
  - `Only admins can upload/update/delete qr-codes`: `bucket_id = 'qr-codes' AND is_admin()`.

---

## 6. Migration History

| Migration Number & File | Description |
| :--- | :--- |
| `20261011000001_core_tables_and_profiles.sql` | `admin_users`, `profiles`, auto-signup trigger, `books` catalog |
| `20261011000002_reading_and_analytics_tables.sql` | `reading_progress`, `reading_sessions`, `daily_streaks`, `completions`, `site_visits` |
| `20261011000003_commerce_tables.sql` | `payments`, `purchases` |
| `20261011000004_rls_and_admin_helper.sql` | `is_admin()` helper function, RLS enabled on all 10 tables, table RLS policies |
| `20261011000005_server_functions.sql` | `record_heartbeat()` anti-cheat function, `log_visit()` telemetry function |
| `20261011000006_storage_buckets.sql` | Buckets `covers` & `paid-books` and storage policies |
| `20261011000007_payment_proofs_and_qr_buckets.sql` | Buckets `payment-proofs` & `qr-codes` and storage policies |

---

## 7. Keep-Alive Automation (`.github/workflows/supabase-keepalive.yml`)

Supabase Free Tier projects pause after 7 days of database inactivity. A daily GitHub Actions workflow is provided to ping the database:
- **Schedule**: Every day at 05:00 UTC (10:30 AM IST).
- **Endpoint**: REST query `GET /rest/v1/books?select=id&limit=1`.
- **Manual Trigger**: Can be run anytime via GitHub UI `Run workflow`.
