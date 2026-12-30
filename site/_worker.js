// Runs on Cloudflare Pages. It handles POST /api/contact by emailing the form
// message through Resend, and serves the static site for everything else.
//
// Set in Cloudflare (Settings > Variables and Secrets):
//   RESEND_API_KEY  required, type "Secret"
//   CONTACT_TO      optional, where messages are delivered
//   CONTACT_FROM    optional, needs a domain verified in Resend

const DEFAULT_TO = "info@proemployment.com.mv";
const DEFAULT_FROM = "Pro Employment Website <onboarding@resend.dev>";
const LIMITS = { firstName: 100, lastName: 100, email: 254, subject: 200, message: 5000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") return handleContact(request, env, url);
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env, url) {
  if (request.method !== "POST") return reply(405, "Method not allowed", { Allow: "POST" });

  // Only accept messages sent from this website's own pages.
  if (request.headers.get("Origin") !== url.origin) return reply(403, "Forbidden");

  let input;
  try {
    input = await request.json();
  } catch {
    return reply(400, "Invalid request");
  }
  if (!input || typeof input !== "object") return reply(400, "Invalid request");

  // "website" is a hidden field that only bots fill in. Pretend it worked.
  if (input.website) return reply(200);

  const data = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    data[field] = typeof input[field] === "string" ? input[field].trim() : "";
    if (data[field].length > max) return reply(400, `${field} is too long`);
  }
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(data.email)) {
    return reply(400, "Invalid email address");
  }

  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set");
    return reply(500, "Email is not configured");
  }

  const name = [data.firstName, data.lastName].filter(Boolean).join(" ");
  const subject = (data.subject || `Website enquiry from ${name || data.email}`).replace(/\s+/g, " ");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "User-Agent": "website-contact-form/1.0",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM || DEFAULT_FROM,
        to: [env.CONTACT_TO || DEFAULT_TO],
        reply_to: data.email,
        subject,
        text: `Name: ${name || "-"}\nEmail: ${data.email}\n\n${data.message || "(no message)"}`,
      }),
    });
    if (!response.ok) {
      console.error("Resend error", response.status, await response.text());
      return reply(502, "Could not send the message");
    }
  } catch (error) {
    console.error("Resend request failed", error);
    return reply(502, "Could not send the message");
  }
  return reply(200);
}

function reply(status, error, headers = {}) {
  return Response.json(error ? { error } : { ok: true }, { status, headers });
}
