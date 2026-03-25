import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sgimsrdkvvprxpoggfso.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaW1zcmRrdnZwcnhwb2dnZnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MjgwMjEsImV4cCI6MjA4OTMwNDAyMX0.cqQuaWnA_QoQRGFqLfZYC86ttrjg1Wy64WwsqbjICd8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testConfirm() {
  const { data, error } = await supabase.rpc('get_table_schema', { table_name: 'orders' });
  
  // Let's try 'processing' or 'completed' or 'delivered'
  const statuses = ['processing', 'completed', 'delivered', 'shipped', 'approved'];
  
  const { data: orders } = await supabase.from('orders').select('id').limit(1);
  const orderId = orders[0].id;
  
  for (const status of statuses) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (!error) {
      console.log("Success with status:", status);
    } else {
      console.log("Failed with status:", status, error.message);
    }
  }
}

testConfirm();
