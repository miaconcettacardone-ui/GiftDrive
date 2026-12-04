import { useState } from "react";
import { useSite } from "../data/SiteContext.jsx";
import { send } from "../lib/api.js";

// "Join the NEMO Newsletter" band, matching the one on projectnemo.org.
export default function Newsletter() {
  const { S } = useSite();
  const [f, setF] = useState({ firstName: "", email: "", website: "" });
  const [state, setState] = useState(""); // "", sending, done, already, error
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) return setError("Please enter a valid email.");
    if (f.website) return setState("done"); // spam bot
    setState("sending");
    try {
      const out = await send(S.formEndpoint, { type: "newsletter", firstName: f.firstName.trim(), email: f.email.trim(), source: "Gift Drive website" });
      setState(out.already ? "already" : "done");
    } catch (err) {
      console.error(err);
      setState("");
      setError("Something went wrong. Please try again in a minute.");
    }
  }

  return (
    <section id="newsletter" className="newsletter">
      <div className="wrap newsletter-inner">
        <div className="newsletter-text">
          <h2>Join the NEMO Newsletter</h2>
          <p>Updates on the gift drive, wildlife and community stories, and new ways to make a difference. No spam, ever.</p>
        </div>
        {state === "done" || state === "already" ? (
          <p className="newsletter-done" role="status">
            {state === "already" ? "You're already on the list. Thank you!" : "You're signed up! Check your inbox for a welcome email."}
          </p>
        ) : (
          <form className="newsletter-form" noValidate onSubmit={submit}>
            <label className="sr-only" htmlFor="nl-name">First name (optional)</label>
            <input id="nl-name" placeholder="First name" autoComplete="given-name" value={f.firstName} onChange={set("firstName")} />
            <label className="sr-only" htmlFor="nl-email">Email</label>
            <input id="nl-email" type="email" placeholder="Your email" autoComplete="email" required value={f.email} onChange={set("email")} aria-invalid={error ? "true" : undefined} />
            <label className="hp" aria-hidden="true">Leave this empty<input tabIndex="-1" autoComplete="off" value={f.website} onChange={set("website")} /></label>
            <button type="submit" className="btn" disabled={state === "sending"}>{state === "sending" ? "Signing up…" : "Sign up"}</button>
            {error && <p className="newsletter-error" role="alert">{error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
