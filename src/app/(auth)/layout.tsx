import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign in — Detailing Freaks',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-md space-y-6">{children}</div>
    </div>
  );
}
