export const $ = s => document.querySelector(s)
const icons = {
  orbit:
    '<ellipse cx="12" cy="12" rx="10" ry="4.1" transform="rotate(-40 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.1" transform="rotate(40 12 12)"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  mechanism:
    '<circle cx="12" cy="12" r="3"/><path d="m9 3 .5-1h5l.6 2.5 2 1.2 2.5-.6 2.5 4.2-1.9 1.8v2l1.9 1.7-2.5 4.3-2.5-.7-2 1.2-.6 2.4h-5l-.6-2.4-2-1.2-2.5.7-2.5-4.3 1.9-1.7v-2L1.9 9.3 4.4 5l2.5.7 2-1.2Z"/>',
  motion: '<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4 4-4-4 4-4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  industry: '<path d="M3 20V4h4l1 9 6-5v5l7-5v12H3ZM7 17h1m3 0h1m3 0h1"/>',
  globe: '<circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4" ry="9.25"/><path d="M3 12h18"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  offline:
    '<path d="m3 3 18 18M9 5a17 17 0 0 1 13 3M2 8a16 16 0 0 1 3-1.7M5 12a11 11 0 0 1 4.2-2.3M14 9.5a10 10 0 0 1 5 2.5M8.5 15.5a5 5 0 0 1 6 0M12 19h.01"/>',
  device: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-3.5-11 2.5 2.5L15 8.5"/>',
  update: '<path d="M20 11a8 8 0 0 0-14.6-4L3 10m0-6v6h6M4 13a8 8 0 0 0 14.6 4l2.4-3m0 6v-6h-6"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  sliders:
    '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  star: '<path d="m12 2 3 6.4 7 .9-5.1 5 1.2 7-6.1-3.5-6.1 3.5 1.2-7-5.1-5 7-.9z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.9 2.9 0 1 1 4.1 2.6c-.9.4-1.3 1-1.3 2M12 16.6v.2"/>',
  full: '<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
  small: '<path d="M8 3v5H3m18 0h-5V3M3 16h5v5m8 0v-5h5"/>',
  grid: '<g><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></g>',
  play: '<path fill="currentColor" d="M7 4l13 8-13 8z"/>',
  pause: '<path stroke-width="4.1" stroke-linecap="round" d="M8.6 6v12M15.4 6v12"/>',
  restart: '<path d="M3 5v6h6M3 11a9 9 0 1 1 1.7 6.2"/>',
  reverse: '<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  tag: '<path d="M3 4a1 1 0 0 1 1-1h8l9.2 9.2a1 1 0 0 1 0 1.4l-7.6 7.6a1 1 0 0 1-1.4 0L3 12Z"/><circle cx="8" cy="8" r="1.3"/>',
  focus: '<path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4"/><circle cx="12" cy="12" r="4"/>',
  mouse: '<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  minus: '<path d="M4 12h16"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  book: '<path d="M12 6C10 4 5 4 2 5v14c3-1 8-1 10 1 2-2 7-2 10-1V5C19 4 14 4 12 6v14"/>',
}
export const icon = key =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  icons[key] +
  '</svg>'
document.querySelectorAll('[data-icon]').forEach(i => (i.innerHTML = icon(i.dataset.icon)))
