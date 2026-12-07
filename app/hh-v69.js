/* HEBREW HACK v69: Add to Home Screen install sheet.
   Shows once after the first finished lesson; one re-show after 3 more
   if dismissed without installing. Settings can open it any time.
   ?installdemo=ios|android forces the sheet for screenshots. */
(function(){
  "use strict";
  var LS = "hh-install";
  var deferred = null;
  var openReason = "auto";
  var showTimer = 0;
  var mounted = false;

  function t(key){
    try{ if (window.HH_I18N && HH_I18N.t) return HH_I18N.t(key); }catch(e){}
    return key;
  }
  function demoMode(){
    try{
      var q = new URLSearchParams(location.search).get("installdemo");
      if (q === "ios" || q === "android") return q;
    }catch(e){}
    return null;
  }
  function isInstalled(){
    try{
      if (window.matchMedia && matchMedia("(display-mode: standalone)").matches) return true;
      if (navigator.standalone) return true;
    }catch(e){}
    return false;
  }
  function ua(){ return navigator.userAgent || ""; }
  function isIOS(){
    var u = ua();
    if (/iPad|iPhone|iPod/.test(u)) return true;
    try{ if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true; }catch(e){}
    return false;
  }
  function isAndroid(){ return /Android/i.test(ua()); }
  function isIOSOtherBrowser(){
    var u = ua();
    return /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|Instagram|FBAN|FBAV|FBIOS|Line\/|WhatsApp|Twitter|TikTok|Snapchat|LinkedIn|Pinterest|DuckDuckGo|Brave/i.test(u);
  }
  function isMobile(){ return isIOS() || isAndroid() || /Mobi|Mobile/i.test(ua()); }

  function loadSt(){
    try{
      var s = JSON.parse(localStorage.getItem(LS) || "null");
      if (s && typeof s === "object") return {
        autoShown: s.autoShown | 0,
        dismissed: !!s.dismissed,
        dismissedAt: s.dismissedAt | 0
      };
    }catch(e){}
    return { autoShown:0, dismissed:false, dismissedAt:0 };
  }
  function saveSt(s){
    try{ localStorage.setItem(LS, JSON.stringify(s)); }catch(e){}
  }
  function totalCompleted(){
    var n = 0;
    try{
      if (typeof A === "undefined" || !A) return 0;
      Object.keys(A).forEach(function(k){
        var v = A[k];
        if (v && typeof v === "object" && typeof v.completed === "number") n += v.completed;
      });
    }catch(e){}
    return n;
  }

  var SVG = {
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13v6.2A1.8 1.8 0 0 0 6.8 21h10.4A1.8 1.8 0 0 0 19 19.2V13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    add: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 8.5v7M8.5 12h7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="18" r="1.8" fill="currentColor"/></svg>',
    dl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M7.5 11.5 12 16l4.5-4.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19h14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>'
  };

  function step(ico, titleKey, subKey){
    return '<li class="hh-inst-step"><span class="hh-inst-ico">' + ico + '</span><span><b>' +
      t(titleKey) + '</b><small>' + t(subKey) + '</small></span></li>';
  }
  function variant(){
    var demo = demoMode();
    if (demo === "ios") return "ios";
    if (demo === "android") return deferred ? "android" : "android";
    if (isIOS()) return isIOSOtherBrowser() ? "ios-other" : "ios";
    if (isAndroid()) return deferred ? "android" : "android-manual";
    if (!isMobile()) return "desktop";
    return deferred ? "android" : "desktop";
  }

  function paint(){
    var root = document.getElementById("hhInstall");
    if (!root) return;
    var title = document.getElementById("hhInstTitle");
    var pitch = document.getElementById("hhInstPitch");
    var already = document.getElementById("hhInstAlready");
    var body = document.getElementById("hhInstBody");
    var go = document.getElementById("hhInstGo");
    var later = document.getElementById("hhInstLater");
    if (title) title.textContent = t("install_title");
    if (pitch) pitch.textContent = t("install_pitch");
    var inst = isInstalled() && !demoMode();
    if (already){
      already.textContent = t("install_already");
      already.hidden = !inst;
    }
    if (pitch) pitch.hidden = inst;
    var v = inst ? "already" : variant();
    var html = "";
    var showGo = false;
    if (v === "ios"){
      html = '<ol class="hh-inst-steps">' +
        step(SVG.share, "install_ios_1", "install_ios_1s") +
        step(SVG.plus, "install_ios_2", "install_ios_2s") +
        step(SVG.add, "install_ios_3", "install_ios_3s") +
      '</ol>';
    } else if (v === "ios-other"){
      html = '<p class="hh-inst-note"><b>' + t("install_ios_safari") + '</b><br>' + t("install_ios_safari_s") + '</p>';
    } else if (v === "android"){
      html = '<p class="hh-inst-note">' + t("install_android_s") + '</p>';
      showGo = true;
    } else if (v === "android-manual"){
      html = '<ol class="hh-inst-steps">' +
        step(SVG.dots, "install_android_1", "install_android_1s") +
        step(SVG.dl, "install_android_2", "install_android_2s") +
      '</ol>';
    } else if (v === "desktop"){
      html = '<p class="hh-inst-note">' + t("install_desktop") + '</p>';
      if (deferred) showGo = true;
    }
    if (body) body.innerHTML = inst ? "" : html;
    if (go){
      go.textContent = t("install_btn");
      go.hidden = !showGo || inst;
    }
    if (later) later.textContent = (openReason === "settings" || inst) ? t("install_close") : t("install_later");
    var setB = document.getElementById("hhInstSetTitle");
    var setS = document.getElementById("hhInstSetSub");
    if (setB) setB.textContent = t("install_settings");
    if (setS) setS.textContent = t("install_settings_s");
    var setRow = document.getElementById("hhInstSet");
    if (setRow) setRow.setAttribute("aria-label", t("install_settings"));
    root.setAttribute("aria-label", t("install_title"));
  }

  function openSheet(reason){
    ensure();
    openReason = reason || "auto";
    paint();
    var c = document.getElementById("hhInstall");
    if (!c) return;
    c.hidden = false;
    requestAnimationFrame(function(){ c.classList.add("is-open"); });
    try{ document.body.classList.add("hh-noscroll"); }catch(e){}
    var kh = document.getElementById("hhKhNoteWrap");
    if (kh) kh.style.visibility = "hidden";
    var go = document.getElementById("hhInstGo");
    var later = document.getElementById("hhInstLater");
    if (go && !go.hidden) go.focus();
    else if (later) later.focus();
  }
  function closeSheet(fromDismiss){
    var c = document.getElementById("hhInstall");
    if (!c) return;
    c.classList.remove("is-open");
    c.hidden = true;
    try{ document.body.classList.remove("hh-noscroll"); }catch(e){}
    var kh = document.getElementById("hhKhNoteWrap");
    if (kh) kh.style.visibility = "";
    if (fromDismiss && openReason === "auto" && !isInstalled()){
      var st = loadSt();
      if (st.autoShown === 1 && !st.dismissed){
        st.dismissed = true;
        st.dismissedAt = totalCompleted();
        saveSt(st);
      }
    }
  }
  function maybeAutoShow(){
    if (demoMode()) return;
    if (isInstalled()) return;
    var st = loadSt();
    var n = totalCompleted();
    if (st.autoShown === 0 && n >= 1){
      st.autoShown = 1;
      saveSt(st);
      showTimer = setTimeout(function(){ openSheet("auto"); }, 900);
    } else if (st.autoShown === 1 && st.dismissed && n >= st.dismissedAt + 3){
      st.autoShown = 2;
      saveSt(st);
      showTimer = setTimeout(function(){ openSheet("auto"); }, 900);
    }
  }

  async function doInstall(){
    if (!deferred){ return; }
    try{
      deferred.prompt();
      var res = await deferred.userChoice;
      deferred = null;
      if (res && res.outcome === "accepted"){
        var st = loadSt();
        st.autoShown = 2;
        st.dismissed = false;
        saveSt(st);
        closeSheet(false);
        return;
      }
    }catch(e){}
    paint();
  }

  function ensure(){
    if (mounted) return;
    mounted = true;
    var sheet = document.createElement("div");
    sheet.className = "hh-cf hh-install";
    sheet.id = "hhInstall";
    sheet.hidden = true;
    sheet.innerHTML = '<div class="hh-cf-card" role="dialog" aria-modal="true" aria-labelledby="hhInstTitle">' +
      '<div class="hh-cf-grip" aria-hidden="true"></div>' +
      '<div class="hh-inst-head"><img class="hh-inst-icon" src="icons/icon-192.png" alt="">' +
      '<h2 id="hhInstTitle"></h2></div>' +
      '<p class="hh-inst-pitch" id="hhInstPitch"></p>' +
      '<p class="hh-inst-already" id="hhInstAlready" hidden></p>' +
      '<div class="hh-inst-body" id="hhInstBody"></div>' +
      '<button class="btn" id="hhInstGo" type="button" hidden></button>' +
      '<button class="hh-cf-no" id="hhInstLater" type="button"></button>' +
      '</div>';
    document.body.append(sheet);
    sheet.addEventListener("click", function(e){ if (e.target.id === "hhInstall") closeSheet(true); });
    document.getElementById("hhInstLater").addEventListener("click", function(){ closeSheet(true); });
    document.getElementById("hhInstGo").addEventListener("click", function(){ doInstall(); });

    var onb = document.getElementById("sOnb");
    if (onb && !document.getElementById("hhInstSet")){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hh-inst-set";
      btn.id = "hhInstSet";
      btn.innerHTML = '<span><b id="hhInstSetTitle"></b><small id="hhInstSetSub"></small></span><span class="hh-inst-chev" aria-hidden="true">›</span>';
      var push = onb.querySelector(".push");
      if (push) onb.insertBefore(btn, push);
      else onb.append(btn);
      btn.addEventListener("click", function(){ openSheet("settings"); });
    }
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape"){
        var c = document.getElementById("hhInstall");
        if (c && !c.hidden) closeSheet(true);
      }
    });
    paint();
  }
  function syncSettingsRow(){
    var onb = document.getElementById("sOnb");
    if (!onb) return;
    onb.classList.toggle("is-settings", !!window._hhOnbSettings);
  }

  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault();
    deferred = e;
    if (document.getElementById("hhInstall") && !document.getElementById("hhInstall").hidden) paint();
  });
  window.addEventListener("appinstalled", function(){
    deferred = null;
    var st = loadSt();
    st.autoShown = 2;
    st.dismissed = false;
    saveSt(st);
    if (document.getElementById("hhInstall") && !document.getElementById("hhInstall").hidden) closeSheet(false);
  });

  function hookGo(){
    if (typeof window.go !== "function" || window.go._hhInst) return;
    var orig = window.go;
    window.go = function(id){
      var r = orig.apply(this, arguments);
      if (id === "sDone"){
        try{ maybeAutoShow(); }catch(e){}
      }
      if (id === "sOnb"){
        try{ ensure(); syncSettingsRow(); paint(); }catch(e){}
      }
      return r;
    };
    window.go._hhInst = true;
  }
  function hookOnb(){
    if (typeof window.openOnb !== "function" || window.openOnb._hhInst) return;
    var orig = window.openOnb;
    window.openOnb = function(settings){
      window._hhOnbSettings = !!settings;
      var r = orig.apply(this, arguments);
      try{ ensure(); syncSettingsRow(); paint(); }catch(e){}
      return r;
    };
    window.openOnb._hhInst = true;
  }

  window.HH_INSTALL = {
    open: function(){ openSheet("settings"); },
    onLessonComplete: maybeAutoShow,
    paint: paint
  };

  function boot(){
    hookGo();
    hookOnb();
    ensure();
    syncSettingsRow();
    if (window.HH_I18N && HH_I18N.on) HH_I18N.on(paint);
    if (demoMode()){
      setTimeout(function(){ openSheet("demo"); }, 200);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
