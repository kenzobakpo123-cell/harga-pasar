import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ConfirmButton } from "@/components/confirm-button";
import { TrendChart } from "@/components/trend-chart";
import { categoryLabels } from "@/lib/labels";
import { formatDate, formatPrice, relativeTime } from "@/lib/format";
import { average, formatChange } from "@/lib/price";
import { getProductDetail } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  if (!detail) return { title: "Bahan tidak ditemukan" };
  return {
    title: `Harga ${detail.product.name} di semua pasar`,
    description: `Bandingkan harga ${detail.product.name} ${detail.product.unit} di enam pasar Jakarta.`,
  };
}

function historySeries(history: { price: number; createdAt: Date }[]) {
  const groups = new Map<number, number[]>();
  for (const item of history) {
    const week = Math.floor(item.createdAt.getTime() / (7 * 24 * 60 * 60 * 1000));
    const list = groups.get(week) ?? [];
    list.push(item.price);
    groups.set(week, list);
  }
  const entries = [...groups.entries()].sort((a, b) => a[0] - b[0]);
  return {
    values: entries.map(([, prices]) => average(prices) ?? 0),
    labels: entries.map(([week]) => formatDate(new Date(week * 7 * 24 * 60 * 60 * 1000))),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [detail, user] = await Promise.all([getProductDetail(slug), getCurrentUser()]);
  if (!detail) notFound();

  const { product, prices, history, stats } = detail;
  const series = historySeries(history);
  const cheapestId = stats.cheapest?.id;

  return (
    <div className="shell page-block detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/harga">Harga</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="detail-heading">
        <div>
          <span className="eyebrow">{categoryLabels[product.category]} · {product.unit}</span>
          <h1>Harga {product.name.toLowerCase()}.</h1>
          <p>
            {prices.length} pasar tercatat. Angka di bawah berasal dari laporan yang sudah ditinjau,
            bukan harga resmi dari pemerintah.
          </p>
        </div>
        <Link href="/kirim-harga" className="button">Kirim harga baru →</Link>
      </div>

      <div className="stat-grid">
        <div className="stat-card highlight">
          <span>Termurah</span>
          <strong>{stats.cheapest ? formatPrice(stats.cheapest.price) : "—"}</strong>
          <small>{stats.cheapest ? stats.cheapest.market.name : "Belum ada"}</small>
        </div>
        <div className="stat-card">
          <span>Rata-rata</span>
          <strong>{stats.average ? formatPrice(stats.average) : "—"}</strong>
          <small>dari {prices.length} pasar</small>
        </div>
        <div className="stat-card">
          <span>Termahal</span>
          <strong>{stats.expensive ? formatPrice(stats.expensive.price) : "—"}</strong>
          <small>{stats.expensive ? stats.expensive.market.name : "Belum ada"}</small>
        </div>
        <div className="stat-card">
          <span>Selisih pasar</span>
          <strong>{formatPrice(stats.spread)}</strong>
          <small>perubahan mingguan {formatChange(stats.change)}</small>
        </div>
      </div>

      <section className="detail-section">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">Tren empat minggu</span>
            <h2>Harga bergerak perlahan.</h2>
          </div>
          <span className="muted-note">Rata-rata dari semua pasar</span>
        </div>
        <TrendChart values={series.values} labels={series.labels} />
      </section>

      <section className="detail-section">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">Per pasar</span>
            <h2>Bandingkan satu per satu.</h2>
          </div>
          <span className="muted-note">Diperbarui {prices[0] ? relativeTime(prices[0].confirmedAt ?? prices[0].createdAt) : "—"}</span>
        </div>
        <div className="market-price-list">
          {prices.map((item) => (
            <article className={`market-price-row${item.id === cheapestId ? " cheapest" : ""}`} key={item.id}>
              <div className="market-price-name">
                <Link href={`/pasar/${item.market.slug}`}><strong>{item.market.name}</strong></Link>
                <span>{item.market.area} · {item.market.city}</span>
                {item.id === cheapestId ? <em>Termurah hari ini</em> : null}
              </div>
              <div className="market-price-value">
                <strong>{formatPrice(item.price)}</strong>
                <span>{item.unit}</span>
              </div>
              <div className="market-price-meta">
                <span>{relativeTime(item.confirmedAt ?? item.createdAt)}</span>
                <small>{item.confirmations} konfirmasi warga</small>
                {item.note ? <small>“{item.note}”</small> : null}
              </div>
              <div className="market-price-action">
                {user ? (
                  item.userId !== user.id ? (
                    <ConfirmButton id={item.id} initialCount={item.confirmations} />
                  ) : (
                    <span className="muted-note">Harga yang kamu kirim</span>
                  )
                ) : (
                  <Link href="/masuk" className="text-link">Masuk untuk konfirmasi →</Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="source-note">
        <strong>Cara membaca angka ini.</strong>
        <p>
          “Termurah” hanya berarti termurah di antara pasar yang sedang dipantau. Satuan berbeda
          antar-bahan, jadi jangan membandingkan harga beras dengan harga cabai. Konfirmasi warga
          menandakan ada orang lain yang melihat harga itu masih berlaku.
        </p>
      </div>
    </div>
  );
}
