'use client';

import { useEffect, useState } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  color?: string;
}

function StatCard({ title, value, subtitle, color }: StatCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <p className="text-xs text-slate-400 uppercase tracking-wider">{title}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
      {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
}

export default function AdminOverviewPage() {
  const [today, setToday] = useState<string>('');
  useEffect(() => {
    setToday(new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Overview</h1>
        <div className="text-sm text-slate-400">{today}</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Revenue Today" value="₹0" subtitle="IST" />
        <StatCard title="Revenue This Month" value="₹0" subtitle="IST" />
        <StatCard title="Unpaid Amount" value="₹0" />
        <StatCard title="New Leads" value={0} />
        <StatCard title="Bookings Today" value={0} />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-bold mb-4">Welcome back, Admin</h2>
        <p className="text-slate-400">
          Manage your studio from here. View revenue, leads, bookings, and
          reports. Use Settings to edit services, prices, lead sources, lost
          reasons, stages, message templates, bays, ad spend, and user roles.
        </p>
      </div>
    </div>
  );
}
