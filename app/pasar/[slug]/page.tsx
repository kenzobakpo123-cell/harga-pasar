import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categoryLabels } from "@/lib/labels";
import { formatPrice, relativeTime } from "@/lib/format";
import { getMarketDetail } from "@/lib/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getMarketDetail(slug);
  if (!detail) return { title: "Pasar tidak ditemukan" };
  return {
    title: `Harga di ${detail.market.name}`,
    description: `Daftar harga terakhir di ${detail.market.name}, ${detail.market.area}.`,
  };
}

export default async function MarketPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getMarketDetail(slug);
  if (!detail) notFound();
  const { market, prices } = detail;
  const photoAlt = market.slug.startsWith("pasar-johar-")
    ? "Kompleks Pasar Johar, Semarang"
    : `Foto ${market.name}`;

  return (
    <div className="shell page-block detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/pasar">Pasar</Link>
        <span>/</span>
        <span>{market.name}</span>
      </nav>

      <div className="detail-heading">
        <div>
          <span className="eyebrow">{market.area}, {market.city}</span>
          <h1>{market.name}.</h1>
          <p>
            {market.note ??
              "Belum ada titik harga resmi yang tercatat untuk pasar ini. Warga bisa mengirim harga terbaru."}
          </p>
          {market.address ? <small className="muted-note">{market.address}</small> : null}
          {market.sourceUrl ? (
            <p className="source-line">
              <a href={market.sourceUrl} target="_blank" rel="noreferrer">Sumber data pasar: {market.sourceName}</a>
            </p>
          ) : null}
        </div>
        {market.imageUrl ? (
          <div>
            <div className="market-photo-frame">
              <Image
                src={market.imageUrl}
                alt={photoAlt}
                fill
                sizes="(max-width: 800px) 100vw, 460px"
              />
            </div>
            <div className="market-photo-credit">
              Foto: {market.imageCredit}{" "}
              {market.imageSourceUrl ? <a href={market.imageSourceUrl} target="_blank" rel="noreferrer">· sumber</a> : null}
            </div>
          </div>
        ) : null}
        <Link href="/kirim-harga" className="button">Kirim harga dari sini →</Link>
      </div>

      <div className="market-summary">
        <span>{prices.length} bahan tercatat</span>
        <span aria-hidden="true">·</span>
        <span>
          terakhir diperbarui {prices[0] ? relativeTime(prices[0].confirmedAt ?? prices[0].createdAt) : "—"}
        </span>
      </div>

      <div className="table-wrap">
        <table className="price-table">
          <thead>
            <tr>
              <th>Bahan</th>
              <th>Kategori</th>
              <th className="num">Harga</th>
              <th>Diperbarui</th>
              <th className="num">Oke</th>
            </tr>
          </thead>
          <tbody>
            {prices.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link href={`/bahan/${item.product.slug}`} className="table-primary">{item.product.name}</Link>
                  <small>{item.unit}</small>
                </td>
                <td><span className="tag">{categoryLabels[item.product.category]}</span></td>
                <td className="num price-cell">{formatPrice(item.price)}</td>
                <td>{relativeTime(item.confirmedAt ?? item.createdAt)}</td>
                <td className="num">{item.confirmations || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
