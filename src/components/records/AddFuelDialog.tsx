import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { FuelRecord, Vehicle } from '@/types/fleet';

interface AddFuelDialogProps {
  vehicles: Vehicle[];
  onAdd: (record: Omit<FuelRecord, 'id'>) => void;
  preSelectedVehicleId?: string;
}

export function AddFuelDialog({ vehicles, onAdd, preSelectedVehicleId }: AddFuelDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<{
    vehicleId: string;
    date: string;
    liters: number;
    pricePerLiter: number;
    mileage: number;
    fuelType: 'gasoline' | 'diesel' | 'ethanol' | 'flex';
  }>({
    vehicleId: preSelectedVehicleId || '',
    date: new Date().toISOString().split('T')[0],
    liters: 0,
    pricePerLiter: 0,
    mileage: 0,
    fuelType: 'diesel',
  });

  const totalCost = formData.liters * formData.pricePerLiter;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      date: new Date(formData.date),
      totalCost,
    });
    setFormData({
      vehicleId: preSelectedVehicleId || '',
      date: new Date().toISOString().split('T')[0],
      liters: 0,
      pricePerLiter: 0,
      mileage: 0,
      fuelType: 'diesel',
    });
    setOpen(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Abastecimento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Abastecimento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!preSelectedVehicleId && (
            <div className="space-y-2">
              <Label htmlFor="vehicle">Veículo</Label>
              <Select
                value={formData.vehicleId}
                onValueChange={(value) => setFormData({ ...formData, vehicleId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um veículo" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((vehicle) => (
                    <SelectItem key={vehicle.id} value={vehicle.id}>
                      {vehicle.plate} - {vehicle.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Data</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fuelType">Tipo</Label>
              <Select
                value={formData.fuelType}
                onValueChange={(value: 'gasoline' | 'diesel' | 'ethanol' | 'flex') => 
                  setFormData({ ...formData, fuelType: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="diesel">Diesel</SelectItem>
                  <SelectItem value="gasoline">Gasolina</SelectItem>
                  <SelectItem value="ethanol">Etanol</SelectItem>
                  <SelectItem value="flex">Flex</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="liters">Litros</Label>
              <Input
                id="liters"
                type="number"
                step="0.01"
                min="0"
                value={formData.liters || ''}
                onChange={(e) => setFormData({ ...formData, liters: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Preço/Litro (R$)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.pricePerLiter || ''}
                onChange={(e) => setFormData({ ...formData, pricePerLiter: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mileage">Quilometragem Atual</Label>
            <Input
              id="mileage"
              type="number"
              min="0"
              value={formData.mileage || ''}
              onChange={(e) => setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })}
              required
            />
          </div>

          <div className="p-4 bg-fuel-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-2xl font-bold text-fuel">{formatCurrency(totalCost)}</p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!formData.vehicleId && !preSelectedVehicleId}>
              Registrar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
