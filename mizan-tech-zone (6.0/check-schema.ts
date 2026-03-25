import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sgimsrdkvvprxpoggfso.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaW1zcmRrdnZwcnhwb2dnZnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MjgwMjEsImV4cCI6MjA4OTMwNDAyMX0.cqQuaWnA_QoQRGFqLfZYC86ttrjg1Wy64WwsqbjICd8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  const { data, error } = await supabase
    .rpc('get_table_schema', { table_name: 'orders' }); // fake rpc, let's just do a select limit 1
  
  const { data: rows } = await supabase.from('orders').select('*').limit(1);
  console.log("Rows:", JSON.stringify(rows, null, 2));
}

checkSchema();
