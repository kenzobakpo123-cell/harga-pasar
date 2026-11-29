import { NextResponse } from "next/server";
import { getMarkets, getProducts } from "@/lib/queries";

export async function GET() {
  const [markets, products] = await Promise.all([getMarkets(), getProducts()]);
  return NextResponse.json({
    markets: markets.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      area: item.area,
      city: item.city,
      address: item.address,
      imageUrl: item.imageUrl,
      imageCredit: item.imageCredit,
      sourceUrl: item.sourceUrl,
    })),
    products: products.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      unit: item.unit,
      category: item.category,
      imageUrl: item.imageUrl,
      imageCredit: item.imageCredit,
      sourceUrl: item.sourceUrl,
    })),
  });
}
