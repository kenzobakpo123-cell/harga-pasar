import Link from "next/link";
import type { Metadata } from "next";
import { MarketArt } from "@/components/market-art";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Kenapa HargaPasar dibuat dan bagaimana data harganya ditinjau.",
};

export default function AboutPage() {
  return (
    <div className="shell page-block about-page">
      <div className="page-heading">
        <span className="eyebrow">Tentang HargaPasar</span>
        <h1>Harga itu berita, bukan rahasia.</h1>
        <p>
          HargaPasar adalah kumpulan harga bahan pokok yang dikirim warga. Tidak ada angka resmi,
          tidak ada prediksi, dan tidak ada nilai yang kami ubah diam-diam.
        </p>
      </div>

      <section className="about-split">
        <div>
          <h2>Masalahnya sederhana.</h2>
          <p>
            Sebelum pergi ke pasar, orang biasanya bertanya ke tetangga, membuka beberapa grup
            chat, atau langsung menebak. Informasinya ada, tetapi tersebar dan cepat basi. Saat
            harga berubah, tidak ada yang tahu kapan angka terakhir dicatat.
          </p>
          <p>
            Kami membuat satu halaman yang bisa dibuka siapa saja: bahan apa, di pasar mana, berapa
            harganya, dan kapan terakhir dicek.
          </p>
        </div>
        <MarketArt className="about-art" />
      </section>

      <section className="about-rules">
        <span className="eyebrow">Aturan mainnya</span>
        <div className="rule-grid">
          <article>
            <span>01</span>
            <h3>Warga mengirim</h3>
            <p>Yang melihat harga di pasar boleh mengirim. Akun dipakai supaya laporan bisa ditelusur.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Admin meninjau</h3>
            <p>Laporan baru tidak langsung tampil. Admin menyetujui atau menolak sebelum angka dipakai bersama.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Warga lain mengonfirmasi</h3>
            <p>Kalau harga masih berlaku, orang lain bisa menandainya. Konfirmasi membuat data lebih segar.</p>
          </article>
        </div>
      </section>

      <section className="about-note">
        <div>
          <h2>Yang tidak kami janjikan.</h2>
          <p>
            Kami tidak menjanjikan harga termurah se-Indonesia, tidak menjamin pedagang tertentu,
            dan tidak bisa memastikan angka yang dikirim selalu mewakili seluruh pasar. Ini alat
            bantu, bukan keputusan akhir.
          </p>
        </div>
        <div>
          <h2>Yang kami jaga.</h2>
          <p>
            Satuan jelas, waktu pencatatan terlihat, dan semua laporan punya jejak. Kalau ada yang
            ngawur, laporan itu bisa ditolak dan dicatat.
          </p>
        </div>
      </section>

      <div className="cta-band about-cta">
        <div>
          <span className="eyebrow">Mau ikut menjaga data?</span>
          <h2>Lihat dulu, lalu kirim.</h2>
          <p>Satu laporan dari kamu membantu orang lain sebelum mereka berangkat ke pasar.</p>
        </div>
        <Link href="/kirim-harga" className="button">Kirim harga →</Link>
      </div>
    </div>
  );
}
