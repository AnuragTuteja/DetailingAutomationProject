import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className="flex items-center gap-3" prefetch={false}>
      <div className="relative w-10 h-10 rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shadow-lg shadow-amber-500/10">
        <Image
          src="/logo.jpg"
          alt="Detailing Freaks"
          width={120}
          height={120}
          priority
          className="w-full h-full object-cover"
        />
        <div className="absolute -right-1 -bottom-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950 animate-pulse" />
      </div>
      <div className="flex flex-col">
        <span className="text-accent font-bold tracking-tighter text-lg">Detailing Freaks</span>
        <span className="text-[10px] text-slate-500 uppercase tracking-widest">Car Detailing Studio</span>
      </div>
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <div className={cn('w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-accent font-bold text-lg', className)}>
      DF
    </div>
  );
}

