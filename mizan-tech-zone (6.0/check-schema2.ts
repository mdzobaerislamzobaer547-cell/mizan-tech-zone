import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sgimsrdkvvprxpoggfso.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaW1zcmRrdnZwcnhwb2dnZnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MjgwMjEsImV4cCI6MjA4OTMwNDAyMX0.cqQuaWnA_QoQRGFqLfZYC86ttrjg1Wy64WwsqbjICd8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  const orderPayload = {
    customer_details: { name: "Test", email: "test@test.com", phone: "123", address: "123" },
    items: [{ name: "Test Item", quantity: 1, price: 100 }],
    total: 100,
    total_amount: 100,
    status: 'pending'
  };

  const { data, error } = await supabase
    .from('orders')
    .insert([orderPayload])
    .select();
  
  console.log("Insert result:", JSON.stringify({ data, error }, null, 2));
}

checkSchema();
