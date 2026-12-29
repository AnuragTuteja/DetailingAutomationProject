-- migrations/20261229064714_job_cards_and_services.sql
-- Job cards and service menu

-- Services (admin-editable price list)
create table public.services (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,              -- e.g. "Exterior Wash", "Interior Detail"
  price       numeric(10,2) not null,     -- INR
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index services_owner_idx on public.services (owner_id);
create index services_deleted_idx on public.services (deleted_at);

alter table public.services enable row level security;

create policy "services_select_own" on public.services for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "services_insert_own" on public.services for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "services_update_own" on public.services for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "services_delete_own" on public.services for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.services to authenticated;

-- Job cards (linked to a booking)
create table public.job_cards (
  id             bigint generated always as identity primary key,
  owner_id       text not null default auth.uid() references auth."user"(id) on delete cascade,
  booking_id     bigint not null references public.bookings(id) on delete cascade,
  services_json  jsonb not null default '[]'::jsonb, -- [{service_id, name, price, qty}]
  total_price    numeric(10,2) not null default 0,   -- INR
  status         text not null default 'open',       -- open | in_progress | ready | delivered
  payment_status text not null default 'unpaid',     -- unpaid | partial | paid
  payment_mode   text,                                -- cash | upi | card | transfer
  photo_folder_url text,                             -- external link (Google Drive/Dropbox)
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz
);

create index job_cards_owner_idx on public.job_cards (owner_id);
create index job_cards_booking_idx on public.job_cards (booking_id);
create index job_cards_status_idx on public.job_cards (status);
create index job_cards_payment_status_idx on public.job_cards (payment_status);
create index job_cards_deleted_idx on public.job_cards (deleted_at);

alter table public.job_cards enable row level security;

create policy "job_cards_select_own" on public.job_cards for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "job_cards_insert_own" on public.job_cards for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "job_cards_update_own" on public.job_cards for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "job_cards_delete_own" on public.job_cards for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.job_cards to authenticated;
