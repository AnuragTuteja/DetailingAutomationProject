'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function TodayPage() {
  const [today, setToday] = useState<string>('');
  const [stats, setStats] = useState({ newLeads: 0, followUps: 0, carsArriving: 0, carsReady: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Kolkata',
      })
    );
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const res = await fetch('/api/stats', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load stats');
      const data = await res.json();
      setStats({
        newLeads: data.newLeads ?? 0,
        followUps: data.followUps ?? 0,
        carsArriving: data.carsArriving ?? 0,
        carsReady: data.carsReady ?? 0,
      });
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to load stats');
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  }

  const statItems = [
    { title: 'New Leads', value: stats.newLeads, icon: '🆕', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { title: 'Follow-ups Due', value: stats.followUps, icon: '🔔', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    { title: 'Cars Arriving', value: stats.carsArriving, icon: '🚗', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    { title: 'Cars Ready', value: stats.carsReady, icon: '✅', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-accent border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Loading today's overview…</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="bg-slate-900/50 border border-red-500/20 rounded-2xl p-8 text-center backdrop-blur-sm">
        <p className="text-red-400 text-sm font-medium mb-3">{error}</p>
        <button
          onClick={() => {
            setError(null);
            setLoading(true);
            loadStats();
          }}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-accent text-white hover:bg-amber-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Today</h1>
          <p className="text-sm text-slate-400 mt-1">{today}</p>
        </div>
        <Badge variant="warning">IST</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((s) => (
          <Card key={s.title} padding="md" hover>
            <CardContent className="pt-0 pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{s.title}</p>
                  <p className="text-3xl font-bold text-slate-100 mt-1">{s.value}</p>
                </div>
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-lg', s.color)}>
                  {s.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card padding="lg">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>
            Start your day by checking new leads and following up on pending ones.
            Use the bottom navigation to switch between Today, Leads, Bookings, and
            Customers.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="bg-slate-900/30 rounded-xl p-4 border border-slate-800/50">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Quick Actions</p>
              <div className="flex gap-2">
                <button className="flex-1 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                  Add Lead
                </button>
                <button className="flex-1 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                  New Booking
                </button>
              </div>
            </div>
            <div className="bg-slate-900/30 rounded-xl p-4 border border-slate-800/50">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Today's Focus</p>
              <p className="text-sm text-slate-300">{stats.followUps > 0 ? `${stats.followUps} lead(s) need a follow-up today.` : 'All caught up — no pending follow-ups.'}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
