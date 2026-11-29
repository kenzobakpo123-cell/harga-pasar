import Link from "next/link";
import { formatNumber } from "@/lib/format";
import { getMarkets } from "@/lib/queries";

export default async function PasarPage() {
  const markets = await getMarkets();

  return (
    <div className="shell page-block">
      <div className="page-heading">
        <span className="eyebrow">Lokasi</span>
        <h1>54 pasar tradisional Semarang.</h1>
        <p>
          Daftar pasar mengikuti data Dinas Perdagangan Kota Semarang. Buka halaman pasar untuk
          melihat alamat, foto yang tersedia, dan harga yang tercatat di sana.
        </p>
        <p className="source-line">
          <a href="https://scymark.semarangkota.go.id/v18/konten.php?data=alamatpasar-tradisional-di-semarang&lang=in&lon=alamatpusat-belanja" target="_blank" rel="noreferrer">Sumber daftar pasar: Pemkot Semarang</a>
        </p>
      </div>
      <div className="market-list">
        {markets.map((market, index) => (
          <Link href={`/pasar/${market.slug}`} className="market-row" key={market.id}>
            <span className="market-index">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <strong>{market.name}</strong>
              <span>{market.area}, {market.city}</span>
            </div>
            <p>{market.address ?? market.note ?? "Alamat belum tersedia di dataset resmi."}</p>
            <span className="market-count">{formatNumber(market._count.prices)} harga</span>
            <span className="arrow" aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
