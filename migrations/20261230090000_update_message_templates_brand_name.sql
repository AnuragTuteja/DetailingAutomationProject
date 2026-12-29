-- migrations/20261230090000_update_message_templates_brand_name.sql
-- Update seed message templates to use business name "Detailing Freaks"

update public.message_templates
set content = 'Hi {{name}}, this is Detailing Freaks following up on your car detailing inquiry. When can we schedule your service?'
where name = 'Follow-up Reminder';

update public.message_templates
set content = 'Hi {{name}}, your car is ready for pickup at Detailing Freaks. Thank you!'
where name = 'Job Ready';
