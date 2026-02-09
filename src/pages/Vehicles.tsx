import { Layout } from '@/components/layout/Layout';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { AddVehicleDialog } from '@/components/vehicles/AddVehicleDialog';
import { useFleetData } from '@/hooks/useFleetData';
import { Truck } from 'lucide-react';

export default function Vehicles() {
  const { vehicles, addVehicle, isLoading } = useFleetData();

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
            <h1 className="text-2xl font-bold text-foreground">Veículos</h1>
            <p className="text-muted-foreground">{vehicles.length} veículos cadastrados</p>
          </div>
          <AddVehicleDialog onAdd={addVehicle} />
        </div>

        {vehicles.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Truck className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Nenhum veículo cadastrado</h3>
            <p className="text-muted-foreground mb-4">Comece adicionando o primeiro veículo da sua frota.</p>
            <AddVehicleDialog onAdd={addVehicle} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
