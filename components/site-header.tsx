import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { LogoutButton } from "@/components/logout-button";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="wordmark" aria-label="HargaPasar, halaman utama">
          hargapasar<span className="wordmark-dot">.</span>
        </Link>
        <nav className="main-nav" aria-label="Navigasi utama">
          <Link href="/harga">Harga</Link>
          <Link href="/pasar">Pasar</Link>
          <Link href="/kirim-harga">Kirim harga</Link>
          <Link href="/tentang">Tentang</Link>
        </nav>
        <div className="header-account">
          {user ? (
            <>
              {user.role === "ADMIN" ? <Link href="/admin" className="header-admin">Admin</Link> : null}
              <Link href="/akun" className="header-account-name">
                {user.name.split(" ")[0]}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link href="/masuk" className="header-cta">
              Masuk <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
