# LeadFlow — Simple CRM

A clean, beginner-friendly Lead & Contact Manager built with **React (Vite + Tailwind CSS)** and **Supabase (Auth + Postgres)**.

## Features

- **Authentication**: Email/password sign-in via Supabase Auth (users are managed in Supabase Dashboard → Authentication → Users).
- **Dashboard Overview**: Summary cards for Total, New, Contacted, Qualified, and Closed leads, plus a Recent Leads list.
- **Lead Management (CRUD)**:
  - Add new leads (`name`, `email`, `phone`, `company`, `status`, `notes`, `created_at`)
  - Filter leads by status tab (`All`, `New`, `Contacted`, `Qualified`, `Closed`) and search by name, email, or company
  - Edit lead details or quick-update status inline
  - Delete leads with confirmation
- **Responsive UI**: Desktop table view and mobile card layout.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase**
   - Copy `.env.example` to `.env` and fill in your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   - Run `supabase/schema.sql` in your Supabase SQL Editor to create the `leads` table and Row Level Security policies.
   - Create a user in Supabase Dashboard → **Authentication → Users → Add user** (email + password).

3. **Run the app**
   ```bash
   npm run dev
   ```

## Testing

- **Local validation & CRUD checks**:
  ```bash
  npm run test:api
  ```
- **Live Supabase REST API checks**:
  Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `TEST_EMAIL`, and `TEST_PASSWORD` in your shell, then run `npm run test:api`.
- **Postman**:
  Import `postman/LeadFlow_Supabase.postman_collection.json` into Postman and set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in the collection variables.
