import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { rateLimit, validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";
import { priceSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const user = await getCurrentUser();
  if (!user) return apiError("Masuk dulu untuk mengirim harga.", 401);
  if (!user.emailVerifiedAt) return apiError("Verifikasi email dulu sebelum mengirim harga.", 403);

  const decision = await guardRequest(request, "write");
  if (isDenied(decision)) return apiError("Terlalu banyak permintaan. Coba lagi nanti.", 429);

  const limited = await rateLimit(`price-submit:${user.id}`, 12, 60 * 60 * 1000);
  if (!limited.allowed) return apiError("Terlalu banyak harga dikirim. Coba lagi nanti.", 429);

  const parsed = await readJson(request, priceSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const [product, market] = await Promise.all([
    prisma.product.findUnique({ where: { id: parsed.data.productId } }),
    prisma.market.findUnique({ where: { id: parsed.data.marketId } }),
  ]);
  if (!product || !market) return apiError("Bahan atau pasar tidak dikenal.", 400);
  if (product.unit !== parsed.data.unit) {
    return apiError(`Satuan untuk ${product.name} harus ${product.unit}.`, 400);
  }

  await prisma.priceSubmission.create({
    data: {
      productId: product.id,
      marketId: market.id,
      userId: user.id,
      price: parsed.data.price,
      unit: parsed.data.unit,
      note: parsed.data.note ?? null,
    },
  });
  await audit("PRICE_SUBMIT", { userId: user.id, request, detail: `${product.name} di ${market.name}` });
  return NextResponse.json({ ok: true, status: "PENDING", message: "Terkirim. Harga akan ditinjau dulu sebelum tampil." });
}
