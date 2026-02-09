import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Vehicle, FuelRecord, ServiceRecord, ExpenseRecord } from '@/types/fleet';

export const useFleetData = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fuelRecords, setFuelRecords] = useState<FuelRecord[]>([]);
  const [serviceRecords, setServiceRecords] = useState<ServiceRecord[]>([]);
  const [expenseRecords, setExpenseRecords] = useState<ExpenseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [vRes, fRes, sRes, eRes] = await Promise.all([
        api.get('/vehicles/'),
        api.get('/fuel/'),
        api.get('/services/'),
        api.get('/expenses/'),
      ]);

      setVehicles((vRes.data || []).map((v: any) => ({
          id: v.id.toString(),
          plate: v.plate,
          model: v.model,
          brand: v.brand,
          year: v.year,
          currentMileage: v.current_mileage,
          status: v.status,
          createdAt: new Date(v.created_at),
          sede_nome: v.sede_nome
      })));
      
      setFuelRecords((fRes.data || []).map((f: any) => ({
          id: f.id.toString(),
          vehicleId: f.vehicle.toString(),
          date: new Date(f.date),
          liters: parseFloat(f.liters),
          pricePerLiter: parseFloat(f.price_per_liter),
          totalCost: parseFloat(f.total_cost),
          mileage: f.mileage,
          fuelType: f.fuel_type
      })));

      setServiceRecords((sRes.data || []).map((s: any) => ({
          id: s.id.toString(),
          vehicleId: s.vehicle.toString(),
          date: new Date(s.date),
          description: s.description,
          cost: parseFloat(s.cost),
          mileage: s.mileage,
          serviceType: s.service_type
      })));

      setExpenseRecords((eRes.data || []).map((e: any) => ({
          id: e.id.toString(),
          vehicleId: e.vehicle.toString(),
          date: new Date(e.date),
          description: e.description,
          cost: parseFloat(e.cost),
          category: e.category
      })));

    } catch (error) {
      console.error('Error fetching fleet data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getMonthlyStats = (year: number, month: number) => {
    // We compare against UTC date parts because backend dates (YYYY-MM-DD) are parsed as UTC
    const isInRange = (date: Date) => {
      return date.getUTCMonth() === month && date.getUTCFullYear() === year;
    };

    const monthlyFuel = (fuelRecords || []).filter(r => isInRange(r.date));
    const monthlyServices = (serviceRecords || []).filter(r => isInRange(r.date));
    const monthlyExpenses = (expenseRecords || []).filter(r => isInRange(r.date));

    const fuelCost = monthlyFuel.reduce((acc, curr) => acc + curr.totalCost, 0);
    const serviceCost = monthlyServices.reduce((acc, curr) => acc + curr.cost, 0);
    const expenseCost = monthlyExpenses.reduce((acc, curr) => acc + curr.cost, 0);

    return {
      month: new Date(year, month).toLocaleString('default', { month: 'long' }),
      fuelCost,
      serviceCost,
      expenseCost,
      totalCost: fuelCost + serviceCost + expenseCost,
      fuelRecords: monthlyFuel,
      serviceRecords: monthlyServices,
      expenseRecords: monthlyExpenses,
    };
  };

  const addVehicle = async (data: Omit<Vehicle, 'id' | 'createdAt'>) => {
    try {
      const payload = {
        plate: data.plate,
        brand: data.brand,
        model: data.model,
        year: data.year,
        current_mileage: data.currentMileage,
        status: data.status,
      };

      const response = await api.post('/vehicles/', payload);

      const newVehicle: Vehicle = {
        id: response.data.id.toString(),
        plate: response.data.plate,
        model: response.data.model,
        brand: response.data.brand,
        year: response.data.year,
        currentMileage: response.data.current_mileage,
        status: response.data.status,
        createdAt: new Date(response.data.created_at),
        sede_nome: response.data.sede_nome,
      };

      setVehicles((prev) => [...prev, newVehicle]);
      await fetchData();
      return newVehicle;
    } catch (error) {
      console.error('Error adding vehicle:', error);
      throw error;
    }
  };

  const addFuelRecord = async (data: any) => {
    try {
      const payload = {
        vehicle: data.vehicleId,
        date: data.date.toISOString().split('T')[0],
        liters: data.liters,
        price_per_liter: data.pricePerLiter,
        total_cost: data.liters * data.pricePerLiter,
        mileage: data.mileage,
        fuel_type: data.fuelType,
      };

      const response = await api.post('/fuel/', payload);

      const newRecord: FuelRecord = {
        id: response.data.id.toString(),
        vehicleId: response.data.vehicle.toString(),
        date: new Date(response.data.date),
        liters: parseFloat(response.data.liters),
        pricePerLiter: parseFloat(response.data.price_per_liter),
        totalCost: parseFloat(response.data.total_cost),
        mileage: response.data.mileage,
        fuelType: response.data.fuel_type,
      };

      setFuelRecords((prev) => [...prev, newRecord]);
      await fetchData();
      return newRecord;
    } catch (error) {
      console.error('Error adding fuel record:', error);
      throw error;
    }
  };

  const addServiceRecord = async (data: any) => {
    try {
      const payload = {
        vehicle: data.vehicleId,
        date: data.date.toISOString().split('T')[0],
        description: data.description,
        cost: data.cost,
        mileage: data.mileage,
        service_type: data.serviceType,
      };

      const response = await api.post('/services/', payload);

      const newRecord: ServiceRecord = {
        id: response.data.id.toString(),
        vehicleId: response.data.vehicle.toString(),
        date: new Date(response.data.date),
        description: response.data.description,
        cost: parseFloat(response.data.cost),
        mileage: response.data.mileage,
        serviceType: response.data.service_type,
      };

      setServiceRecords((prev) => [...prev, newRecord]);
      await fetchData();
      return newRecord;
    } catch (error) {
      console.error('Error adding service record:', error);
      throw error;
    }
  };

  const generateDemoData = async () => {
    try {
      await api.post('/vehicles/generate_demo_data/');
      await fetchData();
    } catch (error) {
      console.error('Error generating demo data:', error);
      throw error;
    }
  };

  const addExpenseRecord = async (data: any) => {
    try {
      const payload = {
        vehicle: data.vehicleId,
        date: data.date.toISOString().split('T')[0],
        description: data.description,
        cost: data.cost,
        category: data.category,
      };

      const response = await api.post('/expenses/', payload);

      const newRecord: ExpenseRecord = {
        id: response.data.id.toString(),
        vehicleId: response.data.vehicle.toString(),
        date: new Date(response.data.date),
        description: response.data.description,
        cost: parseFloat(response.data.cost),
        category: response.data.category,
      };

      setExpenseRecords((prev) => [...prev, newRecord]);
      await fetchData();
      return newRecord;
    } catch (error) {
      console.error('Error adding expense record:', error);
      throw error;
    }
  };

  const deleteVehicle = async (id: string) => {
    try {
      await api.delete(`/vehicles/${id}/`);
      setVehicles(prev => prev.filter(v => v.id !== id));
      // Also remove related records locally to avoid refetching
      setFuelRecords(prev => prev.filter(r => r.vehicleId !== id));
      setServiceRecords(prev => prev.filter(r => r.vehicleId !== id));
      setExpenseRecords(prev => prev.filter(r => r.vehicleId !== id));
      await fetchData();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      throw error;
    }
  };

  const updateVehicle = async (id: string, data: Partial<Vehicle>) => {
    try {
        const payload: any = { ...data };
        // Map camelCase to snake_case for Django
        if (data.currentMileage) payload.current_mileage = data.currentMileage;
        
        const response = await api.patch(`/vehicles/${id}/`, payload);
        
        const updatedVehicle: Vehicle = {
            id: response.data.id.toString(),
            plate: response.data.plate,
            model: response.data.model,
            brand: response.data.brand,
            year: response.data.year,
            currentMileage: response.data.current_mileage,
            status: response.data.status,
            createdAt: new Date(response.data.created_at),
            sede_nome: response.data.sede_nome
        };

        setVehicles(prev => prev.map(v => v.id === id ? updatedVehicle : v));
        await fetchData();
        return updatedVehicle;
    } catch (error) {
        console.error('Error updating vehicle:', error);
        throw error;
    }
  };

  const deleteFuelRecord = async (id: string) => {
    try {
      await api.delete(`/fuel/${id}/`);
      setFuelRecords(prev => prev.filter(r => r.id !== id));
      await fetchData();
    } catch (error) {
      console.error('Error deleting fuel record:', error);
      throw error;
    }
  };

  const updateFuelRecord = async (id: string, data: any) => {
      try {
        const payload = {
            vehicle: data.vehicleId,
            date: data.date instanceof Date ? data.date.toISOString().split('T')[0] : data.date,
            liters: data.liters,
            price_per_liter: data.pricePerLiter,
            total_cost: data.liters * data.pricePerLiter,
            mileage: data.mileage,
            fuel_type: data.fuelType,
        };
        
        const response = await api.patch(`/fuel/${id}/`, payload);
        
        const updatedRecord: FuelRecord = {
            id: response.data.id.toString(),
            vehicleId: response.data.vehicle.toString(),
            date: new Date(response.data.date),
            liters: parseFloat(response.data.liters),
            pricePerLiter: parseFloat(response.data.price_per_liter),
            totalCost: parseFloat(response.data.total_cost),
            mileage: response.data.mileage,
            fuelType: response.data.fuel_type,
        };

        setFuelRecords(prev => prev.map(r => r.id === id ? updatedRecord : r));
        await fetchData();
        return updatedRecord;
      } catch (error) {
          console.error('Error updating fuel record:', error);
          throw error;
      }
  };

  const deleteServiceRecord = async (id: string) => {
    try {
      await api.delete(`/services/${id}/`);
      setServiceRecords(prev => prev.filter(r => r.id !== id));
      await fetchData();
    } catch (error) {
      console.error('Error deleting service record:', error);
      throw error;
    }
  };

  const updateServiceRecord = async (id: string, data: any) => {
      try {
        const payload = {
            vehicle: data.vehicleId,
            date: data.date instanceof Date ? data.date.toISOString().split('T')[0] : data.date,
            description: data.description,
            cost: data.cost,
            mileage: data.mileage,
            service_type: data.serviceType,
        };

        const response = await api.patch(`/services/${id}/`, payload);

        const updatedRecord: ServiceRecord = {
            id: response.data.id.toString(),
            vehicleId: response.data.vehicle.toString(),
            date: new Date(response.data.date),
            description: response.data.description,
            cost: parseFloat(response.data.cost),
            mileage: response.data.mileage,
            serviceType: response.data.service_type,
        };

        setServiceRecords(prev => prev.map(r => r.id === id ? updatedRecord : r));
        await fetchData();
        return updatedRecord;
      } catch (error) {
          console.error('Error updating service record:', error);
          throw error;
      }
  };

  const deleteExpenseRecord = async (id: string) => {
    try {
      await api.delete(`/expenses/${id}/`);
      setExpenseRecords(prev => prev.filter(r => r.id !== id));
      await fetchData();
    } catch (error) {
      console.error('Error deleting expense record:', error);
      throw error;
    }
  };

  const updateExpenseRecord = async (id: string, data: any) => {
      try {
        const payload = {
            vehicle: data.vehicleId,
            date: data.date instanceof Date ? data.date.toISOString().split('T')[0] : data.date,
            description: data.description,
            cost: data.cost,
            category: data.category,
        };

        const response = await api.patch(`/expenses/${id}/`, payload);

        const updatedRecord: ExpenseRecord = {
            id: response.data.id.toString(),
            vehicleId: response.data.vehicle.toString(),
            date: new Date(response.data.date),
            description: response.data.description,
            cost: parseFloat(response.data.cost),
            category: response.data.category,
        };

        setExpenseRecords(prev => prev.map(r => r.id === id ? updatedRecord : r));
        await fetchData();
        return updatedRecord;
      } catch (error) {
          console.error('Error updating expense record:', error);
          throw error;
      }
  };

  const getVehicleRecords = (vehicleId: string) => {
    return {
      fuel: fuelRecords.filter(r => r.vehicleId === vehicleId),
      services: serviceRecords.filter(r => r.vehicleId === vehicleId),
      expenses: expenseRecords.filter(r => r.vehicleId === vehicleId),
    };
  };

  return {
    addVehicle,
    addFuelRecord,
    addServiceRecord,
    addExpenseRecord,
    generateDemoData,
    updateVehicle,
    updateFuelRecord,
    updateServiceRecord,
    updateExpenseRecord,
    deleteVehicle,
    deleteFuelRecord,
    deleteServiceRecord,
    deleteExpenseRecord,
    getVehicleRecords,
    vehicles,
    fuelRecords,
    serviceRecords,
    expenseRecords,
    getMonthlyStats,
    isLoading,
    refresh: fetchData,
  };
};
