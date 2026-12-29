'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const STATUS_CONFIG: Record<string, { variant: string; color: string }> = {
  new: { variant: 'default', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  contacted: { variant: 'warning', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  qualified: { variant: 'success', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  lost: { variant: 'danger', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

const SOURCES = ['Meta', 'Google Ads', 'Website', 'Phone', 'Walk-in', 'Referral', 'Detailing Freaks'];
const STAGES = ['New', 'Contacted', 'Quoted', 'Follow-up', 'Converted', 'Lost'];

export default function LeadsPage() {
  const [view, setView] = useState<'list' | 'board'>('list');
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    mobile: '',
    source: 'Walk-in',
    campaign: '',
    car_interest: '',
    notes: '',
    next_follow_up: '',
  });

  useEffect(() => {
    loadLeads();
  }, []);

  async function loadLeads() {
    try {
      const res = await fetch('/api/leads', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load leads');
      const json = await res.json();
      if (json.error) {
        setError(json.error);
        setLeads([]);
      } else {
        setLeads(json.data || []);
        setError(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load leads');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newLead,
          status: 'new',
          next_follow_up: newLead.next_follow_up || new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error('Failed to add lead');
      setNewLead({ name: '', mobile: '', source: 'Walk-in', campaign: '', car_interest: '', notes: '', next_follow_up: '' });
      setQuickAddOpen(false);
      loadLeads();
    } catch (err) {
      console.error(err);
    }
  }

  const whatsappUrl = (mobile: string, message: string) =>
    `https://wa.me/${mobile.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-3 border-accent border-t-transparent animate-spin" />
          <p className="text-sm text-slate-400">Loading leads…</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <Card padding="lg" className="text-center">
        <CardContent className="pt-0 pb-8">
          <p className="text-red-400 text-sm font-medium mb-3">{error}</p>
          <Button onClick={() => { setError(null); setLoading(true); loadLeads(); }} variant="primary">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const statusConfig = (status: string) =>
    STATUS_CONFIG[status] || STATUS_CONFIG.new;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight">Leads</h1>
          <p className="text-sm text-slate-400 mt-1">
            Track every lead and follow-up — {leads.length} total
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === 'list' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setView('list')}
          >
            List
          </Button>
          <Button
            variant={view === 'board' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setView('board')}
          >
            Board
          </Button>
          <Button size="sm" onClick={() => setQuickAddOpen(true)}>
            + Add Lead
          </Button>
        </div>
      </div>

      {quickAddOpen && (
        <Card padding="lg">
          <CardHeader>
            <CardTitle>Quick Add Lead</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleQuickAdd} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Customer Name
                  </label>
                  <input
                    required
                    value={newLead.name}
                    onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    placeholder="e.g. Rahul Verma"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Mobile
                  </label>
                  <input
                    required
                    type="tel"
                    value={newLead.mobile}
                    onChange={(e) => setNewLead({ ...newLead, mobile: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    placeholder="+91 90000 00000"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Source
                </label>
                <select
                  value={newLead.source}
                  onChange={(e) => setNewLead({ ...newLead, source: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                >
                  {SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Campaign
                  </label>
                  <input
                    value={newLead.campaign}
                    onChange={(e) => setNewLead({ ...newLead, campaign: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    placeholder="e.g. Diwali Offer"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Car Interest
                  </label>
                  <input
                    value={newLead.car_interest}
                    onChange={(e) => setNewLead({ ...newLead, car_interest: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                    placeholder="e.g. Ceramic Coating"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Next Follow-up
                </label>
                <input
                  type="datetime-local"
                  required
                  value={newLead.next_follow_up}
                  onChange={(e) => setNewLead({ ...newLead, next_follow_up: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Notes
                </label>
                <textarea
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
                  rows={2}
                  placeholder="Any notes about this lead"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" className="flex-1">
                  Add Lead
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setQuickAddOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {view === 'list' ? (
        <div className="space-y-3">
          {leads.length === 0 ? (
            <Card padding="lg" className="text-center">
              <CardContent className="pt-0 pb-8">
                <p className="text-slate-500 text-sm">No leads yet.</p>
                <p className="text-xs text-slate-600 mt-1">Add your first lead to get started.</p>
              </CardContent>
            </Card>
          ) : (
            leads.map((lead) => {
              const cfg = statusConfig(lead.status);
              return (
                <Card key={lead.id} padding="none" hover className="group">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center text-lg">
                        {lead.name?.charAt(0) || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2">
                          <h3 className="font-semibold text-slate-100 truncate group-hover:text-amber-400 transition-colors">
                            {lead.name}
                          </h3>
                          <Badge variant={cfg.variant as any} className={cfg.color}>
                            {lead.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-400 mt-1">
                          {lead.source} • {lead.campaign || '—'}{lead.car_interest ? ` • ${lead.car_interest}` : ''}
                        </p>
                        <p className="text-sm text-slate-300 mt-1 line-clamp-1 truncate">
                          {lead.notes || 'No notes'}
                        </p>
                        <p className="text-xs text-slate-500 mt-2">
                          Follow-up:{' '}
                          {lead.next_follow_up ? new Date(lead.next_follow_up).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—'}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-2">
                        <a
                          href={`tel:${lead.mobile || ''}`}
                          className="w-8 h-8 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center hover:bg-slate-700 hover:text-white transition-colors"
                          title="Call"
                        >
                          📞
                        </a>
                        <a
                          href={whatsappUrl(lead.mobile || '', `Hi ${lead.name}, this is from Detailing Freaks. Following up on your car detailing inquiry.`)}
                          target="_blank"
                          className="w-8 h-8 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center hover:bg-green-600 hover:text-white transition-colors"
                          title="WhatsApp"
                        >
                          💬
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {STAGES.map((stage) => {
            const stageLeads = leads.filter((l) => l.stage === stage);
            return (
              <Card key={stage} padding="none" className="flex flex-col h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm uppercase tracking-widest text-slate-400 font-medium">
                      {stage}
                    </CardTitle>
                    <span className="text-xs font-bold text-slate-200">{stageLeads.length}</span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 flex-1">
                  <div className="space-y-3 min-h-[200px]">
                    {stageLeads.length === 0 ? (
                      <div className="flex h-full items-center justify-center">
                        <p className="text-xs text-slate-600">Empty</p>
                      </div>
                    ) : (
                      stageLeads.map((lead) => (
                        <div key={lead.id} className="bg-slate-800/50 rounded-xl p-3 cursor-pointer hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-600/50">
                          <p className="text-sm font-semibold text-slate-200 truncate">{lead.name}</p>
                          <p className="text-xs text-slate-500 mt-1 truncate">{lead.mobile || '—'}</p>
                          <p className="text-xs text-slate-600 mt-1">{lead.source}</p>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
