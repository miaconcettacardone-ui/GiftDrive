/* Line icons (24px grid, 1.75 stroke, currentColor), in the style of the ProjectNEMO site's UI icons. */
window.ICONS = {
  adults: '<circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>',
  children: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/><path d="M12 3a2 2 0 0 0 0 4"/>',
  teens: '<rect x="4" y="13" width="5" height="7" rx="2"/><rect x="15" y="13" width="5" height="7" rx="2"/><path d="M4 15v-3a8 8 0 0 1 16 0v3"/>',
  seniors: '<path d="M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z"/><path d="M5 11V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5"/><path d="M6 19v2M18 19v2"/>',
  cats: '<path d="M20 3v10a8 8 0 1 1-16 0V3l3.432 3.432A7.963 7.963 0 0 1 12 5c1.769 0 3.403.574 4.728 1.546L20 3z"/><path d="M2 16h5l-4 4M22 16h-5l4 4"/><circle cx="12" cy="16" r="1"/><path d="M9 11v.01M15 11v.01"/>',
  dogs: '<path d="M14.7 13.5c-1.1-2-1.44-2.5-2.7-2.5s-1.74.76-2.84 2.75c-.94 1.7-2.85 1.84-3.32 3.29-.1.27-.14.68-.14.96 0 1.18.79 2 1.8 2 1.26 0 3-1 4.5-1s3.24 1 4.5 1c1.01 0 1.8-.82 1.8-2 0-.28-.05-.7-.15-.96-.47-1.45-2.51-1.84-3.45-3.54z"/><path d="M20.19 8.08A1.04 1.04 0 0 0 19.78 8c-.74.01-1.56.75-2 1.87-.52 1.33-.28 2.7.54 3.05.13.06.27.08.41.08.74 0 1.58-.74 2.01-1.87.52-1.33.27-2.7-.54-3.05z"/><path d="M9.47 9c.06 0 .11 0 .17-.01.94-.13 1.53-1.35 1.32-2.72C10.75 4.97 9.91 4 9.02 4c-.05 0-.1 0-.16.01-.94.13-1.53 1.35-1.32 2.72C7.74 8.03 8.59 9 9.47 9z"/><path d="M16.46 6.73c.21-1.37-.38-2.59-1.32-2.72A1.16 1.16 0 0 0 14.97 4c-.88 0-1.73.97-1.93 2.27-.21 1.37.38 2.59 1.32 2.72.05.01.11.01.16.01.89 0 1.73-.97 1.94-2.27z"/><path d="M5.69 12.92c.82-.35 1.05-1.72.54-3.05C5.79 8.74 4.96 8 4.22 8c-.14 0-.28.03-.41.08-.82.35-1.05 1.72-.54 3.05.44 1.12 1.27 1.87 2.01 1.87.14 0 .28-.03.41-.08z"/>',
  wildlife: '<path d="M4 20 14 10m0-5v5h5m-9-1v5h5m-9-1v5h5"/><path d="M19 10c.64-.64 1-1.52 1-2.49A3.52 3.52 0 0 0 16.49 4c-.97 0-1.85.37-2.49 1l-7 7"/>',
  bulk: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3"/><path d="M12 12l8-4.5M12 12v9M12 12 4 7.5M16 5.25l-8 4.5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 11 5 12 8c1-3 2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  money: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9A2 2 0 0 0 13 8h-2a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-2a2 2 0 0 1-1.8-1M12 6.5v11"/>',
  volunteer: '<path d="M19.5 12.57 12 20l-7.5-7.43A5 5 0 1 1 12 6.01a5 5 0 1 1 7.5 6.57"/><path d="M12 6 8.71 9.29a1 1 0 0 0 0 1.42l.54.54c.69.69 1.81.69 2.5 0l1-1a3.18 3.18 0 0 1 4.5 0l2.25 2.25M12.5 15.5l2 2M15 13l2 2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  heart: '<path d="M19.5 12.57 12 20l-7.5-7.43A5 5 0 1 1 12 6.01a5 5 0 1 1 7.5 6.57"/>',
};
window.icon = function (name, cls) {
  const body = window.ICONS[name];
  if (!body) return "";
  return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
};
document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = window.icon(el.dataset.icon); });
