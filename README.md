# HargaPasar

**Harga bahan pokok dari warga, untuk warga.**

HargaPasar adalah situs perbandingan harga beras, minyak, cabai, telur, dan bahan pokok lainnya di 54 pasar tradisional Kota Semarang. Daftar pasar dan harga awal berasal dari sumber resmi Pemkot Semarang; warga mengirim harga terbaru, admin meninjaunya, lalu data yang disetujui bisa dipakai siapa saja—tanpa harus login untuk membaca.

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

Buka http://localhost:3000. Seed mengisi 54 pasar Semarang, 14 bahan, 28 titik harga resmi (terendah dan tertinggi per bahan), dan satu akun admin. Seed menghapus data lama sebelum mengisi, jadi jangan dijalankan pada database produksi yang sudah punya laporan warga yang ingin dipertahankan. Ganti `SEED_ADMIN_PASSWORD` sebelum menjalankan seed.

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

## Sumber data dan gambar

- **Daftar pasar:** [Dinas Perdagangan Kota Semarang / SCYMARK](https://scymark.semarangkota.go.id/v18/konten.php?data=alamatpasar-tradisional-di-semarang&lang=in&lon=alamatpusat-belanja), 54 pasar tradisional. Alamat rinci melengkapi [Portal Data Jawa Tengah](https://data.jatengprov.go.id/dataset/daftar-pasar-dan-mall-kota-semarang) tahun 2023.
- **Harga awal:** [SIHARPA Kota Semarang](https://siharpa.semarangkota.go.id/) per 27 November 2026, ditampilkan sebagai harga terendah dan tertinggi per komoditas. Bukan hasil survei langsung ke setiap lapak.
- **Foto produk:** [Wikimedia Commons](https://commons.wikimedia.org/), satu foto per komoditas dari berkas yang benar-benar menunjukkan bahan tersebut. Penulis dan lisensi tiap foto tercantum di kolom `imageCredit` pada seed dan ditampilkan di halaman bahan.
- **Foto pasar:** hanya foto yang benar-benar sesuai dan berlisensi jelas. Pasar Johar oleh Bahnfrend (CC BY-SA 4.0) dan Pasar Bulu oleh Midori (CC BY 3.0), keduanya dari Wikimedia Commons. Pasar tanpa foto yang terverifikasi sengaja tidak memakai ilustrasi.

Satuan berbeda antarbahan, jadi angka hanya dibandingkan untuk bahan yang sama. Konfirmasi menandakan orang lain melihat harga itu masih berlaku, bukan bukti bahwa seluruh pasar memakai angka tersebut.
