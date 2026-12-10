import { NextResponse } from "next/server";
import { getSiteStats } from "@/lib/stats/public-stats";

// refreshed at most once a minute, so visitors don't hit the database on every view
export const revalidate = 60;

/** The numbers in the header; null when the database can't be reached. */
export async function GET() {
  return NextResponse.json(await getSiteStats());
}
