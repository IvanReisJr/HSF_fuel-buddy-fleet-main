import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { useFleetData } from '@/hooks/useFleetData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RecordsList } from '@/components/records/RecordsList';
import { AddFuelDialog } from '@/components/records/AddFuelDialog';
import { AddServiceDialog } from '@/components/records/AddServiceDialog';
import { AddExpenseDialog } from '@/components/records/AddExpenseDialog';
import { ArrowLeft, Truck, Gauge, Calendar, Trash2, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateVehicleReport } from '@/lib/pdf-generator';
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
import { FuelRecord, ServiceRecord, ExpenseRecord } from '@/types/fleet';

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    vehicles,
    getVehicleRecords,
    addFuelRecord,
    addServiceRecord,
    addExpenseRecord,
    updateFuelRecord,
    updateServiceRecord,
    updateExpenseRecord,
    deleteFuelRecord,
    deleteServiceRecord,
    deleteExpenseRecord,
    deleteVehicle,
    isLoading,
  } = useFleetData();

  const [editingFuel, setEditingFuel] = useState<FuelRecord | null>(null);
  const [editingService, setEditingService] = useState<ServiceRecord | null>(null);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);

  const vehicle = vehicles.find(v => String(v.id) === id);
  const records = id ? getVehicleRecords(id) : { fuel: [], services: [], expenses: [] };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </Layout>
    );
  }

  if (!vehicle) {
    return (
      <Layout>
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Veículo não encontrado</h2>
          <Button variant="outline" onClick={() => navigate('/vehicles')}>
            Voltar para veículos
          </Button>
        </div>
      </Layout>
    );
  }

  const statusConfig = {
    active: { label: 'Ativo', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    maintenance: { label: 'Manutenção', className: 'bg-red-100 text-red-700 border-red-200' },
    inactive: { label: 'Inativo', className: 'bg-muted text-muted-foreground border-border' },
  };

  const status = statusConfig[vehicle.status];

  const totalFuelCost = records.fuel.reduce((sum, r) => sum + r.totalCost, 0);
  const totalServiceCost = records.services.reduce((sum, r) => sum + r.cost, 0);
  const totalExpenseCost = records.expenses.reduce((sum, r) => sum + r.cost, 0);
  const totalCost = totalFuelCost + totalServiceCost + totalExpenseCost;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleGeneratePDF = () => {
    if (!vehicle) return;
    
    const allDates = [
      ...records.fuel.map(r => new Date(r.date).getTime()),
      ...records.services.map(r => new Date(r.date).getTime())
    ].sort((a, b) => a - b);

    let period = "Sem registros";
    if (allDates.length > 0) {
      const start = new Date(allDates[0]).toLocaleDateString('pt-BR');
      const end = new Date(allDates[allDates.length - 1]).toLocaleDateString('pt-BR');
      period = `${start} a ${end}`;
    }

    generateVehicleReport(vehicle, records.fuel, records.services, period);
  };

  const handleDelete = () => {
    deleteVehicle(vehicle.id);
    navigate('/vehicles');
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="gap-2" onClick={() => navigate('/vehicles')}>
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-xl bg-primary/10">
                <Truck className="h-8 w-8 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-bold text-foreground">{vehicle.plate}</h1>
                  <Badge variant="outline" className={cn('border', status.className)}>
                    {status.label}
                  </Badge>
                </div>
                <p className="text-muted-foreground">{vehicle.brand} {vehicle.model}</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <AddFuelDialog vehicles={vehicles} onAdd={addFuelRecord} preSelectedVehicleId={vehicle.id} />
            <AddServiceDialog vehicles={vehicles} onAdd={addServiceRecord} preSelectedVehicleId={vehicle.id} />
            
            <Button variant="outline" className="gap-2" onClick={handleGeneratePDF}>
              <FileText className="h-4 w-4" />
              Relatório
            </Button>
            
            <div className="w-px h-8 bg-border mx-2 hidden sm:block" />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. O veículo e todos os seus registros serão permanentemente excluídos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Vehicle Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="stat-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Gauge className="h-4 w-4" />
              <span className="text-xs">Quilometragem</span>
            </div>
            <p className="text-lg font-bold">{vehicle.currentMileage.toLocaleString('pt-BR')} km</p>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar className="h-4 w-4" />
              <span className="text-xs">Ano</span>
            </div>
            <p className="text-lg font-bold">{vehicle.year}</p>
          </div>
          <div className="stat-card col-span-2">
            <p className="text-xs text-muted-foreground mb-1">Custo Total Acumulado</p>
            <p className="text-lg font-bold">{formatCurrency(totalCost)}</p>
            <div className="flex gap-4 mt-2 text-xs">
              <span className="text-emerald-600">Combustível: {formatCurrency(totalFuelCost)}</span>
              <span className="text-orange-600">Serviços: {formatCurrency(totalServiceCost)}</span>
              <span className="text-red-600">Despesas: {formatCurrency(totalExpenseCost)}</span>
            </div>
          </div>
        </div>

        {/* Edit Dialogs */}
        <AddFuelDialog 
          vehicles={vehicles}
          initialData={editingFuel || undefined}
          onUpdate={updateFuelRecord}
          open={!!editingFuel}
          onOpenChange={(open) => !open && setEditingFuel(null)}
          trigger={<span className="hidden" />}
        />
        <AddServiceDialog 
          vehicles={vehicles}
          initialData={editingService || undefined}
          onUpdate={updateServiceRecord}
          open={!!editingService}
          onOpenChange={(open) => !open && setEditingService(null)}
          trigger={<span className="hidden" />}
        />
        <AddExpenseDialog 
          vehicles={vehicles}
          initialData={editingExpense || undefined}
          onUpdate={updateExpenseRecord}
          open={!!editingExpense}
          onOpenChange={(open) => !open && setEditingExpense(null)}
          trigger={<span className="hidden" />}
        />

        {/* Records Tabs */}
        <Tabs defaultValue="fuel" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="fuel">Combustível ({records.fuel.length})</TabsTrigger>
            <TabsTrigger value="services">Serviços ({records.services.length})</TabsTrigger>
            <TabsTrigger value="expenses">Despesas ({records.expenses.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="fuel" className="space-y-4">
            <RecordsList
              type="fuel"
              records={records.fuel.sort((a, b) => b.date.getTime() - a.date.getTime())}
              showVehicle={false}
              onDelete={deleteFuelRecord}
              onEdit={setEditingFuel}
            />
          </TabsContent>

          <TabsContent value="services" className="space-y-4">
            <RecordsList
              type="service"
              records={records.services.sort((a, b) => b.date.getTime() - a.date.getTime())}
              showVehicle={false}
              onDelete={deleteServiceRecord}
              onEdit={setEditingService}
            />
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            <RecordsList
              type="expense"
              records={records.expenses.sort((a, b) => b.date.getTime() - a.date.getTime())}
              showVehicle={false}
              onDelete={deleteExpenseRecord}
              onEdit={setEditingExpense}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
