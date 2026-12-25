/* HEBREW HACK: the app moved to /v2/. This worker removes the old offline cache and sends open pages to the new app. */
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil((async function(){
    var ks = await caches.keys(); await Promise.all(ks.map(function(k){ return caches.delete(k); }));
    await self.registration.unregister();
    var cs = await self.clients.matchAll({ type:"window" });
    cs.forEach(function(c){ try{ c.navigate(new URL("../v2/", self.registration.scope).href); }catch(e){} });
  })());
});
