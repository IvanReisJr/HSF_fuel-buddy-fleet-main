import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Plus, Loader2, Pencil } from 'lucide-react';
import { Vehicle, FuelRecord } from '@/types/fleet';
import { useToast } from '@/components/ui/use-toast';
import { fuelSchema, FuelFormValues } from '@/schemas/fuel';

interface AddFuelDialogProps {
  vehicles: Vehicle[];
  onAdd?: (record: FuelFormValues) => Promise<any>;
  onUpdate?: (id: string, record: FuelFormValues) => Promise<any>;
  preSelectedVehicleId?: string;
  initialData?: FuelRecord;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddFuelDialog({ vehicles, onAdd, onUpdate, preSelectedVehicleId, initialData, trigger, open: controlledOpen, onOpenChange: setControlledOpen }: AddFuelDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = setControlledOpen ?? setInternalOpen;

  const { toast } = useToast();
  const isEditing = !!initialData;

  const form = useForm<FuelFormValues>({
    resolver: zodResolver(fuelSchema),
    defaultValues: {
      vehicleId: preSelectedVehicleId || '',
      date: new Date(),
      liters: 0,
      pricePerLiter: 0,
      mileage: 0,
      fuelType: 'gasoline',
    },
  });

  useEffect(() => {
    if (initialData) {
        form.reset({
            vehicleId: initialData.vehicleId,
            date: initialData.date instanceof Date ? initialData.date : new Date(initialData.date),
            liters: initialData.liters,
            pricePerLiter: initialData.pricePerLiter,
            mileage: initialData.mileage,
            fuelType: initialData.fuelType,
        });
    } else {
        form.reset({
            vehicleId: preSelectedVehicleId || '',
            date: new Date(),
            liters: 0,
            pricePerLiter: 0,
            mileage: 0,
            fuelType: 'gasoline',
        });
    }
  }, [initialData, preSelectedVehicleId, form, open]);

  const onSubmit = async (data: FuelFormValues) => {
    try {
      if (isEditing && onUpdate && initialData) {
        await onUpdate(initialData.id, data);
        toast({
            title: "Sucesso",
            description: "Abastecimento atualizado com sucesso.",
        });
      } else if (onAdd) {
        await onAdd(data);
        toast({
            title: "Sucesso",
            description: "Abastecimento registrado com sucesso.",
        });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: isEditing ? "Falha ao atualizar abastecimento." : "Falha ao registrar abastecimento.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? trigger : (
            <Button variant="outline" className="gap-2 transition-all duration-200 hover:bg-primary/10 hover:text-primary border-primary/20">
            <Plus className="h-4 w-4" />
            Abastecimento
            </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Abastecimento' : 'Registrar Abastecimento'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!preSelectedVehicleId && (
              <FormField
                control={form.control}
                name="vehicleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Veículo</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um veículo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vehicles.map((vehicle) => (
                          <SelectItem key={vehicle.id} value={vehicle.id}>
                            {vehicle.plate} - {vehicle.model}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        max={new Date().toISOString().split('T')[0]} 
                        {...field}
                        value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : ''}
                        onChange={(e) => field.onChange(e.target.valueAsDate)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fuelType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Combustível</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="gasoline">Gasolina</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="ethanol">Etanol</SelectItem>
                        <SelectItem value="flex">Flex</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="liters"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Litros</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pricePerLiter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço/L</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="mileage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quilometragem</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
