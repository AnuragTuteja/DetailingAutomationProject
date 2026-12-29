import { NextResponse } from 'next/server';
import { createDetailingFreaksAdmin } from '@/lib/amplify';

export async function GET() {
  try {
    const admin = createDetailingFreaksAdmin();
    const { data, error } = await admin
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json({ data: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load leads' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = createDetailingFreaksAdmin();
    const body = await req.json();

    const { data, error } = await admin.from('leads').insert({
      ...body,
      status: body.status || 'new',
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    return NextResponse.json({ data }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to add lead' }, { status: 500 });
  }
}
