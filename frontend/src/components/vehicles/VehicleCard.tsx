import { Link } from 'react-router-dom';
import { Truck, ChevronRight, Gauge, Calendar, Building2, Pencil, Trash2 } from 'lucide-react';
import { Vehicle } from '@/types/fleet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface VehicleCardProps {
  vehicle: Vehicle;
  onEdit?: (vehicle: Vehicle) => void;
  onDelete?: (vehicle: Vehicle) => void;
}

export function VehicleCard({ vehicle, onEdit, onDelete }: VehicleCardProps) {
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
    <div className="relative group">
      <Link
        to={`/vehicles/${vehicle.id}`}
        className="block stat-card hover:border-primary/30 h-full"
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
          {vehicle.sede_nome && (
            <div className="col-span-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="h-4 w-4" />
              <span>Sede: {vehicle.sede_nome}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end mt-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-sm font-medium">Ver detalhes</span>
          <ChevronRight className="h-4 w-4 ml-1" />
        </div>
      </Link>

      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        {onEdit && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 bg-background/80 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(vehicle);
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
        {onDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 bg-background/80 backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground"
                onClick={(e) => {
                  e.stopPropagation();
                  // preventDefault is handled by AlertDialogTrigger usually, but explicit is safer for Link wrapping
                  // However, clicking Trigger inside Link propagates.
                  // We need to stop propagation on the Button itself.
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent onClick={(e) => e.stopPropagation()}>
              <AlertDialogHeader>
                <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita. O veículo e todos os seus registros serão permanentemente excluídos.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancelar</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(vehicle);
                  }} 
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
