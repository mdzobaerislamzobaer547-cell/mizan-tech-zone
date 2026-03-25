import express from "express";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

console.log("--- SERVER STARTING ---");
console.log("NODE_ENV:", process.env.NODE_ENV);

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

let supabase: any;
try {
  if (supabaseUrl && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("Supabase client initialized.");
  } else {
    console.warn("Supabase credentials missing.");
  }
} catch (err) {
  console.error("Supabase init error:", err);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  app.use(express.json());

  // Health and Ping
  app.get("/healthz", (req, res) => res.status(200).send("OK"));
  app.get("/api/ping", (req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

  app.post("/api/log-error", (req, res) => {
    console.error("CLIENT ERROR:", JSON.stringify(req.body, null, 2));
    res.status(200).send("OK");
  });

  // Helper for sending emails
  async function sendEmail(to: string, subject: string, html: string) {
    const gmailUser = (process.env.GMAIL_USER || process.env.gmail_user || process.env['gmail user'])?.trim();
    const gmailPass = (process.env.GMAIL_APP_PASSWORD || process.env.gmail_app_password || process.env['gmail app password'])?.replace(/\s+/g, '');

    if (!gmailUser || !gmailPass) {
      console.warn("Email credentials missing, skipping email.");
      return;
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailPass },
      connectionTimeout: 10000,
    });

    const mailOptions = {
      from: `"Mizan Tech Zone" <${gmailUser}>`,
      to,
      subject,
      html,
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log(`Email sent to ${to}`);
    } catch (e: any) {
      console.error(`Email error for ${to}:`, e.message);
    }
  }

  // API Routes
  app.post("/api/checkout", async (req, res) => {
    console.log("Checkout request received");
    try {
      const orderPayload = req.body;
      const customer = orderPayload.customer_details;
      const items = orderPayload.items;
      const total = orderPayload.total;

      if (!customer || !items || items.length === 0) {
        return res.status(400).json({ error: "Invalid order data" });
      }

      const insertData: any = {
        user_id: orderPayload.user_id,
        customer_details: orderPayload.customer_details,
        items: orderPayload.items,
        total: total,
        total_amount: orderPayload.total_amount || total
      };

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([insertData])
        .select()
        .single();

      if (orderError) throw orderError;

      // Admin Notification Email
      const itemsList = items.map((item: any) => `<li>${item.name} (x${item.quantity}) - ৳${item.price * item.quantity}</li>`).join('');
      const adminHtml = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #10b981; border-bottom: 2px solid #10b981; padding-bottom: 10px;">New Order Received!</h2>
          <p><strong>Order ID:</strong> #${orderData.id}</p>
          
          <h3 style="color: #333; margin-top: 20px;">Customer Details:</h3>
          <p style="margin: 5px 0;"><strong>Name:</strong> ${customer.name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${customer.email}</p>
          <p style="margin: 5px 0;"><strong>Phone:</strong> ${customer.phone}</p>
          <p style="margin: 5px 0;"><strong>Address:</strong> ${customer.address}</p>
          
          <h3 style="color: #333; margin-top: 20px;">Order Items:</h3>
          <ul style="padding-left: 20px;">${itemsList}</ul>
          
          <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 5px;">
            <p style="margin: 0; font-size: 18px;"><strong>Total Amount:</strong> ৳${total}</p>
          </div>
          
          <p style="margin-top: 20px; color: #666; font-size: 12px;">This is an automated notification from Mizan Tech Zone.</p>
        </div>
      `;
      
      const gmailUser = (process.env.GMAIL_USER || process.env.gmail_user || process.env['gmail user'])?.trim();
      if (gmailUser) {
        sendEmail(gmailUser, `New Order #${orderData.id} from ${customer.name}`, adminHtml);
      }

      res.status(200).json({ success: true, orderId: orderData.id });
    } catch (error: any) {
      console.error("Checkout error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Helper for stock
  async function deductStock(items: any[]) {
    for (const item of items) {
      const { data: product, error: fetchError } = await supabase
        .from('products')
        .select('id, stock')
        .eq('id', item.id)
        .single();
      
      if (fetchError || !product) continue;

      const currentStock = parseInt(product.stock, 10);
      const quantity = parseInt(item.quantity, 10);
      if (currentStock >= quantity) {
        await supabase.from('products').update({ stock: currentStock - quantity }).eq('id', product.id);
      }
    }
  }

  app.post("/api/confirm-order", async (req, res) => {
    try {
      const { orderId } = req.body;
      const { data: order, error: fetchError } = await supabase.from('orders').select('*').eq('id', orderId).single();
      if (fetchError) throw fetchError;

      if (order.status !== 'processing') {
        await supabase.from('orders').update({ status: 'processing' }).eq('id', orderId);
        if (order.items) await deductStock(order.items);
        
        // Customer Confirmation Email
        const customerEmail = order.customer_details?.email;
        if (customerEmail) {
          const customerHtml = `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h2 style="color: #10b981; border-bottom: 2px solid #10b981; padding-bottom: 10px;">Order Confirmed!</h2>
              <p>Hello <strong>${order.customer_details.name}</strong>,</p>
              <p>Great news! Your order <strong>#${orderId}</strong> has been confirmed and is now being processed.</p>
              
              <div style="margin-top: 20px; padding: 15px; background: #f9f9f9; border-radius: 5px;">
                <p style="margin: 0;">We will notify you once your items are shipped.</p>
              </div>
              
              <p style="margin-top: 20px;">Thank you for choosing <strong>Mizan Tech Zone</strong>!</p>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
              <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply directly to this email.</p>
            </div>
          `;
          sendEmail(customerEmail, `Your Order #${orderId} has been confirmed!`, customerHtml);
        }
      }
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Loading Vite middleware...");
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
      console.log("Vite middleware loaded.");
    } catch (viteErr) {
      console.error("Failed to load Vite middleware:", viteErr);
    }
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => console.error("Server start failed:", err));
