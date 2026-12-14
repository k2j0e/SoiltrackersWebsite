import { NextResponse } from "next/server";

// Make.com webhook for Haul Network sign-ups (scenario "Soiltrackers — Haul Network sign-up").
// Set MAKE_HAUL_NETWORK_WEBHOOK_URL in the Vercel project environment variables.
const WEBHOOK_URL = process.env.MAKE_HAUL_NETWORK_WEBHOOK_URL || "";

const TRUCK_TYPES = [
  { key: "tandem", label: "Tandem" },
  { key: "triaxle", label: "Tri-axle" },
  { key: "truck_pup", label: "Truck and pup" },
  { key: "end_dump", label: "End dump" },
] as const;

function str(v: unknown, max = 300): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function count(v: unknown): number {
  const n = typeof v === "number" ? v : parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 500) : 0;
}

export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: real people leave this empty. Pretend success so bots move on.
  if (str(data.website)) {
    return NextResponse.json({ ok: true });
  }

  const company = str(data.company, 120);
  const name = str(data.name, 120);
  const phone = str(data.phone, 40);
  const email = str(data.email, 160);
  const cameras = str(data.cameras, 40) || "Not answered";
  const cameraMake = str(data.cameraMake, 120);
  const ownCustomers = str(data.ownCustomers, 1500);
  const notes = str(data.notes, 1500);
  const source = str(data.source, 60) || "direct";
  const areas = Array.isArray(data.areas)
    ? data.areas.map((a) => str(a, 60)).filter(Boolean).slice(0, 10)
    : [];

  const trucksIn = (data.trucks ?? {}) as Record<string, unknown>;
  const ratesIn = (data.rates ?? {}) as Record<string, unknown>;
  const trucks = TRUCK_TYPES.map((t) => ({
    label: t.label,
    count: count(trucksIn[t.key]),
    rate: str(ratesIn[t.key], 20),
  }));
  const total = trucks.reduce((sum, t) => sum + t.count, 0);
  const minHours = str(data.minHours, 20);

  if (!company || !name) {
    return NextResponse.json(
      { ok: false, error: "Company and name are required" },
      { status: 400 }
    );
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return NextResponse.json(
      { ok: false, error: "A phone number with area code is required" },
      { status: 400 }
    );
  }
  if (total < 1) {
    return NextResponse.json(
      { ok: false, error: "Enter how many trucks you run" },
      { status: 400 }
    );
  }
  if (data.consent !== true) {
    return NextResponse.json(
      { ok: false, error: "Consent to be contacted is required" },
      { status: 400 }
    );
  }

  if (!WEBHOOK_URL) {
    console.error("Haul Network sign-up: MAKE_HAUL_NETWORK_WEBHOOK_URL is not set");
    return NextResponse.json(
      { ok: false, error: "Sign-up is not configured" },
      { status: 500 }
    );
  }

  const receivedAt = new Date().toISOString();
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 14px 6px 0;color:#505a60;vertical-align:top;white-space:nowrap">${esc(
      k
    )}</td><td style="padding:6px 0;color:#051914"><strong>${
      esc(v) || "&ndash;"
    }</strong></td></tr>`;
  const truckRows = trucks
    .filter((t) => t.count > 0)
    .map((t) => row(t.label, `${t.count}${t.rate ? ` at $${t.rate}/hr` : ""}`))
    .join("");
  const plural = total === 1 ? "" : "s";

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;color:#051914">
<h2 style="margin:0 0 4px;color:#125b49">New Haul Network sign-up</h2>
<p style="margin:0 0 16px;color:#505a60">${esc(company)}: ${total} truck${plural}</p>
<table style="border-collapse:collapse">
${row("Company", company)}
${row("Contact", name)}
${row("Phone", phone)}
${row("Email", email)}
${truckRows}
${row("Minimum hours", minHours)}
${row("Areas", areas.join(", "))}
${row("Dash cameras", cameras)}
${row("Camera make", cameraMake)}
${row("Their own customers", ownCustomers)}
${row("Notes", notes)}
${row("Consent to contact", "Yes")}
${row("Source", source)}
${row("Submitted", receivedAt)}
</table>
<p style="margin:16px 0 0;color:#505a60">Sent from soiltrackers.com/haul-network</p>
</div>`;

  try {
    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: "haul-network",
        subject: `Haul Network sign-up: ${company} (${total} truck${plural})`,
        html,
        company,
        name,
        phone,
        email,
        total_trucks: total,
        trucks,
        min_hours: minHours,
        areas,
        cameras,
        camera_make: cameraMake,
        own_customers: ownCustomers,
        notes,
        ad_source: source,
        submitted_at: receivedAt,
      }),
    });
    if (!res.ok) {
      console.error("Haul Network webhook error:", res.status, await res.text());
      return NextResponse.json({ ok: false, error: "Could not send" }, { status: 502 });
    }
  } catch (err) {
    console.error("Haul Network webhook dispatch failed:", err);
    return NextResponse.json({ ok: false, error: "Could not send" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
