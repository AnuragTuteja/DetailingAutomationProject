import { NextResponse } from 'next/server';
import { createDetailingFreaksAdmin } from '@/lib/amplify';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const name = body.name || body.customer_name || 'Website Visitor';
    const mobile = body.mobile || body.phone || body.mobile_phone;
    const email = body.email || '';
    const source = 'Website';
    const campaign = body.campaign || '';
    const car_interest = body.car_interest || body.vehicle || '';
    const notes = body.notes || body.message || '';

    if (!mobile) {
      return NextResponse.json({ error: 'Mobile is required' }, { status: 400 });
    }

    const admin = createDetailingFreaksAdmin();

    // Deduplicate by mobile → existing customer
    let customerId: string | null = null;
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
        .insert({ name, mobile, email, source })
        .select('id')
        .single();
      if (!custError && newCustomer) {
        customerId = newCustomer.id;
      }
    }

    // Insert lead
    const { error } = await admin.from('leads').insert({
      source,
      campaign,
      customer_id: customerId || undefined,
      car_interest,
      status: 'new',
      stage: 'New',
      next_follow_up: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      notes: `Website form${notes ? ` — ${notes}` : ''}`,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err: unknown) {
    console.error('Website form webhook error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
