import Link from "next/link";

export default function NotFound() {
  return (
    <div className="form-page">
      <div className="form-card">
        <span className="eyebrow">404</span>
        <h1>Halaman ini tidak ada di daftar.</h1>
        <p>Mungkin tautannya salah, atau alamatnya sudah berubah.</p>
        <Link href="/harga" className="button">Lihat semua harga</Link>
      </div>
    </div>
  );
}
