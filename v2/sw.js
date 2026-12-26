/* HEBREW HACK v2 service worker: practice reminders only (no caching, so new versions always load).
   The payload comes from the push-send edge function: { title, body, url, tag }. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "HEBREW HACK", {
    body: d.body || "5 minutes of Hebrew?", icon: "img/icon-192.png", badge: "img/icon-192.png",
    tag: d.tag || "hh-reminder", data: { url: d.url || self.registration.scope }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus();
    return self.clients.openWindow(target);
  })());
});
