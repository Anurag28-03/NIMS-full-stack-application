const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function startSSE() {
  if (typeof window === 'undefined') return;
  if (window.__sseStarted) return;

  const es = new EventSource(`${BASE}/api/settings/stream`);

  es.addEventListener('userTabsUpdated', (e) => {
    try {
      const payload = JSON.parse(e.data);
      // If this update applies to the current logged-in user, update localStorage and notify
      const current = JSON.parse(localStorage.getItem('user') || 'null') || {};
      if (payload?.userId && current?.id && String(payload.userId) === String(current.id)) {
        current.tabs = payload.tabs || {};
        localStorage.setItem('user', JSON.stringify(current));
        window.dispatchEvent(new CustomEvent('userTabsChanged', { detail: payload }));
      }
      // always broadcast so admin UIs can refresh
      window.dispatchEvent(new CustomEvent('userTabsAny', { detail: payload }));
    } catch (err) {
      console.error('Invalid SSE userTabs payload', err);
    }
  });

  es.onerror = (e) => {
    // try reconnect logic: EventSource reconnects automatically, but we log
    console.error('SSE error', e);
  };

  window.__sse = es;
  window.__sseStarted = true;
}

export function stopSSE() {
  if (window.__sse) {
    window.__sse.close();
    window.__sse = null;
    window.__sseStarted = false;
  }
}

export default { startSSE, stopSSE };
