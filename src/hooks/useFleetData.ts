import { useState, useEffect } from 'react';
import { Vehicle, FuelRecord, ServiceRecord, ExpenseRecord } from '@/types/fleet';

const STORAGE_KEYS = {
  vehicles: 'fleet_vehicles',
  fuelRecords: 'fleet_fuel_records',
  serviceRecords: 'fleet_service_records',
  expenseRecords: 'fleet_expense_records',
};

// Demo data
const demoVehicles: Vehicle[] = [
  {
    id: '1',
    plate: 'ABC-1234',
    model: 'Sprinter',
    brand: 'Mercedes-Benz',
    year: 2022,
    currentMileage: 45000,
    status: 'active',
    createdAt: new Date('2022-01-15'),
  },
  {
    id: '2',
    plate: 'XYZ-5678',
    model: 'Ducato',
    brand: 'Fiat',
    year: 2021,
    currentMileage: 62000,
    status: 'active',
    createdAt: new Date('2021-06-20'),
  },
  {
    id: '3',
    plate: 'DEF-9012',
    model: 'Daily',
    brand: 'Iveco',
    year: 2023,
    currentMileage: 28000,
    status: 'maintenance',
    createdAt: new Date('2023-03-10'),
  },
];

const demoFuelRecords: FuelRecord[] = [
  { id: '1', vehicleId: '1', date: new Date('2024-01-05'), liters: 80, pricePerLiter: 5.89, totalCost: 471.20, mileage: 43500, fuelType: 'diesel' },
  { id: '2', vehicleId: '1', date: new Date('2024-01-12'), liters: 75, pricePerLiter: 5.92, totalCost: 444.00, mileage: 44200, fuelType: 'diesel' },
  { id: '3', vehicleId: '2', date: new Date('2024-01-08'), liters: 65, pricePerLiter: 5.85, totalCost: 380.25, mileage: 61000, fuelType: 'diesel' },
  { id: '4', vehicleId: '1', date: new Date('2024-01-20'), liters: 82, pricePerLiter: 5.95, totalCost: 487.90, mileage: 45000, fuelType: 'diesel' },
  { id: '5', vehicleId: '3', date: new Date('2024-01-15'), liters: 55, pricePerLiter: 5.88, totalCost: 323.40, mileage: 27500, fuelType: 'diesel' },
];

const demoServiceRecords: ServiceRecord[] = [
  { id: '1', vehicleId: '1', date: new Date('2024-01-10'), description: 'Troca de óleo e filtros', cost: 450, mileage: 44000, serviceType: 'preventive' },
  { id: '2', vehicleId: '2', date: new Date('2024-01-18'), description: 'Revisão de freios', cost: 820, mileage: 61500, serviceType: 'corrective' },
  { id: '3', vehicleId: '3', date: new Date('2024-01-22'), description: 'Troca de pneus', cost: 2400, mileage: 28000, serviceType: 'preventive' },
];

const demoExpenseRecords: ExpenseRecord[] = [
  { id: '1', vehicleId: '1', date: new Date('2024-01-05'), description: 'Pedágio - Via Dutra', cost: 45.50, category: 'toll' },
  { id: '2', vehicleId: '1', date: new Date('2024-01-12'), description: 'Estacionamento SP', cost: 35.00, category: 'parking' },
  { id: '3', vehicleId: '2', date: new Date('2024-01-08'), description: 'Seguro anual', cost: 3500, category: 'insurance' },
  { id: '4', vehicleId: '3', date: new Date('2024-01-20'), description: 'IPVA 2024', cost: 1800, category: 'tax' },
];

export function useFleetData() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fuelRecords, setFuelRecords] = useState<FuelRecord[]>([]);
  const [serviceRecords, setServiceRecords] = useState<ServiceRecord[]>([]);
  const [expenseRecords, setExpenseRecords] = useState<ExpenseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const storedVehicles = localStorage.getItem(STORAGE_KEYS.vehicles);
      const storedFuel = localStorage.getItem(STORAGE_KEYS.fuelRecords);
      const storedServices = localStorage.getItem(STORAGE_KEYS.serviceRecords);
      const storedExpenses = localStorage.getItem(STORAGE_KEYS.expenseRecords);

      if (!storedVehicles) {
        // Initialize with demo data
        setVehicles(demoVehicles);
        setFuelRecords(demoFuelRecords);
        setServiceRecords(demoServiceRecords);
        setExpenseRecords(demoExpenseRecords);
        
        localStorage.setItem(STORAGE_KEYS.vehicles, JSON.stringify(demoVehicles));
        localStorage.setItem(STORAGE_KEYS.fuelRecords, JSON.stringify(demoFuelRecords));
        localStorage.setItem(STORAGE_KEYS.serviceRecords, JSON.stringify(demoServiceRecords));
        localStorage.setItem(STORAGE_KEYS.expenseRecords, JSON.stringify(demoExpenseRecords));
      } else {
        setVehicles((JSON.parse(storedVehicles) || []).map((v: Vehicle) => ({ ...v, createdAt: new Date(v.createdAt) })));
        setFuelRecords((JSON.parse(storedFuel || '[]') || []).map((r: FuelRecord) => ({ ...r, date: new Date(r.date) })));
        setServiceRecords((JSON.parse(storedServices || '[]') || []).map((r: ServiceRecord) => ({ ...r, date: new Date(r.date) })));
        setExpenseRecords((JSON.parse(storedExpenses || '[]') || []).map((r: ExpenseRecord) => ({ ...r, date: new Date(r.date) })));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setIsLoading(false);
  };

  const saveVehicles = (newVehicles: Vehicle[]) => {
    setVehicles(newVehicles);
    localStorage.setItem(STORAGE_KEYS.vehicles, JSON.stringify(newVehicles));
  };

  const saveFuelRecords = (newRecords: FuelRecord[]) => {
    setFuelRecords(newRecords);
    localStorage.setItem(STORAGE_KEYS.fuelRecords, JSON.stringify(newRecords));
  };

  const saveServiceRecords = (newRecords: ServiceRecord[]) => {
    setServiceRecords(newRecords);
    localStorage.setItem(STORAGE_KEYS.serviceRecords, JSON.stringify(newRecords));
  };

  const saveExpenseRecords = (newRecords: ExpenseRecord[]) => {
    setExpenseRecords(newRecords);
    localStorage.setItem(STORAGE_KEYS.expenseRecords, JSON.stringify(newRecords));
  };

  // Vehicle operations
  const addVehicle = (vehicle: Omit<Vehicle, 'id' | 'createdAt'>) => {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    saveVehicles([...vehicles, newVehicle]);
    return newVehicle;
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    saveVehicles(vehicles.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const deleteVehicle = (id: string) => {
    saveVehicles(vehicles.filter(v => v.id !== id));
    saveFuelRecords(fuelRecords.filter(r => r.vehicleId !== id));
    saveServiceRecords(serviceRecords.filter(r => r.vehicleId !== id));
    saveExpenseRecords(expenseRecords.filter(r => r.vehicleId !== id));
  };

  // Fuel operations
  const addFuelRecord = (record: Omit<FuelRecord, 'id'>) => {
    const newRecord: FuelRecord = { ...record, id: Date.now().toString() };
    saveFuelRecords([...fuelRecords, newRecord]);
    // Update vehicle mileage
    if (record.mileage) {
      updateVehicle(record.vehicleId, { currentMileage: record.mileage });
    }
    return newRecord;
  };

  const deleteFuelRecord = (id: string) => {
    saveFuelRecords(fuelRecords.filter(r => r.id !== id));
  };

  // Service operations
  const addServiceRecord = (record: Omit<ServiceRecord, 'id'>) => {
    const newRecord: ServiceRecord = { ...record, id: Date.now().toString() };
    saveServiceRecords([...serviceRecords, newRecord]);
    if (record.mileage) {
      updateVehicle(record.vehicleId, { currentMileage: record.mileage });
    }
    return newRecord;
  };

  const deleteServiceRecord = (id: string) => {
    saveServiceRecords(serviceRecords.filter(r => r.id !== id));
  };

  // Expense operations
  const addExpenseRecord = (record: Omit<ExpenseRecord, 'id'>) => {
    const newRecord: ExpenseRecord = { ...record, id: Date.now().toString() };
    saveExpenseRecords([...expenseRecords, newRecord]);
    return newRecord;
  };

  const deleteExpenseRecord = (id: string) => {
    saveExpenseRecords(expenseRecords.filter(r => r.id !== id));
  };

  // Stats
  const getMonthlyStats = (year: number, month: number) => {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);

    const monthFuel = (fuelRecords || []).filter(r => r.date >= startDate && r.date <= endDate);
    const monthServices = (serviceRecords || []).filter(r => r.date >= startDate && r.date <= endDate);
    const monthExpenses = (expenseRecords || []).filter(r => r.date >= startDate && r.date <= endDate);

    return {
      fuelCost: monthFuel.reduce((sum, r) => sum + r.totalCost, 0),
      serviceCost: monthServices.reduce((sum, r) => sum + r.cost, 0),
      expenseCost: monthExpenses.reduce((sum, r) => sum + r.cost, 0),
      fuelRecords: monthFuel,
      serviceRecords: monthServices,
      expenseRecords: monthExpenses,
    };
  };

  const getVehicleRecords = (vehicleId: string) => {
    return {
      fuel: fuelRecords.filter(r => r.vehicleId === vehicleId),
      services: serviceRecords.filter(r => r.vehicleId === vehicleId),
      expenses: expenseRecords.filter(r => r.vehicleId === vehicleId),
    };
  };

  return {
    vehicles,
    fuelRecords,
    serviceRecords,
    expenseRecords,
    isLoading,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    addFuelRecord,
    deleteFuelRecord,
    addServiceRecord,
    deleteServiceRecord,
    addExpenseRecord,
    deleteExpenseRecord,
    getMonthlyStats,
    getVehicleRecords,
  };
}
