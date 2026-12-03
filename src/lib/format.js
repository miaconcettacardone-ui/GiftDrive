export const money = (n) => "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money0 = (n) => "$" + Math.round(n || 0).toLocaleString("en-US");
export const num = (n) => Number(n || 0).toLocaleString("en-US");
export const fmtDate = (iso, opts = { weekday: "short", month: "long", day: "numeric" }) =>
  new Date(iso + "T12:00:00").toLocaleDateString("en-US", opts);
export const plural = (n, one, many = one + "s") => (n === 1 ? one : many);
