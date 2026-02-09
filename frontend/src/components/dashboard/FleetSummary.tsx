import { Vehicle, FuelRecord, ServiceRecord, ExpenseRecord } from '@/types/fleet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { calculateVehicleConsumption } from '@/lib/fleetUtils';

interface FleetSummaryProps {
  vehicles: Vehicle[];
  fuelRecords: FuelRecord[];
  serviceRecords: ServiceRecord[];
  expenseRecords: ExpenseRecord[];
  allFuelRecords?: FuelRecord[];
}

export function FleetSummary({ vehicles, fuelRecords, serviceRecords, expenseRecords, allFuelRecords }: FleetSummaryProps) {
  const getVehicleTotalCost = (vehicleId: string) => {
    const fuelCost = fuelRecords
      .filter(r => r.vehicleId === vehicleId)
      .reduce((sum, r) => sum + r.totalCost, 0);
    const serviceCost = serviceRecords
      .filter(r => r.vehicleId === vehicleId)
      .reduce((sum, r) => sum + r.cost, 0);
    const expenseCost = expenseRecords
      .filter(r => r.vehicleId === vehicleId)
      .reduce((sum, r) => sum + r.cost, 0);
    return fuelCost + serviceCost + expenseCost;
  };

  const getAverageConsumption = (vehicleId: string) => {
    // Use allFuelRecords if available for a more accurate lifetime/long-term average,
    // otherwise fallback to the current filtered records (which might be too few)
    const recordsToUse = allFuelRecords || fuelRecords;
    const avg = calculateVehicleConsumption(vehicleId, recordsToUse);
    return avg > 0 ? `${avg.toFixed(2)} km/L` : '-';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle>Resumo da Frota</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Veículo</TableHead>
              <TableHead>Sede</TableHead>
              <TableHead className="text-right">Média</TableHead>
              <TableHead className="text-right">Km Atual</TableHead>
              <TableHead className="text-right">Total Gasto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell className="font-medium">
                  {vehicle.model} ({vehicle.plate})
                </TableCell>
                <TableCell>{vehicle.sede_nome || 'N/A'}</TableCell>
                <TableCell className="text-right">
                  {getAverageConsumption(vehicle.id)}
                </TableCell>
                <TableCell className="text-right">
                  {vehicle.currentMileage.toLocaleString('pt-BR')} km
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(getVehicleTotalCost(vehicle.id))}
                </TableCell>
              </TableRow>
            ))}
            {vehicles.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                        Nenhum veículo encontrado.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
