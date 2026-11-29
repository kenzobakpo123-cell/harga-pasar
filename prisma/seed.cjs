const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const MARKET_SOURCE = {
  name: "Dinas Perdagangan Kota Semarang / SCYMARK",
  url: "https://scymark.semarangkota.go.id/v18/konten.php?data=alamatpasar-tradisional-di-semarang&lang=in&lon=alamatpusat-belanja",
};
const PRICE_SOURCE = {
  name: "SIHARPA Kota Semarang, update 27 November 2026",
  url: "https://siharpa.semarangkota.go.id/",
};
const PRICE_PAGE = "https://issp.dev.semarangkota.go.id/Info-Harga";

const commonsJoharPhoto = {
  imageUrl: "/images/markets/johar.jpg",
  imageCredit: "Bahnfrend — CC BY-SA 4.0, Wikimedia Commons (kompleks Pasar Johar)",
  imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Pasar_Johar,_Semarang,_2025_(04).jpg",
};
const commonsBuluPhoto = {
  imageUrl: "/images/markets/bulu.jpg",
  imageCredit: "Midori — CC BY 3.0, Wikimedia Commons",
  imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Pasar_Bulu_Kota_Semarang.JPG",
};

const rawMarkets = [
  ["pasar-johar-utara", "Pasar Johar Utara", "Semarang Tengah", "Jl. Alon-Alon Timur, Kauman", "Pasar Kota"],
  ["pasar-johar-tengah", "Pasar Johar Tengah", "Semarang Tengah", "Jl. Alon-Alon Timur, Kauman", "Pasar Kota"],
  ["pasar-johar-selatan", "Pasar Johar Selatan", "Semarang Tengah", "Jl. Alon-Alon Timur, Kauman", "Pasar Kota"],
  ["shopping-centre-johar", "Shopping Centre Johar", "Semarang Tengah", "Jl. K.H. Agus Salim No. 1-2, Kauman", "Pasar Kota"],
  ["pasar-yaik-baru", "Pasar Yaik Baru", "Semarang Tengah", "Jl. Alon-Alon Timur, Kauman", "Pasar Kota"],
  ["pasar-yaik-permai", "Pasar Yaik Permai", "Semarang Tengah", "Jl. Alon-Alon Timur, Kauman", "Pasar Kota"],
  ["pasar-pungkuran", "Pasar Pungkuran", "Semarang Tengah", "Jl. Kanjengan, RW 7, Pendrikan Kidul", "Pasar Wilayah"],
  ["pasar-bubakan", "Pasar Bubakan", "Semarang Tengah", "Jl. Bubakan", "Pasar Kota"],
  ["pasar-karimata", "Pasar Karimata", "Semarang Timur", "Jl. Purwosari Raya", "Pasar Kota"],
  ["pasar-langgar", "Pasar Langgar", "Semarang Timur", "Jl. Kartini Raya", "Pasar Wilayah"],
  ["pasar-rejomulyo", "Pasar Rejomulyo", "Semarang Timur", "Jl. Pengapon", "Pasar Kota"],
  ["pasar-dargo", "Pasar Dargo", "Semarang Timur", "Jl. Dr. Cipto No. 33", "Pasar Kota"],
  ["pasar-waru-indah", "Pasar Waru Indah", "Gayamsari", "Jl. Sawah Besar No. 13", "Pasar Lingkungan"],
  ["pasar-surtikanti", "Pasar Surtikanti", "Semarang Utara", "Jl. Anggraeni Barat, Bulu Lor", "Pasar Lingkungan"],
  ["pasar-tanah-mas", "Pasar Tanah Mas", "Semarang Utara", "Jl. Tanah Mas", "Pasar Lingkungan"],
  ["pasar-purwogondo", "Pasar Purwogondo", "Semarang Utara", "Jl. Tambra", "Pasar Lingkungan"],
  ["pasar-boom-lama", "Pasar Boom Lama", "Semarang Utara", "Jl. Boom Lama", "Pasar Lingkungan"],
  ["pasar-bulu", "Pasar Bulu", "Semarang Selatan", "Jl. Mgr. Soegiyopranoto", "Pasar Kota"],
  ["pasar-randusari", "Pasar Randusari", "Semarang Selatan", "Jl. Kyai Saleh", "Pasar Wilayah"],
  ["pasar-sampangan", "Pasar Sampangan", "Gajah Mungkur", "Jl. Tugu Suharto", "Pasar Wilayah"],
  ["pasar-sampangan-baru", "Pasar Sampangan Baru", "Gajah Mungkur", null, "Pasar Wilayah"],
  ["pasar-karangayu", "Pasar Karangayu", "Semarang Barat", "Jl. Jend. Sudirman", "Pasar Kota"],
  ["pasar-simongan", "Pasar Simongan", "Semarang Barat", "Jl. WR. Supratman", "Pasar Lingkungan"],
  ["pasar-manyaran", "Pasar Manyaran", "Semarang Barat", "Jl. Manyaran", "Pasar Wilayah"],
  ["pasar-purwoyoso", "Pasar Purwoyoso", "Ngaliyan", "Jl. Pasadena", "Pasar Lingkungan"],
  ["pasar-ngaliyan", "Pasar Ngaliyan", "Ngaliyan", "Jl. Prof. Hamka", "Pasar Wilayah"],
  ["pasar-jerakah", "Pasar Jerakah", "Ngaliyan", "Jl. Siliwangi", "Pasar Wilayah"],
  ["pasar-mangkang", "Pasar Mangkang", "Ngaliyan", "Jl. Siliwangi", "Pasar Wilayah"],
  ["pasar-mijen", "Pasar Mijen", "Mijen", "Jl. Mijen Raya", "Pasar Lingkungan"],
  ["pasar-gunungpati", "Pasar Gunungpati", "Gunungpati", "Jl. Gunungpati Raya", "Pasar Lingkungan"],
  ["pasar-peterongan", "Pasar Peterongan", "Semarang Selatan", "Jl. MT. Haryono", "Pasar Kota"],
  ["pasar-wonodri", "Pasar Wonodri", "Semarang Selatan", "Jl. MT. Haryono", "Pasar Wilayah"],
  ["pasar-sisingamangaraja", "Pasar Sisingamangaraja", "Candisari", "Jl. Sisingamangaraja", "Pasar Lingkungan"],
  ["pasar-kagok", "Pasar Kagok", "Candisari", "Jl. Kagok Raya", "Pasar Lingkungan"],
  ["pasar-jangli", "Pasar Jangli", "Candisari", "Jl. Jangli Raya", "Pasar Lingkungan"],
  ["pasar-jatingaleh", "Pasar Jatingaleh", "Banyumanik", "Jl. Teuku Umar No. 102", "Pasar Wilayah"],
  ["pasar-rasamala", "Pasar Rasamala", "Banyumanik", "Jl. Rasamala Timur", "Pasar Lingkungan"],
  ["pasar-damar", "Pasar Damar", "Banyumanik", "Jl. Damar Raya 9B", "Pasar Lingkungan"],
  ["pasar-srondol", "Pasar Srondol", "Banyumanik", "Jl. Protosari I", "Pasar Lingkungan"],
  ["pasar-banyumanik", "Pasar Banyumanik", "Banyumanik", "Jl. Banyumanik Raya No. 88", "Pasar Lingkungan"],
  ["pasar-genuk", "Pasar Genuk", "Genuk", "Jl. Raya Genuk", "Pasar Lingkungan"],
  ["pasar-bangetayu", "Pasar Bangetayu", "Genuk", "Jl. Bangetayu Raya", "Pasar Lingkungan"],
  ["pasar-suryo-kusumo", "Pasar Suryo Kusumo", "Pedurungan", "Jl. Suryokusumo", "Pasar Lingkungan"],
  ["pasar-satrio-wibowo", "Pasar Satrio Wibowo", "Pedurungan", "Jl. Satriowibowo", "Pasar Lingkungan"],
  ["pasar-udan-riris", "Pasar Udan Riris", "Pedurungan", "Jl. Udan Riris", "Pasar Lingkungan"],
  ["pasar-tlogosari", "Pasar Tlogosari", "Pedurungan", "Jl. Supriyadi", "Pasar Lingkungan"],
  ["pasar-penggaron", "Pasar Penggaron", "Pedurungan", "Terminal Penggaron", "Pasar Kota"],
  ["pasar-pedurungan", "Pasar Pedurungan", "Pedurungan", "Jl. Fatmawati No. 88", "Pasar Wilayah"],
  ["pasar-gayamsari", "Pasar Gayamsari", "Gayamsari", "Jl. Majapahit", "Pasar Wilayah"],
  ["pasar-kedungmundo", "Pasar Kedungmundo", "Tembalang", "Jl. Tentara Pelajar", "Pasar Lingkungan"],
  ["pasar-mrican", "Pasar Mrican", "Semarang Selatan", "Jl. Tentara Pelajar", "Pasar Wilayah"],
  ["pasar-meteseh", "Pasar Meteseh", "Tembalang", null, "Pasar Lingkungan"],
  ["pasar-banjar-dowo", "Pasar Banjar Dowo", "Genuk", "Jl. Banjar Dowo", "Pasar Lingkungan"],
  ["pasar-gedawang", "Pasar Gedawang", "Banyumanik", null, "Pasar Lingkungan"],
];

const markets = rawMarkets.map(([slug, name, area, address, type]) => {
  const photo = slug === "pasar-bulu" ? commonsBuluPhoto : slug.startsWith("pasar-johar-") ? commonsJoharPhoto : {};
  const noteParts = [type];
  if (!address) noteParts.push("Alamat rinci belum tersedia di dataset resmi");
  return {
    slug,
    name,
    city: "Semarang",
    area: `Kec. ${area}`,
    address,
    note: noteParts.join(" · "),
    sourceName: MARKET_SOURCE.name,
    sourceUrl: MARKET_SOURCE.url,
    ...photo,
  };
});

const products = [
  {
    slug: "beras",
    name: "Beras C4 Medium",
    category: "POKOK",
    unit: "per kg",
    aliases: "beras medium, nasi",
    official: { min: 13000, minMarket: "SIMONGAN", max: 16500, maxMarket: "PETERONGAN" },
  },
  {
    slug: "gula-pasir",
    name: "Gula Pasir Curah",
    category: "POKOK",
    unit: "per kg",
    aliases: "gula",
    official: { min: 17000, minMarket: "SAMPANGAN", max: 19000, maxMarket: "DARGO" },
  },
  {
    slug: "minyak-goreng",
    name: "Minyak Goreng Curah",
    category: "POKOK",
    unit: "per liter",
    aliases: "minyak",
    official: { min: 18900, minMarket: "JOHAR SELATAN", max: 23000, maxMarket: "MANGKANG" },
  },
  {
    slug: "telur-ayam",
    name: "Telur Ayam Negeri",
    category: "PROTEIN",
    unit: "per kg",
    aliases: "telur",
    official: { min: 24000, minMarket: "DARGO", max: 28000, maxMarket: "DAMAR" },
  },
  {
    slug: "ayam-potong",
    name: "Daging Ayam Broiler",
    category: "PROTEIN",
    unit: "per kg",
    aliases: "ayam potong, ayam broiler",
    official: { min: 36000, minMarket: "DARGO", max: 44000, maxMarket: "GUNUNGPATI" },
  },
  {
    slug: "bawang-merah",
    name: "Bawang Merah",
    category: "BUMBU",
    unit: "per kg",
    aliases: "bamer",
    official: { min: 30000, minMarket: "RANDUSARI", max: 40000, maxMarket: "DARGO" },
  },
  {
    slug: "bawang-putih",
    name: "Bawang Putih",
    category: "BUMBU",
    unit: "per kg",
    aliases: "baput, bawang putih kating",
    official: { min: 35000, minMarket: "KARIMATA", max: 40000, maxMarket: "BOOM LAMA" },
  },
  {
    slug: "cabai-merah",
    name: "Cabai Besar",
    category: "BUMBU",
    unit: "per kg",
    aliases: "cabai merah, cabe merah",
    official: { min: 30000, minMarket: "REJOMULYO", max: 66000, maxMarket: "SIMONGAN" },
  },
  {
    slug: "cabai-rawit",
    name: "Cabai Rawit Merah",
    category: "BUMBU",
    unit: "per kg",
    aliases: "cabe rawit",
    official: { min: 58000, minMarket: "JOHAR SELATAN", max: 75000, maxMarket: "REJOMULYO" },
  },
  {
    slug: "tahu",
    name: "Tahu",
    category: "PROTEIN",
    unit: "per kg",
    aliases: "tahu putih",
    official: { min: 8000, minMarket: "SIMONGAN", max: 14000, maxMarket: "WARU INDAH" },
  },
  {
    slug: "tempe",
    name: "Tempe",
    category: "PROTEIN",
    unit: "per kg",
    aliases: "tempe kedelai",
    official: { min: 6000, minMarket: "SIMONGAN", max: 16000, maxMarket: "JOHAR SELATAN" },
  },
  {
    slug: "tomat",
    name: "Tomat",
    category: "SAYUR",
    unit: "per kg",
    aliases: "tomat merah",
    official: { min: 7300, minMarket: "SIMONGAN", max: 17000, maxMarket: "JERAKAH" },
  },
  {
    slug: "ikan-lele",
    name: "Ikan Lele",
    category: "PROTEIN",
    unit: "per kg",
    aliases: "lele",
    official: { min: 20000, minMarket: "GUNUNGPATI", max: 35000, maxMarket: "KARIMATA" },
  },
  {
    slug: "ikan-bandeng",
    name: "Ikan Bandeng",
    category: "PROTEIN",
    unit: "per kg",
    aliases: "bandeng",
    official: { min: 30000, minMarket: "GUNUNGPATI", max: 50000, maxMarket: "JERAKAH" },
  },
];

const productPhotos = {
  beras: {
    imageUrl: "/images/products/beras.jpg",
    imageCredit: "Caiitlnss — CC0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Beras_5kg.jpg",
  },
  "gula-pasir": {
    imageUrl: "/images/products/gula-pasir.jpg",
    imageCredit: "Lcarsdata — CC BY-SA 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Sugar_on_a_blue_plate_(close_up).jpg",
  },
  "minyak-goreng": {
    imageUrl: "/images/products/minyak-goreng.jpg",
    imageCredit: "Samsule2 — CC BY-SA 4.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Vegetable_Oil_inside_a_plate_02.jpg",
  },
  "telur-ayam": {
    imageUrl: "/images/products/telur-ayam.jpg",
    imageCredit: "Krzysztof Golik — CC BY-SA 4.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Egg_cartons_with_chicken_eggs_03.jpg",
  },
  "ayam-potong": {
    imageUrl: "/images/products/ayam-potong.jpg",
    imageCredit: "gran — CC BY 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Raw_chicken_thighs.jpg",
  },
  "bawang-merah": {
    imageUrl: "/images/products/bawang-merah.jpg",
    imageCredit: "Enochlau — CC BY-SA 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Shallots.jpg",
  },
  "bawang-putih": {
    imageUrl: "/images/products/bawang-putih.jpg",
    imageCredit: "Ivar Leidus — CC BY-SA 4.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Garlic_bulbs_and_cloves.jpg",
  },
  "cabai-merah": {
    imageUrl: "/images/products/cabai-merah.jpg",
    imageCredit: "Undeka 11 — CC BY-SA 4.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Fresh_Red_Curly_Chili_Peppers_(Capsicum_annuum)_Pile.jpg",
  },
  "cabai-rawit": {
    imageUrl: "/images/products/cabai-rawit.jpg",
    imageCredit: "Taman Renyah — CC BY 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Cabe_Rawit.JPG",
  },
  tahu: {
    imageUrl: "/images/products/tahu.jpg",
    imageCredit: "Taman Renyah — CC BY 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Tahu_Tofu_products.JPG",
  },
  tempe: {
    imageUrl: "/images/products/tempe.jpg",
    imageCredit: "Cdc — CC BY-SA 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Tempeh_uncooked.jpg",
  },
  tomat: {
    imageUrl: "/images/products/tomat.jpg",
    imageCredit: "FoeNyx — CC BY-SA 3.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Tomatoes_plain_and_sliced.jpg",
  },
  "ikan-lele": {
    imageUrl: "/images/products/ikan-lele.jpg",
    imageCredit: "Explora20 — CC0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:The_Lele_fish.jpg",
  },
  "ikan-bandeng": {
    imageUrl: "/images/products/ikan-bandeng.jpg",
    imageCredit: "Elisabeth Morcel — CC BY-SA 4.0, Wikimedia Commons",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Chanos_chanos.jpg",
  },
};

const productsWithMeta = products.map((product) => ({
  ...product,
  sourceName: PRICE_SOURCE.name,
  sourceUrl: PRICE_PAGE,
  ...productPhotos[product.slug],
}));

const officialNameToSlug = {
  "JOHAR SELATAN": "pasar-johar-selatan",
  SIMONGAN: "pasar-simongan",
  PETERONGAN: "pasar-peterongan",
  SAMPANGAN: "pasar-sampangan",
  DARGO: "pasar-dargo",
  MANGKANG: "pasar-mangkang",
  DAMAR: "pasar-damar",
  KARIMATA: "pasar-karimata",
  REJOMULYO: "pasar-rejomulyo",
  "BOOM LAMA": "pasar-boom-lama",
  GUNUNGPATI: "pasar-gunungpati",
  RANDUSARI: "pasar-randusari",
  "WARU INDAH": "pasar-waru-indah",
  JERAKAH: "pasar-jerakah",
};

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("SEED_ADMIN_PASSWORD belum diisi");

  // Data lama bersifat contoh dan diganti seluruhnya dengan data terverifikasi sumber resmi.
  await prisma.priceSubmission.deleteMany({});
  await prisma.market.deleteMany({});
  await prisma.product.deleteMany({});

  const admin = await prisma.user.upsert({
    where: { email: "admin@hargapasar.local" },
    update: { role: "ADMIN", emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z") },
    create: {
      id: "seed-admin",
      email: "admin@hargapasar.local",
      name: "Admin HargaPasar",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "ADMIN",
      emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
    },
  });

  for (const market of markets) {
    await prisma.market.create({ data: market });
  }

  const marketBySlug = new Map((await prisma.market.findMany()).map((item) => [item.slug, item.id]));
  const recordedAt = new Date("2026-11-27T07:00:00.000Z");

  for (const product of productsWithMeta) {
    const { official, ...record } = product;
    const created = await prisma.product.create({ data: record });

    const points = [
      { slug: officialNameToSlug[official.minMarket], price: official.min, kind: "terendah" },
      { slug: officialNameToSlug[official.maxMarket], price: official.max, kind: "tertinggi" },
    ];

    for (const point of points) {
      if (!point.slug || !marketBySlug.has(point.slug)) {
        throw new Error(`Pasar resmi tidak ditemukan untuk ${official.minMarket}/${official.maxMarket}`);
      }
      await prisma.priceSubmission.create({
        data: {
          id: `resmi-${created.slug}-${point.kind}`,
          productId: created.id,
          marketId: marketBySlug.get(point.slug),
          userId: admin.id,
          price: point.price,
          unit: created.unit,
          note: `SIHARPA Pemkot Semarang, 27 Nov 2026 — harga ${point.kind} kota.`,
          status: "APPROVED",
          reviewerId: admin.id,
          reviewedAt: recordedAt,
          createdAt: recordedAt,
        },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log(`Seed selesai: ${markets.length} pasar Semarang, ${products.length} bahan, ${products.length * 2} harga resmi.`);
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
