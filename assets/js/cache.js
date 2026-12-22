(() => {
  const workerURL = document.currentScript?.dataset.cacheWorker;
  if (!workerURL || !isSecureContext || !('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker.register(workerURL, { updateViaCache: 'none' }).catch(() => {
      // Ordinary browser loading still works when service workers are blocked.
    });
  };
  const schedule = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(register, { timeout: 2000 });
    else setTimeout(register, 1000);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
})();
