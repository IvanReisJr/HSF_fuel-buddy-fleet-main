import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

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
    fuel: 'bg-emerald-50/50 border-emerald-200',
    service: 'bg-orange-50/50 border-orange-200',
    expense: 'bg-red-50/50 border-red-200',
  };

  const iconStyles = {
    default: 'bg-primary/10 text-primary',
    fuel: 'bg-emerald-100 text-emerald-600',
    service: 'bg-orange-100 text-orange-600',
    expense: 'bg-red-100 text-red-600',
  };

  const trendStyles = {
    positive: 'bg-emerald-100 text-emerald-600',
    negative: 'bg-red-100 text-red-600',
  };

  return (
    <Card className={cn('animate-fade-in transition-all duration-200 hover:shadow-md', variantStyles[variant])}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={cn('p-3 rounded-xl', iconStyles[variant])}>
            {icon}
          </div>
          {trend && (
            <span className={cn(
              'text-xs font-medium px-2 py-1 rounded-full',
              trend.isPositive ? trendStyles.positive : trendStyles.negative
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
      </CardContent>
    </Card>
  );
}
