import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { useFleetData } from '@/hooks/useFleetData';
import { AddFuelDialog } from '@/components/records/AddFuelDialog';
import { AddServiceDialog } from '@/components/records/AddServiceDialog';
import { Fuel, Wrench, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DriverHome() {
  const { user } = useAuth();
  const { vehicles, addFuelRecord, addServiceRecord, isLoading } = useFleetData();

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
      <div className="space-y-8 animate-fade-in max-w-4xl mx-auto py-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Bem-vindo, {user?.username}
          </h1>
          {user?.sede_nome && (
            <p className="text-muted-foreground">
              Sede: {user.sede_nome}
            </p>
          )}
          <p className="text-muted-foreground">
            Lançamento Rápido de Atividades
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="p-6 rounded-xl border border-border bg-card hover:bg-accent/50 transition-colors flex flex-col items-center text-center gap-4 shadow-sm">
            <div className="p-4 rounded-full bg-fuel/10 text-fuel mb-2">
              <Fuel className="h-10 w-10" />
            </div>
            <h2 className="text-xl font-semibold">Novo Abastecimento</h2>
            <p className="text-muted-foreground text-sm mb-4">
              Registre um novo abastecimento para um veículo da sua sede.
            </p>
            <AddFuelDialog 
              vehicles={vehicles} 
              onAdd={addFuelRecord} 
              trigger={
                <Button size="lg" className="w-full gap-2 bg-fuel hover:bg-fuel/90">
                  <Fuel className="h-5 w-5" />
                  Registrar Abastecimento
                </Button>
              }
            />
          </div>

          <div className="p-6 rounded-xl border border-border bg-card hover:bg-accent/50 transition-colors flex flex-col items-center text-center gap-4 shadow-sm">
            <div className="p-4 rounded-full bg-primary/10 text-primary mb-2">
              <Wrench className="h-10 w-10" />
            </div>
            <h2 className="text-xl font-semibold">Novo Serviço</h2>
            <p className="text-muted-foreground text-sm mb-4">
              Registre uma manutenção preventiva ou corretiva.
            </p>
            <AddServiceDialog 
              vehicles={vehicles} 
              onAdd={addServiceRecord}
              trigger={
                <Button size="lg" className="w-full gap-2">
                  <Wrench className="h-5 w-5" />
                  Registrar Serviço
                </Button>
              }
            />
          </div>
        </div>

        <div className="mt-12">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Veículos Disponíveis na Sede
            </h3>
            {vehicles.length === 0 ? (
                <div className="text-center p-8 border border-dashed rounded-lg text-muted-foreground">
                    Nenhum veículo encontrado para sua sede.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vehicles.map(vehicle => (
                        <div key={vehicle.id} className="p-4 border rounded-lg bg-card flex items-center gap-3">
                             <div className="p-2 rounded-lg bg-secondary">
                                <Truck className="h-5 w-5 text-foreground" />
                             </div>
                             <div>
                                <p className="font-medium">{vehicle.plate}</p>
                                <p className="text-xs text-muted-foreground">{vehicle.model}</p>
                             </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </Layout>
  );
}
