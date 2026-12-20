export const SHATSU_ROUTES = Object.freeze(['home', 'listen', 'discover', 'library', 'timeline', 'room', 'settings']);
const ROUTE_SET = new Set(SHATSU_ROUTES);

export function normalizeRoute(value, hasRoom = false) {
  const route = String(value || '').replace(/^#/, '').trim().toLowerCase();
  if (!hasRoom) return 'home';
  return ROUTE_SET.has(route) && route !== 'home' ? route : 'listen';
}

export function routeFromLocation(location, hasRoom = false) {
  return normalizeRoute(location?.hash, hasRoom);
}

export function routeUrl(url, route) {
  const next = new URL(url.href);
  if (route === 'home') next.hash = '';
  else next.hash = route;
  return next;
}

/**
 * Owns only destination state. Room membership and credentials stay in app.js.
 * Panels opt in with [data-route-panel] and navigation controls with [data-route].
 */
export function createNavigation({
  windowRef = window,
  documentRef = document,
  hasRoom = () => false,
  onRouteChange = () => {}
} = {}) {
  let current = normalizeRoute(windowRef.location.hash, hasRoom());
  let started = false;

  function render(route, { announce = true } = {}) {
    current = normalizeRoute(route, hasRoom());
    documentRef.body.dataset.shatsuRoute = current;
    for (const panel of documentRef.querySelectorAll('[data-route-panel]')) {
      const active = panel.dataset.routePanel === current;
      panel.hidden = !active;
      panel.setAttribute('aria-hidden', String(!active));
      if ('inert' in panel) panel.inert = !active;
    }
    for (const control of documentRef.querySelectorAll('[data-route]')) {
      const active = control.dataset.route === current;
      if (active) control.setAttribute('aria-current', 'page');
      else control.removeAttribute('aria-current');
      control.classList.toggle('selected', active);
    }
    const status = documentRef.querySelector('[data-route-status]');
    if (status && announce) status.textContent = `Opened ${current === 'home' ? 'Home' : current[0].toUpperCase() + current.slice(1)}.`;
    onRouteChange(current);
    return current;
  }

  function readHistory() {
    render(windowRef.location.hash, { announce: false });
  }

  function navigate(route, { replace = false, focus = true } = {}) {
    const next = normalizeRoute(route, hasRoom());
    const url = routeUrl(windowRef.location, next);
    const method = replace ? 'replaceState' : 'pushState';
    windowRef.history[method]({ shatsuRoute: next }, '', url);
    render(next);
    if (focus) {
      const heading = documentRef.querySelector(`[data-route-panel="${next}"] h1, [data-route-panel="${next}"] h2, [data-route-heading]`);
      heading?.focus?.({ preventScroll: false });
    }
    return next;
  }

  function start() {
    if (started) return current;
    started = true;
    for (const control of documentRef.querySelectorAll('[data-route]')) {
      control.addEventListener('click', () => navigate(control.dataset.route));
    }
    windowRef.addEventListener('popstate', readHistory);
    current = render(windowRef.location.hash, { announce: false });
    return current;
  }

  function destroy() {
    if (!started) return;
    windowRef.removeEventListener('popstate', readHistory);
    started = false;
  }

  return Object.freeze({
    start,
    navigate,
    destroy,
    get current() { return current; },
    refresh() { return render(current, { announce: false }); }
  });
}
