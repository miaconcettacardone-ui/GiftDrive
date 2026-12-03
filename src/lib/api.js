// Talks to the Google Apps Script web app (the Google Sheet).

export async function send(endpoint, data) {
  if (!endpoint) throw new Error("not-connected");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(data),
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
