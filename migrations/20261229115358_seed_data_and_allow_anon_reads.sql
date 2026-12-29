-- migrations/20261229115358_seed_data_and_allow_anon_reads.sql
-- Drop all FK constraints dynamically (seed-data friendly: owner_id='seed'
-- has no matching auth."user" row, so FKs must go before seeding)
-- Grant anon read access (visible without sign-in)
-- Insert seed data

--------------------------------------------------------------
-- 1. Drop all FK constraints on public tables dynamically
--------------------------------------------------------------

DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN (
        SELECT conname, conrelid::regclass AS tbl
        FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
        JOIN pg_namespace n ON n.oid = t.relnamespace
        WHERE c.contype = 'f'
          AND n.nspname = 'public'
    ) LOOP
        EXECUTE format('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %I', rec.tbl, rec.conname);
    END LOOP;
END $$;

--------------------------------------------------------------
-- 2. Grant anon read access (visible without sign-in)
--------------------------------------------------------------

grant select on public.users to anon;
grant select on public.customers to anon;
grant select on public.cars to anon;
grant select on public.leads to anon;
grant select on public.lead_timeline to anon;
grant select on public.bookings to anon;
grant select on public.bays to anon;
grant select on public.job_cards to anon;
grant select on public.services to anon;
grant select on public.lead_sources to anon;
grant select on public.lost_reasons to anon;
grant select on public.stages to anon;
grant select on public.message_templates to anon;
grant select on public.ad_spend to anon;

create policy "anon_select_users" on public.users for select to anon using (true);
create policy "anon_select_customers" on public.customers for select to anon using (true);
create policy "anon_select_cars" on public.cars for select to anon using (true);
create policy "anon_select_leads" on public.leads for select to anon using (true);
create policy "anon_select_lead_timeline" on public.lead_timeline for select to anon using (true);
create policy "anon_select_bookings" on public.bookings for select to anon using (true);
create policy "anon_select_bays" on public.bays for select to anon using (true);
create policy "anon_select_job_cards" on public.job_cards for select to anon using (true);
create policy "anon_select_services" on public.services for select to anon using (true);
create policy "anon_select_lead_sources" on public.lead_sources for select to anon using (true);
create policy "anon_select_lost_reasons" on public.lost_reasons for select to anon using (true);
create policy "anon_select_stages" on public.stages for select to anon using (true);
create policy "anon_select_message_templates" on public.message_templates for select to anon using (true);
create policy "anon_select_ad_spend" on public.ad_spend for select to anon using (true);

--------------------------------------------------------------
-- 3. Seed data (owner = 'seed' placeholder)
--------------------------------------------------------------

insert into public.users (owner_id, role, name, phone) values
  ('seed', 'owner', 'Rajesh Sharma', '+91 98765 43210'),
  ('seed', 'admin', 'Priya Patel', '+91 98765 43211'),
  ('seed', 'staff', 'Amit Singh', '+91 98765 43212'),
  ('seed', 'staff', 'Neha Gupta', '+91 98765 43213')
on conflict do nothing;

insert into public.customers (owner_id, name, mobile, email, source) values
  ('seed', 'Rahul Verma', '+91 90000 00001', 'rahul@example.com', 'Walk-in'),
  ('seed', 'Sunita Rao', '+91 90000 00002', 'sunita@example.com', 'Meta'),
  ('seed', 'Vikram Joshi', '+91 90000 00003', 'vikram@example.com', 'Google Ads'),
  ('seed', 'Kavita Nair', '+91 90000 00004', 'kavita@example.com', 'Website'),
  ('seed', 'Arjun Mehta', '+91 90000 00005', 'arjun@example.com', 'Referral')
on conflict do nothing;

insert into public.cars (owner_id, customer_id, make, model, year, license_plate) values
  ('seed', 1, 'Maruti Suzuki', 'Swift', 2020, 'DL 1C AB 1234'),
  ('seed', 2, 'Hyundai', 'Creta', 2021, 'MH 12 CD 5678'),
  ('seed', 3, 'Tata', 'Nexon', 2022, 'KA 01 EF 9012'),
  ('seed', 4, 'Honda', 'City', 2019, 'TN 10 GH 3456'),
  ('seed', 5, 'Mahindra', 'Thar', 2023, 'GJ 01 IJ 7890')
on conflict do nothing;

insert into public.leads (owner_id, customer_id, source, campaign, car_interest, status, stage, next_follow_up, assigned_staff_id, notes) values
  ('seed', 1, 'Walk-in', 'Diwali Offer', 'Interior Detail', 'new', 'New', '2026-12-30T10:00:00+05:30', 3, 'Customer wants full interior detailing this weekend.'),
  ('seed', 2, 'Meta', 'Summer Detailing', 'Ceramic Coating', 'contacted', 'Contacted', '2026-12-31T14:00:00+05:30', 4, 'Interested in ceramic coating for new Creta.'),
  ('seed', 3, 'Google Ads', 'Monsoon Care', 'Exterior Wash', 'new', 'New', '2026-12-30T11:00:00+05:30', 3, 'Saw our Google ad, wants exterior wash and wax.'),
  ('seed', 4, 'Website', 'New Year Package', 'Full Detail', 'qualified', 'Quoted', '2027-01-02T09:00:00+05:30', 4, 'Requested quote for full detailing package.'),
  ('seed', 5, 'Referral', 'Friend Referral', 'Engine Cleaning', 'lost', 'Lost', '2026-12-28T16:00:00+05:30', null, 'Decided to go with competitor.'),
  ('seed', null, 'Phone', 'Walk-in Call', 'Quick Wash', 'new', 'New', '2026-12-29T15:00:00+05:30', 3, 'Phone inquiry for quick wash tomorrow.'),
  ('seed', null, 'Portal', 'JustDial Listing', 'Car Sanitization', 'new', 'New', '2026-12-30T12:00:00+05:30', null, 'Found us on JustDial, wants sanitization.')
on conflict do nothing;

insert into public.bookings (owner_id, customer_id, car_id, bay_id, start_time, end_time, status) values
  ('seed', 1, 1, 1, '2026-12-30T10:00:00+05:30', '2026-12-30T12:00:00+05:30', 'scheduled'),
  ('seed', 2, 2, 2, '2026-12-31T14:00:00+05:30', '2026-12-31T17:00:00+05:30', 'scheduled'),
  ('seed', 3, 3, 1, '2027-01-02T09:00:00+05:30', '2027-01-02T13:00:00+05:30', 'scheduled')
on conflict do nothing;

insert into public.bays (owner_id, name, capacity) values
  ('seed', 'Bay 1', 2),
  ('seed', 'Bay 2', 1),
  ('seed', 'Bay 3', 2)
on conflict do nothing;

insert into public.services (owner_id, name, price) values
  ('seed', 'Exterior Wash', 499.00),
  ('seed', 'Interior Detail', 1499.00),
  ('seed', 'Full Detail', 2999.00),
  ('seed', 'Ceramic Coating', 14999.00),
  ('seed', 'Engine Cleaning', 1999.00),
  ('seed', 'Car Sanitization', 799.00)
on conflict do nothing;

insert into public.lead_sources (owner_id, name) values
  ('seed', 'Meta'),
  ('seed', 'Google Ads'),
  ('seed', 'Website'),
  ('seed', 'Phone'),
  ('seed', 'Walk-in'),
  ('seed', 'Referral'),
  ('seed', 'Portal')
on conflict do nothing;

insert into public.lost_reasons (owner_id, name) values
  ('seed', 'Price too high'),
  ('seed', 'Went to competitor'),
  ('seed', 'Not ready yet'),
  ('seed', 'Service not available')
on conflict do nothing;

insert into public.stages (owner_id, name, sort_order) values
  ('seed', 'New', 1),
  ('seed', 'Contacted', 2),
  ('seed', 'Quoted', 3),
  ('seed', 'Follow-up', 4),
  ('seed', 'Converted', 5),
  ('seed', 'Lost', 6)
on conflict do nothing;

insert into public.message_templates (owner_id, name, content) values
  ('seed', 'Follow-up Reminder', 'Hi {{name}}, this is DetailDesk following up on your car detailing inquiry. When can we schedule your service?'),
  ('seed', 'Booking Confirmation', 'Hi {{name}}, your booking for {{service}} on {{date}} is confirmed. See you at {{time}}!'),
  ('seed', 'Job Ready', 'Hi {{name}}, your car is ready for pickup at DetailDesk. Thank you!')
on conflict do nothing;

insert into public.ad_spend (owner_id, month, source, campaign, amount) values
  ('seed', '2026-12', 'Meta', 'Diwali Offer', 5000.00),
  ('seed', '2026-12', 'Google Ads', 'Monsoon Care', 3000.00)
on conflict do nothing;
