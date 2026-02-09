import { z } from "zod";

export const fuelSchema = z.object({
  vehicleId: z.string().min(1, "Selecione um veículo"),
  date: z.coerce.date({
    required_error: "Selecione uma data",
    invalid_type_error: "Data inválida",
  }),
  liters: z.coerce.number().positive("Quantidade deve ser positiva"),
  pricePerLiter: z.coerce.number().positive("Preço deve ser positivo"),
  mileage: z.coerce.number().min(0, "Quilometragem não pode ser negativa"),
  fuelType: z.enum(["gasoline", "diesel", "ethanol", "flex"], {
    required_error: "Selecione o tipo de combustível",
  }),
});

export type FuelFormValues = z.infer<typeof fuelSchema>;
