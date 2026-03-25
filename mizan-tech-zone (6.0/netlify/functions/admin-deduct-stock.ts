import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  
  const { productId, quantity } = JSON.parse(event.body || '{}');
  
  const { data: product, error: pError } = await supabase.from('products').select('stock').eq('productId', productId).single();
  
  if (pError || !product) return { statusCode: 500, body: JSON.stringify({ error: 'Product not found' }) };
  
  const newStock = product.stock - quantity;
  
  const { error: uError } = await supabase.from('products').update({ stock: newStock }).eq('productId', productId);
  
  if (uError) return { statusCode: 500, body: JSON.stringify({ error: 'Failed to update stock' }) };
  return { statusCode: 200, body: JSON.stringify({ message: 'Stock updated' }) };
};
