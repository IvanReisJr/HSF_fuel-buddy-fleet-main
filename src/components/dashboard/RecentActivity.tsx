import { Fuel, Wrench, Receipt } from 'lucide-react';
import { FuelRecord, ServiceRecord, ExpenseRecord, Vehicle } from '@/types/fleet';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface RecentActivityProps {
  fuelRecords: FuelRecord[];
  serviceRecords: ServiceRecord[];
  expenseRecords: ExpenseRecord[];
  vehicles: Vehicle[];
}

type ActivityItem = {
  id: string;
  type: 'fuel' | 'service' | 'expense';
  date: Date;
  description: string;
  cost: number;
  vehiclePlate: string;
};

export function RecentActivity({ fuelRecords, serviceRecords, expenseRecords, vehicles }: RecentActivityProps) {
  const getVehiclePlate = (vehicleId: string) => {
    return (vehicles || []).find(v => v.id === vehicleId)?.plate || 'N/A';
  };

  const activities: ActivityItem[] = [
    ...(fuelRecords || []).map(r => ({
      id: r.id,
      type: 'fuel' as const,
      date: r.date,
      description: `${r.liters}L de combustível`,
      cost: r.totalCost,
      vehiclePlate: getVehiclePlate(r.vehicleId),
    })),
    ...(serviceRecords || []).map(r => ({
      id: r.id,
      type: 'service' as const,
      date: r.date,
      description: r.description,
      cost: r.cost,
      vehiclePlate: getVehiclePlate(r.vehicleId),
    })),
    ...(expenseRecords || []).map(r => ({
      id: r.id,
      type: 'expense' as const,
      date: r.date,
      description: r.description,
      cost: r.cost,
      vehiclePlate: getVehiclePlate(r.vehicleId),
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 5);

  const getIcon = (type: string) => {
    switch (type) {
      case 'fuel':
        return <Fuel className="h-4 w-4" />;
      case 'service':
        return <Wrench className="h-4 w-4" />;
      case 'expense':
        return <Receipt className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getIconStyle = (type: string) => {
    switch (type) {
      case 'fuel':
        return 'bg-fuel/10 text-fuel';
      case 'service':
        return 'bg-service/10 text-service';
      case 'expense':
        return 'bg-expense/10 text-expense';
      default:
        return '';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (activities.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        Nenhuma atividade recente
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div
          key={`${activity.type}-${activity.id}`}
          className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
        >
          <div className={`p-2 rounded-lg ${getIconStyle(activity.type)}`}>
            {getIcon(activity.type)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {activity.description}
            </p>
            <p className="text-xs text-muted-foreground">
              {activity.vehiclePlate} • {format(activity.date, "dd MMM", { locale: ptBR })}
            </p>
          </div>
          <p className="text-sm font-semibold text-foreground">
            {formatCurrency(activity.cost)}
          </p>
        </div>
      ))}
    </div>
  );
}
