-- LeadFlow Database Schema (Supabase / PostgreSQL)
-- Run this in your Supabase SQL Editor to set up the leads table and Row Level Security.

create extension if not exists "pgcrypto";

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  name text not null,
  email text not null,
  phone text default '',
  company text default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Qualified', 'Closed')),
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Users can only read, insert, update, and delete their own leads
create policy "Users can view their own leads"
  on public.leads for select
  using (auth.uid() = user_id);

create policy "Users can insert their own leads"
  on public.leads for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own leads"
  on public.leads for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own leads"
  on public.leads for delete
  using (auth.uid() = user_id);
