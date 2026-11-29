import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Sumber data, aturan tinjauan, dan kredit foto HargaPasar.",
};

const sources = [
  {
    label: "Daftar 54 pasar",
    name: "Dinas Perdagangan Kota Semarang / SCYMARK",
    url: "https://scymark.semarangkota.go.id/v18/konten.php?data=alamatpasar-tradisional-di-semarang&lang=in&lon=alamatpusat-belanja",
    detail: "Nama pasar, kecamatan, dan jenis pasar. Alamat rinci melengkapi dataset Portal Data Jawa Tengah 2023.",
  },
  {
    label: "Harga awal",
    name: "SIHARPA Kota Semarang, 27 November 2026",
    url: "https://siharpa.semarangkota.go.id/",
    detail: "Harga terendah dan tertinggi per komoditas dari pasar yang tercatat di sistem Pemkot.",
  },
  {
    label: "Foto produk",
    name: "Wikimedia Commons — berbagai penulis, lisensi per berkas",
    url: "https://commons.wikimedia.org/",
    detail: "Foto komoditas dipilih satu per bahan dari Wikimedia Commons, disimpan lokal, dan kredit penulis serta lisensinya tercantum di halaman masing-masing bahan.",
  },
];

export default function AboutPage() {
  return (
    <div className="shell page-block about-page">
      <div className="page-heading">
        <span className="eyebrow">Tentang HargaPasar</span>
        <h1>Harga itu berita, bukan rahasia.</h1>
        <p>
          HargaPasar membandingkan harga bahan pokok di Kota Semarang. Kami memakai data resmi sebagai
          titik awal, lalu membuka jalan bagi warga untuk mengirim harga terbaru yang tetap ditinjau
          sebelum tampil.
        </p>
      </div>

      <section className="about-split">
        <div>
          <h2>Masalahnya sederhana.</h2>
          <p>
            Sebelum pergi ke pasar, orang biasanya bertanya ke tetangga, membuka beberapa grup chat,
            atau langsung menebak. Informasinya ada, tetapi tersebar dan cepat basi. Saat harga
            berubah, tidak ada yang tahu kapan angka terakhir dicatat.
          </p>
          <p>
            Kami membuat satu halaman yang bisa dibuka siapa saja: bahan apa, di pasar mana, berapa
            harganya, dan dari mana angka itu berasal.
          </p>
        </div>
        <div>
          <div className="market-photo-frame">
            <Image
              src="/images/markets/johar.jpg"
              alt="Pasar Johar, Semarang"
              fill
              sizes="(max-width: 800px) 100vw, 460px"
              className="about-art"
            />
          </div>
          <div className="market-photo-credit">
            Pasar Johar · <a href="https://commons.wikimedia.org/wiki/File:Pasar_Johar,_Semarang,_2025_(04).jpg" target="_blank" rel="noreferrer">Bahnfrend, CC BY-SA 4.0, Wikimedia Commons</a>
          </div>
        </div>
      </section>

      <section className="about-rules">
        <span className="eyebrow">Sumber yang dipakai</span>
        <div className="rule-grid">
          {sources.map((source, index) => (
            <article key={source.label}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{source.label}</h3>
              <p>{source.detail}</p>
              <p className="source-line">
                <a href={source.url} target="_blank" rel="noreferrer">{source.name} ↗</a>
              </p>
            </article>
          ))}
        </div>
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
            Kami tidak menjanjikan harga termurah se-Indonesia, tidak menjamin pedagang tertentu, dan
            tidak bisa memastikan angka yang dikirim selalu mewakili seluruh pasar. Data resmi pun
            hanya berupa titik harga, bukan peninjauan langsung ke setiap lapak.
          </p>
        </div>
        <div>
          <h2>Yang kami jaga.</h2>
          <p>
            Satuan jelas, sumber tertera, waktu pencatatan terlihat, dan semua laporan punya jejak.
            Foto pasar hanya dipakai jika benar-benar menunjukkan pasar yang bersangkutan; pasar
            tanpa foto berlisensi jelas sengaja dibiarkan tanpa gambar.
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
