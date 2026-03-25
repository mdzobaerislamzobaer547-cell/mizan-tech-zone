import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { orderId, order } = JSON.parse(event.body || '{}');
    if (!orderId) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing orderId' }) };
    }

    // Deduct stock for each item in the order
    if (order && order.items && Array.isArray(order.items)) {
      for (const item of order.items) {
        // Fetch current stock
        const { data: productData, error: fetchError } = await supabase
          .from('products')
          .select('stock')
          .eq('id', item.id)
          .single();
          
        if (!fetchError && productData) {
          const newStock = Math.max(0, (productData.stock || 0) - item.quantity);
          await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', item.id);
        }
      }
    }

    // Update order status
    const { error: orderError } = await supabase
      .from('orders')
      .update({ status: 'processing' })
      .eq('id', orderId);

    if (orderError) throw orderError;

    // Send confirmation email to customer
    try {
      const gmailUser = process.env.GMAIL_USER || process.env.gmail_user || process.env['gmail user'];
      const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.gmail_app_password || process.env['gmail app password'];
      const customerEmail = order?.customer_details?.email;

      if (gmailUser && gmailPass && customerEmail) {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: {
            user: gmailUser,
            pass: gmailPass,
          },
        });

        const customer = order.customer_details || {};
        const items = order.items || [];
        const total = order.total || 0;

        const itemsHtml = items.map((item: any) => `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">
              ${item.name}<br>
              <small style="color: #10b981; font-weight: bold;">ID: ${item.productId || 'N/A'}</small>
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">৳${(item.price * item.quantity).toLocaleString('en-BD')}</td>
          </tr>
        `).join('');

        const mailOptions = {
          from: `"MIZAN TECH ZONE" <${gmailUser}>`,
          to: customerEmail,
          subject: `Your Order #${orderId.substring(0, 8)} has been Confirmed!`,
          html: `
            <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
              <h2 style="color: #10b981; border-bottom: 2px solid #10b981; padding-bottom: 10px;">Order Confirmed!</h2>
              
              <p>Hi ${customer.name},</p>
              <p>Great news! Your order has been confirmed and is now being processed.</p>
              
              <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #111827;">Delivery Details</h3>
                <p style="margin: 5px 0;"><strong>Address:</strong> ${customer.address}</p>
                <p style="margin: 5px 0;"><strong>Phone:</strong> ${customer.phone}</p>
              </div>

              <h3 style="color: #111827;">Order Summary</h3>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <thead>
                  <tr style="background-color: #f3f4f6;">
                    <th style="padding: 10px; text-align: left;">Product</th>
                    <th style="padding: 10px; text-align: center;">Qty</th>
                    <th style="padding: 10px; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">Grand Total:</td>
                    <td style="padding: 10px; text-align: right; font-weight: bold; color: #10b981;">৳${total.toLocaleString('en-BD')}</td>
                  </tr>
                </tfoot>
              </table>
              
              <p>Thank you for shopping with MIZAN TECH ZONE!</p>
              
              <p style="font-size: 12px; color: #6b7280; text-align: center; margin-top: 30px;">
                If you have any questions, please reply to this email.
              </p>
            </div>
          `
        };

        await transporter.sendMail(mailOptions);
      }
    } catch (emailError) {
      console.error("Failed to send confirmation email to customer:", emailError);
    }

    return { statusCode: 200, body: JSON.stringify({ message: 'Order confirmed' }) };
  } catch (error: any) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
