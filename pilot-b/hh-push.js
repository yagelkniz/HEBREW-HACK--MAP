/* HEBREW HACK v74-push: practice reminders (Web Push, anonymous device subscription).
   A small card on the "lesson done" screen (from the 2nd finished lesson on) offers reminders.
   iPhone/iPad in Safari: push only works from the Home Screen app, so the card says "Add to Home Screen first".
   Server: Supabase edge functions push-subscribe / push-ping (project HEBREW HACK). No account, no email.
   ?pushdemo=ios|on forces the card (screenshots). */
(function(){
  "use strict";
  var FN = "https://aucinqkpdqxgaobjifif.supabase.co/functions/v1";
  var VAPID_PUBLIC = "BPL1PjZQQuR2ViXp-vGyuxhhbY-w4Q-a3nqsbPZfCO_7yMVZPwbBfQh1mrZ_lHVa-yD7fQcgDr6z0GG2duR5cqs";
  var LS = "hh-push";
  var MIN_LESSONS = 2;          // do not show on the first finished lesson (the Save / install sheets use that moment)
  var MAX_ASKS = 3, GAP_MS = 3 * 24 * 3600 * 1000;
  var PING_GAP_MS = 10 * 60 * 1000;

  var S = {
    en: {
      title: "Practice reminders?",
      text: "A short nudge when you have not practiced for a couple of days. Never more than one every two days.",
      on: "Turn on reminders", later: "Not now",
      ios_title: "Add to Home Screen first",
      ios_text: "On iPhone: tap Share, then Add to Home Screen, and open HEBREW HACK from your Home Screen. Then you can turn on reminders.",
      ios_ok: "Got it",
      done: "Reminders are on. See you soon!",
      blocked: "Notifications are blocked in your browser settings. You can turn them on there.",
      fail: "Could not turn on reminders. Try again later."
    },
    es: {
      title: "\u00bfRecordatorios de pr\u00e1ctica?",
      text: "Un aviso corto cuando llevas un par de d\u00edas sin practicar. Nunca m\u00e1s de uno cada dos d\u00edas.",
      on: "Activar recordatorios", later: "Ahora no",
      ios_title: "Primero a\u00f1ade a la pantalla de inicio",
      ios_text: "En iPhone: toca Compartir, luego A\u00f1adir a pantalla de inicio, y abre HEBREW HACK desde tu pantalla de inicio. Despu\u00e9s podr\u00e1s activar los recordatorios.",
      ios_ok: "Entendido",
      done: "Recordatorios activados. \u00a1Hasta pronto!",
      blocked: "Las notificaciones est\u00e1n bloqueadas en tu navegador. Puedes activarlas all\u00ed.",
      fail: "No se pudieron activar los recordatorios. Int\u00e9ntalo m\u00e1s tarde."
    }
  };
  function lang(){ try{ if (window.HH_I18N && HH_I18N.lang) return HH_I18N.lang() === "es" ? "es" : "en"; }catch(e){} return "en"; }
  function tx(k){ return (S[lang()] || S.en)[k]; }

  function qs(k){ try{ return new URLSearchParams(location.search).get(k); }catch(e){ return null; } }
  function load(){ try{ var s = JSON.parse(localStorage.getItem(LS) || "null"); if (s && typeof s === "object") return s; }catch(e){} return {}; }
  function save(s){ try{ localStorage.setItem(LS, JSON.stringify(s)); }catch(e){} }
  function isIOS(){
    var u = navigator.userAgent || "";
    if (/iPad|iPhone|iPod/.test(u)) return true;
    try{ if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true; }catch(e){}
    return false;
  }
  function standalone(){
    try{ if (window.matchMedia && matchMedia("(display-mode: standalone)").matches) return true; if (navigator.standalone) return true; }catch(e){}
    return false;
  }
  function pushOK(){ return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function totalCompleted(){
    var n = 0;
    try{
      if (typeof A === "undefined" || !A) return 0;
      Object.keys(A).forEach(function(k){ var v = A[k]; if (v && typeof v === "object" && typeof v.completed === "number") n += v.completed; });
    }catch(e){}
    return n;
  }
  function gender(){ try{ if (typeof A !== "undefined" && (A.gender === "m" || A.gender === "f")) return A.gender; }catch(e){} return null; }
  function appUrl(){ return location.origin + location.pathname.replace(/[^\/]*$/, ""); }
  function b64(s){
    var p = "=".repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), o = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    return o;
  }
  function post(fn, body){
    return fetch(FN + "/" + fn, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(body), keepalive:true });
  }

  /* ---- server calls ---- */
  function sendSubscribe(sub){
    return post("push-subscribe", { subscription:sub.toJSON(), lang:lang(), gender:gender(), app_url:appUrl() });
  }
  function ping(){
    var st = load();
    if (!st.on || !st.endpoint) return;
    if (Date.now() - (st.pingAt | 0) < PING_GAP_MS) return;
    st.pingAt = Date.now(); save(st);
    post("push-ping", { endpoint:st.endpoint }).catch(function(){});
  }
  /* keep the server in step if the browser rotated the subscription */
  function resync(){
    var st = load();
    if (!st.on || !pushOK() || Notification.permission !== "granted") return;
    navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription(); }).then(function(sub){
      if (!sub) return;
      if (sub.endpoint !== st.endpoint){ st.endpoint = sub.endpoint; save(st); return sendSubscribe(sub); }
    }).catch(function(){});
  }

  async function enable(card){
    var msg = card.querySelector(".hh-push-msg");
    function say(t){ msg.textContent = t; msg.hidden = false; }
    try{
      var perm = await Notification.requestPermission();
      if (perm !== "granted"){ var s0 = load(); s0.asks = MAX_ASKS; save(s0); say(tx("blocked")); hideButtons(card); return; }
      var reg = await navigator.serviceWorker.ready;
      var sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64(VAPID_PUBLIC) });
      var r = await sendSubscribe(sub);
      if (!r.ok) throw new Error("server " + r.status);
      var st = load(); st.on = true; st.endpoint = sub.endpoint; st.pingAt = Date.now(); save(st);
      say(tx("done")); hideButtons(card);
      setTimeout(function(){ card.hidden = true; }, 3500);
    }catch(e){ say(tx("fail")); }
  }
  function hideButtons(card){ card.querySelectorAll("button").forEach(function(b){ b.hidden = true; }); card.querySelector(".hh-push-text").hidden = true; }

  /* ---- the card ---- */
  function ensureCard(){
    var done = document.getElementById("sDone");
    if (!done) return null;
    var c = document.getElementById("hhPushCard");
    if (!c){
      c = document.createElement("div");
      c.id = "hhPushCard"; c.className = "hh-pushcard"; c.hidden = true;
      c.innerHTML = '<b class="hh-push-title"></b><p class="hh-push-text"></p><p class="hh-push-msg" hidden></p>' +
        '<button class="btn hh-push-go" type="button"></button><button class="hh-cf-no hh-push-no" type="button"></button>';
      var push = done.querySelector(".push");
      if (push) done.insertBefore(c, push); else done.append(c);
      c.querySelector(".hh-push-go").addEventListener("click", function(){
        if (c.dataset.mode === "ios"){ dismiss(true); c.hidden = true; } else enable(c);
      });
      c.querySelector(".hh-push-no").addEventListener("click", function(){ dismiss(false); c.hidden = true; });
    }
    return c;
  }
  function dismiss(iosAck){
    var st = load(); st.asks = (st.asks | 0) + 1; st.askedAt = Date.now(); save(st);
  }
  function paint(c, mode){
    c.dataset.mode = mode;
    c.querySelector(".hh-push-msg").hidden = true;
    c.querySelector(".hh-push-text").hidden = false;
    c.querySelectorAll("button").forEach(function(b){ b.hidden = false; });
    if (mode === "ios"){
      c.querySelector(".hh-push-title").textContent = tx("ios_title");
      c.querySelector(".hh-push-text").textContent = tx("ios_text");
      c.querySelector(".hh-push-go").textContent = tx("ios_ok");
      c.querySelector(".hh-push-no").hidden = true;
    } else {
      c.querySelector(".hh-push-title").textContent = tx("title");
      c.querySelector(".hh-push-text").textContent = tx("text");
      c.querySelector(".hh-push-go").textContent = tx("on");
      c.querySelector(".hh-push-no").textContent = tx("later");
    }
  }
  function maybeShow(){
    var demo = qs("pushdemo");
    var st = load();
    var mode = null;
    if (demo === "ios") mode = "ios"; else if (demo === "on") mode = "on";
    else {
      if (st.on) return;
      if (totalCompleted() < MIN_LESSONS) return;
      if ((st.asks | 0) >= MAX_ASKS || Date.now() - (st.askedAt | 0) < GAP_MS) return;
      if (isIOS() && !standalone()) mode = "ios";
      else if (pushOK()) { if (Notification.permission === "denied") return; mode = "on"; }
      else return;
    }
    var ids = ["hhInstall", "hh70Sheet"];   // another sheet is open: wait for the next finished lesson
    for (var i = 0; i < ids.length; i++){ var e = document.getElementById(ids[i]); if (e && !e.hidden) return; }
    var c = ensureCard(); if (!c) return;
    paint(c, mode); c.hidden = false;
  }

  function hookGo(){
    if (typeof window.go !== "function" || window.go._hhPush) return false;
    var orig = window.go;
    window.go = function(id){
      var r = orig.apply(this, arguments);
      if (id === "sDone"){
        try{ ping(); }catch(e){}
        setTimeout(function(){ try{ maybeShow(); }catch(e){} }, 1400);
      } else { var c = document.getElementById("hhPushCard"); if (c && !c.hidden) c.hidden = true; }
      return r;
    };
    window.go._hhPush = true;
    return true;
  }
  function init(){
    var tries = 0, t = setInterval(function(){ if (hookGo() || ++tries > 40) clearInterval(t); }, 250);
    hookGo();
    if (document.readyState === "complete") resync(); else window.addEventListener("load", resync);
    if (qs("pushdemo")){ setTimeout(function(){ try{ var d = document.getElementById("sDone"); if (d){ ensureCard(); maybeShow(); } }catch(e){} }, 800); }
  }
  init();
})();
