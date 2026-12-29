-- migrations/20261229064547_core_tables_users_customers_cars.sql
-- Core tables: users, customers, cars

-- Users (staff, admin, owner) linked to Amplify auth users
create table public.users (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  role        text not null default 'staff',           -- owner | admin | staff
  name        text not null,
  phone       text,
  created_at  timestamptz not null default now()
);

create index users_owner_idx on public.users (owner_id);

alter table public.users enable row level security;

create policy "users_select_own" on public.users for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "users_insert_own" on public.users for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "users_update_own" on public.users for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "users_delete_own" on public.users for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.users to authenticated;

-- Customers
create table public.customers (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,
  mobile      text not null,
  email       text,
  source      text,                                      -- lead source name
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index customers_owner_idx on public.customers (owner_id);
create index customers_mobile_idx on public.customers (mobile);
create index customers_deleted_idx on public.customers (deleted_at);

alter table public.customers enable row level security;

create policy "customers_select_own" on public.customers for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "customers_insert_own" on public.customers for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "customers_update_own" on public.customers for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "customers_delete_own" on public.customers for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.customers to authenticated;

-- Cars
create table public.cars (
  id            bigint generated always as identity primary key,
  owner_id      text not null default auth.uid() references auth."user"(id) on delete cascade,
  customer_id   bigint not null references public.customers(id) on delete cascade,
  make          text not null,
  model         text not null,
  year          integer,
  license_plate text,
  created_at    timestamptz not null default now(),
  deleted_at    timestamptz
);

create index cars_owner_idx on public.cars (owner_id);
create index cars_customer_idx on public.cars (customer_id);
create index cars_deleted_idx on public.cars (deleted_at);

alter table public.cars enable row level security;

create policy "cars_select_own" on public.cars for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "cars_insert_own" on public.cars for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "cars_update_own" on public.cars for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "cars_delete_own" on public.cars for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.cars to authenticated;
