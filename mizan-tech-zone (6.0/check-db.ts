import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sgimsrdkvvprxpoggfso.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaW1zcmRrdnZwcnhwb2dnZnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MjgwMjEsImV4cCI6MjA4OTMwNDAyMX0.cqQuaWnA_QoQRGFqLfZYC86ttrjg1Wy64WwsqbjICd8';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkSchema() {
  console.log("Checking profiles table...");
  const { data, error } = await supabase.from('profiles').select('*').limit(1);
  if (error) {
    console.error("Error fetching profiles:", error.message);
  } else {
    console.log("Profiles table exists. Sample data:", data);
  }

  console.log("\nChecking storage buckets...");
  const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
  if (bucketError) {
    console.error("Error fetching buckets:", bucketError.message);
  } else {
    console.log("Buckets:", buckets.map(b => b.name));
  }
}

checkSchema();
