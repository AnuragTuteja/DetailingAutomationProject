-- migrations/20261229120000_rename_portal_to_detailing_freaks.sql
-- Rename "Portal" lead source to "Detailing Freaks" (business name)

update public.lead_sources
set name = 'Detailing Freaks'
where name = 'Portal';

update public.leads
set source = 'Detailing Freaks'
where source = 'Portal';
