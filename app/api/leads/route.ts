import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const webhook = process.env.MAKE_WEBHOOK_URL;
  if (!webhook) {
    return NextResponse.json({ ok: false, error: "Missing MAKE_WEBHOOK_URL" }, { status: 500 });
  }

  const payload = await req.json();

  try {
    const r = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!r.ok) {
      return NextResponse.json({ ok: false, error: "Webhook not ok" }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Webhook request failed" }, { status: 500 });
  }
}
