// Started by sheet-content.js once the content is loaded.
window.giftDriveApp = function (initialProgress) {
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
    c.items.forEach((i) => (allItems[i.id] = { stores: c.stores, shops: c.shops, ...i, need: c.packages, cat: c.name }));
  });
  S.supplies.forEach((g) => {
    g.total = g.items.reduce((s, i) => s + i.qty * i.cost, 0);
    g.items.forEach((i) => (allItems[i.id] = { stores: g.stores, shops: g.shops, ...i, need: i.qty, cat: g.name }));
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
  $$("[data-tax-note]").forEach((e) => (e.textContent = S.taxNote || ""));
  const dueDate = S.timeline.find((t) => /drop-off/i.test(t.label));
  if (dueDate) $$("[data-due-date]").forEach((e) => (e.textContent = new Date(dueDate.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })));
  $("#year").textContent = new Date().getFullYear();
  // where to buy (online search links + Google Maps around Pinellas)
  const buyLinks = (it) =>
    (it.shops || []).filter((k) => S.shops[k]).map((k) => ({ name: S.shops[k].name, url: S.shops[k].url + encodeURIComponent(it.name.replace(/\(.*?\)/g, "").trim()) }));
  const mapsLink = (store) => "https://www.google.com/maps/search/" + encodeURIComponent(store + " Pinellas County FL");
  const linkList = (links) => links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join(" · ");
  const shopCell = (it) => {
    const online = linkList(buyLinks(it));
    const store = (it.stores || [])[0];
    return online + (store ? `<br><span class="muted">In store:</span> <a href="${esc(mapsLink(store))}" target="_blank" rel="noopener">${esc(store)}</a>` : "");
  };
  $("#shop-online").innerHTML = (S.shopOnline || [])
    .map((x) => `<a class="shop-pill" href="${esc(x.url)}" target="_blank" rel="noopener"><strong>${esc(x.name)}</strong><span>${esc(x.for)}</span></a>`).join("");
  $("#shop-bulk").innerHTML = (S.shopBulk || [])
    .map((x) => `<a class="shop-pill" href="${esc(x.url)}" target="_blank" rel="noopener"><strong>${esc(x.name)}</strong><span>${esc(x.for)}</span></a>`).join("");
  $("#shop-local").innerHTML = (S.shopLocal || [])
    .map((g) => `<div class="shop-card"><h4>${esc(g.title)}</h4><p>${linkList(g.stores.map((n) => ({ name: n, url: mapsLink(n) })))}</p></div>`).join("");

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

  const openNeeds = new Set();
  $("#needs").addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.dataset || !d.dataset.key) return;
    d.open ? openNeeds.add(d.dataset.key) : openNeeds.delete(d.dataset.key);
  }, true);
  const leftCount = (items, needOf) => items.reduce((s, i) => s + Math.max(0, needOf(i) - (claimed[i.id] || 0)), 0);

  function renderNeeds() {
    const showLeft = true;
    const tabs = $("#cat-tabs");
    const panels = $("#cat-panels");
    const current = $(".cat-tab[aria-selected=true]")?.dataset.id || S.categories[0].id;
    const supplyKind = (g) => {
      if (!Array.isArray(g.goesTo)) return "event";
      return orgNames(g.goesTo).some((o) => /animal|wildlife|bird|farm/i.test(o.type || "")) ? "animals" : "people";
    };
    const animalLists = S.supplies.filter((g) => supplyKind(g) === "animals");
    const tabBtn = (c) => `<button class="cat-tab" role="tab" data-id="${c.id}" aria-selected="${c.id === current}">${icon(c.icon)} ${esc(c.name)}</button>`;
    tabs.innerHTML =
      `<span class="tab-group">For people</span>${people.map(tabBtn).join("")}` +
      `<span class="tab-group">For animals</span>${animals.map(tabBtn).join("")}${animalLists.map(tabBtn).join("")}`;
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
        <details class="items-toggle" data-key="cat-${c.id}" ${openNeeds.has("cat-" + c.id) ? "open" : ""}>
          <summary>See all ${c.items.length} items and where to buy them</summary>
        <div class="table-wrap"><table class="items">
          <thead><tr><th>Item</th><th class="num">Qty needed</th><th class="num">Cost each</th><th class="num">Total</th>${showLeft ? '<th class="num">Still needed</th>' : ""}<th>Shop</th></tr></thead>
          <tbody>${c.items
            .map((i) => `<tr><td>${esc(i.name)}${i.brand ? `<small class="brand-hint">${esc(i.brand)}</small>` : ""}</td><td class="num">${c.packages}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.cost * c.packages)}</td>${showLeft ? remainingCell(i.id, c.packages) : ""}<td class="shop-cell">${shopCell(allItems[i.id])}</td></tr>`)
            .join("")}</tbody>
          <tfoot><tr><td>Total</td><td class="num">${c.packages * c.items.length}</td><td class="num">${money(c.pkgCost)}</td><td class="num">${money(c.total)}</td>${showLeft ? "<td></td>" : ""}<td></td></tr></tfoot>
        </table></div>
        </details>
        <p class="goes">Goes to: ${orgNames(c.goesTo).map((o) => `<span class="pill ${isPartner(o) ? "ok" : ""}">${esc(o.name)}</span>`).join("")}</p>
      </div>`)
      .join("") + animalLists
      .map((g) => {
        const left = leftCount(g.items, (i) => i.qty);
        return `
      <div class="cat-panel" role="tabpanel" data-id="${g.id}" ${g.id === current ? "" : "hidden"}>
        <div class="cat-head">
          <div><h3 class="h3 with-icon">${icon(g.icon)} ${esc(g.name)}</h3><p class="muted" style="margin:0">${esc(g.blurb)}</p>${g.note ? `<p class="note">${esc(g.note)}</p>` : ""}</div>
          <div class="cat-meta">
            <span>Items: <b>${g.items.length}</b></span>
            <span>Still needed: <b>${left ? left.toLocaleString() : "All covered"}</b></span>
            <span>Subtotal: <b>${money(g.total)}</b></span>
          </div>
        </div>
        <details class="items-toggle" data-key="cat-${g.id}" ${openNeeds.has("cat-" + g.id) ? "open" : ""}>
          <summary>See all ${g.items.length} items and where to buy them</summary>
        <div class="table-wrap"><table class="items">
          <thead><tr><th>Item</th><th class="num">Qty needed</th><th class="num">Cost each</th><th class="num">Total</th><th class="num">Still needed</th><th>Shop</th></tr></thead>
          <tbody>${g.items.map((i) => `<tr><td>${esc(i.name)}${i.brand ? `<small class="brand-hint">${esc(i.brand)}</small>` : ""}</td><td class="num">${i.qty}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.qty * i.cost)}</td>${remainingCell(i.id, i.qty)}<td class="shop-cell">${shopCell(allItems[i.id])}</td></tr>`).join("")}</tbody>
        </table></div>
        </details>
        <p class="goes">Goes to: ${orgNames(g.goesTo).map((o) => `<span class="pill ${isPartner(o) ? "ok" : ""}">${esc(o.name)}</span>`).join("")}</p>
      </div>`;
      })
      .join("");
    tabs.onclick = (e) => {
      const b = e.target.closest(".cat-tab");
      if (!b) return;
      $$(".cat-tab").forEach((t) => t.setAttribute("aria-selected", t === b));
      $$(".cat-panel").forEach((p) => (p.hidden = p.dataset.id !== b.dataset.id));
    };

    const supplyCard = (g) => {
        const orgs = orgNames(g.goesTo);
        const left = leftCount(g.items, (i) => i.qty);
        return `<details class="supply-card" data-key="sup-${g.id}" ${openNeeds.has("sup-" + g.id) ? "open" : ""}>
        <summary class="supply-sum">
          <span class="with-icon"><strong>${icon(g.icon)} ${esc(g.name)}</strong></span>
          <span class="supply-meta">${g.items.length} items · ${left ? `${left.toLocaleString()} still needed` : "all covered"} · ${money0(g.total)}</span>
        </summary>
        <div class="cat-head">
          <div><p class="muted" style="margin:0">${esc(g.blurb)}</p>${g.note ? `<p class="note">${esc(g.note)}</p>` : ""}</div>
        </div>
        <div class="table-wrap"><table class="items">
          <thead><tr><th>Item</th><th class="num">Qty needed</th><th class="num">Cost each</th><th class="num">Total</th><th class="num">Still needed</th><th>Shop</th></tr></thead>
          <tbody>${g.items.map((i) => `<tr><td>${esc(i.name)}${i.brand ? `<small class="brand-hint">${esc(i.brand)}</small>` : ""}</td><td class="num">${i.qty}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.qty * i.cost)}</td>${remainingCell(i.id, i.qty)}<td class="shop-cell">${shopCell(allItems[i.id])}</td></tr>`).join("")}</tbody>
        </table></div>
        <p class="goes">Goes to: ${orgs.length ? orgs.map((o) => `<span class="pill ${isPartner(o) ? "ok" : ""}">${esc(o.name)}</span>`).join("") : `<span class="pill">${esc(g.goesTo)}</span>`}</p>
      </details>`;
    };
    $("#supply-lists").innerHTML = [["people", "For people"], ["event", "For the wrapping event"]]
      .map(([k, label]) => {
        const list = S.supplies.filter((g) => supplyKind(g) === k);
        return list.length ? `<p class="tab-group sup-group">${label}</p>${list.map(supplyCard).join("")}` : "";
      })
      .join("");

    const sumKind = (k) => S.supplies.filter((g) => supplyKind(g) === k).reduce((s, g) => s + g.total, 0);
    const peopleLists = sumKind("people"), animalAll = animalTotal + sumKind("animals"), eventTotal = sumKind("event");
    const peoplePkgs = people.reduce((s, c) => s + c.packages, 0);
    $("#grand").innerHTML = `
      <div><span>${peoplePkgs} care packages for people</span><b>${money0(peopleTotal)}</b></div>
      <div><span>Partner wishlists for people</span><b>${money0(peopleLists)}</b></div>
      <div><span>Animal bundles &amp; supplies</span><b>${money0(animalAll)}</b></div>
      <div><span>Wrapping event</span><b>${money0(eventTotal)}</b></div>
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
          ${o.link ? `<a href="${esc(o.link)}" target="_blank" rel="noopener">Their wishlist ↗</a>` : ""}
        </div>
      </div>`;
  };
  const confirmed = S.orgs.filter((o) => o.status === "confirmed");
  $("#orgs-confirmed").innerHTML = confirmed.map(orgCard).join("");
  $("#confirmed-block").hidden = !confirmed.length;
  const interested = S.orgs.filter((o) => o.status === "interested");
  $("#orgs-interested").innerHTML = interested.map(orgCard).join("");
  $("#interested-block").hidden = !interested.length;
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

  // shared checklist row: tick box + price + quantity (quantity only active when ticked)
  const checkRow = (kind, id, label, cost, sub) => `<div class="pick-row">
      <label class="pick-check"><input type="checkbox" data-${kind}="${id}" /> <span>${esc(label)}${sub || ""}</span></label>
      <span class="price">${money(cost)} ea</span>
      <input class="qty" type="number" min="1" step="1" inputmode="numeric" value="1" data-${kind}-qty="${id}" aria-label="How many ${esc(label)}" disabled /></div>`;
  const syncQty = (root, kind) =>
    $$(`[data-${kind}]`, root).forEach((cb) => {
      const q = $(`[data-${kind}-qty="${cb.dataset[kind]}"]`, root);
      q.disabled = !cb.checked;
      if (cb.checked && !(parseInt(q.value) > 0)) q.value = 1;
    });

  // ----- items: tick what you'll buy -----
  const picker = $("#item-picker");
  picker.innerHTML =
    S.categories
      .map((c) => `
      <details class="picker-cat">
        <summary><span class="with-icon">${icon(c.icon)} ${esc(c.name)} <span class="muted">· ${money(c.pkgCost)}/${unitWord(c, 1)}</span></span>
          <button type="button" class="add-pkg" data-cat="${c.id}">+1 ${unitWord(c, 1)}</button></summary>
        <div class="picker-body">${c.items.map((i) => checkRow("pick", i.id, i.name, i.cost, `<small data-need="${i.id}">Need ${c.packages}</small>`)).join("")}</div>
      </details>`)
      .join("") +
    S.supplies
      .map((g) => `<details class="picker-cat">
        <summary><span class="with-icon">${icon(g.icon)} ${esc(g.name)}</span></summary>
        <div class="picker-body">${g.items.map((b) => checkRow("pick", b.id, b.name, b.cost, `<small data-need="${b.id}">Need ${b.qty}</small>`)).join("")}</div>
      </details>`)
      .join("");

  picker.addEventListener("click", (e) => {
    const b = e.target.closest(".add-pkg");
    if (!b) return;
    e.preventDefault();
    S.categories.find((c) => c.id === b.dataset.cat).items.forEach((i) => {
      const cb = $(`[data-pick="${i.id}"]`, picker);
      const q = $(`[data-pick-qty="${i.id}"]`, picker);
      if (cb.checked) q.value = (parseInt(q.value) || 0) + 1;
      else { cb.checked = true; q.value = 1; }
    });
    b.closest("details").open = true;
    syncQty(picker, "pick");
    updateItemTotal();
  });
  picker.addEventListener("change", () => { syncQty(picker, "pick"); updateItemTotal(); });
  picker.addEventListener("input", updateItemTotal);

  function pickedItems() {
    return $$("[data-pick]:checked", picker)
      .map((cb) => ({ id: cb.dataset.pick, qty: Math.max(1, parseInt($(`[data-pick-qty="${cb.dataset.pick}"]`, picker).value) || 1) }))
      .map((x) => ({ ...allItems[x.id], ...x }));
  }
  function updateItemTotal() {
    const p = pickedItems();
    $("#item-total").textContent = money(p.reduce((s, x) => s + x.qty * x.cost, 0));
    $("#item-count").textContent = p.reduce((s, x) => s + x.qty, 0);
  }

  const slotSel = form.dropoffSlot;
  slotSel.innerHTML = `<option value="">Choose a time…</option>` + S.dropoffSlots.map((s) => `<option>${esc(s)}</option>`).join("") + `<option value="other">None of these work — request another time</option>`;
  slotSel.addEventListener("change", () => {
    $("[data-other-slot]").hidden = slotSel.value !== "other";
  });
  function syncHandoff() {
    const v = (form.querySelector("input[name=handoff]:checked") || {}).value;
    [["[data-dropoff]", "dropoff"], ["[data-pickup]", "pickup"]].forEach(([sel, val]) => {
      const fs = $(sel);
      fs.hidden = v !== val;
      fs.disabled = v !== val;
    });
    $("[data-wrap-tip]").hidden = !(form.querySelector("input[name=wrap]:checked") || {}).value?.startsWith("I'll");
  }
  form.addEventListener("change", (e) => {
    if (e.target.name === "handoff" || e.target.name === "wrap") syncHandoff();
  });

  // where-to-buy links (also built server-side for the emailed list)
  const shopLinks = (it) =>
    (it.shops || []).filter((k) => S.shops[k]).map((k) => ({ name: S.shops[k].name, url: S.shops[k].url + encodeURIComponent(it.name.replace(/\(.*?\)/g, "").trim()) }));
  const mapLink = (store) => "https://www.google.com/maps/search/" + encodeURIComponent(store + " near me");
  function shopListHtml(items) {
    return `<h4 class="h3">Your shopping list</h4><ul class="shop-list">${items
      .map((it) => `<li><strong>${it.qty} × ${esc(it.name)}</strong>
        ${it.brand ? `<span class="muted">Suggested: ${esc(it.brand)}</span>` : ""}
        <span class="links">Online: ${shopLinks(it).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join(" · ")}</span>
        ${it.stores?.length ? `<span class="links">Nearby: ${it.stores.map((s) => `<a href="${esc(mapLink(s))}" target="_blank" rel="noopener">${esc(s)}</a>`).join(" · ")}</span>` : ""}</li>`)
      .join("")}</ul>`;
  }

  // ----- money: amount → what it buys → where it goes -----
  const presets = [15, 30, 50, 100, 250];
  $("#amounts").innerHTML = presets.map((a) => `<button type="button" class="amount-btn" data-amt="${a}" aria-pressed="false">$${a}</button>`).join("");
  $("#amounts").addEventListener("click", (e) => {
    const b = e.target.closest(".amount-btn");
    if (!b) return;
    form.amount.value = b.dataset.amt;
    syncAmount();
  });
  form.amount.addEventListener("input", syncAmount);
  const amountVal = () => Math.max(0, parseFloat(form.amount.value) || 0);

  const things = {}; // id -> {label, cost}
  S.categories.forEach((c) => (things["pkg-" + c.id] = { label: c.kind === "person" ? `${c.name} care package` : c.name, cost: c.pkgCost }));
  S.supplies.forEach((g) => g.items.forEach((i) => (things[i.id] = { label: i.name, cost: i.cost })));
  const thingsBox = $("#alloc-things");
  thingsBox.innerHTML =
    `<details class="picker-cat" open><summary><span class="with-icon">${icon("gift")} Care packages &amp; shelter bundles</span></summary>
      <div class="picker-body">${S.categories.map((c) => checkRow("thing", "pkg-" + c.id, things["pkg-" + c.id].label, c.pkgCost)).join("")}</div></details>` +
    S.supplies
      .map((g) => `<details class="picker-cat"><summary><span class="with-icon">${icon(g.icon)} ${esc(g.name)}</span></summary>
        <div class="picker-body">${g.items.map((i) => checkRow("thing", i.id, i.name, i.cost)).join("")}</div></details>`)
      .join("");

  function chosenThings() {
    return $$("[data-thing]:checked", thingsBox).map((cb) => {
      const id = cb.dataset.thing;
      return { ...things[id], id, qty: Math.max(1, parseInt($(`[data-thing-qty="${id}"]`, thingsBox).value) || 1) };
    });
  }
  // keep the ticked things within the amount entered
  function enforceBudget() {
    const v = amountVal();
    let chosen = chosenThings();
    let total = chosen.reduce((s, x) => s + x.qty * x.cost, 0);
    for (let i = chosen.length - 1; i >= 0 && total > v + 0.001; i--) {
      const x = chosen[i];
      const q = $(`[data-thing-qty="${x.id}"]`, thingsBox);
      const keep = Math.max(0, x.qty - Math.ceil((total - v - 0.001) / x.cost));
      total -= (x.qty - keep) * x.cost;
      if (keep) q.value = keep;
      else $(`[data-thing="${x.id}"]`, thingsBox).checked = false;
    }
    syncQty(thingsBox, "thing");
    const left = Math.max(0, v - total);
    $$("[data-thing]", thingsBox).forEach((cb) => {
      const t = things[cb.dataset.thing];
      const q = $(`[data-thing-qty="${cb.dataset.thing}"]`, thingsBox);
      if (cb.checked) {
        q.max = (parseInt(q.value) || 1) + Math.floor((left + 0.001) / t.cost);
        cb.disabled = false;
      } else cb.disabled = t.cost > left + 0.001;
      cb.closest(".pick-row").classList.toggle("over", cb.disabled);
    });
    $("#alloc-budget").innerHTML = !v
      ? "Enter an amount first."
      : `<strong>${money(total)}</strong> of ${money(v)} chosen · <strong>${money(left)}</strong> left` +
        (total && left >= 0.01 ? " (goes wherever it's needed most)" : "") +
        `. Items that cost more than what's left are greyed out.`;
    return { total, left };
  }
  thingsBox.addEventListener("change", enforceBudget);
  thingsBox.addEventListener("input", (e) => {
    const q = e.target.closest("[data-thing-qty]");
    if (q && +q.value > +q.max) q.value = q.max;
    enforceBudget();
  });

  function syncAmount() {
    const v = amountVal();
    $$(".amount-btn").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.amt === v)));
    const opts = S.categories
      .map((c) => ({ n: Math.floor(v / c.pkgCost), c }))
      .filter((o) => o.n >= 1)
      .map((o) => `${o.n} ${o.c.kind === "person" ? `${o.c.name} care ${unitWord(o.c, o.n)}` : o.c.name.replace(/bundle$/, unitWord(o.c, o.n))}`);
    ["ppl-socks", "wrap-paper", "sh-pads"].forEach((id) => {
      const it = allItems[id];
      const n = it && Math.floor(v / it.cost);
      if (n >= 1) opts.push(`${n} × ${it.name.toLowerCase()}`);
    });
    const box = $("#can-buy");
    box.hidden = !opts.length;
    box.innerHTML = opts.length ? `<strong>${money0(v)} can buy any one of these:</strong><ul>${opts.map((o) => `<li>${esc(o)}</li>`).join("")}</ul><span class="muted">…or a mix. Tick "Specific things" below to choose exactly.</span>` : "";
    enforceBudget();
  }

  $("#alloc-orgs").innerHTML = S.orgs.map((o) => `<label class="check"><input type="checkbox" name="allocOrg" value="${esc(o.name)}" /> ${esc(o.name)}</label>`).join("");
  function syncAlloc() {
    $("#alloc-orgs").hidden = !form.allocByOrg.checked;
    $("#alloc-things-wrap").hidden = !form.allocByThings.checked;
  }
  form.addEventListener("change", (e) => {
    const n = e.target.name;
    if (n === "allocByOrg" || n === "allocByThings") {
      if (e.target.checked) form.allocAnywhere.checked = false;
      else if (!form.allocByOrg.checked && !form.allocByThings.checked) form.allocAnywhere.checked = true;
    }
    if (n === "allocAnywhere" && e.target.checked) {
      form.allocByOrg.checked = form.allocByThings.checked = false;
    }
    if (n && n.startsWith("alloc")) syncAlloc();
  });

  // ----- volunteer: roles → details + shifts -----
  $("#roles").innerHTML = S.volunteerRoles
    .map((r) => `<div class="role">
      <label class="check"><input type="checkbox" name="role" value="${r.id}" /> <span class="with-icon"><strong>${esc(r.label)}</strong></span></label>
      <div class="role-details" data-role="${r.id}" hidden>
        <p class="muted">${esc(r.detail)}</p>
        <p class="field-label">Which shifts? *</p>
        <div class="alloc">${S.volunteerShifts
          .filter((s) => s.role === r.id)
          .map((s) => `<label class="check"><input type="checkbox" name="shift" data-shift-role="${r.id}" value="${esc(s.label + " — " + s.when)}" /> <span><strong>${esc(s.label)}</strong><br><span class="muted">${esc(s.when)}</span></span></label>`)
          .join("")}</div>
      </div></div>`)
    .join("");
  $("#service-note").textContent = S.serviceHoursNote;
  function syncRoles() {
    $$("input[name=role]").forEach((cb) => {
      $(`[data-role="${cb.value}"]`).hidden = !cb.checked;
      if (!cb.checked) $$(`[data-shift-role="${cb.value}"]`).forEach((s) => (s.checked = false));
    });
    $("[data-candrive]").hidden = !$("input[name=role][value=deliver]").checked;
    $("[data-school]").hidden = !form.serviceHours.checked;
  }
  form.addEventListener("change", (e) => {
    if (e.target.name === "role" || e.target.name === "serviceHours") syncRoles();
  });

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
      if (!p.length) return showError("Tick at least one item you'll buy.");
      const pickup = fd.get("handoff") === "pickup";
      if (!pickup && slotSel.value === "other" && !fd.get("dropoffOther").trim()) return showError("Please tell us what drop-off time works for you.");
      data.items = p.map((x) => ({ id: x.id, qty: x.qty }));
      data.shopping = p.map((x) => ({ qty: x.qty, name: x.name, brand: x.brand || "", stores: x.stores || [], shops: x.shops || [] }));
      data.itemsSummary = p.map((x) => `${x.qty} × ${x.name} (${x.cat})`).join("\n");
      data.itemCount = p.reduce((s, x) => s + x.qty, 0);
      data.estimatedCost = +p.reduce((s, x) => s + x.qty * x.cost, 0).toFixed(2);
      data.dropoff = pickup
        ? `PICKUP: ${fd.get("pickupStreet").trim()}, ${fd.get("pickupCity").trim()} ${fd.get("pickupZip").trim()} · Best times: ${fd.get("pickupTimes").trim()} · OK to contact`
        : slotSel.value === "other" ? "Requested time: " + fd.get("dropoffOther").trim()
        : slotSel.value;
      data.wrap = fd.get("wrap");
      data.thankPublicly = fd.get("thankPublicly") ? "Yes" : "No";
    } else if (helpType === "money") {
      const amt = amountVal();
      if (!(amt > 0)) return showError("Please enter an amount.");
      const orgs = form.allocByOrg.checked ? fd.getAll("allocOrg") : [];
      const picked = form.allocByThings.checked ? chosenThings() : [];
      if (form.allocByOrg.checked && !orgs.length) return showError("Pick at least one organisation, or untick \"A specific organisation\".");
      if (form.allocByThings.checked && !picked.length) return showError("Tick at least one thing, or untick \"Specific things\".");
      const { left } = enforceBudget();
      const parts = [];
      if (orgs.length) parts.push("Organisations: " + orgs.join(", "));
      if (picked.length) parts.push("Things: " + picked.map((x) => `${x.qty} × ${x.label}`).join(", ") + (left >= 0.01 ? `; remaining ${money(left)} wherever needed most` : ""));
      data.amount = amt;
      data.allocation = parts.join(" | ") || "Wherever needed most";
      data.allocItems = picked.map((x) => ({ qty: x.qty, label: x.label, cost: x.cost }));
      data.thankPublicly = fd.get("thankPublicly") ? "Yes" : "No";
    } else if (helpType === "volunteer") {
      const roles = fd.getAll("role");
      if (!roles.length) return showError("Choose wrapping, delivering or both.");
      for (const r of roles) {
        if (!$$(`[data-shift-role="${r}"]:checked`).length)
          return showError(`Pick at least one shift for "${S.volunteerRoles.find((x) => x.id === r).label}".`);
      }
      data.roles = roles.map((r) => S.volunteerRoles.find((x) => x.id === r).label).join(", ");
      data.shifts = fd.getAll("shift").join("\n");
      data.canDrive = roles.includes("deliver") ? fd.get("canDrive") : "";
      data.groupSize = parseInt(fd.get("groupSize")) || 1;
      data.timeOffered = fd.get("timeOffered") || "";
      data.serviceHours = fd.get("serviceHours") ? "Yes" + (fd.get("school").trim() ? " — " + fd.get("school").trim() : "") : "No";
    }

    if (!S.formEndpoint) {
      console.warn("formEndpoint is not set in config.js — submission not sent:", data);
      return showError("Sign-ups aren't connected yet. Please use the contact form below.");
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
      data.code = out.code || "";
      showThanks(data, out.receipt);
      loadProgress();
    } catch (err) {
      console.error(err);
      showError("Something went wrong sending your response. Please try again, or use the contact form below.");
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  });

  // Venmo / PayPal / Zelle buttons, pre-filled with the amount and pledge code
  function payOptionsHtml(amount, code) {
    const amt = Number(amount).toFixed(2);
    const note = encodeURIComponent(`Gift Drive ${code || ""}`.trim());
    const btns = [];
    if (S.venmo) btns.push(`<a class="btn" target="_blank" rel="noopener" href="https://venmo.com/${encodeURIComponent(S.venmo)}?txn=pay&amount=${amt}&note=${note}">Pay ${money(amount)} with Venmo</a>`);
    if (S.paypalMe) btns.push(`<a class="btn" target="_blank" rel="noopener" href="https://paypal.me/${encodeURIComponent(S.paypalMe)}/${amt}">Pay with PayPal</a>`);
    if (S.paymentLink) btns.push(`<a class="btn" target="_blank" rel="noopener" href="${esc(S.paymentLink)}">${esc(S.paymentLabel)}</a>`);
    const zelle = S.zelle ? `<p>Zelle: send ${money(amount)} to <strong>${esc(S.zelle)}</strong></p>` : "";
    if (!btns.length && !zelle) return `<p class="muted">We'll email you how to send your donation.</p>`;
    return `<div class="pay-box">
      ${code ? `<p class="pledge-code">Your pledge code: <strong>${esc(code)}</strong></p><p class="muted">${esc(S.payNote || "")}</p>` : ""}
      <div class="pay-btns">${btns.join("")}</div>${zelle}
      <p class="hint">We'll email you a receipt once your payment arrives.</p></div>`;
  }

  function showThanks(d, emailed) {
    const copy = emailed ? ` We've emailed a copy to ${d.email}.` : "";
    const msg =
      d.type === "items"
        ? `We've got you down for ${d.itemCount} item${d.itemCount === 1 ? "" : "s"} (about ${money(d.estimatedCost)}), ${d.dropoff.startsWith("PICKUP") ? "and we'll be in touch to arrange a pickup" : d.dropoff.startsWith("Requested") ? "and we'll confirm your requested drop-off time" : "dropping off " + d.dropoff}. ${d.wrap === "I'll wrap them" ? "Thanks for wrapping them! Remember: a sticky note on each gift, no writing on the wrapping." : "We'll wrap them for you."} Please keep everything together in one box or bag with your name on it.${copy || ` We'll email ${d.email} with the details.`}`
        : d.type === "money"
        ? `Thank you for pledging ${money(d.amount)} (${d.allocation}).${copy || ` We'll email ${d.email} with a receipt.`}`
        : `You're signed up to ${d.roles.toLowerCase()}! We'll email ${d.email} with the location and details for: ${d.shifts.replace(/\n/g, "; ")}.${d.serviceHours.startsWith("Yes") ? " We'll verify your service hours on the day." : ""}`;
    $("#thanks-msg").textContent = msg;
    $("#shop-list").innerHTML = d.type === "items" ? shopListHtml(d.shopping) : "";
    const pay = $("#pay-options");
    pay.innerHTML = d.type === "money" ? payOptionsHtml(d.amount, d.code) : "";
    pay.hidden = !pay.innerHTML;
    form.hidden = true;
    $("#thanks").hidden = false;
    $("#thanks").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function resetForm() {
    form.reset();
    syncQty(picker, "pick");
    updateItemTotal();
    syncAmount();
    syncAlloc();
    syncRoles();
    $("[data-other-slot]").hidden = true;
    syncHandoff();
  }
  $("#again").addEventListener("click", () => {
    resetForm();
    $("#thanks").hidden = true;
    form.hidden = false;
  });
  // apply any choices the browser restored after a reload
  syncHandoff();
  syncQty(picker, "pick");
  updateItemTotal();
  syncAmount();
  syncAlloc();
  syncRoles();
  $("input[name=helpType]:checked")?.dispatchEvent(new Event("change"));

  // ---------- help requests (drive-bys) ----------
  const helpForm = $("#help-form");
  $("#help-needs").innerHTML = (S.helpNeeds || [])
    .map((n) => `<label class="check"><input type="checkbox" name="need" value="${esc(n)}" /> ${esc(n)}</label>`)
    .join("");
  const helpErr = (msg) => {
    const e = $("#help-error");
    e.textContent = msg;
    e.hidden = !msg;
    if (msg) e.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  helpForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    helpErr("");
    $$("[aria-invalid]", helpForm).forEach((x) => x.removeAttribute("aria-invalid"));
    const bad = $$("input[required]", helpForm).filter((i) => !i.checkValidity());
    bad.forEach((i) => i.setAttribute("aria-invalid", "true"));
    if (bad.length) {
      bad[0].focus();
      return helpErr("Please fill in the required fields marked with *.");
    }
    const fd = new FormData(helpForm);
    if (fd.get("website")) return;
    const email = (fd.get("email") || "").trim();
    const phone = (fd.get("phone") || "").trim();
    if (!email && !phone) return helpErr("Please give us a phone number or an email so we can follow up.");
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return helpErr("That email doesn't look right.");
    const data = {
      type: "help",
      firstName: fd.get("firstName").trim(),
      lastName: (fd.get("lastName") || "").trim(),
      email, phone,
      organization: "",
      contactPref: phone && !email ? "Phone" : "Email",
      forWho: fd.get("forWho"),
      area: fd.get("area").trim(),
      adults: parseInt(fd.get("adults")) || "",
      kids: parseInt(fd.get("kids")) || "",
      kidsAges: (fd.get("kidsAges") || "").trim(),
      needs: fd.getAll("need").join(", "),
      notes: (fd.get("notes") || "").trim(),
    };
    if (!S.formEndpoint) return helpErr("Requests aren't connected yet. Please use the contact form below.");
    const btn = $("#help-submit");
    btn.disabled = true;
    btn.textContent = "Sending…";
    try {
      const res = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.ok === false) throw new Error(out.error || "Request failed");
      $("#help-thanks-msg").textContent =
        `We've received your request${data.forWho === "Myself / my family" ? "" : " about someone who could use help"}. A volunteer will ` +
        `follow up ${email ? "by email" : "by phone"} if we can help during our drive-bys (${(S.timeline.find((t) => /deliver/i.test(t.label)) || {}).dateLabel || "on delivery days"}).`;
      helpForm.hidden = true;
      $("#help-thanks").hidden = false;
      $("#help-thanks").scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      console.error(err);
      helpErr("Something went wrong sending your request. Please try again, or use the contact form below.");
    } finally {
      btn.disabled = false;
      btn.textContent = "Send request";
    }
  });
  $("#help-again").addEventListener("click", () => {
    helpForm.reset();
    helpForm.hidden = false;
    $("#help-thanks").hidden = true;
  });

  // ---------- contact form ----------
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

    const received = p.received || 0;
    const spent = p.spent || 0;
    $("#money-ledger").innerHTML = `
      <div><span>Money pledged</span><b>${money0(moneyPledged)}</b></div>
      <div><span>Received so far</span><b>${money0(received)}</b></div>
      <div><span>Spent on gifts &amp; supplies</span><b>${money0(spent)}</b></div>
      <div><span>On hand</span><b>${money0(Math.max(0, received - spent))}</b></div>
      <p class="hint">Updated from our records as payments arrive and receipts come in. ${esc(S.taxNote || "")}</p>`;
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
  renderProgress(initialProgress || {});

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
  if (!initialProgress) loadProgress();
};
