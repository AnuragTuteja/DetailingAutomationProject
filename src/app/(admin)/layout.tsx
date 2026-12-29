import Link from 'next/link';

const nav = [
  { href: '/overview', label: 'Overview', icon: '📊' },
  { href: '/reports', label: 'Reports', icon: '📈' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
  { href: '/users', label: 'Users & Roles', icon: '👥' },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <aside className="w-64 border-r border-slate-800 bg-slate-900 flex-shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <span className="text-accent font-bold">DD</span>
            <span className="font-bold text-lg tracking-tight">Detailing Freaks</span>
          </div>
          <nav className="space-y-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition hover:bg-slate-800"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="border-b border-slate-800 bg-slate-900/80 sticky top-0 z-20 backdrop-blur">
          <div className="flex items-center justify-between px-8 py-4">
            <h1 className="text-lg font-bold">Admin</h1>
            <div className="flex items-center gap-3">
            <Link
              href="/today"
              className="px-4 py-2 rounded bg-slate-800 text-xs font-medium hover:bg-slate-700 transition"
            >
              Staff View
            </Link>
          </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-8">{children}</main>
      </div>
    </div>
  );
}
