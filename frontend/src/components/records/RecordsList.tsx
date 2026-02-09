import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Trash2, Fuel, Wrench, Receipt, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FuelRecord, ServiceRecord, ExpenseRecord, Vehicle } from '@/types/fleet';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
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
} from "@/components/ui/alert-dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const ITEMS_PER_PAGE = 5;

interface RecordsListProps {
  type: 'fuel' | 'service' | 'expense';
  records: (FuelRecord | ServiceRecord | ExpenseRecord)[];
  vehicles?: Vehicle[];
  showVehicle?: boolean;
  onDelete: (id: string) => void;
  onEdit?: (record: any) => void;
}

export function RecordsList({ type, records, vehicles, showVehicle = true, onDelete, onEdit }: RecordsListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(records.length / ITEMS_PER_PAGE);

  // Adjust current page if items are deleted and page becomes empty
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentRecords = records.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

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
        return 'bg-emerald-100 text-emerald-600';
      case 'service':
        return 'bg-orange-100 text-orange-600';
      case 'expense':
        return 'bg-red-100 text-red-600';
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
        preventive: { label: 'Preventivo', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
        corrective: { label: 'Corretivo', className: 'bg-red-100 text-red-700 border-red-200' },
        inspection: { label: 'Inspeção', className: 'bg-orange-100 text-orange-700 border-orange-200' },
      };
      const config = serviceTypes[record.serviceType];
      return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
    }
    if ('category' in record) {
      const categories = {
        toll: { label: 'Pedágio', className: 'bg-amber-100 text-amber-700 border-amber-200' },
        parking: { label: 'Estacionamento', className: 'bg-blue-100 text-blue-700 border-blue-200' },
        insurance: { label: 'Seguro', className: 'bg-purple-100 text-purple-700 border-purple-200' },
        tax: { label: 'Impostos', className: 'bg-rose-100 text-rose-700 border-rose-200' },
        other: { label: 'Outros', className: 'bg-slate-100 text-slate-700 border-slate-200' },
      };
      const config = categories[record.category];
      return <Badge variant="outline" className={config.className}>{config.label}</Badge>;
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
      {currentRecords.map((record) => (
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
          <div className="flex items-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-primary"
              onClick={() => onEdit(record)}
            >
              <Pencil className="h-4 w-4" />
              </Button>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. O registro será permanentemente excluído.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(record.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      ))}

      {totalPages > 1 && (
        <Pagination className="pt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious 
                href="#" 
                onClick={(e) => handlePageChange(currentPage - 1, e)}
                className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <PaginationItem key={page}>
                <PaginationLink 
                  href="#" 
                  isActive={page === currentPage}
                  onClick={(e) => handlePageChange(page, e)}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext 
                href="#" 
                onClick={(e) => handlePageChange(currentPage + 1, e)}
                className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
