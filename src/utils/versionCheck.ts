const MIN_CHECK_INTERVAL_MS = 30_000;
const PERIODIC_CHECK_INTERVAL_MS = 5 * 60_000;

let lastCheckAt = 0;
let reloadScheduled = false;

/**
 * Fetches ./version.json with cache: 'no-store' and compares against the baked __APP_BUILD_ID__.
 * Returns true if a newer build was detected (and triggers a reload when autoReload is true).
 */
export async function checkForAppUpdate(autoReload = true, bypassThrottle = false): Promise<boolean> {
  if (typeof window === 'undefined' || import.meta.env.DEV || reloadScheduled) {
    return false;
  }

  const now = Date.now();
  if (!bypassThrottle && now - lastCheckAt < MIN_CHECK_INTERVAL_MS) {
    return false;
  }
  lastCheckAt = now;

  try {
    const baseUrl = import.meta.env.BASE_URL || './';
    const url = `${baseUrl}version.json?t=${now}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return false;

    const data = (await res.json()) as { buildId?: string };
    if (data.buildId && typeof __APP_BUILD_ID__ === 'string' && data.buildId !== __APP_BUILD_ID__) {
      if (autoReload) {
        reloadScheduled = true;
        window.location.reload();
      }
      return true;
    }
  } catch {
    // Ignore transient offline/network errors
  }

  return false;
}

/**
 * Keeps long-lived tabs (e.g. iPads/phones) automatically updated whenever they wake up or regain focus.
 */
export function startVersionAutoUpdater(): void {
  if (typeof window === 'undefined' || import.meta.env.DEV) return;

  const triggerCheck = () => {
    if (document.visibilityState === 'visible') {
      void checkForAppUpdate(true, false);
    }
  };

  document.addEventListener('visibilitychange', triggerCheck);
  window.addEventListener('focus', triggerCheck);
  window.setInterval(triggerCheck, PERIODIC_CHECK_INTERVAL_MS);
}
