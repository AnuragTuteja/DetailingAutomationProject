'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const STATUS_CONFIG: Record<string, string> = {
  scheduled: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  in_progress: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    try {
      const res = await fetch('/api/bookings', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load bookings');
      const json = await res.json();
      if (json.error) {
        setError(json.error);
        setBookings([]);
      } else {
        setBookings(json.data || []);
        setError(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-accent border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Loading bookings…</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <p className="text-red-400 text-sm font-medium mb-3">{error}</p>
        <button
          onClick={() => { setError(null); setLoading(true); loadBookings(); }}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-accent text-white hover:bg-amber-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = bookings.filter((b) => new Date(b.start_time) >= today);
  const past = bookings.filter((b) => new Date(b.start_time) < today);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Bookings</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage service bay appointments — {bookings.length} total
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="lg">
          <CardHeader>
            <CardTitle>Upcoming</CardTitle>
            <CardDescription>{upcoming.length} scheduled appointment(s)</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 pb-2">
            <div className="space-y-3">
              {upcoming.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <p className="text-slate-500 text-sm">No upcoming bookings</p>
                </div>
              ) : (
                upcoming.map((b) => (
                  <div key={b.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 text-sm">
                      📅
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-200 truncate">
                        Customer #{b.customer_id}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        Car #{b.car_id} • Bay #{b.bay_id || '—'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(b.start_time).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <Badge className={STATUS_CONFIG[b.status] || STATUS_CONFIG.scheduled}>
                      {b.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card padding="lg">
          <CardHeader>
            <CardTitle>Today at a Glance</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                <span className="text-sm text-slate-400">Total Bookings</span>
                <span className="text-sm font-bold text-slate-100">{bookings.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                <span className="text-sm text-slate-400">Today's Appointments</span>
                <span className="text-sm font-bold text-slate-100">
                  {bookings.filter((b) => new Date(b.start_time).toDateString() === today.toDateString()).length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                <span className="text-sm text-slate-400">Completed</span>
                <span className="text-sm font-bold text-emerald-400">
                  {bookings.filter((b) => b.status === 'completed').length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/30 border border-slate-800/50">
                <span className="text-sm text-slate-400">In Progress</span>
                <span className="text-sm font-bold text-amber-400">
                  {bookings.filter((b) => b.status === 'in_progress').length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card padding="lg">
        <CardHeader>
          <CardTitle>All Bookings</CardTitle>
          <CardDescription>Complete booking history</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/50 text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Car</th>
                  <th className="pb-3 font-medium">Bay</th>
                  <th className="pb-3 font-medium">Date & Time</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                      No bookings yet.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => {
                    const cfg = STATUS_CONFIG[b.status] || STATUS_CONFIG.scheduled;
                    return (
                      <tr key={b.id} className="hover:bg-slate-900/30 transition-colors">
                        <td className="py-4 text-sm text-slate-200">Customer #{b.customer_id}</td>
                        <td className="py-4 text-sm text-slate-300">Car #{b.car_id}</td>
                        <td className="py-4 text-sm text-slate-300">Bay #{b.bay_id || '—'}</td>
                        <td className="py-4 text-sm text-slate-400">
                          {new Date(b.start_time).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-4">
                          <Badge className={cfg}>{b.status}</Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
