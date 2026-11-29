import { z } from "zod";
import { isValidSlug } from "@/lib/slug";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama terlalu pendek").max(60, "Nama terlalu panjang"),
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(10, "Password minimal 10 karakter").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi").max(128),
});

export const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
});

export const resetSchema = z.object({
  token: z.string().min(10).max(200),
  password: z.string().min(10, "Password minimal 10 karakter").max(128),
  code: z.string().max(32).optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
});

export const twoFactorSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Kode harus 6 angka"),
});

export const priceSchema = z.object({
  marketId: z.string().min(4).max(60),
  productId: z.string().min(4).max(60),
  price: z.number().int().min(100, "Harga terlalu kecil").max(100_000_000, "Harga terlalu besar"),
  unit: z.string().trim().min(2).max(40),
  note: z.string().trim().max(240).optional().nullable(),
});

export const moderationSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().trim().max(240).optional().nullable(),
});

export const catalogSchema = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().max(20).optional(),
  market: z.string().max(80).optional(),
  sort: z.enum(["termurah", "termahal", "terbaru", "terpopuler"]).optional(),
});

export function validateSlugInput(value: string) {
  return isValidSlug(value);
}

export type PriceInput = z.infer<typeof priceSchema>;
