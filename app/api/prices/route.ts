import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/queries";
import { catalogSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const filters = catalogSchema.safeParse(params);
  const items = await getCatalog(filters.success ? filters.data : {});
  return NextResponse.json({ items });
}
