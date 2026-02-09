import { FuelRecord, ServiceRecord, ExpenseRecord, Vehicle } from '@/types/fleet';

export const calculateVehicleConsumption = (
  vehicleId: string,
  fuelRecords: FuelRecord[]
): number => {
  // Filter records for this vehicle and sort by date/mileage
  const records = fuelRecords
    .filter(r => r.vehicleId === vehicleId)
    .sort((a, b) => a.date.getTime() - b.date.getTime() || a.mileage - b.mileage);

  if (records.length < 2) return 0;

  let totalDeltaKm = 0;
  let totalLiters = 0;

  // Calculate consumption based on intervals
  // Formula: (Current KM - Previous KM) / Liters
  // We sum up deltas and liters for a weighted average
  for (let i = 1; i < records.length; i++) {
    const current = records[i];
    const previous = records[i - 1];
    
    const deltaKm = current.mileage - previous.mileage;
    
    // Sanity check: delta should be positive and reasonable
    if (deltaKm > 0) {
      totalDeltaKm += deltaKm;
      totalLiters += current.liters;
    }
  }

  if (totalLiters === 0) return 0;

  return totalDeltaKm / totalLiters;
};

export const calculateVehicleCPK = (
  vehicleId: string,
  fuelRecords: FuelRecord[],
  serviceRecords: ServiceRecord[],
  expenseRecords: ExpenseRecord[]
): number => {
  const fuel = fuelRecords.filter(r => r.vehicleId === vehicleId);
  const service = serviceRecords.filter(r => r.vehicleId === vehicleId);
  const expense = expenseRecords.filter(r => r.vehicleId === vehicleId);

  const totalCost = 
    fuel.reduce((sum, r) => sum + r.totalCost, 0) +
    service.reduce((sum, r) => sum + r.cost, 0) +
    expense.reduce((sum, r) => sum + r.cost, 0);

  // Calculate total distance (Max - Min mileage)
  const mileages = [
    ...fuel.map(r => r.mileage),
    ...service.map(r => r.mileage)
  ].filter(m => m >= 0);

  if (mileages.length < 2) return 0;

  const min = Math.min(...mileages);
  const max = Math.max(...mileages);
  const distance = max - min;

  if (distance === 0) return 0;

  return totalCost / distance;
};

export const calculateVehicleTotalCost = (
  vehicleId: string,
  fuelRecords: FuelRecord[],
  serviceRecords: ServiceRecord[],
  expenseRecords: ExpenseRecord[]
): number => {
  const fuel = fuelRecords.filter(r => r.vehicleId === vehicleId).reduce((sum, r) => sum + r.totalCost, 0);
  const service = serviceRecords.filter(r => r.vehicleId === vehicleId).reduce((sum, r) => sum + r.cost, 0);
  const expense = expenseRecords.filter(r => r.vehicleId === vehicleId).reduce((sum, r) => sum + r.cost, 0);
  return fuel + service + expense;
};

export const calculateFleetCPK = (
  fuelRecords: FuelRecord[],
  serviceRecords: ServiceRecord[],
  expenseRecords: ExpenseRecord[],
  period?: { month: number; year: number }
): number => {
  // Filter by period if provided
  const isInPeriod = (date: Date) => {
    if (!period) return true;
    return date.getUTCMonth() === period.month && date.getUTCFullYear() === period.year;
  };

  const filteredFuel = fuelRecords.filter(r => isInPeriod(r.date));
  const filteredServices = serviceRecords.filter(r => isInPeriod(r.date));
  const filteredExpenses = expenseRecords.filter(r => isInPeriod(r.date));

  // Total Cost
  const totalCost = 
    filteredFuel.reduce((acc, r) => acc + r.totalCost, 0) +
    filteredServices.reduce((acc, r) => acc + r.cost, 0) +
    filteredExpenses.reduce((acc, r) => acc + r.cost, 0);

  // Total Distance
  // Estimate distance by looking at min/max mileage for each vehicle in the period
  const vehicleIds = new Set([
    ...filteredFuel.map(r => r.vehicleId),
    ...filteredServices.map(r => r.vehicleId)
  ]);

  let totalDistance = 0;

  vehicleIds.forEach(vId => {
    const vFuel = filteredFuel.filter(r => r.vehicleId === vId);
    const vService = filteredServices.filter(r => r.vehicleId === vId);
    
    // Collect all mileages for this vehicle in this period
    const mileages = [
      ...vFuel.map(r => r.mileage),
      ...vService.map(r => r.mileage)
    ].filter(m => m >= 0);

    if (mileages.length > 1) {
      const min = Math.min(...mileages);
      const max = Math.max(...mileages);
      totalDistance += (max - min);
    }
  });

  if (totalDistance === 0) return 0;

  return totalCost / totalDistance;
};

export const getLast4MonthsStats = (
  fuelRecords: FuelRecord[],
  serviceRecords: ServiceRecord[],
  expenseRecords: ExpenseRecord[],
  referenceDate?: { month: number; year: number }
) => {
  // Use provided reference date or default to today
  const baseDate = referenceDate 
    ? new Date(referenceDate.year, referenceDate.month, 1) 
    : new Date();
    
  const result = [];

  for (let i = 3; i >= 0; i--) {
    // Create date for the month we want to calculate
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
    const month = d.getMonth();
    const year = d.getFullYear();
    // Short month name (Jan, Fev, etc)
    const monthName = d.toLocaleString('pt-BR', { month: 'short' });
    // Capitalize first letter
    const formattedName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const isInMonth = (date: Date) => date.getUTCMonth() === month && date.getUTCFullYear() === year;

    const fuel = fuelRecords.filter(r => isInMonth(r.date)).reduce((sum, r) => sum + r.totalCost, 0);
    const service = serviceRecords.filter(r => isInMonth(r.date)).reduce((sum, r) => sum + r.cost, 0);
    const expense = expenseRecords.filter(r => isInMonth(r.date)).reduce((sum, r) => sum + r.cost, 0);

    result.push({
      name: formattedName,
      total: fuel + service + expense,
      fuel,
      service,
      expense
    });
  }

  return result;
};
