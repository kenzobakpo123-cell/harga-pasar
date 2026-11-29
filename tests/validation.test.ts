import { describe, expect, it } from "vitest";
import { isValidSlug } from "@/lib/slug";
import { catalogSchema, moderationSchema, priceSchema } from "@/lib/validation";

describe("validasi input", () => {
  it("menerima harga wajar", () => {
    const result = priceSchema.safeParse({
      marketId: "market-1",
      productId: "product-1",
      price: 18000,
      unit: "per kg",
      note: "Harga pagi",
    });
    expect(result.success).toBe(true);
  });

  it("menolak harga di luar batas", () => {
    const base = {
      marketId: "market-1",
      productId: "product-1",
      unit: "per kg",
    };
    expect(priceSchema.safeParse({ ...base, price: 50 }).success).toBe(false);
    expect(priceSchema.safeParse({ ...base, price: 100_000_001 }).success).toBe(false);
    expect(priceSchema.safeParse({ ...base, price: 18_000.5 }).success).toBe(false);
  });

  it("membatasi keputusan moderasi", () => {
    expect(moderationSchema.safeParse({ decision: "APPROVED" }).success).toBe(true);
    expect(moderationSchema.safeParse({ decision: "LANJUT" }).success).toBe(false);
  });

  it("mengenal filter katalog", () => {
    expect(catalogSchema.safeParse({ q: "cabai", sort: "termurah" }).success).toBe(true);
    expect(catalogSchema.safeParse({ sort: "acak" }).success).toBe(false);
  });

  it("memvalidasi slug", () => {
    expect(isValidSlug("beras-merah")).toBe(true);
    expect(isValidSlug("Beras Merah")).toBe(false);
    expect(isValidSlug("-beras")).toBe(false);
  });
});
