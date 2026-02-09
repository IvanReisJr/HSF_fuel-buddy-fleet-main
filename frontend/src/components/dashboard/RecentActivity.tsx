import { Fuel, Wrench, Receipt } from 'lucide-react';
import { FuelRecord, ServiceRecord, ExpenseRecord, Vehicle } from '@/types/fleet';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ScrollArea } from '@/components/ui/scroll-area';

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
  vehicleModel: string;
  sede: string;
};

export function RecentActivity({ fuelRecords, serviceRecords, expenseRecords, vehicles }: RecentActivityProps) {
  const getVehicleInfo = (vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    return {
      plate: vehicle?.plate || 'N/A',
      model: vehicle?.model || 'Desconhecido',
      sede: vehicle?.sede_nome || 'Sem Sede'
    };
  };

  const activities: ActivityItem[] = [
    ...fuelRecords.map(r => {
      const info = getVehicleInfo(r.vehicleId);
      return {
        id: r.id,
        type: 'fuel' as const,
        date: r.date,
        description: `${r.liters}L de combustível`,
        cost: r.totalCost,
        vehiclePlate: info.plate,
        vehicleModel: info.model,
        sede: info.sede,
      };
    }),
    ...serviceRecords.map(r => {
      const info = getVehicleInfo(r.vehicleId);
      return {
        id: r.id,
        type: 'service' as const,
        date: r.date,
        description: r.description,
        cost: r.cost,
        vehiclePlate: info.plate,
        vehicleModel: info.model,
        sede: info.sede,
      };
    }),
    ...(expenseRecords || []).map(r => {
      const info = getVehicleInfo(r.vehicleId);
      return {
        id: r.id,
        type: 'expense' as const,
        date: r.date,
        description: r.description,
        cost: r.cost,
        vehiclePlate: info.plate,
        vehicleModel: info.model,
        sede: info.sede,
      };
    }),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 50); // Increased limit for scroll view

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
        return 'bg-emerald-100 text-emerald-600';
      case 'service':
        return 'bg-orange-100 text-orange-600';
      case 'expense':
        return 'bg-red-100 text-red-600';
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
    <ScrollArea className="h-[280px] pr-4">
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
                {activity.vehicleModel} ({activity.vehiclePlate}) • {activity.sede} • {format(activity.date, "dd MMM", { locale: ptBR })}
              </p>
            </div>
            <p className="text-sm font-semibold text-foreground">
              {formatCurrency(activity.cost)}
            </p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
