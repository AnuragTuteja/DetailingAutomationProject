-- migrations/20261229065921_add_lead_id_to_leads_table.sql
-- Add lead_id column for webhook deduplication

alter table public.leads add column lead_id text unique;

create index leads_lead_id_idx on public.leads (lead_id);

grant select (lead_id), update (lead_id) on public.leads to authenticated;
