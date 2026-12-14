import { NextResponse } from "next/server";
import { loadDynamicPortfolioData } from "@/lib/portfolio-loader";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await loadDynamicPortfolioData();
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
