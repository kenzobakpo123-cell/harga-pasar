import Link from "next/link";
import { redirect } from "next/navigation";
import { PriceForm } from "@/components/price-form";
import { getMarkets, getProducts } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Kirim harga",
  description: "Bantu perbarui harga bahan pokok di pasar sekitarmu.",
};

export default async function SubmitPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk?next=/kirim-harga");

  const [markets, products] = await Promise.all([getMarkets(), getProducts()]);

  return (
    <div className="shell page-block submit-page">
      <div className="page-heading">
        <span className="eyebrow">Kontribusi warga</span>
        <h1>Kirim harga yang baru saja kamu lihat.</h1>
        <p>
          Harga yang kamu kirim belum langsung tampil. Admin akan meninjaunya dulu supaya angka di
          situs tetap bisa dipakai bersama.
        </p>
      </div>

      {!user.emailVerifiedAt ? (
        <div className="form-message err">
          Email kamu belum terverifikasi. <Link href="/verifikasi">Verifikasi sekarang →</Link>
        </div>
      ) : null}

      <div className="submit-layout">
        <PriceForm
          markets={markets.map((item) => ({ id: item.id, name: item.name, area: item.area }))}
          products={products.map((item) => ({ id: item.id, name: item.name, unit: item.unit }))}
        />
        <aside className="submit-aside">
          <span className="eyebrow">Sebelum mengirim</span>
          <h2>Tiga kebiasaan kecil.</h2>
          <ol>
            <li><strong>Catat satuan yang benar.</strong><p>Satuan sudah ditentukan tiap bahan. Beras per kg, minyak per liter.</p></li>
            <li><strong>Isi harga yang kamu lihat.</strong><p>Bukan kira-kira. Kalau ragu, tulis di catatan.</p></li>
            <li><strong>Jangan isi data pribadi.</strong><p>Cukup harga, pasar, dan catatan singkat.</p></li>
          </ol>
          <p className="muted-note">
            Setelah terkirim, statusnya bisa kamu lihat di <Link href="/akun">halaman akun</Link>.
          </p>
        </aside>
      </div>
    </div>
  );
}
