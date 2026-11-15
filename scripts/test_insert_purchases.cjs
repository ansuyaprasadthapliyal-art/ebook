const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://sftskqdgtwllhjtikmeo.supabase.co';
const supabaseAnonKey = 'sb_publishable_X5iWmXcz4yd7LIz6OKAciQ_fz8PfSyo';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testInsert() {
  console.log('Testing unauthorized direct insert into purchases table...');
  const { data, error } = await supabase.from('purchases').insert({
    user_id: '00000000-0000-0000-0000-000000000000',
    book_id: 'test-hack-book',
    payment_id: 'pay_unauthorized_123',
    created_at: new Date().toISOString()
  });

  if (error) {
    console.log('🛡️ RLS BLOCKED the unauthorized insert:', error.message);
  } else {
    console.log('⚠️ VULNERABILITY CONFIRMED: Unauthorized insert SUCCEEDED with anon key!', data);
    // Cleanup if inserted
    await supabase.from('purchases').delete().eq('book_id', 'test-hack-book');
  }
}

testInsert();
