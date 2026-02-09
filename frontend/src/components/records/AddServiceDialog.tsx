import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Plus, Loader2, Pencil } from 'lucide-react';
import { Vehicle, ServiceRecord } from '@/types/fleet';
import { useToast } from '@/components/ui/use-toast';
import { serviceSchema, ServiceFormValues } from '@/schemas/service';
import { Textarea } from '@/components/ui/textarea';

interface AddServiceDialogProps {
  vehicles: Vehicle[];
  onAdd?: (record: ServiceFormValues) => Promise<any>;
  onUpdate?: (id: string, record: ServiceFormValues) => Promise<any>;
  preSelectedVehicleId?: string;
  initialData?: ServiceRecord;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddServiceDialog({ vehicles, onAdd, onUpdate, preSelectedVehicleId, initialData, trigger, open: controlledOpen, onOpenChange: setControlledOpen }: AddServiceDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = setControlledOpen ?? setInternalOpen;

  const { toast } = useToast();
  const isEditing = !!initialData;

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      vehicleId: preSelectedVehicleId || '',
      date: new Date(),
      description: '',
      cost: 0,
      mileage: 0,
      serviceType: 'preventive',
    },
  });

  useEffect(() => {
    if (initialData) {
        form.reset({
            vehicleId: initialData.vehicleId,
            date: initialData.date instanceof Date ? initialData.date : new Date(initialData.date),
            description: initialData.description,
            cost: initialData.cost,
            mileage: initialData.mileage,
            serviceType: initialData.serviceType,
        });
    } else {
        form.reset({
            vehicleId: preSelectedVehicleId || '',
            date: new Date(),
            description: '',
            cost: 0,
            mileage: 0,
            serviceType: 'preventive',
        });
    }
  }, [initialData, preSelectedVehicleId, form, open]);

  const onSubmit = async (data: ServiceFormValues) => {
    try {
      if (isEditing && onUpdate && initialData) {
        await onUpdate(initialData.id, data);
        toast({
            title: "Sucesso",
            description: "Serviço atualizado com sucesso.",
        });
      } else if (onAdd) {
        await onAdd(data);
        toast({
            title: "Sucesso",
            description: "Serviço registrado com sucesso.",
        });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: isEditing ? "Falha ao atualizar serviço." : "Falha ao registrar serviço.",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? trigger : (
            <Button variant="outline" className="gap-2 transition-all duration-200 hover:bg-primary/10 hover:text-primary border-primary/20">
            <Plus className="h-4 w-4" />
            Serviço
            </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Serviço' : 'Registrar Serviço'}</DialogTitle>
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
                name="serviceType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="preventive">Preventiva</SelectItem>
                        <SelectItem value="corrective">Corretiva</SelectItem>
                        <SelectItem value="inspection">Inspeção</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Troca de óleo, filtro..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custo</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
            </div>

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
