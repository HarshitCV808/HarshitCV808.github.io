// Works offline: a small service worker keeps the pages and the nightmare cached.
export function registerOffline() {
  if (!('serviceWorker' in navigator) || ['localhost', '127.0.0.1'].includes(location.hostname)) return; // never in local testing
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
