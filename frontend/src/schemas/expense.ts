import { z } from 'zod';

export const expenseSchema = z.object({
  vehicleId: z.string().min(1, 'Selecione um veículo'),
  date: z.date({
    required_error: 'Selecione uma data',
  }),
  description: z.string().min(3, 'Descrição deve ter pelo menos 3 caracteres'),
  cost: z.coerce.number().min(0.01, 'Valor deve ser maior que zero'),
  category: z.enum(['toll', 'parking', 'insurance', 'tax', 'other'], {
    required_error: 'Selecione uma categoria',
  }),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;
