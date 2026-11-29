# HargaPasar

**Harga bahan pokok dari warga, untuk warga.**

HargaPasar adalah situs perbandingan harga beras, minyak, cabai, telur, dan bahan lainnya di beberapa pasar Jakarta. Warga mengirim harga yang mereka lihat, admin meninjaunya, lalu data yang disetujui bisa dipakai siapa saja—tanpa harus login untuk membaca.

- **Live:** https://harga-pasar.vercel.app
- **Kode:** https://github.com/kenzobakpo123-cell/harga-pasar

## Kenapa dibuat

Sebelum belanja, orang biasanya bertanya ke tetangga atau membuka grup chat. Informasinya ada, tapi tersebar dan cepat basi. HargaPasar menyatukannya di satu tempat: bahan apa, di pasar mana, berapa harganya, dan kapan terakhir dicek.

Yang kami jaga:

- satuan jelas per bahan (beras per kg, minyak per liter);
- waktu pencatatan dan jumlah konfirmasi terlihat;
- laporan baru tidak langsung tampil sebelum ditinjau;
- tidak ada angka yang diubah diam-diam tanpa jejak.

## Yang bisa dilakukan

| Tanpa akun | Dengan akun |
| --- | --- |
| Melihat dan mencari harga | Mengirim harga baru |
| Membandingkan antarpasar | Mengonfirmasi harga yang masih berlaku |
| Membuka halaman bahan dan tren | Mengatur profil dan sesi |
| Memasang aplikasi sebagai PWA | Memasang 2FA (TOTP + kode cadangan) |

Admin punya halaman antrean untuk menyetujui atau menolak laporan. Setiap keputusan tercatat di audit log.

## Stack

Next.js App Router, React 19, TypeScript, Prisma 6, MySQL, Zod 4, jose, bcryptjs, Resend, Arcjet, Vitest, Vercel, dan GitHub Actions.

## Jalankan lokal

```bash
npm install
cp .env.example .env.local
# isi DATABASE_URL, JWT_SECRET, dan SEED_ADMIN_PASSWORD
npm run db:migrate:dev
npm run db:seed
npm run dev
```

Buka http://localhost:3000. Seed mengisi 6 pasar, 12 bahan, 288 harga terverifikasi, dan satu akun admin. Ganti `SEED_ADMIN_PASSWORD` sebelum menjalankan seed.

## Environment

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | ya | MySQL, database `hargapasar` |
| `JWT_SECRET` | ya | String acak minimal 32 karakter |
| `APP_URL` | ya | URL publik untuk tautan email dan sitemap |
| `ARCJET_KEY` | tidak | Proteksi request; kosong berarti mode lokal |
| `RESEND_API_KEY` | tidak | Kosong berarti email hanya dicetak di log |
| `EMAIL_FROM` | tidak | Default `HargaPasar <onboarding@resend.dev>` |
| `SEED_ADMIN_PASSWORD` | saat seed | Password admin contoh, jangan dipakai di production |

## Script

```bash
npm run dev              # server pengembangan
npm run build            # build produksi
npm run lint             # ESLint
npm run typecheck        # TypeScript
npm test                 # Vitest
npm run db:migrate       # deploy migration
npm run db:migrate:dev   # migration lokal
npm run db:seed          # isi data contoh
```

Build command di Vercel: `npm run build:vercel`, yang menjalankan `prisma migrate deploy` lalu `next build`. Pemeriksaan kesehatan tersedia di `/api/health`.

## Struktur

```text
app/
  api/           autentikasi, harga, moderasi, profil, sesi, audit, health
  harga/         katalog dan filter harga
  pasar/         daftar pasar dan halaman per pasar
  bahan/         halaman per bahan, tren, dan konfirmasi
  kirim-harga/   form laporan harga
  admin/         antrean tinjauan
  akun/          profil, laporan, sesi, keamanan
  tentang/       penjelasan sumber dan aturan data
components/      form, grafik, header, panel akun, PWA
lib/             Prisma, query, statistik harga, sesi, keamanan, email
prisma/          schema, migration, seed
tests/           pengujian statistik dan validasi
```

## Catatan data

Harga berasal dari laporan warga, bukan data resmi pemerintah dan bukan jaminan harga termurah. Satuan berbeda antarbahan, jadi angka hanya dibandingkan untuk bahan yang sama. Konfirmasi menandakan orang lain melihat harga itu masih berlaku, bukan bukti bahwa seluruh pasar memakai angka tersebut.
