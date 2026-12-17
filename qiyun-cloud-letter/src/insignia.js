// Four variations of one cloud motif, used consistently in the interface.
const marks = {
  rise: '<path d="M9 43h26c8 0 13-4 13-10 0-5-4-9-9-9-5 0-8 3-8 7 0 3 2 5 5 5h5M15 51h29c9 0 15-5 15-12M10 33h9c6 0 10-4 10-10 0-5-4-9-9-9-5 0-9 4-9 8 0 3 2 5 5 5h5M26 14c2-5 7-8 12-8"/>',
  hide: '<path d="M16 49h27c10 0 16-7 16-16S52 17 43 17c-4-8-14-11-22-6-5 3-7 7-8 12C7 24 4 29 4 35c0 8 5 14 12 14ZM16 40h23c6 0 10-3 10-8s-4-8-8-8c-5 0-8 3-8 7 0 3 2 5 5 5M22 24c-4 0-7 3-7 7s3 7 7 7"/>',
  wander: '<path d="M3 24h30c8 0 12 4 12 10s-4 10-10 10c-5 0-8-3-8-7 0-3 2-5 5-5h6M10 16h29c10 0 17 7 17 17M3 44h10c5 0 8-3 8-7s-3-7-7-7M37 52h8c7 0 12-4 15-9"/>',
  gather: '<path d="M8 47h38c9 0 15-6 15-13 0-6-5-11-11-11-5 0-9 4-9 8s3 7 7 7h5M5 37h16c6 0 10-4 10-9s-4-9-9-9-9 4-9 8c0 3 2 5 5 5M22 17c0-6 5-11 11-11 7 0 12 5 12 11M14 55h32M32 15c4 0 7 3 7 7"/>',
};
export function cloudMark(key, className = '') {
  return `<svg class="cloud-mark ${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${marks[key] || marks.hide}</svg>`;
}
export function cloudWordmark() {
  return `<svg class="cloud-wordmark" viewBox="0 0 72 48" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 36h45c10 0 18-6 18-15S60 5 51 5c-6 0-11 3-14 8-3-6-9-10-16-10C11 3 4 10 4 19c0 8 6 13 13 13h24c6 0 10-4 10-9 0-4-3-7-7-7s-7 3-7 7M14 43h40M16 24h8c4 0 7-3 7-7s-3-7-7-7"/></svg>`;
}
