import { z } from "zod";

export const vehicleSchema = z.object({
  plate: z
    .string()
    .min(7, "A placa deve ter 7 ou 8 caracteres")
    .max(8, "A placa deve ter 7 ou 8 caracteres")
    .toUpperCase(),
  brand: z.string().min(2, "Marca é obrigatória"),
  model: z.string().min(2, "Modelo é obrigatório"),
  year: z.coerce
    .number()
    .min(1900, "Ano inválido")
    .max(new Date().getFullYear() + 1, "Ano futuro inválido"),
  currentMileage: z.coerce.number().min(0, "Quilometragem deve ser positiva"),
  status: z.enum(["active", "maintenance", "inactive"], {
    required_error: "Selecione um status",
  }),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
