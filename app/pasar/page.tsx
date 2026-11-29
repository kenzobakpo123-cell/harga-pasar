import Link from "next/link";
import { formatNumber } from "@/lib/format";
import { getMarkets } from "@/lib/queries";

export default async function PasarPage() {
  const markets = await getMarkets();

  return (
    <div className="shell page-block">
      <div className="page-heading">
        <span className="eyebrow">Lokasi</span>
        <h1>Pasar yang dipantau.</h1>
        <p>Setiap pasar punya halaman sendiri. Buka untuk melihat semua harga terakhir di sana.</p>
      </div>
      <div className="market-list">
        {markets.map((market, index) => (
          <Link href={`/pasar/${market.slug}`} className="market-row" key={market.id}>
            <span className="market-index">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <strong>{market.name}</strong>
              <span>{market.area}, {market.city}</span>
            </div>
            <p>{market.note ?? "Harga dikumpulkan dari laporan warga."}</p>
            <span className="market-count">{formatNumber(market._count.prices)} harga</span>
            <span className="arrow" aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
