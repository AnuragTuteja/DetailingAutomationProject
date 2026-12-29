import { NextResponse } from 'next/server';
import { createDetailingFreaksAdmin } from '@/lib/amplify';

function istNow() {
  return new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
}

function formatIST(date: Date | string) {
  return new Date(date).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export async function POST(req: Request) {
  try {
    // Bearer token protection
    const auth = req.headers.get('authorization');
    const expectedSecret = process.env.CRON_SECRET;
    if (!expectedSecret || auth !== `Bearer ${expectedSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = createDetailingFreaksAdmin();
    const now = new Date();
    const alerts: string[] = [];

    // --- 1. Escalation of untouched leads ---
    // Leads with no timeline activity in last 24h → admin, then owner
    const { data: staleLeads } = await admin
      .from('leads')
      .select('*, lead_timeline(*)')
      .eq('status', 'new')
      .lt('next_follow_up', now.toISOString());

    if (staleLeads && staleLeads.length > 0) {
      alerts.push(
        `⚠️ ${staleLeads.length} lead(s) past follow-up time as of ${istNow()}.`
      );
      for (const lead of staleLeads) {
        const lastActivity = lead.lead_timeline?.length
          ? new Date(Math.max(...lead.lead_timeline.map((t: any) => new Date(t.created_at).getTime())))
          : null;
        const hoursSince = lastActivity
          ? (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60)
          : 999;
        if (hoursSince > 24) {
          alerts.push(`  • ${lead.name} ({lead.mobile}) — last touch ${Math.round(hoursSince)}h ago`);
        }
      }
    }

    // --- 2. Follow-up reminders (due today) ---
    const { data: dueLeads } = await admin
      .from('leads')
      .select('*')
      .eq('status', 'new')
      .gte('next_follow_up', new Date(now.setHours(0, 0, 0, 0)).toISOString())
      .lt('next_follow_up', new Date(now.setHours(23, 59, 59, 999)).toISOString());

    if (dueLeads && dueLeads.length > 0) {
      alerts.push(`📋 ${dueLeads.length} follow-up(s) due today (${istNow()}).`);
    }

    // --- 3. No-response retries day 1, 3, 7 ---
    const retryDays = [1, 3, 7];
    for (const days of retryDays) {
      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - days);
      const { data: retryLeads } = await admin
        .from('leads')
        .select('*')
        .eq('status', 'new')
        .lt('updated_at', cutoff.toISOString());

      if (retryLeads && retryLeads.length > 0) {
        alerts.push(`🔁 ${retryLeads.length} lead(s) no-response day ${days} retry.`);
      }
    }

    // --- 4. Daily digest ---
    const { data: todayLeads } = await admin.from('leads').select('*').gte('created_at', new Date(now.setHours(0, 0, 0, 0)).toISOString());
    const { data: todayBookings } = await admin.from('bookings').select('*').gte('created_at', new Date(now.setHours(0, 0, 0, 0)).toISOString());
    alerts.push(`📊 Daily digest: ${todayLeads?.length || 0} new leads, ${todayBookings?.length || 0} bookings today.`);

    // --- 5. Weekly backup (every Monday) ---
    if (now.getDay() === 1) {
      alerts.push('💾 Weekly backup triggered (backup file logic to be implemented).');
    }

    // --- 6. Telegram alerts (wired later) ---
    // Telegram token and chat ID will be set via `var set --secret` when provided.

    return NextResponse.json({
      status: 'ok',
      ran_at: istNow(),
      alerts_sent: alerts.length,
    });
  } catch (err: unknown) {
    console.error('Cron error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
