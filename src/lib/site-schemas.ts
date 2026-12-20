import { z } from "zod";

const phone = z
  .string()
  .trim()
  .transform((value) => value.replace(/\D/g, ""))
  .pipe(z.string().min(10, "Informe o WhatsApp com DDD").max(13));

const text = (max: number) => z.string().trim().min(1).max(max);

export const coverageSchema = z.object({
  name: text(120),
  phone,
  cep: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(z.string().length(8)),
  state: z.string().trim().length(2),
  city: text(120),
  neighborhood: text(120),
  street: text(160),
  number: text(20),
  complement: z.string().trim().max(120).default(""),
  trap: z.string().max(200).default(""),
});

export const contactSchema = z.object({
  name: text(120),
  phone,
  message: text(1500),
  trap: z.string().max(200).default(""),
});
