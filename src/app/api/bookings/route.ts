import { NextResponse } from 'next/server';
import { createDetailingFreaksAdmin } from '@/lib/amplify';

export async function GET() {
  try {
    const admin = createDetailingFreaksAdmin();
    const { data, error } = await admin
      .from('bookings')
      .select('*')
      .order('start_time', { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json({ data: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load bookings' }, { status: 500 });
  }
}
