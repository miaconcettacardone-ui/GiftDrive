/* All the numbers the site shows, worked out from the content (S) and the
   pledges so far (progress). Every page uses this, so they always agree. */

export function derive(S, progress) {
  const orgById = Object.fromEntries(S.orgs.map((o) => [o.id, o]));
  const orgNames = (goesTo) => (Array.isArray(goesTo) ? goesTo : []).map((id) => orgById[id]).filter(Boolean);
  const isPartner = (o) => !!o && ["confirmed", "interested", "direct"].includes(o.status);

  const categories = S.categories.map((c) => {
    const pkgCost = c.items.reduce((s, i) => s + i.cost, 0);
    return { ...c, pkgCost, total: pkgCost * c.packages };
  });
  const supplyKind = (g) => {
    if (!Array.isArray(g.goesTo)) return "event";
    return orgNames(g.goesTo).some((o) => /animal|wildlife|bird|farm/i.test(o.type || "")) ? "animals" : "people";
  };
  const supplies = S.supplies.map((g) => ({ ...g, total: g.items.reduce((s, i) => s + i.qty * i.cost, 0), kind: supplyKind(g) }));

  const allItems = {}; // id -> item with need, group name, stores and shops
  categories.forEach((c) => c.items.forEach((i) => (allItems[i.id] = { stores: c.stores, shops: c.shops, ...i, need: c.packages, cat: c.name })));
  supplies.forEach((g) => g.items.forEach((i) => (allItems[i.id] = { stores: g.stores, shops: g.shops, ...i, need: i.qty, cat: g.name })));

  const people = categories.filter((c) => c.kind === "person");
  const animals = categories.filter((c) => c.kind !== "person");
  const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
  const peopleTotal = sum(people, (c) => c.total);
  const animalTotal = sum(animals, (c) => c.total);
  const sumKind = (k) => sum(supplies.filter((g) => g.kind === k), (g) => g.total);
  const parts = [
    { key: "people", label: `${sum(people, (c) => c.packages)} care packages for people`, value: peopleTotal },
    { key: "wishlists", label: "Partner wishlists for people", value: sumKind("people") },
    { key: "animals", label: "Animal bundles & supplies", value: animalTotal + sumKind("animals") },
    { key: "event", label: "Wrapping event", value: sumKind("event") },
  ];
  // What everything on the list costs. The goal is the "goal" setting; anything above
  // the lists buys extra bulk supplies. With no setting, the list rounded up to $1,000.
  const listTotal = sum(parts, (p) => p.value);
  const grandTotal = S.goal > listTotal ? S.goal : Math.ceil(listTotal / 1000) * 1000;
  const extra = grandTotal - listTotal;
  if (extra >= 1) parts.push({ key: "bulk", label: "Extra bulk supplies for shelters, foster homes and animal rescues", value: extra });

  // pledges
  const p = progress || {};
  const claimed = p.items || {};
  const got = (id) => Math.min(claimed[id] || 0, allItems[id] ? allItems[id].need : 0);
  const stillNeed = (id) => Math.max(0, (allItems[id] ? allItems[id].need : 0) - (claimed[id] || 0));
  const itemValue = Object.keys(allItems).reduce((s, id) => s + got(id) * allItems[id].cost, 0);
  const unitsPledged = Object.keys(allItems).reduce((s, id) => s + got(id), 0);
  const totalUnits = Object.values(allItems).reduce((s, i) => s + i.need, 0);
  const moneyPledged = p.money || 0;
  const raised = itemValue + moneyPledged;
  const pkgsDone = (c) => Math.min(...c.items.map((i) => got(i.id)));

  return {
    S, orgById, orgNames, isPartner, categories, supplies, people, animals, allItems, parts, listTotal, grandTotal,
    totalPackages: sum(categories, (c) => c.packages), totalUnits,
    claimed, got, stillNeed, itemValue, unitsPledged, moneyPledged, raised,
    left: Math.max(0, grandTotal - raised),
    pct: grandTotal ? Math.min(100, (raised / grandTotal) * 100) : 0,
    pkgsDone, pkgsDoneTotal: sum(categories, pkgsDone),
    received: p.received || 0, spent: p.spent || 0, volunteers: p.volunteers || 0,
    unitWord: (c, n) => (c.kind === "person" ? "package" : "bundle") + (n === 1 ? "" : "s"),
  };
}

// where-to-buy links for one item
export function buyLinks(S, it) {
  return (it.shops || [])
    .filter((k) => S.shops[k])
    .map((k) => ({ name: S.shops[k].name, url: S.shops[k].url + encodeURIComponent(it.name.replace(/\(.*?\)/g, "").trim()) }));
}
export const mapsLink = (store) => "https://www.google.com/maps/search/" + encodeURIComponent(store + " Pinellas County FL");
