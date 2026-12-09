import "server-only";
import { NextResponse } from "next/server";
import { allow } from "./rate-limit";
import { isBot } from "./request";
import { visitorHash } from "./visitor";

const EVENTS_PER_MINUTE = 120;

/**
 * Common checks for every tracking endpoint. Returns the visitor hash,
 * or a response to send back (bots and floods are quietly ignored with 204).
 */
export async function guardTracking(
  req: Request,
): Promise<{ visitor: string } | { response: NextResponse }> {
  if (isBot(req)) return { response: new NextResponse(null, { status: 204 }) };
  const visitor = await visitorHash(req);
  if (!allow(visitor, EVENTS_PER_MINUTE))
    return { response: new NextResponse(null, { status: 429 }) };
  return { visitor };
}

export async function readJson<T>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export const badRequest = (error: string) =>
  NextResponse.json({ error }, { status: 400 });
export const noContent = () => new NextResponse(null, { status: 204 });
