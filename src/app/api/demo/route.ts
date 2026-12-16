import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { demoEmailText, parseDemoRequest } from '@/lib/demo-request';

// POST /api/demo: a "Book a demo" request, emailed to the team (DEMO_TO) over SMTP.
// Settings: SMTP_HOST, SMTP_PORT (587), SMTP_USER, SMTP_PASS, SMTP_FROM, SMTP_SECURE ("true" for port 465), DEMO_TO.
// Without them the route answers 503 { error: 'not_configured' } and the form offers email instead.

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

/** At most 5 sends per address per 10 minutes (per server instance; enough to stop a form being hammered). */
function limited(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) for (const [k, v] of recent) if (v.every((t) => now - t >= WINDOW_MS)) recent.delete(k);
  return hits.length > MAX_PER_WINDOW;
}

/** The visitor's address as the proxy saw it: X-Real-IP (set by Traefik/Coolify), else the last X-Forwarded-For hop. */
function clientIp(req: Request): string {
  const real = req.headers.get('x-real-ip')?.trim();
  if (real) return real;
  const hops = (req.headers.get('x-forwarded-for') ?? '').split(',').map((h) => h.trim()).filter(Boolean);
  return hops[hops.length - 1] ?? 'unknown';
}

function mailer() {
  const host = process.env.SMTP_HOST?.trim();
  const to = process.env.DEMO_TO?.trim();
  const from = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();
  if (!host || !to || !from) return null;
  const port = Number(process.env.SMTP_PORT) || 587;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? '' } : undefined,
  });
  return { transport, to, from };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'The request could not be read.' }, { status: 400 });
  }

  // A field people never see: bots fill it in. Answer as if it worked and send nothing.
  if (typeof (body as Record<string, unknown>)?.website === 'string' && (body as Record<string, string>).website.trim() !== '') {
    return NextResponse.json({ ok: true });
  }

  const parsed = parseDemoRequest(body);
  if ('errors' in parsed) return NextResponse.json({ error: 'Some fields need fixing.', fields: parsed.errors }, { status: 400 });

  const m = mailer();
  if (!m) {
    console.warn('demo request: not sent, because SMTP_HOST, SMTP_FROM (or SMTP_USER) and DEMO_TO are not all set');
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  // Only real sends count, so a few typos never lock anyone out.
  if (limited(clientIp(req))) {
    return NextResponse.json({ error: 'Too many requests. Try again in a few minutes.' }, { status: 429 });
  }

  const r = parsed.request;
  try {
    await m.transport.sendMail({
      from: m.from,
      to: m.to,
      replyTo: { name: r.name, address: r.email },
      subject: `Demo request: ${r.company} (${r.size})`,
      text: demoEmailText(r),
    });
  } catch (err) {
    console.error('demo request: email failed', err);
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
