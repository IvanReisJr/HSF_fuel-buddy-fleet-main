import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Trash2, Fuel, Wrench, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FuelRecord, ServiceRecord, ExpenseRecord, Vehicle } from '@/types/fleet';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface RecordsListProps {
  type: 'fuel' | 'service' | 'expense';
  records: (FuelRecord | ServiceRecord | ExpenseRecord)[];
  vehicles?: Vehicle[];
  showVehicle?: boolean;
  onDelete: (id: string) => void;
}

export function RecordsList({ type, records, vehicles, showVehicle = true, onDelete }: RecordsListProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getVehiclePlate = (vehicleId: string) => {
    return vehicles?.find(v => v.id === vehicleId)?.plate || 'N/A';
  };

  const getIcon = () => {
    switch (type) {
      case 'fuel':
        return <Fuel className="h-4 w-4" />;
      case 'service':
        return <Wrench className="h-4 w-4" />;
      case 'expense':
        return <Receipt className="h-4 w-4" />;
    }
  };

  const getIconStyle = () => {
    switch (type) {
      case 'fuel':
        return 'bg-fuel/10 text-fuel';
      case 'service':
        return 'bg-service/10 text-service';
      case 'expense':
        return 'bg-expense/10 text-expense';
    }
  };

  const getCost = (record: FuelRecord | ServiceRecord | ExpenseRecord) => {
    if ('totalCost' in record) return record.totalCost;
    return record.cost;
  };

  const getDescription = (record: FuelRecord | ServiceRecord | ExpenseRecord) => {
    if ('liters' in record) {
      const fuelTypes = {
        diesel: 'Diesel',
        gasoline: 'Gasolina',
        ethanol: 'Etanol',
        flex: 'Flex',
      };
      return `${record.liters}L de ${fuelTypes[record.fuelType]}`;
    }
    return record.description;
  };

  const getBadge = (record: FuelRecord | ServiceRecord | ExpenseRecord) => {
    if ('serviceType' in record) {
      const serviceTypes = {
        preventive: { label: 'Preventivo', className: 'bg-fuel/10 text-fuel' },
        corrective: { label: 'Corretivo', className: 'bg-expense/10 text-expense' },
        inspection: { label: 'Inspeção', className: 'bg-service/10 text-service' },
      };
      const config = serviceTypes[record.serviceType];
      return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
    }
    if ('category' in record) {
      const categories = {
        toll: 'Pedágio',
        parking: 'Estacionamento',
        insurance: 'Seguro',
        tax: 'Impostos',
        other: 'Outros',
      };
      return <Badge variant="secondary">{categories[record.category]}</Badge>;
    }
    return null;
  };

  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <div className={cn('mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-3', getIconStyle())}>
          {getIcon()}
        </div>
        <p>Nenhum registro encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {records.map((record) => (
        <div
          key={record.id}
          className="flex items-center gap-4 p-4 bg-card rounded-lg border border-border hover:border-border/80 transition-colors"
        >
          <div className={cn('p-2.5 rounded-lg', getIconStyle())}>
            {getIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm font-medium text-foreground truncate">
                {getDescription(record)}
              </p>
              {getBadge(record)}
            </div>
            <p className="text-xs text-muted-foreground">
              {showVehicle && `${getVehiclePlate(record.vehicleId)} • `}
              {format(record.date, "dd 'de' MMMM", { locale: ptBR })}
              {'mileage' in record && record.mileage > 0 && ` • ${record.mileage.toLocaleString('pt-BR')} km`}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-foreground">{formatCurrency(getCost(record))}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(record.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
