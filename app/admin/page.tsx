import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ModerationQueue } from "@/components/moderation-queue";
import { prisma } from "@/lib/db";
import { getAdminQueue } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Tinjauan harga" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk?next=/admin");
  if (user.role !== "ADMIN") redirect("/akun");

  const [queue, approved, rejected] = await Promise.all([
    getAdminQueue(),
    prisma.priceSubmission.count({ where: { status: "APPROVED" } }),
    prisma.priceSubmission.count({ where: { status: "REJECTED" } }),
  ]);

  return (
    <div className="shell page-block admin-page">
      <div className="page-heading">
        <span className="eyebrow">Ruang admin</span>
        <h1>Tinjau harga yang masuk.</h1>
        <p>
          Setiap laporan baru menunggu di sini. Setujui setelah angkanya masuk akal, atau tolak
          kalau ada yang meragukan.
        </p>
      </div>

      <div className="admin-stats">
        <div><span>Menunggu</span><strong>{queue.length}</strong></div>
        <div><span>Tersetujui</span><strong>{approved}</strong></div>
        <div><span>Ditolak</span><strong>{rejected}</strong></div>
      </div>

      <ModerationQueue
        items={queue.map((item) => ({
          id: item.id,
          productName: item.product.name,
          marketName: item.market.name,
          price: item.price,
          unit: item.product.unit,
          note: item.note,
          userName: item.user?.name ?? "Warga tanpa akun",
          createdAt: item.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
