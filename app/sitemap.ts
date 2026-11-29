import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { appUrl } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const [markets, products] = await Promise.all([
    prisma.market.findMany({ select: { slug: true }, orderBy: { name: "asc" } }),
    prisma.product.findMany({ select: { slug: true }, orderBy: { name: "asc" } }),
  ]);

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/harga`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/pasar`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/tentang`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/kirim-harga`, changeFrequency: "monthly", priority: 0.5 },
    ...markets.map((market) => ({
      url: `${base}/pasar/${market.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...products.map((product) => ({
      url: `${base}/bahan/${product.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
