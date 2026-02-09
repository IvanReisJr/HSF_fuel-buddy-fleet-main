import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  variant?: 'default' | 'fuel' | 'service' | 'expense';
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export function StatCard({ title, value, subtitle, icon, variant = 'default', trend }: StatCardProps) {
  const variantStyles = {
    default: 'bg-card',
    fuel: 'bg-fuel-muted border-fuel/20',
    service: 'bg-service-muted border-service/20',
    expense: 'bg-expense-muted border-expense/20',
  };

  const iconStyles = {
    default: 'bg-primary/10 text-primary',
    fuel: 'bg-fuel/10 text-fuel',
    service: 'bg-service/10 text-service',
    expense: 'bg-expense/10 text-expense',
  };

  return (
    <div className={cn('stat-card animate-fade-in', variantStyles[variant])}>
      <div className="flex items-start justify-between mb-4">
        <div className={cn('p-3 rounded-xl', iconStyles[variant])}>
          {icon}
        </div>
        {trend && (
          <span className={cn(
            'text-xs font-medium px-2 py-1 rounded-full',
            trend.isPositive ? 'bg-fuel/10 text-fuel' : 'bg-expense/10 text-expense'
          )}>
            {trend.isPositive ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
    </div>
  );
}
