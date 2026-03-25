# Mizan Tech Zone - E-commerce Website

This is a full-stack e-commerce application built with React, Vite, Express, and Supabase.

## Prerequisites

- Node.js 22 or higher
- A Supabase account and project
- A Gmail account (for order notifications)

## Setup Instructions

1. **Extract the ZIP file** to your local machine or server.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   - Copy `.env.example` to a new file named `.env`.
   - Fill in the required values in the `.env` file:
     - `VITE_SUPABASE_URL`: Your Supabase project URL.
     - `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous API key.
     - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (required for stock updates and admin actions).
     - `GMAIL_USER`: Your Gmail address (e.g., `mijantechzone@gmail.com`).
     - `GMAIL_APP_PASSWORD`: A 16-character App Password generated from your Google Account settings.
     - `APP_URL`: The live URL where this app will be hosted (e.g., `https://your-domain.com`).

4. **Build the application**:
   ```bash
   npm run build
   ```

5. **Start the server**:
   ```bash
   npm start
   ```

## Supabase Database Setup

Ensure your Supabase project has the following tables:

### `products` table:
- `id` (uuid, primary key)
- `productId` (text, unique)
- `name` (text)
- `description` (text)
- `price` (numeric)
- `category` (text)
- `image` (text)
- `features` (text array)
- `stock` (integer)
- `rating` (numeric)
- `reviews` (integer)
- `created_at` (timestamp)

### `orders` table:
- `id` (uuid, primary key)
- `user_id` (uuid, optional)
- `customer_details` (jsonb)
- `items` (jsonb)
- `total` (numeric)
- `total_amount` (numeric)
- `status` (text)
- `created_at` (timestamp)

## Features

- **Responsive Design**: Mobile-friendly UI.
- **Admin Dashboard**: Manage products, stock, and orders.
- **Manual Receipt Generator**: Generate high-quality JPG receipts for 80mm thermal printers.
- **Email Notifications**: Automated order alerts for admin and confirmation emails for customers.
- **Stock Management**: Automatic stock deduction on order confirmation.

## Support

For any issues, please contact the developer.
