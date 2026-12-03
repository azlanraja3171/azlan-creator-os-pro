// AzLan Creator OS Pro — Background Helper & Quick Launcher (Zero API Key Needed)
// Runs local periodic health/reminder checks when enabled by user consent.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PING_BG') {
    event.ports?.[0]?.postMessage({ ok: true, background: 'active', timestamp: Date.now() });
  }
});
