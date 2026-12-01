export interface ServiceWorkerRegistrationCallbacks {
  onUpdateAvailable?: (applyUpdate: () => void) => void;
  onError?: (message: string) => void;
}

export async function registerServiceWorker(
  callbacks: ServiceWorkerRegistrationCallbacks = {},
): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  // Avoid caching stale dev bundles/HTML during `next dev`.
  if (process.env.NODE_ENV !== "production") {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {
      // Ignore cleanup errors in dev
    }
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });

    if (registration.waiting) {
      const waitingWorker = registration.waiting;
      callbacks.onUpdateAvailable?.(() => {
        waitingWorker.postMessage({ type: "SKIP_WAITING" });
        window.location.reload();
      });
    }

    registration.addEventListener("updatefound", () => {
      const installing = registration.installing;
      if (!installing) {
        return;
      }
      installing.addEventListener("statechange", () => {
        if (
          installing.state === "installed" &&
          navigator.serviceWorker.controller
        ) {
          callbacks.onUpdateAvailable?.(() => {
            installing.postMessage({ type: "SKIP_WAITING" });
            window.location.reload();
          });
        }
      });
    });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Service worker registration failed.";
    callbacks.onError?.(msg);
  }
}
