import type { ProductCategory } from "@prisma/client";

export const categoryLabels: Record<ProductCategory, string> = {
  POKOK: "Bahan pokok",
  SAYUR: "Sayur & bumbu",
  PROTEIN: "Protein",
  BUMBU: "Bumbu",
  BUAH: "Buah",
};

export const categoryOrder: ProductCategory[] = ["POKOK", "SAYUR", "PROTEIN", "BUMBU", "BUAH"];

export const submissionLabels = {
  PENDING: "Menunggu tinjauan",
  APPROVED: "Terverifikasi",
  REJECTED: "Ditolak",
} as const;
