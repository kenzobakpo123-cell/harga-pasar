import Link from "next/link";
import { MarketFilter } from "@/components/market-filter";
import { categoryLabels, categoryOrder } from "@/lib/labels";
import { formatPrice, relativeTime } from "@/lib/format";
import { formatChange } from "@/lib/price";
import { getCatalog, getMarkets } from "@/lib/queries";
import { average } from "@/lib/price";
import type { ProductCategory } from "@prisma/client";

type Search = {
  q?: string;
  category?: string;
  market?: string;
  sort?: string;
};

function query(params: Search, patch: Partial<Search>) {
  const next = { ...params, ...patch };
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(next)) {
    if (value && value !== "SEMUA") search.set(key, value);
  }
  const result = search.toString();
  return result ? `/harga?${result}` : "/harga";
}

export default async function HargaPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const [items, markets] = await Promise.all([
    getCatalog({
      q: params.q,
      category: params.category,
      market: params.market,
      sort: params.sort as "termurah" | "termahal" | "terbaru" | "terpopuler" | undefined,
    }),
    getMarkets(),
  ]);

  const byProduct = new Map<string, number[]>();
  for (const item of items) {
    const list = byProduct.get(item.product.id) ?? [];
    list.push(item.price);
    byProduct.set(item.product.id, list);
  }

  return (
    <div className="shell page-block">
      <div className="page-heading">
        <span className="eyebrow">Daftar harga</span>
        <h1>Lihat harga sebelum belanja.</h1>
        <p>
          Angka di bawah berasal dari laporan warga yang sudah ditinjau. Satuan mengikuti bahan:
          kebanyakan per kg, minyak goreng per liter.
        </p>
      </div>

      <form className="catalog-search" action="/harga" method="get">
        <input name="q" defaultValue={params.q ?? ""} placeholder="Cari bahan, jenis, atau nama pasar…" aria-label="Cari harga" />
        {params.market ? <input type="hidden" name="market" value={params.market} /> : null}
        {params.category ? <input type="hidden" name="category" value={params.category} /> : null}
        <button type="submit">Cari</button>
      </form>

      <div className="filter-row">
        <div className="chips" aria-label="Filter kategori">
          <Link className={!params.category || params.category === "SEMUA" ? "chip active" : "chip"} href={query(params, { category: undefined })}>
            Semua
          </Link>
          {categoryOrder.map((category: ProductCategory) => (
            <Link
              key={category}
              className={params.category === category ? "chip active" : "chip"}
              href={query(params, { category })}
            >
              {categoryLabels[category]}
            </Link>
          ))}
        </div>
        <MarketFilter markets={markets.map((market) => ({ slug: market.slug, name: market.name }))} />
      </div>

      <div className="sort-row">
        <span>{items.length} harga ditampilkan</span>
        <div>
          {[
            ["terbaru", "Terbaru"],
            ["termurah", "Termurah"],
            ["termahal", "Termahal"],
            ["terpopuler", "Paling dikonfirmasi"],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={query(params, { sort: value })}
              className={(params.sort ?? "terbaru") === value ? "sort-active" : ""}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <PriceTable items={items} averages={byProduct} />

      <p className="table-footnote">
        Tidak menemukan bahan atau harga yang sudah berubah? <Link href="/kirim-harga">Kirim harga terbaru →</Link>
      </p>
    </div>
  );
}

function PriceTable({
  items,
  averages,
}: {
  items: Awaited<ReturnType<typeof getCatalog>>;
  averages: Map<string, number[]>;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h2>Belum ada harga yang cocok.</h2>
        <p>Coba kata kunci lain, atau kirim harga yang kamu lihat hari ini.</p>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table className="price-table">
        <thead>
          <tr>
            <th>Bahan</th>
            <th>Pasar</th>
            <th className="num">Harga</th>
            <th className="num">Selisih</th>
            <th>Diperbarui</th>
            <th className="num">Oke</th>
          </tr>
        </thead>
        <tbody>
          {items.slice(0, 160).map((item) => {
            const mean = average(averages.get(item.product.id) ?? []);
            const change = mean ? Math.round(((item.price - mean) / mean) * 1000) / 10 : null;
            const direction = item.price < (mean ?? 0) ? "down" : item.price > (mean ?? 0) ? "up" : "flat";
            return (
              <tr key={item.id}>
                <td>
                  <Link href={`/bahan/${item.product.slug}`} className="table-primary">{item.product.name}</Link>
                  <small>{item.unit}</small>
                </td>
                <td>
                  <Link href={`/pasar/${item.market.slug}`}>{item.market.name}</Link>
                  <small>{item.market.area}</small>
                </td>
                <td className="num price-cell">{formatPrice(item.price)}</td>
                <td className={`num trend-${direction}`}>{formatChange(change)}</td>
                <td>
                  <span>{relativeTime(item.confirmedAt ?? item.createdAt)}</span>
                  <small>{item.confirmations} konfirmasi</small>
                </td>
                <td className="num">
                  {item.confirmations > 0 ? <span className="confirm-dot" title="Dikonfirmasi warga lain">●</span> : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
