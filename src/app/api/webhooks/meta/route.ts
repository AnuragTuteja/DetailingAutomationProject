import { NextResponse } from 'next/server';
import { createDetailingFreaksAdmin } from '@/lib/amplify';

export async function POST(req: Request) {
  try {
    // Shared-secret header validation (Make bridge sends X-Meta-Secret)
    const secret = req.headers.get('x-meta-secret');
    const expectedSecret = process.env.META_WEBHOOK_SECRET;

    if (!expectedSecret || secret !== expectedSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    // Meta lead form payload (via Make bridge)
    const leadId = body.lead_id || body.leadId || body.id;
    const mobile = body.mobile || body.phone || body.mobile_phone;
    const name = body.name || body.customer_name || body.lead_name;
    const campaign = body.campaign || body.campaign_name || '';
    const source = 'Meta';
    const car_interest = body.car_interest || body.vehicle_interest || '';
    const notes = body.notes || '';

    if (!leadId) {
      return NextResponse.json({ error: 'Missing lead_id' }, { status: 400 });
    }

    const admin = createDetailingFreaksAdmin();

    // Ignore repeated lead_id (dedupe by lead_id)
    if (leadId) {
      const { data: existingLead } = await admin
        .from('leads')
        .select('id')
        .eq('lead_id', leadId)
        .limit(1);
      if (existingLead && existingLead.length > 0) {
        return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
      }
    }

    // Deduplicate by mobile → existing customer
    let customerId: string | null = null;
    if (mobile) {
      const { data: customers } = await admin
        .from('customers')
        .select('id')
        .eq('mobile', mobile)
        .limit(1);
      if (customers && customers.length > 0) {
        customerId = customers[0].id;
      } else {
        const { data: newCustomer, error: custError } = await admin
          .from('customers')
          .insert({
            name: name || 'Meta Lead',
            mobile,
            source,
          })
          .select('id')
          .single();
        if (!custError && newCustomer) {
          customerId = newCustomer.id;
        }
      }
    }

    // Insert lead
    const { error } = await admin.from('leads').insert({
      lead_id: leadId,
      source,
      campaign,
      customer_id: customerId || undefined,
      car_interest,
      status: 'new',
      stage: 'New',
      next_follow_up: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      notes: `Meta lead (lead_id: ${leadId})${notes ? ` — ${notes}` : ''}`,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err: unknown) {
    console.error('Meta webhook error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
