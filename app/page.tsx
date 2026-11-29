import Image from "next/image";
import Link from "next/link";
import { categoryLabels } from "@/lib/labels";
import { formatNumber, formatPrice, relativeTime } from "@/lib/format";
import { getCatalog, getMarkets, getOverview, getProducts } from "@/lib/queries";

export default async function HomePage() {
  const [overview, markets, products, latest] = await Promise.all([
    getOverview(),
    getMarkets(),
    getProducts(),
    getCatalog({ sort: "terbaru" }),
  ]);

  return (
    <>
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Data resmi + laporan warga · Semarang</span>
            <h1>
              Sebelum belanja,
              <br />
              <em>tahu dulu harganya.</em>
            </h1>
            <p>
              HargaPasar membandingkan harga beras, minyak, cabai, dan bahan pokok lain di 54 pasar
              tradisional Kota Semarang. Angka awal berasal dari SIHARPA Pemkot Semarang; warga bisa
              mengirim harga terbaru untuk ditinjau.
            </p>
            <form className="hero-search" action="/harga" method="get">
              <label htmlFor="q" className="sr-only">Cari bahan atau pasar</label>
              <input id="q" name="q" placeholder="Cari cabai, beras, atau nama pasar…" />
              <button type="submit">Lihat harga →</button>
            </form>
            <div className="hero-meta">
              <span>{formatNumber(overview.submissions)} harga terverifikasi</span>
              <span aria-hidden="true">·</span>
              <span>{overview.markets} pasar dipantau</span>
              <span aria-hidden="true">·</span>
              <span>{overview.lastUpdated ? `diperbarui ${relativeTime(overview.lastUpdated)}` : "belum ada data"}</span>
            </div>
          </div>
          <div className="hero-art">
            <Image
              src="/images/markets/johar.jpg"
              alt="Suasana Pasar Johar, Semarang"
              width={960}
              height={720}
              className="hero-photo"
            />
            <span className="photo-credit">
              Pasar Johar · <a href="https://commons.wikimedia.org/wiki/File:Pasar_Johar,_Semarang,_2025_(04).jpg" target="_blank" rel="noreferrer">Bahnfrend, CC BY-SA 4.0</a>
            </span>
            <div className="price-slip">
              <span>Harga rata-rata terpantau</span>
              <strong>{overview.average ? formatPrice(overview.average) : "—"}</strong>
              <small>dari {formatNumber(overview.submissions)} titik harga resmi</small>
            </div>
          </div>
        </div>
      </section>

      <section className="ticker" aria-label="Ringkasan harga">
        <div className="shell ticker-inner">
          <span>HARGA TERKINI</span>
          {latest.slice(0, 5).map((item) => (
            <Link href={`/bahan/${item.product.slug}`} key={item.id}>
              {item.product.name} <strong>{formatPrice(item.price)}</strong>
              <small>{item.market.area}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Paling sering dicari</span>
            <h2>Bahan yang paling sering dicek.</h2>
          </div>
          <Link href="/harga" className="text-link">Semua harga →</Link>
        </div>
        <div className="product-grid">
          {products.slice(0, 8).map((product) => {
            const links = latest.filter((item) => item.product.id === product.id);
            const cheapest = links.length ? Math.min(...links.map((item) => item.price)) : null;
            return (
              <Link href={`/bahan/${product.slug}`} className="product-card" key={product.id}>
                {product.imageUrl ? (
                  <Image src={product.imageUrl} alt={`Foto ${product.name}`} width={64} height={64} className="product-thumb" />
                ) : null}
                <span className="product-category">{categoryLabels[product.category]}</span>
                <strong>{product.name}</strong>
                <span className="product-price">{cheapest ? formatPrice(cheapest) : "Belum ada harga"}</span>
                <small>{product.unit} · termurah dari {links.length} pasar</small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="paper-band">
        <div className="shell band-inner">
          <div>
            <span className="eyebrow">Kenapa ini ada</span>
            <h2>Harga itu berita, bukan rahasia.</h2>
            <p>
              Di pasar, harga berubah sebelum orang sempat bertanya. Kami bikin tempatnya supaya
              info dari satu pedagang bisa dipakai banyak orang—dan bisa dicek ulang kapan saja.
            </p>
            <Link href="/tentang" className="button-secondary">Baca caranya →</Link>
          </div>
          <ol className="steps-list">
            <li><span>01</span><div><strong>Pilih bahan dan pasar</strong><p>Cari bahan pokok yang mau kamu beli.</p></div></li>
            <li><span>02</span><div><strong>Lihat selisihnya</strong><p>Bandingkan termurah, termahal, dan rata-rata.</p></div></li>
            <li><span>03</span><div><strong>Kirim harga baru</strong><p>Calon warga mengirim, admin meninjau, lalu tampil.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="shell section-block">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Pasar yang dipantau</span>
            <h2>54 pasar, satu kota.</h2>
          </div>
          <Link href="/pasar" className="text-link">Lihat semua →</Link>
        </div>
        <div className="market-grid">
          {markets.slice(0, 12).map((market) => (
            <Link href={`/pasar/${market.slug}`} className="market-card" key={market.id}>
              <strong>{market.name}</strong>
              <span>{market.area}, {market.city}</span>
              <small>{market.address ?? market.note ?? "Alamat menunggu verifikasi"}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell cta-band">
        <div>
          <span className="eyebrow">Kontribusi kecil, hasil besar</span>
          <h2>Baru saja belanja? Kirim harganya.</h2>
          <p>Satu laporan dari kamu membantu orang lain tahu kapan harga naik atau turun.</p>
        </div>
        <Link href="/kirim-harga" className="button">Kirim harga sekarang →</Link>
      </section>
    </>
  );
}
