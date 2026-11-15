const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://sftskqdgtwllhjtikmeo.supabase.co';
const supabaseAnonKey = 'sb_publishable_X5iWmXcz4yd7LIz6OKAciQ_fz8PfSyo';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testTables() {
  const tables = ['transactions', 'purchases', 'books', 'payment_settings', 'site_telemetry'];
  console.log('Testing Supabase connection to:', supabaseUrl);
  
  for (const t of tables) {
    try {
      const { data, error, count } = await supabase.from(t).select('*', { count: 'exact', head: false }).limit(3);
      if (error) {
        console.log(`Table '${t}': Error ->`, error.message);
      } else {
        console.log(`Table '${t}': SUCCESS -> Found ${data?.length} records`);
      }
    } catch (e) {
      console.log(`Table '${t}': Exception ->`, e.message);
    }
  }
}

testTables();
