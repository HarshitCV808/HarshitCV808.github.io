// Works offline: a small service worker keeps the pages and the nightmare cached.
export function registerOffline() {
  if (!('serviceWorker' in navigator) || location.hostname === 'localhost') return;
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
