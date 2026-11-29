import { prisma } from "@/lib/db";
import { average, median, percentageChange, priceDirection, priceSpread } from "@/lib/price";
import type { ProductCategory } from "@prisma/client";

export type LatestPrice = {
  id: string;
  userId: string | null;
  price: number;
  unit: string;
  note: string | null;
  createdAt: Date;
  confirmedAt: Date | null;
  confirmations: number;
  product: {
    id: string;
    slug: string;
    name: string;
    category: ProductCategory;
    unit: string;
    aliases: string | null;
  };
  market: { id: string; slug: string; name: string; city: string; area: string };
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  market?: string;
  sort?: "termurah" | "termahal" | "terbaru" | "terpopuler";
};

type PriceRecord = {
  id: string;
  userId: string | null;
  price: number;
  unit: string;
  note: string | null;
  createdAt: Date;
  product: {
    id: string;
    slug: string;
    name: string;
    category: ProductCategory;
    unit: string;
    aliases: string | null;
  };
  market: { id: string; slug: string; name: string; city: string; area: string };
  confirmations: { createdAt: Date }[];
};

const latestSelect = {
  id: true,
  userId: true,
  price: true,
  unit: true,
  note: true,
  createdAt: true,
  product: {
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      unit: true,
      aliases: true,
    },
  },
  market: { select: { id: true, slug: true, name: true, city: true, area: true } },
  confirmations: { select: { createdAt: true } },
} as const;

function toLatest(record: PriceRecord): LatestPrice {
  const dates = record.confirmations.map((item) => item.createdAt.getTime());
  return {
    id: record.id,
    userId: record.userId,
    price: record.price,
    unit: record.unit,
    note: record.note,
    createdAt: record.createdAt,
    confirmedAt: dates.length ? new Date(Math.max(...dates)) : null,
    confirmations: dates.length,
    product: record.product,
    market: record.market,
  };
}

export function keepLatestPerPair(records: PriceRecord[]): LatestPrice[] {
  const seen = new Set<string>();
  const result: LatestPrice[] = [];
  for (const record of records) {
    const key = `${record.product.id}:${record.market.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(toLatest(record));
  }
  return result;
}

export async function getMarkets() {
  return prisma.market.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { prices: { where: { status: "APPROVED" } } } },
    },
  });
}

export async function getProducts() {
  return prisma.product.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { prices: { where: { status: "APPROVED" } } } },
    },
  });
}

export async function getLatestPrices(): Promise<LatestPrice[]> {
  const records = await prisma.priceSubmission.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    take: 1200,
    select: latestSelect,
  });
  return keepLatestPerPair(records as PriceRecord[]);
}

export async function getCatalog(filters: CatalogFilters = {}) {
  let items = await getLatestPrices();
  const query = filters.q?.trim().toLowerCase();
  if (query) {
    items = items.filter((item) =>
      `${item.product.name} ${item.product.aliases ?? ""} ${item.market.name} ${item.market.area}`
        .toLowerCase()
        .includes(query),
    );
  }
  if (filters.category && filters.category !== "SEMUA") {
    items = items.filter((item) => item.product.category === filters.category);
  }
  if (filters.market && filters.market !== "SEMUA") {
    items = items.filter((item) => item.market.slug === filters.market);
  }

  if (filters.sort === "termurah") items.sort((a, b) => a.price - b.price);
  else if (filters.sort === "termahal") items.sort((a, b) => b.price - a.price);
  else if (filters.sort === "terpopuler") items.sort((a, b) => b.confirmations - a.confirmations);
  else items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return items;
}

export async function getOverview() {
  const [marketCount, productCount, submissionCount, contributorCount, last] = await Promise.all([
    prisma.market.count(),
    prisma.product.count(),
    prisma.priceSubmission.count({ where: { status: "APPROVED" } }),
    prisma.user.count({ where: { emailVerifiedAt: { not: null } } }),
    prisma.priceSubmission.findFirst({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    }),
  ]);
  const latest = await getLatestPrices();
  const prices = latest.map((item) => item.price);
  return {
    markets: marketCount,
    products: productCount,
    submissions: submissionCount,
    contributors: contributorCount,
    lastUpdated: last?.createdAt ?? null,
    average: average(prices),
    median: median(prices),
    spread: priceSpread(prices),
  };
}

export async function getProductDetail(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return null;
  const [records, history] = await Promise.all([
    prisma.priceSubmission.findMany({
      where: { productId: product.id, status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 300,
      select: latestSelect,
    }),
    prisma.priceSubmission.findMany({
      where: { productId: product.id, status: "APPROVED" },
      orderBy: { createdAt: "asc" },
      take: 24,
      select: { price: true, createdAt: true, market: { select: { name: true } } },
    }),
  ]);
  const prices = keepLatestPerPair(records as PriceRecord[]).sort((a, b) => a.price - b.price);
  const values = prices.map((item) => item.price);
  const latestAverage = average(values);
  const previousAverage = average(history.slice(-8, -4).map((item) => item.price));
  return {
    product,
    prices,
    history,
    stats: {
      average: latestAverage,
      median: median(values),
      cheapest: prices[0] ?? null,
      expensive: prices[prices.length - 1] ?? null,
      spread: priceSpread(values),
      change: percentageChange(latestAverage, previousAverage),
      direction: priceDirection(latestAverage, previousAverage),
    },
  };
}

export async function getMarketDetail(slug: string) {
  const market = await prisma.market.findUnique({ where: { slug } });
  if (!market) return null;
  const records = await prisma.priceSubmission.findMany({
    where: { marketId: market.id, status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    take: 400,
    select: latestSelect,
  });
  const prices = keepLatestPerPair(records as PriceRecord[]).sort((a, b) =>
    a.product.name.localeCompare(b.product.name, "id"),
  );
  return { market, prices };
}

export async function getAdminQueue() {
  return prisma.priceSubmission.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: 50,
    include: {
      product: { select: { name: true, unit: true, slug: true } },
      market: { select: { name: true, area: true } },
      user: { select: { name: true, email: true } },
    },
  });
}

export async function getUserActivity(userId: string) {
  const [submissions, confirmations] = await Promise.all([
    prisma.priceSubmission.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        product: { select: { name: true, slug: true } },
        market: { select: { name: true, slug: true } },
      },
    }),
    prisma.priceConfirmation.count({ where: { userId } }),
  ]);
  return { submissions, confirmations };
}
