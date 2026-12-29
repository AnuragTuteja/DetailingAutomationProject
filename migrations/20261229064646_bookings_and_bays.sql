-- migrations/20261229064646_bookings_and_bays.sql
-- Bookings and service bays

-- Service bays
create table public.bays (
  id        bigint generated always as identity primary key,
  owner_id  text not null default auth.uid() references auth."user"(id) on delete cascade,
  name      text not null,              -- e.g. "Bay 1", "Bay 2"
  capacity  integer not null default 1, -- cars the bay can hold at once
  created_at timestamptz not null default now()
);

create index bays_owner_idx on public.bays (owner_id);

alter table public.bays enable row level security;

create policy "bays_select_own" on public.bays for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "bays_insert_own" on public.bays for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "bays_update_own" on public.bays for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "bays_delete_own" on public.bays for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.bays to authenticated;

-- Bookings
create table public.bookings (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  customer_id bigint not null references public.customers(id) on delete cascade,
  car_id      bigint not null references public.cars(id) on delete cascade,
  bay_id      bigint references public.bays(id) on delete set null,
  start_time  timestamptz not null,
  end_time    timestamptz not null,
  status      text not null default 'scheduled', -- scheduled | in_progress | completed | cancelled
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index bookings_owner_idx on public.bookings (owner_id);
create index bookings_customer_idx on public.bookings (customer_id);
create index bookings_car_idx on public.bookings (car_id);
create index bookings_bay_idx on public.bookings (bay_id);
create index bookings_time_idx on public.bookings (start_time, end_time);
create index bookings_deleted_idx on public.bookings (deleted_at);

alter table public.bookings enable row level security;

create policy "bookings_select_own" on public.bookings for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "bookings_insert_own" on public.bookings for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "bookings_update_own" on public.bookings for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "bookings_delete_own" on public.bookings for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.bookings to authenticated;
