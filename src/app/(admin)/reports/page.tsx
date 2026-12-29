export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <p className="text-slate-400">
        Reports by source, campaign, service, and staff: leads, bookings,
        conversion, revenue, response time, and cost per booking from monthly
        ad spend you enter in Settings.
      </p>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <p className="text-slate-400">Coming soon — charts will appear here once data flows in.</p>
      </div>
    </div>
  );
}
