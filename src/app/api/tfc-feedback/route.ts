import { NextRequest, NextResponse } from "next/server";

/**
 * TFC feedback (observations, suggestions, appreciation) from allabouttfc.com.
 * Posts to its own Google Apps Script web app (apps-script/tfc-feedback.gs),
 * which writes to a separate, leaders-only feedback sheet.
 *
 * Nothing that identifies the sender is added here: no IP address, no device
 * details. Name and phone are only there if they typed them.
 *
 * Env:
 *   TFC_FEEDBACK_WEBAPP_URL  the Apps Script "/exec" web app URL (required)
 *   TFC_FEEDBACK_API_KEY     shared secret, sent as ?key= (must match the script)
 */
const WEBAPP_URL = process.env.TFC_FEEDBACK_WEBAPP_URL || "";
const API_KEY = process.env.TFC_FEEDBACK_API_KEY || "";

const KINDS = ["Observation", "Suggestion", "Appreciation"];
const JOINED = ["In person", "Online", "Both"];
const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function GET() {
  return NextResponse.json({ ready: Boolean(WEBAPP_URL) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (body?.website) return NextResponse.json({ ok: true }); // bot trap

    if (!WEBAPP_URL) {
      return NextResponse.json({ ok: false, error: "Feedback isn't connected yet" }, { status: 503 });
    }

    const entry = {
      kind: text(body?.kind, 20),
      about: Array.isArray(body?.about) ? body.about.map((v: unknown) => text(v, 40)).filter(Boolean).slice(0, 12) : [],
      joined: text(body?.joined, 20),
      message: text(body?.message, 2000),
      name: text(body?.name, 80),
      phone: text(body?.phone, 40),
      share: body?.share === true && body?.kind === "Appreciation",
    };

    if (!KINDS.includes(entry.kind) || !JOINED.includes(entry.joined) || !entry.about.length || entry.message.length < 3) {
      return NextResponse.json({ ok: false, error: "Some answers are missing" }, { status: 400 });
    }

    const url = new URL(WEBAPP_URL);
    if (API_KEY) url.searchParams.set("key", API_KEY);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    const response = await fetch(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    const raw = await response.text();
    let data: { ok?: boolean; error?: string } | null = null;
    try {
      data = JSON.parse(raw);
    } catch {
      console.error("TFC feedback: Apps Script sent non-JSON:", raw.slice(0, 300));
      return NextResponse.json({ ok: false, error: "Invalid response from the sheet" }, { status: 502 });
    }
    if (!data?.ok) {
      console.error("TFC feedback: Apps Script error:", data?.error);
      return NextResponse.json({ ok: false, error: data?.error || "Submission failed" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    console.error("TFC feedback error:", error);
    return NextResponse.json({ ok: false, error: aborted ? "Request timed out" : "Server error" }, { status: 500 });
  }
}
