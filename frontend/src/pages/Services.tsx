import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { RecordsList } from '@/components/records/RecordsList';
import { AddServiceDialog } from '@/components/records/AddServiceDialog';
import { useFleetData } from '@/hooks/useFleetData';
import { Wrench } from 'lucide-react';
import { ServiceRecord } from '@/types/fleet';

export default function ServicesPage() {
  const { vehicles, serviceRecords, addServiceRecord, updateServiceRecord, deleteServiceRecord, isLoading } = useFleetData();
  const [editingRecord, setEditingRecord] = useState<ServiceRecord | null>(null);

  const sortedRecords = [...serviceRecords].sort((a, b) => b.date.getTime() - a.date.getTime());
  const totalCost = serviceRecords.reduce((sum, r) => sum + r.cost, 0);

  const preventiveCount = serviceRecords.filter(r => r.serviceType === 'preventive').length;
  const correctiveCount = serviceRecords.filter(r => r.serviceType === 'corrective').length;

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
            <h1 className="text-2xl font-bold text-foreground">Serviços</h1>
            <p className="text-muted-foreground">{serviceRecords.length} serviços registrados</p>
          </div>
          <AddServiceDialog vehicles={vehicles} onAdd={addServiceRecord} />
        </div>

        {/* Edit Dialog */}
        {editingRecord && (
          <AddServiceDialog 
            vehicles={vehicles}
            initialData={editingRecord}
            onUpdate={updateServiceRecord}
            open={true}
            onOpenChange={(open) => !open && setEditingRecord(null)}
            trigger={<span className="hidden" />}
          />
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="stat-card bg-orange-50 border-orange-200">
            <p className="text-sm text-muted-foreground mb-1">Total Gasto</p>
            <p className="text-2xl font-bold text-orange-600">{formatCurrency(totalCost)}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground mb-1">Preventivos</p>
            <p className="text-2xl font-bold text-emerald-600">{preventiveCount}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground mb-1">Corretivos</p>
            <p className="text-2xl font-bold text-red-600">{correctiveCount}</p>
          </div>
        </div>

        {/* Records */}
        {serviceRecords.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mb-4">
              <Wrench className="h-8 w-8 text-orange-600" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Nenhum serviço registrado</h3>
            <p className="text-muted-foreground mb-4">Comece registrando o primeiro serviço.</p>
            <AddServiceDialog vehicles={vehicles} onAdd={addServiceRecord} />
          </div>
        ) : (
          <RecordsList
            type="service"
            records={sortedRecords}
            vehicles={vehicles}
            onDelete={deleteServiceRecord}
            onEdit={setEditingRecord}
          />
        )}
      </div>
    </Layout>
  );
}
