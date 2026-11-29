import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  title: {
    default: "HargaPasar — harga bahan pokok dari warga, untuk warga",
    template: "%s · HargaPasar",
  },
  description:
    "Bandingkan harga beras, minyak, cabai, dan bahan pokok lain di 54 pasar tradisional Semarang. Data awal dari SIHARPA Pemkot Semarang, ditambah laporan warga yang ditinjau.",
  applicationName: "HargaPasar",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "HargaPasar",
    title: "HargaPasar — jangan tebak harga sebelum belanja",
    description: "Harga bahan pokok antarpasar, dikumpulkan warga dan ditinjau sebelum tampil.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#b4462e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div>
              <span className="wordmark footer-wordmark">hargapasar<span className="wordmark-dot">.</span></span>
              <p>Harga bukan tebak-tebakan. Data dari warga, ditinjau, dipakai bersama.</p>
            </div>
            <nav aria-label="Tautan kaki halaman">
              <Link href="/harga">Harga</Link>
              <Link href="/pasar">Pasar</Link>
              <Link href="/tentang">Tentang</Link>
              <a href="https://github.com/kenzobakpo123-cell/harga-pasar" rel="noreferrer" target="_blank">
                GitHub
              </a>
            </nav>
          </div>
        </footer>
        <PwaRegister />
      </body>
    </html>
  );
}
