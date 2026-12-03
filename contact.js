// Contact page: sends the message to the Apps Script, which emails it to the team.
(function () {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  $$("[data-tax-note]").forEach((e) => (e.textContent = S.taxNote || ""));
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const cForm = $("#contact-form");
  const cErr = (msg) => {
    const e = $("#contact-error");
    e.textContent = msg;
    e.hidden = !msg;
  };
  cForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    cErr("");
    $$("[aria-invalid]", cForm).forEach((x) => x.removeAttribute("aria-invalid"));
    const bad = $$("input[required],textarea[required]", cForm).filter((i) => !i.checkValidity());
    bad.forEach((i) => i.setAttribute("aria-invalid", "true"));
    if (bad.length) {
      bad[0].focus();
      return cErr("Please fill in your name, a valid email and your message.");
    }
    const fd = new FormData(cForm);
    if (fd.get("website")) return;
    const data = {
      type: "contact",
      firstName: fd.get("firstName").trim(), lastName: (fd.get("lastName") || "").trim(),
      email: fd.get("email").trim(), phone: (fd.get("phone") || "").trim(),
      organization: "", contactPref: "Email",
      topic: fd.get("topic"), message: fd.get("message").trim().slice(0, 5000),
    };
    if (!S.formEndpoint) return cErr("Messages aren't connected yet.");
    const btn = $("#contact-submit");
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      const res = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.ok === false) throw new Error(out.error || "Request failed");
      cForm.hidden = true;
      $("#contact-thanks").hidden = false;
    } catch (err) {
      console.error(err);
      cErr("Something went wrong sending your message. Please try again in a minute.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Send message";
    }
  });
  $("#contact-again").addEventListener("click", () => {
    cForm.reset();
    cForm.hidden = false;
    $("#contact-thanks").hidden = true;
  });
})();
