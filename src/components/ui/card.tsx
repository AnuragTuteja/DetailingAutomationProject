import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
  hover?: boolean;
}

export function Card({
  children,
  className,
  padding = 'md',
  bordered = true,
  hover = false,
}: CardProps) {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-7',
  };

  return (
    <div
      className={cn(
        'relative rounded-2xl bg-slate-900/50 backdrop-blur-sm border',
        bordered ? 'border-slate-800/50' : 'border-transparent',
        hover ? 'hover:border-accent/40 transition-colors duration-300' : '',
        paddingClasses[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('flex flex-col space-y-1.5 pb-3', className)}>{children}</div>
  );
}

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <h3 className={cn('text-lg font-semibold text-slate-100 tracking-tight', className)}>
      {children}
    </h3>
  );
}

interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

export function CardDescription({ children, className }: CardDescriptionProps) {
  return (
    <p className={cn('text-sm text-slate-400', className)}>{children}</p>
  );
}

export function CardContent({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <div className={cn('pt-1', className)}>{children}</div>;
}

export function CardFooter({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mt-4 flex items-center gap-3 pt-3 border-t border-slate-800/40', className)}>
      {children}
    </div>
  );
}
