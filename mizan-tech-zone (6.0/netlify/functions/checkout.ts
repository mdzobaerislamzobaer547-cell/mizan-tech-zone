import { Handler } from '@netlify/functions';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const supabase = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!);

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  
  const orderData = JSON.parse(event.body || '{}');
  
  const { data, error } = await supabase.from('orders').insert([orderData]).select().single();
  
  if (error) return { statusCode: 500, body: JSON.stringify({ error: error.message }) };

  // Send email to admin
  try {
    const gmailUser = process.env.GMAIL_USER || process.env.gmail_user || process.env['gmail user'];
    const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.gmail_app_password || process.env['gmail app password'];

    if (gmailUser && gmailPass) {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const customer = orderData.customer_details || {};
      const items = orderData.items || [];
      const total = orderData.total || 0;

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
        from: `"Store Notifications" <${gmailUser}>`,
        to: gmailUser, // Send to admin
        subject: `New Order Received from ${customer.name || 'Customer'}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #10b981; border-bottom: 2px solid #10b981; padding-bottom: 10px;">New Order Received!</h2>
            
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #111827;">Customer Details</h3>
              <p style="margin: 5px 0;"><strong>Name:</strong> ${customer.name}</p>
              <p style="margin: 5px 0;"><strong>Email:</strong> ${customer.email}</p>
              <p style="margin: 5px 0;"><strong>Phone:</strong> ${customer.phone}</p>
              <p style="margin: 5px 0;"><strong>Address:</strong> ${customer.address}</p>
              <p style="margin: 5px 0;"><strong>Payment Method:</strong> ${customer.paymentMethod} ${customer.digitalProvider ? `(${customer.digitalProvider})` : ''}</p>
              ${customer.transactionId ? `<p style="margin: 5px 0;"><strong>Transaction ID:</strong> ${customer.transactionId}</p>` : ''}
            </div>

            <h3 style="color: #111827;">Order Items</h3>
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
            
            <p style="font-size: 12px; color: #6b7280; text-align: center; margin-top: 30px;">
              This is an automated notification from your store.
            </p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
    }
  } catch (emailError) {
    console.error("Failed to send email to admin:", emailError);
  }

  return { statusCode: 200, body: JSON.stringify({ message: 'Order created', order: data }) };
};
