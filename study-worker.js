const root = new URL(self.registration.scope);
const prefix = `sprachpfad:${root.pathname}:`;
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  try {
    // Retire the old offline lesson copies for this site scope.
    const names = await caches.keys();
    await Promise.all(names.filter(name => name === `${prefix}shell` || name.startsWith(`${prefix}lesson:`))
      .map(name => caches.delete(name)));
  } catch { /* Cache access can be unavailable. */ }
  await self.clients.claim();
})()));

self.addEventListener("notificationclick", event => {
  event.notification.close();
  if (event.notification.tag !== "sprachpfad-study-reminder") return;
  event.waitUntil((async () => {
    const target = new URL("#/sentences", root).href;
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = clients.find(client => client.url.startsWith(root.href));
    if (!existing) return self.clients.openWindow(target);
    // Focus the current tab without discarding an in-progress round.
    return existing.focus();
  })());
});
