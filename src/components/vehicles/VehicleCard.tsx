import { Link } from 'react-router-dom';
import { Truck, ChevronRight, Gauge, Calendar } from 'lucide-react';
import { Vehicle } from '@/types/fleet';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const statusConfig = {
    active: { label: 'Ativo', className: 'bg-fuel/10 text-fuel border-fuel/20' },
    maintenance: { label: 'Manutenção', className: 'bg-expense/10 text-expense border-expense/20' },
    inactive: { label: 'Inativo', className: 'bg-muted text-muted-foreground border-border' },
  };

  const status = statusConfig[vehicle.status];

  const formatMileage = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value) + ' km';
  };

  return (
    <Link
      to={`/vehicles/${vehicle.id}`}
      className="block stat-card hover:border-primary/30 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-primary/10">
            <Truck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{vehicle.plate}</h3>
            <p className="text-sm text-muted-foreground">
              {vehicle.brand} {vehicle.model}
            </p>
          </div>
        </div>
        <Badge variant="outline" className={cn('border', status.className)}>
          {status.label}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Gauge className="h-4 w-4" />
          <span>{formatMileage(vehicle.currentMileage)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{vehicle.year}</span>
        </div>
      </div>

      <div className="flex items-center justify-end mt-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-sm font-medium">Ver detalhes</span>
        <ChevronRight className="h-4 w-4 ml-1" />
      </div>
    </Link>
  );
}
