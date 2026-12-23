import { composeContact, parseContact } from "@/lib/contact";

/**
 * Emails the contact form to the hosts through Resend. Needs, in Vercel:
 *   RESEND_API_KEY
 *   CONTACT_FROM_EMAIL    an address on a domain verified in Resend
 *   CONTACT_NOTIFY_EMAIL  the inbox that should receive messages
 *
 * Until those exist the contact page never calls this: it opens the visitor's
 * own email app instead. Nothing is stored or logged, and a message that did
 * not send must never look like it did.
 */
export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  // Hidden field only bots fill in.
  if (raw && typeof raw.company === "string" && raw.company.trim()) {
    return Response.json({ ok: true });
  }
  const parsed = parseContact(raw);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });

  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_NOTIFY_EMAIL } = process.env;
  const failed = () => Response.json({ error: "Your message didn't send." }, { status: 502 });
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_NOTIFY_EMAIL) return failed();

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: CONTACT_NOTIFY_EMAIL,
        reply_to: parsed.email,
        ...composeContact(parsed),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return Response.json({ ok: true });
    console.error("[contact] Resend refused the message:", res.status);
  } catch {
    console.error("[contact] could not reach Resend");
  }
  return failed();
}
