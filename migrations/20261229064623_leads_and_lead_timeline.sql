-- migrations/20261229064623_leads_and_lead_timeline.sql
-- Leads and lead timeline

-- Leads
create table public.leads (
  id             bigint generated always as identity primary key,
  owner_id       text not null default auth.uid() references auth."user"(id) on delete cascade,
  customer_id    bigint references public.customers(id) on delete set null,
  source         text not null,              -- Meta, Google Ads, Website, Phone, Walk-in, Referral, Portal
  campaign       text,
  car_interest   text,
  status         text not null default 'new', -- new | contacted | qualified | lost | converted
  stage          text,                        -- references public.stages (optional lookup)
  next_follow_up timestamptz not null,        -- required on every open lead
  assigned_staff_id bigint references public.users(id) on delete set null,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  deleted_at     timestamptz
);

create index leads_owner_idx on public.leads (owner_id);
create index leads_customer_idx on public.leads (customer_id);
create index leads_next_follow_up_idx on public.leads (next_follow_up);
create index leads_deleted_idx on public.leads (deleted_at);

alter table public.leads enable row level security;

create policy "leads_select_own" on public.leads for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "leads_insert_own" on public.leads for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "leads_update_own" on public.leads for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "leads_delete_own" on public.leads for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.leads to authenticated;

-- Lead timeline (audit log of lead actions)
create table public.lead_timeline (
  id          bigint generated always as identity primary key,
  lead_id     bigint not null references public.leads(id) on delete cascade,
  action      text not null,                   -- called | whatsapp | visited | quoted | lost | converted
  note        text,
  created_by  text not null default auth.uid(), -- auth."user"(id)
  created_at  timestamptz not null default now()
);

create index lead_timeline_lead_idx on public.lead_timeline (lead_id);
create index lead_timeline_created_by_idx on public.lead_timeline (created_by);

alter table public.lead_timeline enable row level security;

create policy "lead_timeline_select_own" on public.lead_timeline for select
  to authenticated using ((select auth.uid()) = created_by);
create policy "lead_timeline_insert_own" on public.lead_timeline for insert
  to authenticated with check ((select auth.uid()) = created_by);
create policy "lead_timeline_update_own" on public.lead_timeline for update
  to authenticated using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by);
create policy "lead_timeline_delete_own" on public.lead_timeline for delete
  to authenticated using ((select auth.uid()) = created_by);

grant select, insert, update, delete on public.lead_timeline to authenticated;
