import { useRef, useState } from "react";
import { useSite } from "../../data/SiteContext.jsx";
import Icon from "../../components/Icon.jsx";
import { send } from "../../lib/api.js";

const EMPTY = { forWho: "", firstName: "", lastName: "", phone: "", email: "", area: "", adults: "", kids: "", kidsAges: "", notes: "", understand: false, website: "" };

export default function DriveBys() {
  const { S } = useSite();
  const [f, setF] = useState(EMPTY);
  const [needs, setNeeds] = useState([]);
  const [invalid, setInvalid] = useState(new Set());
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState("");
  const errRef = useRef(null);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const bad = (k) => (invalid.has(k) ? { "aria-invalid": "true" } : {});
  const fail = (msg, fields = []) => {
    setInvalid(new Set(fields));
    setError(msg);
    setTimeout(() => errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 30);
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    const missing = ["forWho", "firstName", "area", "understand"].filter((k) => (typeof f[k] === "boolean" ? !f[k] : !f[k].trim()));
    if (missing.length) return fail("Please fill in the required fields marked with *.", missing);
    if (f.website) return;
    const email = f.email.trim(), phone = f.phone.trim();
    if (!email && !phone) return fail("Please give us a phone number or an email so we can follow up.", ["phone", "email"]);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("That email doesn't look right.", ["email"]);
    setInvalid(new Set());
    const data = {
      type: "help",
      firstName: f.firstName.trim(), lastName: f.lastName.trim(), email, phone,
      organization: "", contactPref: phone && !email ? "Phone" : "Email",
      forWho: f.forWho, area: f.area.trim(),
      adults: parseInt(f.adults) || "", kids: parseInt(f.kids) || "", kidsAges: f.kidsAges.trim(),
      needs: needs.join(", "), notes: f.notes.trim(),
    };
    setSending(true);
    try {
      await send(S.formEndpoint, data);
      const when = (S.timeline.find((t) => /deliver/i.test(t.label)) || {}).dateLabel || "on delivery days";
      setDone(`We've received your request${data.forWho === "Myself / my family" ? "" : " about someone who could use help"}. A volunteer will follow up ${email ? "by email" : "by phone"} if we can bring a care package on our delivery days (${when}).`);
      setTimeout(() => document.getElementById("drive-bys")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    } catch (err) {
      console.error(err);
      fail(err.message === "not-connected" ? "Requests aren't connected yet. Please use our contact page." : "Something went wrong sending your request. Please try again, or use our contact page.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="drive-bys" className="section">
      <div className="wrap narrow">
        <p className="section-label">Care package drop-offs</p>
        <h2>Know Someone Who Needs Help?</h2>
        <p className="section-lead">On delivery days, volunteer teams bring care packages straight to neighbors experiencing homelessness and to families we know are struggling. Everyone gets to choose a package. You can ask for help for yourself, or tell us about someone who could use it.</p>
        <div className="emergency" role="note">
          <p><strong>In an emergency, call 911.</strong> If someone is in danger, hurt or seriously ill, please do not call us: call 911.</p>
          <p>Need shelter, food or other services now? Call or text <a href="tel:211"><strong>211</strong></a> (2-1-1 Tampa Bay Cares). Mental health crisis: call or text <a href="tel:988"><strong>988</strong></a>.</p>
          <p>We're a volunteer gift drive. We can't provide medical care, emergency help, shelter or money, and we can't promise to reach every request.</p>
        </div>

        {done ? (
          <div className="card thanks" role="status">
            <div className="thanks-icon"><Icon name="check" /></div>
            <h3 className="h3">Thank you for reaching out</h3>
            <p>{done}</p>
            <p className="hint">Emergency? Call 911. Shelter, food or other services: call or text 211.</p>
            <button type="button" className="btn btn-ghost" onClick={() => { setF(EMPTY); setNeeds([]); setDone(""); }}>Send another request</button>
          </div>
        ) : (
          <form className="card help-form" noValidate onSubmit={submit}>
            <fieldset>
              <legend>Who is this for? *</legend>
              {[["Myself / my family", "Myself or my family"], ["Someone I know", "A person or family I know"], ["Someone I've seen who may be homeless", "Someone I've seen who may be homeless"]].map(([v, l], i) => (
                <label key={v} className="check"><input type="radio" name="forWho" value={v} checked={f.forWho === v} onChange={set("forWho")} {...(i === 0 ? bad("forWho") : {})} /> {l}</label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Your details</legend>
              <p className="hint">So we can follow up. Give us a phone number or an email (or both).</p>
              <div className="grid2">
                <label>First name *<input value={f.firstName} onChange={set("firstName")} autoComplete="given-name" {...bad("firstName")} /></label>
                <label>Last name <span className="muted">(optional)</span><input value={f.lastName} onChange={set("lastName")} autoComplete="family-name" /></label>
                <label>Phone<input type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" {...bad("phone")} /></label>
                <label>Email<input type="email" value={f.email} onChange={set("email")} autoComplete="email" {...bad("email")} /></label>
              </div>
            </fieldset>
            <fieldset>
              <legend>Where and who</legend>
              <label>General area *
                <span className="hint">Neighborhood, cross streets or a landmark is fine for now. If you're telling us about someone else, we may ask you for their actual address later so volunteers can bring them donations. We only use it to arrange the drop-off and never share it.</span>
                <input value={f.area} onChange={set("area")} placeholder="e.g. near Clearwater Main Library, or Largo near Ulmerton & Seminole" {...bad("area")} />
              </label>
              <div className="grid3">
                <label>Adults<input type="number" min="0" inputMode="numeric" value={f.adults} onChange={set("adults")} /></label>
                <label>Kids<input type="number" min="0" inputMode="numeric" value={f.kids} onChange={set("kids")} /></label>
                <label>Kids' ages<input value={f.kidsAges} onChange={set("kidsAges")} placeholder="e.g. 2, 7, 15" /></label>
              </div>
              <p className="field-label">What would help most?</p>
              <div className="alloc">
                {(S.helpNeeds || []).map((n) => (
                  <label key={n} className="check"><input type="checkbox" checked={needs.includes(n)} onChange={(e) => setNeeds((a) => (e.target.checked ? [...a, n] : a.filter((x) => x !== n)))} /> {n}</label>
                ))}
              </div>
              <label>Anything else? <span className="muted">(sizes, allergies, best time or place to find them)</span><textarea rows="3" value={f.notes} onChange={set("notes")} /></label>
              <label className="check"><input type="checkbox" checked={f.understand} onChange={set("understand")} {...bad("understand")} /> I understand this isn't an emergency service, that volunteers may follow up, and that ProjectNEMO can't provide medical care. *</label>
              <label className="hp" aria-hidden="true">Leave this empty<input tabIndex="-1" autoComplete="off" value={f.website} onChange={set("website")} /></label>
            </fieldset>
            {error && <p ref={errRef} className="form-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-block" disabled={sending}>{sending ? "Sending…" : "Send request"}</button>
            <p className="hint privacy-note">Requests are private. Only the drive organisers see them, and we never share or publish anyone's details. <a href="/privacy.html">Privacy</a></p>
          </form>
        )}
      </div>
    </section>
  );
}
