import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { rateLimit, validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const user = await getCurrentUser();
  if (!user) return apiError("Masuk dulu untuk mengonfirmasi harga.", 401);
  if (!user.emailVerifiedAt) return apiError("Verifikasi email dulu sebelum mengonfirmasi.", 403);

  const { id } = await context.params;
  const submission = await prisma.priceSubmission.findUnique({ where: { id } });
  if (!submission || submission.status !== "APPROVED") {
    return apiError("Harga ini tidak tersedia untuk dikonfirmasi.", 404);
  }
  if (submission.userId === user.id) {
    return apiError("Kamu tidak bisa mengonfirmasi harga yang kamu kirim sendiri.", 400);
  }

  const decision = await guardRequest(request, "write");
  if (isDenied(decision)) return apiError("Terlalu banyak permintaan. Coba lagi nanti.", 429);
  const limited = await rateLimit(`price-confirm:${user.id}`, 30, 60 * 60 * 1000);
  if (!limited.allowed) return apiError("Terlalu banyak konfirmasi. Coba lagi nanti.", 429);

  await prisma.priceConfirmation.upsert({
    where: { submissionId_userId: { submissionId: id, userId: user.id } },
    update: { createdAt: new Date() },
    create: { submissionId: id, userId: user.id },
  });
  await audit("PRICE_CONFIRM", { userId: user.id, request, detail: id });
  const count = await prisma.priceConfirmation.count({ where: { submissionId: id } });
  return NextResponse.json({ ok: true, confirmations: count });
}
