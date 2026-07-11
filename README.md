# LeadFlow — Simple CRM

A clean, beginner-friendly Lead & Contact Manager built with **React (Vite + Tailwind CSS)**, **Supabase (Auth + Postgres)**, and **Brevo** (transactional email via a Vercel serverless function).

## Features

- **Authentication**: Email/password sign-in via Supabase Auth (users are managed in Supabase Dashboard → Authentication → Users).
- **Dashboard Overview**: Summary cards for Total, New, Contacted, Qualified, and Closed leads, plus a Recent Leads list.
- **Lead Management (CRUD)**:
  - Add new leads (`name`, `email`, `phone`, `company`, `status`, `notes`, `created_at`)
  - Filter leads by status tab (`All`, `New`, `Contacted`, `Qualified`, `Closed`) and search by name, email, or company
  - Edit lead details or quick-update status inline
  - Delete leads with confirmation
- **Bulk CSV Lead Upload**: Import a `.csv` file (`name, email, phone, company, status, notes`), preview parsed rows, and insert valid leads into Supabase. A sample file is included at `sample-leads.csv`.
- **Analytics Tab**: View lead counts and percentages by status, active pipeline metrics, and top companies.
- **Send Email (Brevo)**: Email any lead directly from the leads list via `/api/send-email` (`api/send-email.js`), keeping your `BREVO_API_KEY` secret on the server.
- **Responsive UI**: Desktop table view and mobile card layout.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   - Copy `.env.example` to `.env` and fill in:
     - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (from Supabase **Project Settings → API**)
     - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` (optional for local UI testing; required for sending emails)
   - Run `supabase/schema.sql` in your Supabase SQL Editor to create the `leads` table and Row Level Security policies.
   - Create a user in Supabase Dashboard → **Authentication → Users → Add user** (email + password).

3. **Run the app**
   ```bash
   npm run dev
   ```
   *(To test `/api/send-email` locally as well, run `vercel dev` with your Brevo env vars set.)*

## Deploying to Vercel

1. Push this repo to GitHub and import it in **Vercel**.
2. Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and `BREVO_SENDER_NAME` in **Vercel → Project Settings → Environment Variables**.
3. Deploy — Vercel automatically builds the Vite app and serves `api/send-email.js` at `/api/send-email`.

## Testing

- **Local validation, CSV parser & CRUD checks**:
  ```bash
  npm run test:api
  ```
- **Live Supabase REST API checks**:
  Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `TEST_EMAIL`, and `TEST_PASSWORD` in your shell, then run `npm run test:api`.
- **Postman**:
  Import `postman/LeadFlow_Supabase.postman_collection.json` into Postman and set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the collection variables.
