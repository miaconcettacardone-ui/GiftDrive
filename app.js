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
  S.supplies.forEach((g) => {
    g.total = g.items.reduce((s, i) => s + i.qty * i.cost, 0);
    g.items.forEach((i) => (allItems[i.id] = { ...i, need: i.qty, cat: g.name }));
  });
  const people = S.categories.filter((c) => c.kind === "person");
  const animals = S.categories.filter((c) => c.kind !== "person");
  const peoplePackages = people.reduce((s, c) => s + c.packages, 0);
  const animalBundles = animals.reduce((s, c) => s + c.packages, 0);
  const peopleTotal = people.reduce((s, c) => s + c.total, 0);
  const animalTotal = animals.reduce((s, c) => s + c.total, 0);
  const pkgTotal = peopleTotal + animalTotal;
  const bulkTotal = S.supplies.reduce((s, g) => s + g.total, 0);
  const isPartner = (o) => o && ["confirmed", "interested", "direct"].includes(o.status);
  const unitWord = (c, n) => (c.kind === "person" ? "package" : "bundle") + (n === 1 ? "" : "s");
  const orgNames = (goesTo) => (Array.isArray(goesTo) ? goesTo : []).map((id) => orgById[id]).filter(Boolean);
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
    <div class="stat"><b>${peoplePackages}</b><span>care packages for people</span></div>
    <div class="stat"><b>${animalBundles}</b><span>shelter supply bundles</span></div>
    <div class="stat"><b>${totalUnits.toLocaleString()}</b><span>items to collect</span></div>
    <div class="stat"><b>${S.orgs.length}</b><span>local organisations</span></div>
    <div class="stat wide"><b>${money0(grandTotal)}</b><span>total goal · items due ${fmtDate(deadline.date)}</span></div>`;

  // ---------- needs: tabs + tables ----------
  function remainingCell(id, need) {
    const left = Math.max(0, need - (claimed[id] || 0));
    return `<td class="num">${left === 0 ? "Covered" : left}</td>`;
  }

  function renderNeeds() {
    const showLeft = true;
    const tabs = $("#cat-tabs");
    const panels = $("#cat-panels");
    const current = $(".cat-tab[aria-selected=true]")?.dataset.id || S.categories[0].id;
    const tabBtn = (c) => `<button class="cat-tab" role="tab" data-id="${c.id}" aria-selected="${c.id === current}">${icon(c.icon)} ${esc(c.name)}</button>`;
    tabs.innerHTML =
      `<span class="tab-group">For people</span>${people.map(tabBtn).join("")}` +
      `<span class="tab-group">For shelters</span>${animals.map(tabBtn).join("")}`;
    panels.innerHTML = S.categories
      .map((c) => `
      <div class="cat-panel" role="tabpanel" data-id="${c.id}" ${c.id === current ? "" : "hidden"}>
        <div class="cat-head">
          <div><h3 class="h3 with-icon">${icon(c.icon)} ${esc(c.name)}${c.kind === "person" ? " Package" : ""}</h3><p class="muted" style="margin:0">${esc(c.blurb)}</p>${c.note ? `<p class="note">${esc(c.note)}</p>` : ""}</div>
          <div class="cat-meta">
            <span>${c.kind === "person" ? "Packages" : "Bundles"} needed: <b>${c.packages}</b></span>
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
        <p class="goes">Goes to: ${orgNames(c.goesTo).map((o) => `<span class="pill ${isPartner(o) ? "ok" : ""}">${esc(o.name)}</span>`).join("")}</p>
      </div>`)
      .join("");
    tabs.onclick = (e) => {
      const b = e.target.closest(".cat-tab");
      if (!b) return;
      $$(".cat-tab").forEach((t) => t.setAttribute("aria-selected", t === b));
      $$(".cat-panel").forEach((p) => (p.hidden = p.dataset.id !== b.dataset.id));
    };

    $("#supply-lists").innerHTML = S.supplies
      .map((g) => {
        const orgs = orgNames(g.goesTo);
        return `<div class="supply-card">
        <div class="cat-head">
          <div><h4 class="h3 with-icon">${icon(g.icon)} ${esc(g.name)}</h4><p class="muted" style="margin:0">${esc(g.blurb)}</p>${g.note ? `<p class="note">${esc(g.note)}</p>` : ""}</div>
          <div class="cat-meta"><span>Subtotal: <b>${money(g.total)}</b></span></div>
        </div>
        <div class="table-wrap"><table class="items">
          <thead><tr><th>Item</th><th class="num">Qty needed</th><th class="num">Cost each</th><th class="num">Total</th><th class="num">Still needed</th></tr></thead>
          <tbody>${g.items.map((i) => `<tr><td>${esc(i.name)}</td><td class="num">${i.qty}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.qty * i.cost)}</td>${remainingCell(i.id, i.qty)}</tr>`).join("")}</tbody>
        </table></div>
        <p class="goes">Goes to: ${orgs.length ? orgs.map((o) => `<span class="pill ${isPartner(o) ? "ok" : ""}">${esc(o.name)}</span>`).join("") : `<span class="pill">${esc(g.goesTo)}</span>`}</p>
      </div>`;
      })
      .join("");

    $("#grand").innerHTML = `
      <div><span>Care packages for people</span><b>${money0(peopleTotal)}</b></div>
      <div><span>Shelter bundles</span><b>${money0(animalTotal)}</b></div>
      <div><span>Supply wishlists</span><b>${money0(bulkTotal)}</b></div>
      <div><span>Total goal</span><b>${money0(grandTotal)}</b></div>`;
  }
  renderNeeds();

  // ---------- partners ----------
  const orgCard = (o) => {
      const cats = [...S.categories, ...S.supplies].filter((c) => Array.isArray(c.goesTo) && c.goesTo.includes(o.id)).map((c) => c.name);
      return `<div class="org">
        <h4>${esc(o.name)}</h4>
        <p>${esc(o.type)} · ${esc(o.city)}</p>
        ${o.about ? `<p>${esc(o.about)}</p>` : ""}
        ${cats.length ? `<p>Receives: ${esc(cats.join(", "))}</p>` : ""}
        <div class="row">
          <span class="pill ${isPartner(o) ? "ok" : ""}">${{ confirmed: "Confirmed", interested: "Interested", direct: "Direct to families" }[o.status] || "Contacting"}</span>
          ${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener">Website ↗</a>` : ""}
        </div>
      </div>`;
  };
  const confirmed = S.orgs.filter((o) => o.status === "confirmed");
  $("#orgs-confirmed").innerHTML = confirmed.map(orgCard).join("");
  $("#confirmed-block").hidden = !confirmed.length;
  $("#orgs-interested").innerHTML = S.orgs.filter((o) => o.status === "interested").map(orgCard).join("");
  $("#orgs-direct").innerHTML = S.orgs.filter((o) => o.status === "direct").map(orgCard).join("");
  $("#orgs-contacting").innerHTML = S.orgs.filter((o) => o.status === "contacting" || !o.status).map(orgCard).join("");

  // ---------- timeline ----------
  $("#timeline-list").innerHTML = S.timeline
    .map((t) => `<li><time datetime="${t.date}">${esc(t.dateLabel || fmtDate(t.date))}</time><h4>${esc(t.label)}</h4><p>${esc(t.detail)}</p></li>`)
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
        <summary><span class="with-icon">${icon(c.icon)} ${esc(c.name)} <span class="muted">· ${money(c.pkgCost)}/${unitWord(c, 1)}</span></span>
          <button type="button" class="add-pkg" data-cat="${c.id}">+1 ${unitWord(c, 1)}</button></summary>
        <div class="picker-body">
          ${c.items.map((i) => pickRow(i, c.packages)).join("")}
        </div>
      </details>`)
      .join("") +
    S.supplies
      .map((g) => `<details class="picker-cat">
        <summary><span class="with-icon">${icon(g.icon)} ${esc(g.name)}</span></summary>
        <div class="picker-body">${g.items.map((b) => pickRow(b, b.qty)).join("")}</div>
      </details>`)
      .join("");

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
  slotSel.innerHTML = `<option value="">Choose a time…</option>` + S.dropoffSlots.map((s) => `<option>${esc(s)}</option>`).join("") + `<option value="other">None of these work — request another time</option><option value="pickup">I can't drop off — please arrange a pickup</option>`;
  slotSel.addEventListener("change", () => {
    $("[data-other-slot]").hidden = slotSel.value !== "other";
    $("[data-pickup]").hidden = slotSel.value !== "pickup";
  });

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
    const pk = Math.floor(v / 17);
    $("#amount-hint").textContent = v >= 15 ? `That's about ${pk} care package${pk === 1 ? "" : "s"}.` : "";
  }
  $("#alloc-cats").innerHTML = S.categories
    .map((c) => `<label class="check"><input type="checkbox" name="allocCat" value="${esc(c.name)}" /> ${esc(c.name)}${c.kind === "person" ? " packages" : "s"}</label>`)
    .join("") + S.supplies.map((g) => `<label class="check"><input type="checkbox" name="allocCat" value="${esc(g.name)}" /> ${esc(g.name)}</label>`).join("");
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
      if (slotSel.value === "other" && !fd.get("dropoffOther").trim()) return showError("Please tell us what drop-off time works for you.");
      if (slotSel.value === "pickup" && !fd.get("pickupDetails").trim()) return showError("Please add a pickup address and the best times.");
      data.items = p.map((x) => ({ id: x.id, qty: x.qty }));
      data.itemsSummary = p.map((x) => `${x.qty} × ${x.name} (${x.cat})`).join("\n");
      data.itemCount = p.reduce((s, x) => s + x.qty, 0);
      data.estimatedCost = +p.reduce((s, x) => s + x.qty * x.cost, 0).toFixed(2);
      data.dropoff =
        slotSel.value === "other" ? "Requested time: " + fd.get("dropoffOther").trim()
        : slotSel.value === "pickup" ? "PICKUP: " + fd.get("pickupDetails").trim()
        : slotSel.value;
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
        ? `We've got you down for ${d.itemCount} item${d.itemCount === 1 ? "" : "s"} (about ${money(d.estimatedCost)}), ${d.dropoff.startsWith("PICKUP") ? "and we'll be in touch to arrange a pickup" : d.dropoff.startsWith("Requested") ? "and we'll confirm your requested drop-off time" : "dropping off " + d.dropoff}. ${d.wrap === "I'll wrap them" ? "Thanks for wrapping them!" : "We'll wrap them for you."} We'll email ${d.email} ${d.dropoff.startsWith("PICKUP") ? "to confirm the pickup" : "with the drop-off address"}.`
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
    $("[data-pickup]").hidden = true;
    $("#thanks").hidden = true;
    form.hidden = false;
  });

  // ---------- live progress (read from Google Sheet) ----------
  const signupClose = S.timeline.find((t) => /sign-ups close/i.test(t.label));
  function renderProgress(p) {
    claimed = p.items || {};
    const got = (id) => Math.min(claimed[id] || 0, allItems[id] ? allItems[id].need : 0);
    const itemValue = Object.keys(allItems).reduce((s, id) => s + got(id) * allItems[id].cost, 0);
    const unitsPledged = Object.keys(allItems).reduce((s, id) => s + got(id), 0);
    const moneyPledged = p.money || 0;
    const raised = itemValue + moneyPledged;
    const pct = Math.min(100, (raised / grandTotal) * 100);
    const pkgsDone = S.categories.reduce((s, c) => s + Math.min(...c.items.map((i) => got(i.id))), 0);

    $("#progress-amount").textContent = `${money0(raised)} pledged`;
    $("#progress-pct").textContent = `${Math.round(pct)}% of ${money0(grandTotal)}`;
    $("#progress-fill").style.width = pct.toFixed(1) + "%";
    $("#progress-label").textContent = `${money0(itemValue)} in items · ${money0(moneyPledged)} in money pledges`;

    let daysLeft = "";
    if (signupClose) {
      const d = Math.ceil((new Date(signupClose.date + "T23:59:59") - new Date()) / 86400000);
      daysLeft = d > 1 ? `${d} days left to sign up` : d === 1 ? "Last day to sign up" : "Sign-ups are closed";
    }
    $("#progress-lead").textContent =
      (raised > 0 || p.volunteers ? "Updated live as people sign up. " : "No pledges yet — be the first! ") + daysLeft + (signupClose ? ` (closes ${fmtDate(signupClose.date)}).` : "");

    $("#progress-stats").innerHTML = `
      <div class="pstat"><b>${pkgsDone}<small> / ${totalPackages}</small></b><span>packages &amp; bundles fully covered</span></div>
      <div class="pstat"><b>${unitsPledged.toLocaleString()}<small> / ${totalUnits.toLocaleString()}</small></b><span>items pledged</span></div>
      <div class="pstat"><b>${money0(moneyPledged)}</b><span>money pledged</span></div>
      <div class="pstat"><b>${p.volunteers || 0}</b><span>volunteers signed up</span></div>`;

    const groups = S.categories.map((c) => {
      const need = c.packages * c.items.length;
      const have = c.items.reduce((s, i) => s + got(i.id), 0);
      const done = Math.min(...c.items.map((i) => got(i.id)));
      return { icon: c.icon, label: c.name, have, need, sub: `${done} of ${c.packages} ${unitWord(c, c.packages)} complete` };
    });
    S.supplies.forEach((g) => {
      const need = g.items.reduce((s, b) => s + b.qty, 0);
      const have = g.items.reduce((s, b) => s + got(b.id), 0);
      groups.push({ icon: g.icon, label: g.name, have, need, sub: `${g.items.filter((b) => got(b.id) >= b.qty).length} of ${g.items.length} supplies covered` });
    });
    $("#cat-progress").innerHTML = groups
      .map((g) => {
        const gp = g.need ? Math.round((g.have / g.need) * 100) : 0;
        return `<div class="cp"><div class="cp-head"><strong class="with-icon">${icon(g.icon)} ${esc(g.label)}</strong><span>${gp}%</span></div>
          <div class="bar"><span style="width:${gp}%"></span></div>
          <small>${g.have} of ${g.need} items · ${esc(g.sub)}</small></div>`;
      })
      .join("");

    renderNeeds();
    Object.entries(allItems).forEach(([id, it]) => {
      const el = document.querySelector(`[data-need="${id}"]`);
      if (el) {
        const left = Math.max(0, it.need - (claimed[id] || 0));
        el.textContent = left ? `Still need ${left}` : "Covered — extras welcome";
      }
    });
  }
  renderProgress({});

  async function loadProgress() {
    if (!S.formEndpoint) return;
    try {
      const res = await fetch(S.formEndpoint + (S.formEndpoint.includes("?") ? "&" : "?") + "progress=1");
      const p = await res.json();
      if (p && p.ok) renderProgress(p);
    } catch (e) {
      console.warn("Could not load progress", e);
    }
  }
  loadProgress();
})();
