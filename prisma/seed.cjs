const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const markets = [
  { slug: "pasar-santa", name: "Pasar Santa", city: "Jakarta", area: "Kebayoran Baru", address: "Jl. Cipaku I, Jakarta Selatan", note: "Harga pagi hari cenderung lebih stabil." },
  { slug: "pasar-minggu", name: "Pasar Minggu", city: "Jakarta", area: "Pasar Minggu", address: "Jl. Pasar Minggu Raya, Jakarta Selatan", note: "Pusat sayur dan buah dari petani sekitar." },
  { slug: "pasar-tanah-abang", name: "Pasar Tanah Abang", city: "Jakarta", area: "Tanah Abang", address: "Jl. Fachrudin, Jakarta Pusat", note: "Harga grosir mulai turun menjelang siang." },
  { slug: "pasar-baru", name: "Pasar Baru", city: "Jakarta", area: "Sawah Besar", address: "Jl. Pasar Baru, Jakarta Pusat", note: "Cocok untuk perbandingan harga bahan pokok." },
  { slug: "pasar-kebayoran", name: "Pasar Kebayoran Lama", city: "Jakarta", area: "Kebayoran Lama", address: "Jl. Kebayoran Lama, Jakarta Selatan", note: "Ramai setelah pukul 07.00." },
  { slug: "pasar-jatinegara", name: "Pasar Jatinegara", city: "Jakarta", area: "Jatinegara", address: "Jl. Matraman Raya, Jakarta Timur", note: "Banyak pedagang ikan dari Muara Baru." },
];

const products = [
  { slug: "beras", name: "Beras", category: "POKOK", unit: "per kg", base: 12000, aliases: "nasi" },
  { slug: "minyak-goreng", name: "Minyak goreng", category: "POKOK", unit: "per liter", base: 18000, aliases: "minyak" },
  { slug: "gula-pasir", name: "Gula pasir", category: "POKOK", unit: "per kg", base: 14000, aliases: "gula" },
  { slug: "garam", name: "Garam", category: "POKOK", unit: "per kg", base: 4000, aliases: "garam dapur" },
  { slug: "telur-ayam", name: "Telur ayam", category: "PROTEIN", unit: "per kg", base: 28000, aliases: "telur" },
  { slug: "ayam-potong", name: "Ayam potong", category: "PROTEIN", unit: "per kg", base: 36000, aliases: "ayam" },
  { slug: "ikan-bandeng", name: "Ikan bandeng", category: "PROTEIN", unit: "per kg", base: 30000, aliases: "bandeng" },
  { slug: "cabai-merah", name: "Cabai merah", category: "SAYUR", unit: "per kg", base: 55000, aliases: "cabe merah" },
  { slug: "bawang-merah", name: "Bawang merah", category: "SAYUR", unit: "per kg", base: 38000, aliases: "bamer" },
  { slug: "bawang-putih", name: "Bawang putih", category: "SAYUR", unit: "per kg", base: 42000, aliases: "baput" },
  { slug: "tomat", name: "Tomat", category: "SAYUR", unit: "per kg", base: 18000, aliases: "tomat merah" },
  { slug: "pisang-raja", name: "Pisang raja", category: "BUAH", unit: "per kg", base: 15000, aliases: "pisang" },
];

const factors = [1.06, 0.96, 1.1, 1.14, 0.98, 0.94];

function priceAt(base, factor, marketIndex, week, productIndex) {
  const drift = (week % 3) - 1;
  const jitter = ((productIndex * 7 + marketIndex * 3 + week) % 5) - 2;
  return Math.round((base * factor * (1 + drift * 0.02 + jitter * 0.006)) / 100) * 100;
}

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("SEED_ADMIN_PASSWORD belum diisi");
  const admin = await prisma.user.upsert({
    where: { email: "admin@hargapasar.local" },
    update: { role: "ADMIN", emailVerifiedAt: new Date("2025-01-01T00:00:00.000Z") },
    create: {
      id: "seed-admin",
      email: "admin@hargapasar.local",
      name: "Admin HargaPasar",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "ADMIN",
      emailVerifiedAt: new Date("2025-01-01T00:00:00.000Z"),
    },
  });

  for (const market of markets) {
    await prisma.market.upsert({ where: { slug: market.slug }, update: market, create: market });
  }
  for (const product of products) {
    const { base, ...record } = product;
    await prisma.product.upsert({ where: { slug: record.slug }, update: record, create: record });
  }

  const productRecords = await prisma.product.findMany();
  const marketRecords = await prisma.market.findMany();
  const productBySlug = new Map(productRecords.map((item) => [item.slug, item.id]));
  const marketBySlug = new Map(marketRecords.map((item) => [item.slug, item.id]));

  const now = new Date();
  for (let p = 0; p < products.length; p += 1) {
    const product = products[p];
    for (let m = 0; m < markets.length; m += 1) {
      const market = markets[m];
      for (let week = 0; week < 4; week += 1) {
        const weekDate = new Date(now.getTime() - week * 7 * 24 * 60 * 60 * 1000);
        weekDate.setHours(7 + (m % 3), (p * 3) % 60, 0, 0);
        await prisma.priceSubmission.upsert({
          where: { id: `seed-${product.slug}-${market.slug}-${week}` },
          update: {},
          create: {
            id: `seed-${product.slug}-${market.slug}-${week}`,
            productId: productBySlug.get(product.slug),
            marketId: marketBySlug.get(market.slug),
            userId: admin.id,
            price: priceAt(product.base, factors[m], m, week, p),
            unit: product.unit,
            status: "APPROVED",
            reviewerId: admin.id,
            reviewedAt: weekDate,
            createdAt: weekDate,
          },
        });
      }
    }
  }

  const confirmTargets = await prisma.priceSubmission.findMany({
    where: { status: "APPROVED", createdAt: { gte: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) } },
    take: 12,
    select: { id: true },
  });
  for (const target of confirmTargets) {
    await prisma.priceConfirmation.upsert({
      where: { submissionId_userId: { submissionId: target.id, userId: admin.id } },
      update: {},
      create: { submissionId: target.id, userId: admin.id },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seed selesai: 6 pasar, 12 bahan, 288 harga terverifikasi.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
