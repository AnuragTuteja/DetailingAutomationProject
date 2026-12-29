import Link from 'next/link';
import { Logo } from '@/components/layout/logo';

const tabs = [
  { href: '/today', label: 'Today', icon: '☀️' },
  { href: '/leads', label: 'Leads', icon: '📋' },
  { href: '/bookings', label: 'Bookings', icon: '📅' },
  { href: '/customers', label: 'Customers', icon: '👥' },
];

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0f17] text-slate-100 selection:bg-amber-500/30">
      <header className="border-b border-slate-900 bg-[#0a0f17]/80 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-4">
          <Logo />
          <div className="flex items-center gap-2">
            {tabs.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-900/50 text-slate-400 hover:bg-slate-800 hover:text-amber-400 border border-slate-800/50 transition-all duration-200"
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-4 lg:p-6">{children}</main>

      <nav className="border-t border-slate-900 bg-[#0a0f17] fixed bottom-0 left-0 right-0 z-30 backdrop-blur-lg">
        <div className="flex justify-around items-center px-6 py-3">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex flex-col items-center gap-2 px-3 py-2 rounded-2xl text-xs font-medium transition-all duration-200"
            >
              <span className="text-sm">{tab.icon}</span>
              <span>{tab.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
