import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { guardRequest, isDenied } from "@/lib/arcjet";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";
import { moderationSchema } from "@/lib/validation";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const user = await getCurrentUser();
  if (!user) return apiError("Belum login.", 401);
  if (user.role !== "ADMIN") return apiError("Hanya admin yang bisa meninjau harga.", 403);

  const decision = await guardRequest(request, "write");
  if (isDenied(decision)) return apiError("Terlalu banyak permintaan. Coba lagi nanti.", 429);

  const { id } = await context.params;
  const parsed = await readJson(request, moderationSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const submission = await prisma.priceSubmission.findUnique({ where: { id } });
  if (!submission || submission.status !== "PENDING") {
    return apiError("Antrean tidak ditemukan atau sudah ditinjau.", 404);
  }

  await prisma.priceSubmission.update({
    where: { id },
    data: {
      status: parsed.data.decision,
      reviewerId: user.id,
      reviewedAt: new Date(),
    },
  });
  await audit(`PRICE_${parsed.data.decision}`, {
    userId: user.id,
    request,
    detail: `${id}${parsed.data.note ? ` — ${parsed.data.note}` : ""}`,
  });
  return NextResponse.json({ ok: true, status: parsed.data.decision });
}
