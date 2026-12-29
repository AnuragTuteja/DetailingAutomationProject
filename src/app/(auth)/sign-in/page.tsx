'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createDetailingFreaksClient } from '@/lib/amplify';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const backend = createDetailingFreaksClient();
      const { error: authError } = await backend.auth.signIn.email({
        email,
        password,
      });
      if (authError) {
        setError(authError.message || 'Sign in failed');
        return;
      }
      router.push('/staff/today');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold text-center">Welcome back</h1>
      <p className="text-center text-slate-400 text-sm">
        Sign in to Detailing Freaks
      </p>

      {error && (
        <div className="px-4 py-2 rounded bg-red-900/20 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-300">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-300">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 rounded bg-slate-800 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded bg-accent text-accent-foreground font-medium disabled:opacity-50"
      >
        {loading ? 'Signing in...' : 'Sign in'}
      </button>

      <p className="text-center text-sm text-slate-400">
        Don't have an account?{' '}
        <Link href="/auth/sign-up" className="text-accent hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
