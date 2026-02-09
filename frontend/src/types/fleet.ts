export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  brand: string;
  year: number;
  currentMileage: number;
  status: 'active' | 'maintenance' | 'inactive';
  createdAt: Date;
  sede_nome?: string;
}

export interface FuelRecord {
  id: string;
  vehicleId: string;
  date: Date;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  mileage: number;
  fuelType: 'gasoline' | 'diesel' | 'ethanol' | 'flex';
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
  date: Date;
  description: string;
  cost: number;
  mileage: number;
  serviceType: 'preventive' | 'corrective' | 'inspection';
}

export interface ExpenseRecord {
  id: string;
  vehicleId: string;
  date: Date;
  description: string;
  cost: number;
  category: 'toll' | 'parking' | 'insurance' | 'tax' | 'other';
}

export interface MonthlyStats {
  month: string;
  fuelCost: number;
  serviceCost: number;
  expenseCost: number;
  totalCost: number;
}
