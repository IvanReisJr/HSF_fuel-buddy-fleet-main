import { Layout } from '@/components/layout/Layout';
import { RecordsList } from '@/components/records/RecordsList';
import { AddFuelDialog } from '@/components/records/AddFuelDialog';
import { useFleetData } from '@/hooks/useFleetData';
import { Fuel } from 'lucide-react';

export default function FuelPage() {
  const { vehicles, fuelRecords, addFuelRecord, deleteFuelRecord, isLoading } = useFleetData();

  const sortedRecords = [...fuelRecords].sort((a, b) => b.date.getTime() - a.date.getTime());
  const totalCost = fuelRecords.reduce((sum, r) => sum + r.totalCost, 0);
  const totalLiters = fuelRecords.reduce((sum, r) => sum + r.liters, 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Combustível</h1>
            <p className="text-muted-foreground">{fuelRecords.length} abastecimentos registrados</p>
          </div>
          <AddFuelDialog vehicles={vehicles} onAdd={addFuelRecord} />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="stat-card bg-fuel-muted border-fuel/20">
            <p className="text-sm text-muted-foreground mb-1">Total Gasto</p>
            <p className="text-2xl font-bold text-fuel">{formatCurrency(totalCost)}</p>
          </div>
          <div className="stat-card bg-fuel-muted border-fuel/20">
            <p className="text-sm text-muted-foreground mb-1">Total Litros</p>
            <p className="text-2xl font-bold text-fuel">{totalLiters.toLocaleString('pt-BR')} L</p>
          </div>
        </div>

        {/* Records */}
        {fuelRecords.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 rounded-full bg-fuel/10 flex items-center justify-center mb-4">
              <Fuel className="h-8 w-8 text-fuel" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Nenhum abastecimento registrado</h3>
            <p className="text-muted-foreground mb-4">Comece registrando o primeiro abastecimento.</p>
            <AddFuelDialog vehicles={vehicles} onAdd={addFuelRecord} />
          </div>
        ) : (
          <RecordsList
            type="fuel"
            records={sortedRecords}
            vehicles={vehicles}
            onDelete={deleteFuelRecord}
          />
        )}
      </div>
    </Layout>
  );
}
