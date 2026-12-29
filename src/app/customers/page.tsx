'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      const res = await fetch('/api/customers', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load customers');
      const json = await res.json();
      if (json.error) {
        setError(json.error);
        setCustomers([]);
      } else {
        setCustomers(json.data || []);
        setError(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load customers');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.mobile.includes(search)
  );

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-accent border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Loading customers…</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <p className="text-red-400 text-sm font-medium mb-3">{error}</p>
        <button
          onClick={() => { setError(null); setLoading(true); loadCustomers(); }}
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
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Customers</h1>
          <p className="text-sm text-slate-400 mt-1">
            Customer and vehicle records — {customers.length} total
          </p>
        </div>
        <Button variant="primary" size="sm">
          + Add Customer
        </Button>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search by name or mobile…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full lg:w-72 px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
        />
      </div>

      <Card padding="lg">
        <CardContent className="pt-0 pb-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/50 text-xs uppercase tracking-wider text-slate-500">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Mobile</th>
                  <th className="pb-3 font-medium">Source</th>
                  <th className="pb-3 font-medium">Cars</th>
                  <th className="pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-900/30 transition-colors group">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-medium">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-200">{c.name}</p>
                            <p className="text-xs text-slate-500">{c.mobile}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-slate-300">{c.mobile}</td>
                      <td className="py-4 text-sm text-slate-400">{c.source || '—'}</td>
                      <td className="py-4 text-sm text-slate-400">
                        Customer ID #{c.id}
                      </td>
                      <td className="py-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-slate-400 hover:text-amber-400"
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
        <CardFooter>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{filtered.length} of {customers.length} customers</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary">Export CSV</Button>
              <Button size="sm" variant="primary">Import CSV</Button>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
