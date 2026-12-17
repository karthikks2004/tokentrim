-- Run once in the Supabase SQL editor.
create table if not exists public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) <= 254),
  company text not null default '' check (char_length(company) <= 100),
  role text not null default '' check (char_length(role) <= 80),
  spend_band text not null default '' check (spend_band in ('', 'under-1k', '1k-10k', '10k-50k', '50k-plus')),
  kind text not null check (kind in ('report', 'price-drop')),
  workload text not null check (char_length(workload) <= 4000),
  monthly_spend numeric(14, 2) not null,
  monthly_saving numeric(14, 2) not null
);

create index if not exists leads_email_idx on public.leads (email);

-- Row-level security on, with no policies: only the server's service-role key
-- can read or write. The public anon key sees nothing.
alter table public.leads enable row level security;

-- Only the server may write. New projects may not grant API access to new
-- tables by default, so grant the server role exactly what it needs.
revoke all on public.leads from anon, authenticated;
grant select, insert on public.leads to service_role;
