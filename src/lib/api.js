// Talks to the Google Apps Script web app (the Google Sheet).

// True on the test site (staging.giftdrive.projectnemo.org). Set when it's built.
export const IS_TEST_SITE = import.meta.env.VITE_TEST_SITE === "true";

export async function send(endpoint, data) {
  // The test site never sends anything: no rows in the Sheet, no emails.
  if (IS_TEST_SITE) {
    console.info("[test site] not sent:", data);
    await new Promise((r) => setTimeout(r, 400));
    return { ok: true, test: true, code: data && data.type === "money" ? (data.code || "GD-TEST") : "", receipt: false };
  }
  if (!endpoint) throw new Error("not-connected");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(data),
    keepalive: true, // finishes saving even if the donor heads off to pay
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.ok === false) throw new Error(out.error || "Request failed");
  return out;
}

const withParam = (endpoint, p) => endpoint + (endpoint.includes("?") ? "&" : "?") + p;

export async function getContent(endpoint, timeoutMs = 8000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(withParam(endpoint, "content=1"), { signal: ctl.signal });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function getProgress(endpoint) {
  const res = await fetch(withParam(endpoint, "progress=1"));
  return res.json();
}

// Asks the Apps Script for a Stripe card checkout with the amount filled in.
// Returns { ok, url } or { ok: false } (then the site uses the plain Payment Link).
export async function startCheckout(endpoint, { amount, cover, code, email }) {
  if (!endpoint) return { ok: false };
  const q = new URLSearchParams({
    checkout: "1", amount: String(amount), cover: cover ? "1" : "0",
    code: code || "", email: email || "", site: IS_TEST_SITE ? "test" : "live",
  });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(withParam(endpoint, q.toString()), { signal: ctl.signal });
    return await res.json();
  } catch (err) {
    return { ok: false, error: String(err) };
  } finally {
    clearTimeout(timer);
  }
}
