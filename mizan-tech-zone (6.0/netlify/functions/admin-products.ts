import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);

export const handler: Handler = async (event) => {
  const id = event.queryStringParameters?.id;
  if (!id) return { statusCode: 400, body: JSON.stringify({ error: 'Missing id' }) };

  if (event.httpMethod === 'POST' || event.httpMethod === 'PUT') {
    const productData = JSON.parse(event.body || '{}');
    const { error } = event.httpMethod === 'POST' 
      ? await supabase.from('products').insert(productData)
      : await supabase.from('products').update(productData).eq('id', id);
    if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    return { statusCode: 200, body: JSON.stringify({ message: 'Product saved' }) };
  } else if (event.httpMethod === 'DELETE') {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
    return { statusCode: 200, body: JSON.stringify({ message: 'Product deleted' }) };
  }
  return { statusCode: 405, body: 'Method Not Allowed' };
};
