import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  
  // Reset logic: delete all products and orders
  const { error: pError } = await supabase.from('products').delete().neq('id', '0');
  const { error: oError } = await supabase.from('orders').delete().neq('id', '0');
  
  if (pError || oError) return { statusCode: 500, body: JSON.stringify({ error: 'Failed to reset data' }) };
  return { statusCode: 200, body: JSON.stringify({ message: 'Data reset' }) };
};
