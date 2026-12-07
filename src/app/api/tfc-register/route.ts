import { NextRequest, NextResponse } from "next/server";

/**
 * TFC 2026 registrations, from the form on allabouttfc.com.
 * Posts to its own Google Apps Script web app (apps-script/tfc-registration.gs),
 * which writes to the TFC registrations sheet.
 *
 * Env:
 *   TFC_REGISTER_WEBAPP_URL  the Apps Script "/exec" web app URL (required)
 *   TFC_REGISTER_API_KEY     shared secret, sent as ?key= (must match the script)
 */
const WEBAPP_URL = process.env.TFC_REGISTER_WEBAPP_URL || "";
const API_KEY = process.env.TFC_REGISTER_API_KEY || "";

const text = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Lets the form know whether the sheet is connected yet. */
export async function GET() {
  return NextResponse.json({ ready: Boolean(WEBAPP_URL) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Honeypot: a filled "website" field means a bot. Pretend it worked.
    if (body?.website) return NextResponse.json({ ok: true });

    if (!WEBAPP_URL) {
      return NextResponse.json({ ok: false, error: "Registration isn't connected yet" }, { status: 503 });
    }

    const entry = {
      formType: "tfc2026",
      fullName: text(body?.fullName),
      phone: text(body?.phone, 40),
      email: text(body?.email),
      location: text(body?.location),
      gender: text(body?.gender, 20),
      ageRange: text(body?.ageRange, 20),
      attending: text(body?.attending, 20),
      firstTime: text(body?.firstTime, 40),
      heardVia: Array.isArray(body?.heardVia) ? body.heardVia.map((v: unknown) => text(v, 40)).filter(Boolean).slice(0, 15) : [],
      heardOther: text(body?.heardOther),
    };

    if (!entry.fullName || entry.phone.replace(/\D/g, "").length < 10 || !entry.location || !entry.heardVia.length) {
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
      console.error("TFC registration: Apps Script sent non-JSON:", raw.slice(0, 300));
      return NextResponse.json({ ok: false, error: "Invalid response from the sheet" }, { status: 502 });
    }
    if (!data?.ok) {
      console.error("TFC registration: Apps Script error:", data?.error);
      return NextResponse.json({ ok: false, error: data?.error || "Submission failed" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    console.error("TFC registration error:", error);
    return NextResponse.json({ ok: false, error: aborted ? "Request timed out" : "Server error" }, { status: 500 });
  }
}
