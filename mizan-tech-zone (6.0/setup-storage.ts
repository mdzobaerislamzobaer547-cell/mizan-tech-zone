import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sgimsrdkvvprxpoggfso.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaW1zcmRrdnZwcnhwb2dnZnNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MjgwMjEsImV4cCI6MjA4OTMwNDAyMX0.cqQuaWnA_QoQRGFqLfZYC86ttrjg1Wy64WwsqbjICd8';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupStorage() {
  console.log("Attempting to create 'avatars' bucket...");
  const { data, error } = await supabase.storage.createBucket('avatars', {
    public: true
  });
  
  if (error) {
    console.error("Error creating bucket:", error.message);
  } else {
    console.log("Bucket created successfully:", data);
  }
}

setupStorage();
