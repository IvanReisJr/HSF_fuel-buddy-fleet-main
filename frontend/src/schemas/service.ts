import { z } from "zod";

export const serviceSchema = z.object({
  vehicleId: z.string().min(1, "Selecione um veículo"),
  date: z.coerce.date({
    required_error: "Selecione uma data",
    invalid_type_error: "Data inválida",
  }),
  description: z.string().min(3, "Descrição muito curta"),
  cost: z.coerce.number().positive("Custo deve ser positivo"),
  mileage: z.coerce.number().min(0, "Quilometragem não pode ser negativa"),
  serviceType: z.enum(["preventive", "corrective", "inspection"], {
    required_error: "Selecione o tipo de serviço",
  }),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
