// "How the numbers work" page. Started by sheet-content.js once the content is loaded.
window.giftDriveApp = function (progress) {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const num = (n) => n.toLocaleString("en-US");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const orgById = Object.fromEntries(S.orgs.map((o) => [o.id, o]));
  $$("[data-tax-note]").forEach((e) => (e.textContent = S.taxNote || ""));
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- the same math the main page uses ----------
  const need = {}; // item id -> {cost, need}
  S.categories.forEach((c) => {
    c.pkgCost = c.items.reduce((s, i) => s + i.cost, 0);
    c.total = c.pkgCost * c.packages;
    c.items.forEach((i) => (need[i.id] = { cost: i.cost, need: c.packages }));
  });
  S.supplies.forEach((g) => {
    g.total = g.items.reduce((s, i) => s + i.qty * i.cost, 0);
    g.items.forEach((i) => (need[i.id] = { cost: i.cost, need: i.qty }));
  });
  const kind = (g) => {
    if (!Array.isArray(g.goesTo)) return "event";
    return g.goesTo.some((id) => /animal|wildlife|bird|farm/i.test((orgById[id] || {}).type || "")) ? "animals" : "people";
  };
  const people = S.categories.filter((c) => c.kind === "person");
  const animals = S.categories.filter((c) => c.kind !== "person");
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const parts = [
    { label: `${num(sum(people, (c) => c.packages))} care packages for people`, value: sum(people, (c) => c.total) },
    { label: "Partner wishlists for people", value: sum(S.supplies.filter((g) => kind(g) === "people"), (g) => g.total) },
    { label: "Animal bundles & supplies", value: sum(animals, (c) => c.total) + sum(S.supplies.filter((g) => kind(g) === "animals"), (g) => g.total) },
    { label: "Wrapping event", value: sum(S.supplies.filter((g) => kind(g) === "event"), (g) => g.total) },
  ];
  const goal = sum(parts, (p) => p.value);

  const claimed = (progress && progress.items) || {};
  const got = (id) => Math.min(claimed[id] || 0, need[id] ? need[id].need : 0);
  const itemValue = Object.keys(need).reduce((s, id) => s + got(id) * need[id].cost, 0);
  const moneyPledged = (progress && progress.money) || 0;
  const pledged = itemValue + moneyPledged;
  const left = Math.max(0, goal - pledged);

  // ---------- summary ----------
  $("#n-summary").innerHTML = `
    <div><span>Total goal</span><b>${money0(goal)}</b></div>
    <div><span>Pledged so far</span><b>${money0(pledged)}</b></div>
    <div><span>Still to go</span><b>${money0(left)}</b></div>`;
  $("#n-equation").innerHTML =
    parts.map((p) => `<span class="eq-part"><b>${money0(p.value)}</b> <small>${esc(p.label)}</small></span>`).join('<span class="eq-op">+</span>') +
    `<span class="eq-op">=</span><span class="eq-part eq-total"><b>${money0(goal)}</b> <small>Total goal</small></span>`;

  // ---------- people at each amount ----------
  const amounts = [10, 25, 50, 100, 250, 500];
  $("#n-left-lead").textContent = left
    ? `We still need ${money0(left)} in items or money. Here's how many people that takes if everyone gave the same amount.`
    : "We've reached the goal. Thank you! Here's how many people it took at each amount.";
  $("#n-people").innerHTML = `
    <thead><tr><th>If everyone gave</th><th class="num">People to reach the full goal</th><th class="num">People to cover what's left</th></tr></thead>
    <tbody>${amounts.map((a) => `<tr><td><b>${money0(a)}</b> each</td><td class="num">${num(Math.ceil(goal / a))}</td><td class="num">${left ? num(Math.ceil(left / a)) : "Done"}</td></tr>`).join("")}</tbody>`;

  // ---------- try a mix ----------
  const defaults = { 10: 120, 25: 100, 50: 60, 100: 37, 250: 6, 500: 2 };
  $("#n-mix").innerHTML = `
    <thead><tr><th>Gift</th><th class="num">How many people</th><th class="num">Adds up to</th></tr></thead>
    <tbody>${amounts.map((a) => `<tr><td><b>${money0(a)}</b></td><td class="num"><input type="number" min="0" step="1" inputmode="numeric" value="${defaults[a]}" data-amt="${a}" aria-label="People giving ${money0(a)}" /></td><td class="num" data-out="${a}"></td></tr>`).join("")}</tbody>
    <tfoot><tr><td>Total</td><td class="num" id="n-mix-people"></td><td class="num" id="n-mix-total"></td></tr></tfoot>`;
  function mix() {
    let people = 0, total = 0;
    $$("#n-mix input").forEach((i) => {
      const n = Math.max(0, Math.floor(Number(i.value) || 0));
      const a = Number(i.dataset.amt);
      people += n;
      total += n * a;
      $(`[data-out="${a}"]`).textContent = money0(n * a);
    });
    $("#n-mix-people").textContent = num(people);
    $("#n-mix-total").textContent = money0(total);
    const target = left || goal;
    const pct = Math.round((total / target) * 100);
    $("#n-mix-result").innerHTML = total >= target
      ? `<strong>${num(people)} people</strong> giving this mix would cover ${left ? "everything that's left" : "the whole goal"}.`
      : `<strong>${num(people)} people</strong> giving this mix would cover <strong>${pct}%</strong> of ${left ? "what's left" : "the goal"}, leaving ${money0(target - total)} to go.`;
  }
  $("#n-mix").addEventListener("input", mix);
  mix();

  // ---------- whole packages ----------
  const pkgLeft = (c) => c.packages - Math.min(...c.items.map((i) => got(i.id)));
  $("#n-packages").innerHTML = `
    <thead><tr><th>Package</th><th class="num">One package</th><th class="num">Still needed</th><th class="num">Cost to cover them</th></tr></thead>
    <tbody>${S.categories.map((c) => `<tr><td>${esc(c.name)}${c.kind === "person" ? " package" : ""}</td><td class="num">${money(c.pkgCost)}</td><td class="num">${num(pkgLeft(c))} of ${num(c.packages)}</td><td class="num">${money0(pkgLeft(c) * c.pkgCost)}</td></tr>`).join("")}</tbody>`;

  // ---------- item by item ----------
  $("#n-cats").innerHTML = S.categories.map((c) => `
    <details class="items-toggle">
      <summary>${esc(c.name)}${c.kind === "person" ? " package" : ""}: ${money(c.pkgCost)} × ${num(c.packages)} = ${money0(c.total)}</summary>
      <div class="table-wrap"><table class="items">
        <thead><tr><th>Item</th><th class="num">Cost each</th><th class="num">× ${num(c.packages)} ${c.kind === "person" ? "packages" : "bundles"}</th></tr></thead>
        <tbody>${c.items.map((i) => `<tr><td>${esc(i.name)}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.cost * c.packages)}</td></tr>`).join("")}</tbody>
        <tfoot><tr><td>${c.items.length} items</td><td class="num">${money(c.pkgCost)}</td><td class="num">${money(c.total)}</td></tr></tfoot>
      </table></div>
    </details>`).join("");
  $("#n-lists").innerHTML = S.supplies.map((g) => `
    <details class="items-toggle">
      <summary>${esc(g.name)}: ${g.items.length} items = ${money0(g.total)}</summary>
      <div class="table-wrap"><table class="items">
        <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Cost each</th><th class="num">Total</th></tr></thead>
        <tbody>${g.items.map((i) => `<tr><td>${esc(i.name)}</td><td class="num">${num(i.qty)}</td><td class="num">${money(i.cost)}</td><td class="num">${money(i.qty * i.cost)}</td></tr>`).join("")}</tbody>
        <tfoot><tr><td>Total</td><td class="num">${num(sum(g.items, (i) => i.qty))}</td><td></td><td class="num">${money(g.total)}</td></tr></tfoot>
      </table></div>
    </details>`).join("");
};
