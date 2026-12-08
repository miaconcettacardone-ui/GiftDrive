import { useRef, useState } from "react";
import { useSite } from "../data/SiteContext.jsx";
import { PageHero } from "../components/Layout.jsx";
import Icon from "../components/Icon.jsx";
import { send } from "../lib/api.js";

const EMPTY = { firstName: "", lastName: "", email: "", phone: "", topic: "General question", message: "", website: "", newsletter: false };
// Public team inboxes, shown on the page so people can email us directly.
const INBOXES = [
  { label: "Gift drive questions", email: "giftdrive@projectnemo.org" },
  { label: "Donations", email: "donations@projectnemo.org" },
  { label: "Volunteering", email: "volunteer@projectnemo.org" },
  { label: "Anything else about ProjectNEMO", email: "inquiry@projectnemo.org" },
];
const TOPICS = ["General question", "Donating items", "Donating money", "Volunteering", "Pickup or delivery", "Partner organization", "Something else"];

export default function Contact() {
  const { S } = useSite();
  const [f, setF] = useState(EMPTY);
  const [invalid, setInvalid] = useState(new Set());
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const errRef = useRef(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const bad = (k) => (invalid.has(k) ? { "aria-invalid": "true" } : {});

  async function submit(e) {
    e.preventDefault();
    setError("");
    const missing = ["firstName", "email", "message"].filter((k) => !f[k].trim());
    if (f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) missing.push("email");
    if (missing.length) {
      setInvalid(new Set(missing));
      setError("Please fill in your name, a valid email and your message.");
      setTimeout(() => errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 30);
      return;
    }
    if (f.website) return;
    setInvalid(new Set());
    setSending(true);
    try {
      await send(S.formEndpoint, {
        type: "contact",
        firstName: f.firstName.trim(), lastName: f.lastName.trim(), email: f.email.trim(), phone: f.phone.trim(),
        organization: "", contactPref: "Email", topic: f.topic, message: f.message.trim().slice(0, 5000),
        newsletter: f.newsletter ? "Yes" : "No",
      });
      setDone(true);
    } catch (err) {
      console.error(err);
      setError(err.message === "not-connected" ? "Messages aren't connected yet." : "Something went wrong sending your message. Please try again in a minute.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHero label="Questions?" title={<>Contact <em>Us</em></>}>
        Email us directly or send a message below. A member of the team will get back to you, usually within a day or two.
      </PageHero>
      <section className="section">
        <div className="wrap narrow contact-grid">
          {done ? (
            <div className="card thanks" role="status">
              <div className="thanks-icon"><Icon name="check" /></div>
              <h3 className="h3">Message sent</h3>
              <p>Thanks for getting in touch. We'll reply to the email you gave us.</p>
              <button className="btn btn-ghost" type="button" onClick={() => { setF(EMPTY); setDone(false); }}>Send another message</button>
            </div>
          ) : (
            <form className="card" noValidate onSubmit={submit}>
              <div className="grid2">
                <label>First name *<input value={f.firstName} onChange={set("firstName")} autoComplete="given-name" {...bad("firstName")} /></label>
                <label>Last name <span className="muted">(optional)</span><input value={f.lastName} onChange={set("lastName")} autoComplete="family-name" /></label>
                <label>Email *<input type="email" value={f.email} onChange={set("email")} autoComplete="email" {...bad("email")} /></label>
                <label>Phone <span className="muted">(optional)</span><input type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
              </div>
              <label>What's it about?
                <select value={f.topic} onChange={set("topic")}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
              </label>
              <label>Message *<textarea rows="6" value={f.message} onChange={set("message")} {...bad("message")} /></label>
              <label className="check"><input type="checkbox" checked={f.newsletter} onChange={(e) => setF((s) => ({ ...s, newsletter: e.target.checked }))} /> Send me the ProjectNEMO newsletter (updates and new ways to help, no spam).</label>
              <label className="hp" aria-hidden="true">Leave this empty<input tabIndex="-1" autoComplete="off" value={f.website} onChange={set("website")} /></label>
              {error && <p ref={errRef} className="form-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-block" disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
              <p className="hint privacy-note">Emergency? Call 911. We usually reply within a day or two.</p>
            </form>
          )}
          <aside className="contact-side">
            <h3 className="h3">Email us directly</h3>
            <ul className="inboxes">
              {INBOXES.map((x) => (
                <li key={x.email}>
                  <span>{x.label}</span>
                  <a href={`mailto:${x.email}`}><Icon name="mail" /> <span className="addr">{x.email.split("@")[0]}@<wbr />{x.email.split("@")[1]}</span></a>
                </li>
              ))}
            </ul>
            <h3 className="h3 mt">Looking for something?</h3>
            <a className="side-link" href="/get-involved.html"><Icon name="gift" /> Donate items, money or time</a>
            <a className="side-link" href="/need-help.html"><Icon name="heart" /> Ask for help or tell us about someone</a>
            <a className="side-link" href="/get-involved.html#needs"><Icon name="backpack" /> See what we need</a>
            <a className="side-link" href="/the-math.html"><Icon name="money" /> How the numbers work</a>
            <a className="side-link" href="/privacy.html"><Icon name="check" /> How we use your details</a>
            <p className="hint">In an emergency, call 911. For shelter, food or other services, call or text 211.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
