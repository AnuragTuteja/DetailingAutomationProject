import { NextResponse } from 'next/server';
import { createDetailingFreaksAdmin } from '@/lib/amplify';

export async function GET() {
  try {
    const admin = createDetailingFreaksAdmin();

    const { data: leads } = await admin.from('leads').select('status');
    const { data: bookings } = await admin.from('bookings').select('*');
    const { data: customers } = await admin.from('customers').select('*');

    const newLeads = leads?.filter((l: any) => l.status === 'new').length || 0;
    const contactedLeads = leads?.filter((l: any) => l.status === 'contacted').length || 0;
    const totalLeads = leads?.length || 0;
    const totalBookings = bookings?.length || 0;
    const totalCustomers = customers?.length || 0;

    return NextResponse.json({
      newLeads,
      followUps: contactedLeads,
      carsArriving: totalBookings,
      carsReady: 0,
      totalLeads,
      totalBookings,
      totalCustomers,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load stats' }, { status: 500 });
  }
}
