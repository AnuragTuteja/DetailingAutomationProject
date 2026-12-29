-- migrations/20261229064734_lookup_tables_sources_reasons_stages_templates_ad_spend.sql
-- Lookup / settings tables (admin-editable, no developer needed)

-- Lead sources (Meta, Google Ads, Website, Phone, Walk-in, Referral, Portal)
create table public.lead_sources (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index lead_sources_owner_idx on public.lead_sources (owner_id);
create index lead_sources_deleted_idx on public.lead_sources (deleted_at);

alter table public.lead_sources enable row level security;

create policy "lead_sources_select_own" on public.lead_sources for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "lead_sources_insert_own" on public.lead_sources for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "lead_sources_update_own" on public.lead_sources for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "lead_sources_delete_own" on public.lead_sources for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.lead_sources to authenticated;

-- Lost reasons
create table public.lost_reasons (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index lost_reasons_owner_idx on public.lost_reasons (owner_id);
create index lost_reasons_deleted_idx on public.lost_reasons (deleted_at);

alter table public.lost_reasons enable row level security;

create policy "lost_reasons_select_own" on public.lost_reasons for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "lost_reasons_insert_own" on public.lost_reasons for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "lost_reasons_update_own" on public.lost_reasons for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "lost_reasons_delete_own" on public.lost_reasons for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.lost_reasons to authenticated;

-- Lead stages
create table public.stages (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index stages_owner_idx on public.stages (owner_id);
create index stages_deleted_idx on public.stages (deleted_at);

alter table public.stages enable row level security;

create policy "stages_select_own" on public.stages for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "stages_insert_own" on public.stages for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "stages_update_own" on public.stages for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "stages_delete_own" on public.stages for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.stages to authenticated;

-- Message templates (WhatsApp ready messages)
create table public.message_templates (
  id          bigint generated always as identity primary key,
  owner_id    text not null default auth.uid() references auth."user"(id) on delete cascade,
  name        text not null,
  content     text not null,
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index message_templates_owner_idx on public.message_templates (owner_id);
create index message_templates_deleted_idx on public.message_templates (deleted_at);

alter table public.message_templates enable row level security;

create policy "message_templates_select_own" on public.message_templates for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "message_templates_insert_own" on public.message_templates for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "message_templates_update_own" on public.message_templates for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "message_templates_delete_own" on public.message_templates for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.message_templates to authenticated;

-- Monthly ad spend (admin enters for cost-per-booking reports)
create table public.ad_spend (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  month      text not null,               -- "2026-12" format
  source     text not null,               -- Meta | Google Ads
  campaign   text,
  amount     numeric(10,2) not null,      -- INR
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index ad_spend_owner_idx on public.ad_spend (owner_id);
create index ad_spend_deleted_idx on public.ad_spend (deleted_at);
create unique index ad_spend_month_source_campaign_idx on public.ad_spend (month, source, campaign) where (deleted_at is null);

alter table public.ad_spend enable row level security;

create policy "ad_spend_select_own" on public.ad_spend for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "ad_spend_insert_own" on public.ad_spend for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "ad_spend_update_own" on public.ad_spend for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "ad_spend_delete_own" on public.ad_spend for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.ad_spend to authenticated;
