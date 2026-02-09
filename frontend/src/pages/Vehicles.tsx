import { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { AddVehicleDialog } from '@/components/vehicles/AddVehicleDialog';
import { useFleetData } from '@/hooks/useFleetData';
import { Truck, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Vehicle } from '@/types/fleet';
import { calculateVehicleConsumption, calculateVehicleTotalCost, calculateVehicleCPK } from '@/lib/fleetUtils';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const ITEMS_PER_PAGE = 9;

export default function Vehicles() {
  const { 
    vehicles, 
    addVehicle, 
    updateVehicle, 
    deleteVehicle, 
    isLoading,
    fuelRecords,
    serviceRecords,
    expenseRecords
  } = useFleetData();
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when vehicles change (e.g. search/filter if implemented later)
  // useEffect(() => setCurrentPage(1), [vehicles.length]);

  const totalPages = Math.ceil(vehicles.length / ITEMS_PER_PAGE);

  // Adjust current page if items are deleted and page becomes empty
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentVehicles = vehicles.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (page: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleExport = () => {
    if (!vehicles || vehicles.length === 0) return;

    // Define CSV headers
    const headers = [
      'Placa', 
      'Marca', 
      'Modelo', 
      'Ano', 
      'Km Atual', 
      'Status', 
      'Sede', 
      'Criado em',
      'Média (km/L)',
      'Custo Total',
      'Custo por KM (R$/km)'
    ];
    
    // Map vehicle data to CSV rows
    const rows = vehicles.map(v => {
      const avgConsumption = calculateVehicleConsumption(v.id, fuelRecords || []);
      const totalCost = calculateVehicleTotalCost(
        v.id, 
        fuelRecords || [], 
        serviceRecords || [], 
        expenseRecords || []
      );
      const cpk = calculateVehicleCPK(
        v.id, 
        fuelRecords || [], 
        serviceRecords || [], 
        expenseRecords || []
      );

      return [
        v.plate,
        v.brand,
        v.model,
        v.year,
        v.currentMileage,
        v.status === 'active' ? 'Ativo' : v.status === 'maintenance' ? 'Manutenção' : 'Inativo',
        v.sede_nome || 'N/A',
        v.createdAt.toLocaleDateString('pt-BR'),
        avgConsumption > 0 ? avgConsumption.toFixed(2).replace('.', ',') : '-',
        totalCost.toFixed(2).replace('.', ','),
        cpk > 0 ? cpk.toFixed(2).replace('.', ',') : '-'
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(field => `"${field}"`).join(';'))
    ].join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `frota_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            <h1 className="text-2xl font-bold text-foreground">Veículos</h1>
            <p className="text-muted-foreground">{vehicles.length} veículos cadastrados</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport} disabled={vehicles.length === 0}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <AddVehicleDialog onAdd={addVehicle} />
          </div>
        </div>

        {/* Edit Dialog */}
        {editingVehicle && (
          <AddVehicleDialog 
            initialData={editingVehicle}
            onUpdate={updateVehicle}
            open={true}
            onOpenChange={(open) => !open && setEditingVehicle(null)}
            trigger={<span className="hidden" />}
          />
        )}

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
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentVehicles.map((vehicle) => (
                <VehicleCard 
                  key={vehicle.id} 
                  vehicle={vehicle} 
                  onEdit={setEditingVehicle}
                  onDelete={(v) => deleteVehicle(v.id)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination className="mt-8">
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
          </>
        )}
      </div>
    </Layout>
  );
}
