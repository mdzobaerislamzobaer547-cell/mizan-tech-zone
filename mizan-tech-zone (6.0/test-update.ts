import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sgimsrdkvvprxpoggfso.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaW1zcmRrdnZwcnhwb2dnZnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MjgwMjEsImV4cCI6MjA4OTMwNDAyMX0.cqQuaWnA_QoQRGFqLfZYC86ttrjg1Wy64WwsqbjICd8';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testUpdate() {
  console.log("Testing profile update with new columns...");
  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: 'd149854b-6cca-420d-a5a0-83adfb8b058a', // Use the ID from previous check
      full_name: 'Test User',
      phone: '123456789',
      address: 'Test Address',
      avatar_url: 'https://example.com/avatar.png'
    });
    
  if (error) {
    console.error("Update failed:", error.message);
  } else {
    console.log("Update successful! Columns exist.");
  }
}

testUpdate();
