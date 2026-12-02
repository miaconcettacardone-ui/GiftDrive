(function () {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const orgById = Object.fromEntries(S.orgs.map((o) => [o.id, o]));
  const fmtDate = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric" });

  // ---------- derived numbers ----------
  const allItems = {}; // id -> {name, cost, need, cat}
  S.categories.forEach((c) => {
    c.pkgCost = c.items.reduce((s, i) => s + i.cost, 0);
    c.total = c.pkgCost * c.packages;
    c.items.forEach((i) => (allItems[i.id] = { ...i, need: c.packages, cat: c.name }));
  });
  S.bulk.forEach((b) => (allItems[b.id] = { ...b, need: b.qty, cat: "Bulk supplies" }));
  const pkgTotal = S.categories.reduce((s, c) => s + c.total, 0);
  const bulkTotal = S.bulk.reduce((s, b) => s + b.qty * b.cost, 0);
  const grandTotal = pkgTotal + bulkTotal;
  const totalPackages = S.categories.reduce((s, c) => s + c.packages, 0);
  const totalUnits = Object.values(allItems).reduce((s, i) => s + i.need, 0);
  let claimed = {}; // item id -> qty pledged (from sheet)

  // ---------- static text ----------
  $$("[data-org]").forEach((e) => (e.textContent = S.orgName));
  $$("[data-drive]").forEach((e) => (e.textContent = S.driveName));
  $("#mission").textContent = S.mission;
  $("#mission-extra").textContent = S.missionExtra;
  $("#year").textContent = new Date().getFullYear();
  const cl = $("#contact-link");
  cl.textContent = S.contactEmail;
  cl.href = "mailto:" + S.contactEmail;

  const deadline = S.timeline.find((t) => /drop-off/i.test(t.label)) || S.timeline[0];
  $("#stats").innerHTML = `
    <div class="stat"><b>${totalPackages}</b><span>care packages</span></div>
    <div class="stat"><b>${S.orgs.length}</b><span>local organizations</span></div>
    <div class="stat"><b>${totalUnits.toLocaleString()}</b><span>items to collect</span></div>
    <div class="stat"><b>~$15</b><span>per package</span></div>
    <div class="stat wide"><b>${money0(grandTotal)}</b><span>total goal · items due ${fmtDate(deadline.date)}</span></div>`;

  // ---------- needs: tabs + tables ----------
  function remainingCell(id, need) {
    const left = Math.max(0, need - (claimed[id] || 0));
    return `<td class="num">${left === 0 ? "✓ covered" : left}</td>`;
  }
  let progressLoaded = false;

  function renderNeeds() {
    const showLeft = progressLoaded;
    const tabs = $("#cat-tabs");
    const panels = $("#cat-panels");
    const current = $(".cat-tab[aria-selected=true]")?.dataset.id || S.categories[0].id;
    tabs.innerHTML = S.categories
      .map((c) => `<button class="cat-tab" role="tab" data-id="${c.id}" aria-selected="${c.id === current}">${c.icon} ${esc(c.name)}</button>`)
      .join("");
    panels.innerHTML = S.categories
      .map((c) => `
      <div class="cat-panel" role="tabpanel" data-id="${c.id}" ${c.id === current ? "" : "hidden"}>
        <div class="cat-head">
          <div><h3 class="h3">${c.icon} ${esc(c.name)} package</h3><p class="muted" style="margin:0">${esc(c.blurb)}</p></div>
          <div class="cat-meta">
            <span>Packages needed: <b>${c.packages}</b></span>
            <span>Cost each: <b>${money(c.pkgCost)}</b></span>
            <span>Subtotal: <b>${money(c.total)}</b></span>
          </div>
        </div>
        <div class="table-wrap"><table class="items">
          <thead><tr><th>Item</th><th class="num">Qty needed</th><th class="num">Cost each</th><th class="num">Total</th>${showLeft ? '<th class="num">Still needed</th>' : ""}</tr></thead>
          <tbody>${c.items
            .map((i) => `<tr><td>${esc(i.name)}</td><td class="num">${c.packages}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.cost * c.packages)}</td>${showLeft ? remainingCell(i.id, c.packages) : ""}</tr>`)
            .join("")}</tbody>
          <tfoot><tr><td>Total</td><td class="num">${c.packages * c.items.length}</td><td class="num">${money(c.pkgCost)}</td><td class="num">${money(c.total)}</td>${showLeft ? "<td></td>" : ""}</tr></tfoot>
        </table></div>
        <p class="goes">Goes to: ${c.goesTo.map((id) => `<span class="pill ${orgById[id]?.status === "confirmed" ? "ok" : ""}">${esc(orgById[id]?.name || id)}</span>`).join("")}</p>
      </div>`)
      .join("");
    tabs.onclick = (e) => {
      const b = e.target.closest(".cat-tab");
      if (!b) return;
      $$(".cat-tab").forEach((t) => t.setAttribute("aria-selected", t === b));
      $$(".cat-panel").forEach((p) => (p.hidden = p.dataset.id !== b.dataset.id));
    };

    $("#bulk-table").innerHTML = `
      <thead><tr><th>Item</th><th>Goes to</th><th class="num">Qty</th><th class="num">Cost each</th><th class="num">Total</th>${showLeft ? '<th class="num">Still needed</th>' : ""}</tr></thead>
      <tbody>${S.bulk
        .map((b) => `<tr><td>${esc(b.name)}</td><td>${esc(b.goesTo)}</td><td class="num">${b.qty}</td><td class="num">${money(b.cost)}</td><td class="num">${money(b.qty * b.cost)}</td>${showLeft ? remainingCell(b.id, b.qty) : ""}</tr>`)
        .join("")}</tbody>
      <tfoot><tr><td colspan="4">Bulk total</td><td class="num">${money(bulkTotal)}</td>${showLeft ? "<td></td>" : ""}</tr></tfoot>`;

    $("#grand").innerHTML = `
      <div><span>Care packages</span><b>${money0(pkgTotal)}</b></div>
      <div><span>Bulk supplies</span><b>${money0(bulkTotal)}</b></div>
      <div><span>Total goal</span><b>${money0(grandTotal)}</b></div>`;
  }
  renderNeeds();

  // ---------- partners ----------
  const sortedOrgs = [...S.orgs].sort((a, b) => (a.status === b.status ? 0 : a.status === "confirmed" ? -1 : 1));
  $("#orgs").innerHTML = sortedOrgs
    .map((o) => {
      const cats = S.categories.filter((c) => c.goesTo.includes(o.id)).map((c) => c.icon + " " + c.name);
      return `<div class="org">
        <h4>${esc(o.name)}</h4>
        <p>${esc(o.type)} · ${esc(o.city)}</p>
        ${cats.length ? `<p>Receives: ${esc(cats.join(", "))}</p>` : ""}
        <div class="row">
          <span class="pill ${o.status === "confirmed" ? "ok" : ""}">${o.status === "confirmed" ? "Confirmed partner" : "Reaching out"}</span>
          ${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener">Website ↗</a>` : ""}
        </div>
      </div>`;
    })
    .join("");

  // ---------- timeline ----------
  $("#timeline-list").innerHTML = S.timeline
    .map((t) => `<li><time datetime="${t.date}">${fmtDate(t.date)}</time><h4>${esc(t.label)}</h4><p>${esc(t.detail)}</p></li>`)
    .join("");

  // ---------- form ----------
  const form = $("#signup");
  let helpType = null;

  $$("input[name=helpType]").forEach((r) =>
    r.addEventListener("change", () => {
      helpType = r.value;
      form.hidden = false;
      $("#thanks").hidden = true;
      $$("fieldset[data-section]").forEach((f) => {
        const on = f.dataset.section === helpType;
        f.hidden = !on;
        f.disabled = !on; // disabled fieldsets skip validation
      });
      $("#submit-btn").textContent =
        helpType === "items" ? "Pledge these items" : helpType === "money" ? "Pledge my donation" : "Sign me up";
      hideError();
    })
  );

  // item picker
  $("#item-picker").innerHTML =
    S.categories
      .map((c) => `
      <details class="picker-cat">
        <summary><span>${c.icon} ${esc(c.name)} <span class="muted">· ${money(c.pkgCost)}/package</span></span>
          <button type="button" class="add-pkg" data-cat="${c.id}">+1 package</button></summary>
        <div class="picker-body">
          ${c.items.map((i) => pickRow(i, c.packages)).join("")}
        </div>
      </details>`)
      .join("") +
    `<details class="picker-cat">
        <summary><span>📦 Bulk supplies</span></summary>
        <div class="picker-body">${S.bulk.map((b) => pickRow(b, b.qty)).join("")}</div>
      </details>`;

  function pickRow(i, need) {
    return `<div class="pick-row"><label for="q-${i.id}" style="margin:0;font-weight:400">${esc(i.name)}<small data-need="${i.id}">Need ${need}</small></label>
      <span class="price">${money(i.cost)} ea</span>
      <input id="q-${i.id}" type="number" min="0" step="1" inputmode="numeric" data-item="${i.id}" placeholder="0" /></div>`;
  }

  $("#item-picker").addEventListener("click", (e) => {
    const b = e.target.closest(".add-pkg");
    if (!b) return;
    e.preventDefault();
    const cat = S.categories.find((c) => c.id === b.dataset.cat);
    cat.items.forEach((i) => {
      const inp = $(`#q-${i.id}`);
      inp.value = (parseInt(inp.value) || 0) + 1;
    });
    b.closest("details").open = true;
    updateItemTotal();
  });
  $("#item-picker").addEventListener("input", updateItemTotal);

  function pickedItems() {
    return $$("[data-item]")
      .map((inp) => ({ id: inp.dataset.item, qty: Math.max(0, parseInt(inp.value) || 0) }))
      .filter((x) => x.qty > 0)
      .map((x) => ({ ...x, name: allItems[x.id].name, cat: allItems[x.id].cat, cost: allItems[x.id].cost }));
  }
  function updateItemTotal() {
    const p = pickedItems();
    $("#item-total").textContent = money(p.reduce((s, x) => s + x.qty * x.cost, 0));
    $("#item-count").textContent = p.reduce((s, x) => s + x.qty, 0);
  }

  const slotSel = form.dropoffSlot;
  slotSel.innerHTML = `<option value="">Choose a time…</option>` + S.dropoffSlots.map((s) => `<option>${esc(s)}</option>`).join("") + `<option value="other">None of these work — suggest another</option>`;
  slotSel.addEventListener("change", () => ($("[data-other-slot]").hidden = slotSel.value !== "other"));

  // money
  const presets = [15, 30, 50, 100, 250];
  $("#amounts").innerHTML = presets.map((a) => `<button type="button" class="amount-btn" data-amt="${a}" aria-pressed="false">$${a}</button>`).join("");
  $("#amounts").addEventListener("click", (e) => {
    const b = e.target.closest(".amount-btn");
    if (!b) return;
    form.amount.value = b.dataset.amt;
    syncAmount();
  });
  form.amount.addEventListener("input", syncAmount);
  function syncAmount() {
    const v = parseFloat(form.amount.value) || 0;
    $$(".amount-btn").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.amt === v)));
    const pk = Math.floor(v / 15);
    $("#amount-hint").textContent = v >= 15 ? `That's about ${pk} care package${pk === 1 ? "" : "s"}.` : "";
  }
  $("#alloc-cats").innerHTML = S.categories
    .map((c) => `<label class="check"><input type="checkbox" name="allocCat" value="${esc(c.name)}" /> ${c.icon} ${esc(c.name)} packages</label>`)
    .join("") + `<label class="check"><input type="checkbox" name="allocCat" value="Bulk supplies" /> 📦 Bulk supplies</label>`;
  $("#alloc-orgs").innerHTML = S.orgs.map((o) => `<label class="check"><input type="checkbox" name="allocOrg" value="${esc(o.name)}" /> ${esc(o.name)}</label>`).join("");
  form.addEventListener("change", (e) => {
    if (e.target.name === "allocCat" || e.target.name === "allocOrg") {
      if (e.target.checked) form.allocAnywhere.checked = false;
    }
    if (e.target.name === "allocAnywhere" && e.target.checked) {
      $$("input[name=allocCat],input[name=allocOrg]").forEach((c) => (c.checked = false));
    }
  });

  // volunteer
  $("#shifts").innerHTML = S.volunteerShifts
    .map((s) => `<label class="check"><input type="checkbox" name="shift" value="${esc(s.label + " — " + s.when)}" /> <span><strong>${esc(s.label)}</strong><br><span class="muted">${esc(s.when)}</span></span></label>`)
    .join("");

  // validation + submit
  function showError(msg) {
    const e = $("#form-error");
    e.textContent = msg;
    e.hidden = false;
    e.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function hideError() {
    $("#form-error").hidden = true;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError();
    $$("[aria-invalid]", form).forEach((x) => x.removeAttribute("aria-invalid"));

    const bad = $$("input[required],select[required]", form).filter((i) => !i.closest("fieldset:disabled") && !i.checkValidity());
    bad.forEach((i) => i.setAttribute("aria-invalid", "true"));
    if (bad.length) {
      bad[0].focus();
      return showError("Please fill in the required fields marked with *.");
    }

    const fd = new FormData(form);
    if (fd.get("website")) return; // spam bot

    const data = {
      type: helpType,
      firstName: fd.get("firstName").trim(),
      lastName: fd.get("lastName").trim(),
      email: fd.get("email").trim(),
      phone: fd.get("phone").trim(),
      organization: (fd.get("organization") || "").trim(),
      contactPref: fd.get("contactPref"),
      notes: (fd.get("notes") || "").trim(),
    };

    if (helpType === "items") {
      const p = pickedItems();
      if (!p.length) return showError("Add at least one item you'll buy.");
      if (slotSel.value === "other" && !fd.get("dropoffOther").trim()) return showError("Please suggest a drop-off time that works for you.");
      data.items = p.map((x) => ({ id: x.id, qty: x.qty }));
      data.itemsSummary = p.map((x) => `${x.qty} × ${x.name} (${x.cat})`).join("\n");
      data.itemCount = p.reduce((s, x) => s + x.qty, 0);
      data.estimatedCost = +p.reduce((s, x) => s + x.qty * x.cost, 0).toFixed(2);
      data.dropoff = slotSel.value === "other" ? "Other: " + fd.get("dropoffOther").trim() : slotSel.value;
      data.wrap = fd.get("wrap");
    } else if (helpType === "money") {
      const amt = parseFloat(fd.get("amount"));
      if (!(amt > 0)) return showError("Please enter an amount.");
      const cats = fd.getAll("allocCat");
      const orgs = fd.getAll("allocOrg");
      data.amount = amt;
      data.allocation = fd.get("allocAnywhere") || (!cats.length && !orgs.length) ? "Wherever needed most" : [...cats, ...orgs].join(", ");
    } else if (helpType === "volunteer") {
      const shifts = fd.getAll("shift");
      if (!shifts.length) return showError("Pick at least one shift you can do.");
      data.shifts = shifts.join("\n");
      data.canDrive = fd.get("canDrive");
      data.groupSize = parseInt(fd.get("groupSize")) || 1;
    }

    if (!S.formEndpoint) {
      console.warn("formEndpoint is not set in config.js — submission not sent:", data);
      return showError("Sign-ups aren't connected yet. Please email " + S.contactEmail + " for now.");
    }

    const btn = $("#submit-btn");
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      const res = await fetch(S.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.ok === false) throw new Error(out.error || "Request failed");
      showThanks(data);
      loadProgress();
    } catch (err) {
      console.error(err);
      showError("Something went wrong sending your response. Please try again, or email " + S.contactEmail + ".");
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  function showThanks(d) {
    const msg =
      d.type === "items"
        ? `We've got you down for ${d.itemCount} item${d.itemCount === 1 ? "" : "s"} (about ${money(d.estimatedCost)}), dropping off ${d.dropoff}. ${d.wrap === "I'll wrap them" ? "Thanks for wrapping them!" : "We'll wrap them for you."} We'll email ${d.email} with the drop-off address.`
        : d.type === "money"
        ? `Thank you for pledging ${money(d.amount)} (${d.allocation}). We'll email ${d.email} with a receipt.`
        : `You're signed up! We'll email ${d.email} with details for: ${d.shifts.replace(/\n/g, "; ")}.`;
    $("#thanks-msg").textContent = msg;
    const pay = $("#pay-link");
    pay.hidden = !(d.type === "money" && S.paymentLink);
    if (!pay.hidden) {
      pay.href = S.paymentLink;
      pay.textContent = S.paymentLabel;
    }
    form.hidden = true;
    $("#thanks").hidden = false;
    $("#thanks").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("#again").addEventListener("click", () => {
    form.reset();
    $$("[data-item]").forEach((i) => (i.value = ""));
    updateItemTotal();
    syncAmount();
    $("[data-other-slot]").hidden = true;
    $("#thanks").hidden = true;
    form.hidden = false;
  });

  // ---------- live progress (read from Google Sheet) ----------
  async function loadProgress() {
    if (!S.formEndpoint) return;
    try {
      const res = await fetch(S.formEndpoint + (S.formEndpoint.includes("?") ? "&" : "?") + "progress=1");
      const p = await res.json();
      if (!p || !p.ok) return;
      claimed = p.items || {};
      progressLoaded = true;
      const itemValue = Object.entries(claimed).reduce((s, [id, q]) => s + (allItems[id] ? Math.min(q, allItems[id].need) * allItems[id].cost : 0), 0);
      const raised = itemValue + (p.money || 0);
      const pct = Math.min(100, (raised / grandTotal) * 100);
      $("#progress-block").hidden = false;
      $("#progress-fill").style.width = pct.toFixed(1) + "%";
      $("#progress-label").textContent = `${money0(raised)} of ${money0(grandTotal)} pledged · ${p.volunteers || 0} volunteers signed up`;
      renderNeeds();
      Object.entries(allItems).forEach(([id, it]) => {
        const el = document.querySelector(`[data-need="${id}"]`);
        if (el) {
          const left = Math.max(0, it.need - (claimed[id] || 0));
          el.textContent = left ? `Still need ${left}` : "Covered — extras welcome";
        }
      });
    } catch (e) {
      console.warn("Could not load progress", e);
    }
  }
  loadProgress();
})();
