import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountPanel } from "@/components/account-panel";
import { prisma } from "@/lib/db";
import { deviceLabel } from "@/lib/device";
import { getUserActivity } from "@/lib/queries";
import { getCurrentSession, getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Akun" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk?next=/akun");
  const session = await getCurrentSession();

  const [activity, logs, activeSessions] = await Promise.all([
    getUserActivity(user.id),
    prisma.auditLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, action: true, createdAt: true },
    }),
    prisma.session.findMany({
      where: { userId: user.id, revokedAt: null, refreshExpiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, ip: true, userAgent: true },
    }),
  ]);

  return (
    <div className="shell page-block account-page">
      <div className="page-heading">
        <span className="eyebrow">Ruang pribadi</span>
        <h1>Halo, {user.name.split(" ")[0]}.</h1>
        <p>Di sini kamu bisa melihat laporan harga, statusnya, dan mengatur akun.</p>
      </div>
      <AccountPanel
        initialProfile={{ name: user.name, email: user.email }}
        security={{
          verified: Boolean(user.emailVerifiedAt),
          twoFactor: Boolean(user.twoFactorEnabledAt),
        }}
        initialSessions={activeSessions.map((item) => ({
          id: item.id,
          label: deviceLabel(item.userAgent),
          ip: item.ip,
          current: item.id === session?.id,
        }))}
        submissions={activity.submissions.map((item) => ({
          id: item.id,
          status: item.status,
          createdAt: item.createdAt.toISOString(),
          price: item.price,
          unit: item.unit,
          productName: item.product.name,
          productSlug: item.product.slug,
          marketName: item.market.name,
        }))}
        logs={logs.map((log) => ({
          id: log.id,
          action: log.action,
          createdAt: log.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
