/* HEBREW HACK v70: start choice (zero / I know some), Save your progress (restore link), 3-minute review.
   Everything is in this file + hh-v70.css. Hooks in other files are listed in MERGE-NOTES.md.
   Storage keys added: hh-start, hh-save, hh-miss, hh-recent (all included in the restore link). */
(function(){
  "use strict";

  /* ---------------------------------------------------------------- helpers */
  var LS_START = "hh-start", LS_SAVE = "hh-save", LS_MISS = "hh-miss", LS_RECENT = "hh-recent", LS_INSTALL = "hh-install";
  function $(id){ return document.getElementById(id); }
  function t(key, vars){
    try{ if (window.HH_I18N && HH_I18N.t) return HH_I18N.t(key, vars); }catch(e){}
    return key;
  }
  function lang(){ try{ return HH_I18N.lang(); }catch(e){ return "en"; } }
  function snd(n){ try{ sfx(n); }catch(e){} }
  function say(msg){ try{ toast(msg); }catch(e){} }
  function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function lsDel(k){ try{ localStorage.removeItem(k); }catch(e){} }
  function lsObj(k, def){ try{ var o = JSON.parse(lsGet(k) || "null"); if (o && typeof o === "object") return o; }catch(e){} return def; }
  function lsPut(k, o){ lsSet(k, JSON.stringify(o)); }
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  function qs(name){ try{ return new URLSearchParams(location.search).get(name); }catch(e){ return null; } }
  function shuffle(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function visible(id){ var e = $(id); return !!e && !e.hidden; }
  function totalCompleted(){
    var n = 0;
    try{ Object.keys(A).forEach(function(k){ var v = A[k]; if (v && typeof v === "object" && typeof v.completed === "number") n += v.completed > 0 ? 1 : 0; }); }catch(e){}
    return n;
  }
  function xpNow(){ try{ return A.xp | 0; }catch(e){ return 0; } }
  var SVG = {
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.6" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 9v4.3l2.7 1.7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 3h5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
    chev: "\u203a"
  };

  /* ------------------------------------------------------- lesson id <-> PLAN39 slot */
  var LIVE = { step3:"L1.1", step4:"L1.2", step5:"L1.3", step6:"L1.4", step7:"L1.5", step8:"L1.6" };
  function slotOf(id){
    if (LIVE[id]) return LIVE[id];
    var m = /^l(\d)_(\d+)$/.exec(id); return m ? "L" + m[1] + "." + m[2] : "";
  }
  function allItems(){ try{ return V39_ALL(); }catch(e){ return []; } }
  function itemOf(id){ return allItems().filter(function(x){ return x.id === id; })[0] || null; }
  function lessonNo(id){ var it = itemOf(id); return it && it.n ? (String(it.n).replace(/\D+/g, "") || "") : ""; }
  function lessonTitle(id){
    var it = itemOf(id), ti = it ? it.t : "";
    try{ return HH_I18N.tx(ti); }catch(e){ return ti; }
  }

  /* =============================================================== 1. START CHOICE */
  function getStart(){ return lsObj(LS_START, null); }
  function setStart(c, place, score){ lsPut(LS_START, { c:c, p:place || null, s:score == null ? null : score, t:Date.now() }); }

  /* ordered like the map (L1, L5, L6, L7, L8): the first miss is the earliest lesson to revisit */
  var QS = [
    { k:"v70_q1", opts:["Ani rotse kafe.", "Ani rotsa kafe.", "Hi rotsa kafe.", "Ata rotsa kafe."], ok:1, lesson:"step3" },
    { k:"v70_q2", opts:["lishtot", "le'ekhol", "lishon", "ledaber"], ok:1, lesson:"step4" },
    { k:"v70_q5", opts:["yeled tova", "yalda tov", "yalda tova", "yalda tovim"], ok:2, lesson:"step8" },
    { k:"v70_q3", opts:["Ein li kafe.", "Yesh lo kafe.", "Yesh li kafe.", "Ani kafe."], ok:2, lesson:"step6" },
    { k:"v70_q4", opts:["matai", "kama", "mi", "eifo"], ok:3, lesson:"step7" }
  ];
  var AFTER_ALL = "l1_9";   // all five right: start at Lesson 9

  /* ---- one bottom sheet for start / save / restore ---- */
  var SH = { view:"", from:"", q:0, ans:[], place:null, score:0, link:"", code:"", showCode:false, copied:false, restore:null, auto:false };
  var mounted = false;
  function sheet(){ return $("hh70Sheet"); }
  function ensureSheet(){
    if (mounted) return;
    mounted = true;
    var s = el("div", "hh-cf hh-install hh70-sheet"); s.id = "hh70Sheet"; s.hidden = true;
    s.innerHTML = '<div class="hh-cf-card" role="dialog" aria-modal="true" aria-labelledby="hh70Title">' +
      '<div class="hh-cf-grip" aria-hidden="true"></div>' +
      '<div class="hh-inst-head"><img class="hh-inst-icon" src="icons/icon-192.png" alt=""><h2 id="hh70Title"></h2></div>' +
      '<div class="hh70-body" id="hh70Body"></div></div>';
    document.body.append(s);
    s.addEventListener("click", function(e){ if (e.target === s && dismissable()) closeSheet(); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape" && !s.hidden && dismissable()) closeSheet(); });
  }
  function dismissable(){ return SH.view === "save" || SH.view === "restore" || SH.view === "bad"; }
  function openSheet(view, opts){
    ensureSheet();
    SH.view = view; SH.from = (opts && opts.from) || ""; SH.auto = !!(opts && opts.auto);
    if (view === "choice"){ SH.q = 0; SH.ans = []; SH.place = null; }
    var s = sheet(); render();
    s.hidden = false;
    requestAnimationFrame(function(){ s.classList.add("is-open"); });
    try{ document.body.classList.add("hh-noscroll"); }catch(e){}
    var kh = $("hhKhNoteWrap"); if (kh) kh.style.visibility = "hidden";
  }
  function closeSheet(){
    var s = sheet(); if (!s) return;
    s.classList.remove("is-open"); s.hidden = true;
    try{ document.body.classList.remove("hh-noscroll"); }catch(e){}
    var kh = $("hhKhNoteWrap"); if (kh) kh.style.visibility = "";
    var fromUrl = !!(SH.restore && SH.restore.fromUrl);
    SH.view = ""; SH.restore = null;
    if (fromUrl){ stripRestoreParam(); restorePending = false; maybeStartSheet(); }
  }
  function setTitle(s){ var h = $("hh70Title"); if (h) h.textContent = s; }
  function btn(cls, txt, fn){ var b = el("button", cls, txt); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; }
  function optBtn(title, sub, fn){
    var b = el("button", "hh70-opt"); b.type = "button";
    var tx = el("span", "hh70-opt-tx"); tx.append(el("b", "", title)); if (sub) tx.append(el("small", "", sub));
    b.append(tx, el("span", "hh70-chev", SVG.chev)); b.addEventListener("click", fn); return b;
  }

  function render(){
    var body = $("hh70Body"); if (!body) return;
    body.innerHTML = "";
    var v = SH.view;
    if (v === "choice") viewChoice(body);
    else if (v === "some") viewSome(body);
    else if (v === "q") viewQ(body);
    else if (v === "result") viewResult(body);
    else if (v === "save") viewSave(body);
    else if (v === "restore") viewRestore(body);
    else if (v === "bad") viewBad(body);
  }

  function viewChoice(b){
    setTitle(t("v70_start_title"));
    b.append(el("p", "hh-inst-pitch", t("v70_start_sub")));
    b.append(optBtn(t("v70_zero"), t("v70_zero_s"), function(){ snd("pop"); chooseZero(); }));
    b.append(optBtn(t("v70_some"), t("v70_some_s"), function(){ snd("tap"); SH.view = "some"; render(); }));
  }
  function viewSome(b){
    setTitle(t("v70_some_title"));
    b.append(el("p", "hh-inst-pitch", t("v70_some_sub")));
    b.append(optBtn(t("v70_check_btn"), t("v70_check_s"), function(){ snd("tap"); SH.q = 0; SH.ans = []; SH.view = "q"; render(); }));
    b.append(optBtn(t("v70_map_btn"), t("v70_map_s"), function(){ snd("pop"); chooseSomeMap(); }));
    b.append(btn("hh-cf-no", t("v70_back"), function(){ SH.view = "choice"; render(); }));
  }
  function viewQ(b){
    var Q = QS[SH.q];
    setTitle(t("v70_q_of", { n:SH.q + 1, total:QS.length }));
    var dots = el("div", "hh70-dots"); dots.setAttribute("aria-hidden", "true");
    QS.forEach(function(x, i){ dots.append(el("i", i < SH.q ? "is-done" : i === SH.q ? "is-now" : "")); });
    b.append(dots);
    b.append(el("p", "hh70-q", t(Q.k)));
    var list = el("div", "hh70-opts");
    Q.opts.forEach(function(o, i){
      var ob = el("button", "hh70-pick", o); ob.type = "button";
      ob.addEventListener("click", function(){
        if (list.dataset.lock) return; list.dataset.lock = "1";
        ob.classList.add("is-picked"); snd("tap");
        SH.ans[SH.q] = i;
        setTimeout(function(){
          if (SH.q + 1 < QS.length){ SH.q++; render(); }
          else { finishCheck(); }
        }, 320);
      });
      list.append(ob);
    });
    b.append(list);
  }
  function finishCheck(){
    var score = 0, first = null;
    QS.forEach(function(Q, i){ if (SH.ans[i] === Q.ok) score++; else if (!first) first = Q.lesson; });
    SH.score = score; SH.place = first || AFTER_ALL;
    setStart("some", SH.place, score);
    SH.view = "result"; render(); snd("win");
  }
  function viewResult(b){
    var n = lessonNo(SH.place), ti = lessonTitle(SH.place);
    setTitle(t("v70_res_title", { n:n }));
    b.append(el("p", "hh-inst-pitch", SH.score === QS.length ? t("v70_res_all", { n:n, title:ti }) : t("v70_res_sub", { title:ti, score:SH.score })));
    b.append(btn("btn", t("v70_res_go", { n:n }), function(){ var id = SH.place; closeSheet(); afterStartChange(); try{ openStep(id); }catch(e){} }));
    b.append(btn("hh-cf-no", t("v70_res_map"), function(){ closeSheet(); afterStartChange(true); }));
  }
  function chooseZero(){
    setStart("zero", null, null);
    var from = SH.from; closeSheet();
    if (from === "settings"){ paintRows(); return; }
    afterStartChange(false, "step3");
  }
  function chooseSomeMap(){
    setStart("some", null, null);
    var from = SH.from; closeSheet();
    if (from === "settings"){ paintRows(); }
    afterStartChange(true);
  }
  var scrollNode = null;
  function afterStartChange(toast_, nodeId){
    var st = getStart(); scrollNode = nodeId || (st && st.p) || null;
    paintRows();
    try{ var lv = (st && st.p) ? v39LevelOf(st.p) : 0; if (lv) paintHome(lv); else paintHome(); }catch(e){}
    if (toast_ && !(st && st.p)) say(t("v70_map_s"));
  }

  /* map: "Your start" tag + the START bubble on the right lesson */
  function applyPlacement(){
    var st = getStart();
    if (st && st.p) placeMarks(st);
    if (scrollNode){
      var n = $("node-" + scrollNode); scrollNode = null;
      if (n) setTimeout(function(){ try{ n.scrollIntoView({ block:"center" }); }catch(e){} }, 30);
    }
  }
  function placeMarks(st){
    var all = allItems(), idx = -1;
    all.forEach(function(x, i){ if (x.id === st.p) idx = i; });
    if (idx < 0) return;
    var placeDone = false;
    try{ placeDone = ((A[st.p] || {}).completed | 0) > 0; }catch(e){}
    var target = null;
    for (var i = idx; i < all.length; i++){
      var id = all[i].id, open = true, done = false;
      try{ open = lessonOpen(id); done = ((A[id] || {}).completed | 0) > 0; }catch(e){}
      if (open && !done){ target = all[i]; break; }
    }
    var map = $("hMap"); if (!map) return;
    var li = target && $("node-" + target.id) && $("node-" + target.id).closest("li");
    if (li){
      map.querySelectorAll(".hh-bubble").forEach(function(x){ x.remove(); });
      var sst = (A[target.id] || {}), bub = el("div", "hh-bubble",
        sst.pos > 0 ? t("v70_bub_cont") : (target.id === st.p ? t("v70_bub_here") : t("v70_bub_start")));
      li.append(bub);
    }
    if (!placeDone){
      var pn = $("node-" + st.p), pli = pn && pn.closest("li");
      if (pli && !pli.querySelector(".hh70-starttag")){
        var cap = pli.querySelector(".hh-cap small");
        var tag = el("span", "hh-rtag hh-newtag hh70-starttag", t("v70_tag_start"));
        if (cap) cap.after(tag);
      }
    }
  }

  var restorePending = false;
  var startTimer = 0;
  function maybeStartSheet(){
    if (restorePending || getStart()) return;
    if (!(typeof A !== "undefined" && A.gender && A.mode)) return;
    if (qs("installdemo") || qs("testvideo") || qs("testloom") || qs("startdemo") === "off") return;
    if (totalCompleted() > 0 || xpNow() > 0){ setStart("skip", null, null); return; }   // returning learner: never ask
    clearTimeout(startTimer);
    startTimer = setTimeout(function(){ if (!getStart() && visible("sHome") && !(sheet() && !sheet().hidden)) openSheet("choice", { from:"first" }); }, 450);
  }

  /* =============================================================== 2. SAVE YOUR PROGRESS */
  var KEYS = ["hh_app", "hh_pilot", "hh_pilot_order", "hh_pilot_rush", "hhGameDiff", "hhBoss1v61Best", "hhBoss1Best", "hh-lang", LS_START, LS_MISS, LS_RECENT];
  var VER = 1;
  function b64u(bytes){
    var s = ""; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64u(str){
    var s = str.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
    var bin = atob(s), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out;
  }
  function pipe(bytes, Ctor, mode){
    var cs = new Ctor(mode), w = cs.writable.getWriter(); w.write(bytes); w.close();
    return new Response(cs.readable).arrayBuffer().then(function(b){ return new Uint8Array(b); });
  }
  function snapshot(){
    try{ if (typeof saveA === "function") saveA(); }catch(e){}
    var k = {};
    KEYS.forEach(function(key){
      var raw = lsGet(key); if (raw == null) return;
      var val = raw;
      try{ var p = JSON.parse(raw); if (p && typeof p === "object") val = p; else if (typeof p === "number" || typeof p === "boolean") val = p; }catch(e){}
      k[key] = val;
    });
    return { v:VER, t:Date.now(), k:k };
  }
  /* code = "H" + version + ("z" deflated | "j" plain) + base64url */
  function makeCode(){
    var json = JSON.stringify(snapshot()), bytes = new TextEncoder().encode(json);
    if (typeof CompressionStream !== "undefined"){
      return pipe(bytes, CompressionStream, "deflate-raw").then(function(z){ return "H" + VER + "z" + b64u(z); }, function(){ return "H" + VER + "j" + b64u(bytes); });
    }
    return Promise.resolve("H" + VER + "j" + b64u(bytes));
  }
  function parseCode(code){
    var m = /^H(\d+)([zj])([A-Za-z0-9_-]+)$/.exec(String(code || "").trim());
    if (!m) return Promise.reject(new Error("format"));
    if (+m[1] > VER) return Promise.reject(new Error("version"));
    var bytes; try{ bytes = unb64u(m[3]); }catch(e){ return Promise.reject(e); }
    var p = m[2] === "z" ? (typeof DecompressionStream === "undefined" ? Promise.reject(new Error("nodecomp")) : pipe(bytes, DecompressionStream, "deflate-raw")) : Promise.resolve(bytes);
    return p.then(function(b){
      var o = JSON.parse(new TextDecoder().decode(b));
      if (!o || typeof o !== "object" || !o.k || typeof o.k !== "object") throw new Error("shape");
      return o;
    });
  }
  function extractCode(text){
    var s = String(text || "").trim();
    var m = /[?&]restore=([A-Za-z0-9_-]+)/.exec(s);
    return m ? m[1] : s;
  }
  function baseUrl(){ return location.href.split("#")[0].split("?")[0]; }
  function linkFor(code){ return baseUrl() + "?restore=" + code; }
  function lessonsIn(o){
    var a = o && o.k && o.k.hh_app, n = 0;
    if (a && typeof a === "object") Object.keys(a).forEach(function(k){ var v = a[k]; if (v && typeof v === "object" && typeof v.completed === "number" && v.completed > 0) n++; });
    return n;
  }
  function applySnapshot(o){
    var a = o.k.hh_app;
    if (!a || typeof a !== "object" || Array.isArray(a)) throw new Error("app");
    if (typeof a.name === "string") a.name = a.name.replace(/[<>&"]/g, "").slice(0, 20); else a.name = "";
    if (a.gender !== "m" && a.gender !== "f" && a.gender !== "") a.gender = "";
    ["xp", "streak"].forEach(function(f){ if (typeof a[f] !== "number" || !isFinite(a[f]) || a[f] < 0) a[f] = 0; });
    KEYS.forEach(function(key){
      if (!(key in o.k)){ lsDel(key); return; }
      var v = o.k[key];
      if (key === "hh-lang" && v !== "en" && v !== "es") { lsDel(key); return; }
      lsSet(key, typeof v === "string" ? v : JSON.stringify(v));
    });
    lsPut(LS_SAVE, { shown:1, at:Date.now() });
  }
  function stripRestoreParam(){
    try{ history.replaceState(null, "", baseUrl() + location.hash); }catch(e){}
  }

  function copyText(text){
    try{
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function(){ return true; }, function(){ return fallbackCopy(text); });
    }catch(e){}
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text){
    try{
      var ta = el("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
      document.body.append(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand("copy"); ta.remove(); return !!ok;
    }catch(e){ return false; }
  }

  function viewSave(b){
    setTitle(t("v70_save_title"));
    b.append(el("p", "hh-inst-pitch", t(SH.auto ? "v70_save_pitch" : "v70_save_pitch_set")));
    var link = SH.link;
    var copy = btn("btn", t(SH.copied ? "v70_save_copied" : "v70_save_copy"), function(){
      if (!SH.link) return;
      copyText(SH.link).then(function(ok){ SH.copied = !!ok; snd(ok ? "pop" : "soft"); render(); });
    });
    copy.disabled = !link; copy.classList.toggle("is-ok", !!SH.copied);
    b.append(copy);
    var msg = t("v70_share_msg") + "\n" + link;
    var wa = el("a", "hh70-alt", t("v70_save_wa")); wa.href = link ? "https://wa.me/?text=" + encodeURIComponent(msg) : "#"; wa.target = "_blank"; wa.rel = "noopener";
    var ml = el("a", "hh70-alt", t("v70_save_mail")); ml.href = link ? "mailto:?subject=" + encodeURIComponent(t("v70_mail_subject")) + "&body=" + encodeURIComponent(msg) : "#";
    var alts = el("div", "hh70-alts"); alts.append(wa, ml); b.append(alts);
    b.append(el("p", "hh70-note", t("v70_save_note")));
    var tog = btn("hh70-linkbtn", t(SH.showCode ? "v70_save_hide" : "v70_save_show"), function(){ SH.showCode = !SH.showCode; render(); });
    b.append(tog);
    if (SH.showCode){
      var box = el("textarea", "hh70-code", SH.code); box.readOnly = true; box.rows = 3; box.setAttribute("aria-label", t("v70_save_show"));
      box.addEventListener("focus", function(){ box.select(); });
      b.append(box, el("p", "hh70-note", t("v70_save_code_hint")));
    }
    if (!SH.auto){
      b.append(el("div", "hh70-sep"));
      b.append(el("p", "hh70-h", t("v70_rs_head")));
      var inp = el("input", "hh70-in"); inp.type = "text"; inp.id = "hh70RsIn"; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.setAttribute("aria-label", t("v70_rs_label")); inp.placeholder = t("v70_rs_label"); inp.value = SH.rsText || "";
      inp.addEventListener("input", function(){ SH.rsText = inp.value; rb.disabled = !inp.value.trim(); });
      var rb = btn("hh70-restore-btn", t("v70_rs_btn"), function(){ tryRestoreText(inp.value); });
      rb.disabled = !(inp.value || "").trim();
      b.append(inp, rb);
    }
    b.append(btn("hh-cf-no", t(SH.auto ? "v70_save_later" : "v70_save_close"), function(){ closeSheet(); }));
  }
  function openSave(auto){
    SH.copied = false; SH.showCode = false; SH.link = ""; SH.code = ""; SH.rsText = "";
    openSheet("save", { auto:!!auto, from:auto ? "auto" : "settings" });
    makeCode().then(function(code){
      SH.code = code; SH.link = linkFor(code);
      if (SH.view === "save") render();
    });
  }
  function tryRestoreText(text){
    var code = extractCode(text);
    parseCode(code).then(function(o){ showRestore(o, false); }, function(){ SH.view = "bad"; render(); });
  }
  function showRestore(o, fromUrl){
    SH.restore = { o:o, fromUrl:!!fromUrl };
    ensureSheet();
    if (sheet().hidden){ openSheet("restore", {}); } else { SH.view = "restore"; render(); }
  }
  function viewRestore(b){
    var o = SH.restore.o;
    setTitle(t("v70_rs_title"));
    b.append(el("p", "hh-inst-pitch", t("v70_rs_body", { lessons:lessonsIn(o), xp:(o.k.hh_app && o.k.hh_app.xp) | 0 })));
    var cur = totalCompleted(), cx = xpNow();
    if (cur > 0 || cx > 0) b.append(el("p", "hh70-note", t("v70_rs_now", { lessons:cur, xp:cx })));
    b.append(btn("btn", t("v70_rs_yes"), function(){
      try{
        applySnapshot(SH.restore.o);
      }catch(e){ SH.view = "bad"; render(); return; }
      snd("win");
      var base = baseUrl();
      SH.restore = null; SH.view = "";
      location.replace(base);
    }));
    b.append(btn("hh-cf-no", t("v70_rs_no"), function(){ closeSheet(); }));
  }
  function viewBad(b){
    setTitle(t("v70_rs_title"));
    b.append(el("p", "hh-inst-pitch", t("v70_rs_bad")));
    b.append(btn("hh-cf-no", t("v70_save_close"), function(){
      if (!(SH.restore && SH.restore.fromUrl) && SH.from === "settings"){ SH.view = "save"; render(); } else closeSheet();
    }));
  }

  /* first win: Save sheet; the install sheet waits for the next lesson */
  function saveState(){ return lsObj(LS_SAVE, { shown:0, at:0 }); }
  function saveDue(){ return !saveState().shown && totalCompleted() >= 1 && !demoOff(); }
  function demoOff(){ return !!(qs("installdemo") || restorePending); }
  var saveTimer = 0;
  function scheduleSave(){
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function(){
      var inst = $("hhInstall");
      if (inst && !inst.hidden) return;                                 // the install sheet is up: try again next lesson
      var s = sheet(); if (s && !s.hidden) return;
      if (!(visible("sDone") || visible("sHome"))) return;               // they already moved on to something else
      if (saveState().shown) return;
      lsPut(LS_SAVE, { shown:1, at:Date.now() });
      openSave(true);
    }, 900);
  }
  function hookGo(){
    if (typeof window.go !== "function" || window.go._hh70) return;
    var orig = window.go;
    window.go = function(id){
      if (id === "sOnb"){ var ro = orig.apply(this, arguments); try{ ensureRows(); syncSettings(); paintRows(); }catch(e){} return ro; }
      if (id !== "sDone") return orig.apply(this, arguments);
      try{ rememberRecent(); }catch(e){}
      var hold = false, raw = null;
      try{ hold = saveDue(); }catch(e){}
      if (hold){   // keep v69's install sheet quiet for this one call
        raw = lsGet(LS_INSTALL);
        var st = lsObj(LS_INSTALL, { autoShown:0, dismissed:false, dismissedAt:0 });
        st.autoShown = 2; lsPut(LS_INSTALL, st);
      }
      var r;
      try{ r = orig.apply(this, arguments); }
      finally{ if (hold){ if (raw == null) lsDel(LS_INSTALL); else lsSet(LS_INSTALL, raw); } }
      if (hold) scheduleSave();
      return r;
    };
    window.go._hh70 = true;
  }

  /* =============================================================== 3. 3-MINUTE REVIEW */
  function recentState(){ return lsObj(LS_RECENT, { l:[], s:[] }); }
  function rememberRecent(){
    var id = null; try{ id = CUR; }catch(e){}
    if (!id) return;
    var r = recentState(); r.l = [id].concat((r.l || []).filter(function(x){ return x !== id; })).slice(0, 8); lsPut(LS_RECENT, r);
  }
  function missState(){ return lsObj(LS_MISS, {}); }
  function recordMiss(key, missed){
    if (!key) return;
    var m = missState(), e = m[key];
    if (missed){ m[key] = { c:Math.min(5, ((e && e.c) | 0) + 1), t:Date.now() }; }
    else if (e){ e.c = (e.c | 0) - 1; if (e.c <= 0) delete m[key]; }
    else return;
    var keys = Object.keys(m);
    if (keys.length > 60){ keys.sort(function(a, b){ return m[a].t - m[b].t; }).slice(0, keys.length - 60).forEach(function(k){ delete m[k]; }); }
    lsPut(LS_MISS, m);
  }

  /* round keys: "L1.7#3" (a lesson game) | "B1#3" (a Boss) | "core:step4#2" (review rounds for Lessons 1-6) */
  var CORE = {
    step3: { eng:"quickpick", rounds:[
      { stage:1, prompt:"Noa \u00b7 \ud83d\udc67 talking about her", answer:"hi", wrong:["hu","hem","ata"], en:"she", es:"ella", hint:"\ud83d\udc67 Word: about a woman \u2192 hi.", hs:"\ud83d\udc67 Palabra: hablas de una mujer \u2192 hi." },
      { stage:1, prompt:"Yonatan \u00b7 \ud83d\udc66 talking about him", answer:"hu", wrong:["hi","hen","at"], en:"he", es:"\u00e9l", hint:"\ud83d\udc66 Word: about a man \u2192 hu.", hs:"\ud83d\udc66 Palabra: hablas de un hombre \u2192 hu." },
      { stage:1, prompt:"You \u00b7 \ud83d\ude4b talking about yourself", answer:"ani", wrong:["ata","hu","anakhnu"], en:"I", es:"yo", hint:"\ud83d\ude4b Word: about yourself \u2192 ani.", hs:"\ud83d\ude4b Palabra: hablas de ti \u2192 ani." },
      { stage:2, prompt:"Talking to Noa \u00b7 \ud83d\udc67 one woman", answer:"at", wrong:["ata","hi","aten"], en:"you (to a woman)", es:"t\u00fa (a una mujer)", hint:"\ud83d\udc67 Word: you to a woman \u2192 at.", hs:"\ud83d\udc67 Palabra: t\u00fa a una mujer \u2192 at." },
      { stage:2, prompt:"Talking to Yonatan \u00b7 \ud83d\udc66 one man", answer:"ata", wrong:["at","hu","atem"], en:"you (to a man)", es:"t\u00fa (a un hombre)", hint:"\ud83d\udc66 Word: you to a man \u2192 ata.", hs:"\ud83d\udc66 Palabra: t\u00fa a un hombre \u2192 ata." },
      { stage:3, prompt:"Noa + Yonatan \u00b7 \ud83d\udc6b talking about both", answer:"hem", wrong:["hen","hu","atem"], en:"they (a man and a woman)", es:"ellos (un hombre y una mujer)", hint:"\ud83d\udc6b Word: a mixed group \u2192 hem.", hs:"\ud83d\udc6b Palabra: un grupo mixto \u2192 hem." },
      { stage:3, prompt:"You + Yonatan \u00b7 \ud83d\ude4c talking about both of you", answer:"anakhnu", wrong:["hem","atem","ani"], en:"we", es:"nosotros", hint:"\ud83d\ude4c Word: you and him \u2192 anakhnu.", hs:"\ud83d\ude4c Palabra: t\u00fa y \u00e9l \u2192 anakhnu." }
    ]},
    step4: { eng:"buildgame", rounds:[
      { stage:1, prompt:"Noa \u00b7 \ud83d\udc67 wants a coffee \u2615", answer:"Hi rotsa kafe.", wrong:["Hu rotse kafe.","Hi rotse kafe.","Hem rotsim kafe."], en:"She wants coffee.", es:"Ella quiere caf\u00e9.", hint:"\ud83d\udc67 Form: a woman \u2192 rotsa.", hs:"\ud83d\udc67 Forma: una mujer \u2192 rotsa." },
      { stage:1, prompt:"Yonatan \u00b7 \ud83d\udc66 can speak Hebrew \ud83d\udde3\ufe0f", answer:"Hu yakhol ledaber ivrit.", wrong:["Hi yakhol ledaber ivrit.","Hu yekhola ledaber ivrit.","Hem yakhol ledaber ivrit."], en:"He can speak Hebrew.", es:"\u00c9l puede hablar hebreo.", hint:"\ud83d\udc66 Form: a man \u2192 yakhol.", hs:"\ud83d\udc66 Forma: un hombre \u2192 yakhol." },
      { stage:2, prompt:"You \u00b7 \u2615 you want coffee", answer:"Ani rotse / rotsa kafe.", wrong:["hu","the other gender's form","te"], en:"I want coffee.", es:"Quiero caf\u00e9.", hint:"\ud83d\ude4b Form: it's about you \u2192 your own form: rotse (man) / rotsa (woman).", hs:"\ud83d\ude4b Forma: hablas de ti \u2192 tu forma: rotse (hombre) / rotsa (mujer)." },
      { stage:2, prompt:"You \u00b7 \ud83d\udca7 you need water", answer:"Ani tsarikh / tsricha mayim.", wrong:["the other gender's form","rotse"], en:"I need water.", es:"Necesito agua.", hint:"\ud83d\ude4b Form: it's about you \u2192 tsarikh (man) / tsricha (woman).", hs:"\ud83d\ude4b Forma: hablas de ti \u2192 tsarikh (hombre) / tsricha (mujer)." },
      { stage:2, prompt:"Yonatan \u00b7 \ud83d\udc66 he loves pizza \ud83c\udf55", answer:"Hu ohev pitsa.", wrong:["hi","ohevet","rotse"], en:"He loves pizza.", es:"\u00c9l ama la pizza.", hint:"\ud83d\udc66 Form: a man \u2192 ohev.", hs:"\ud83d\udc66 Forma: un hombre \u2192 ohev." },
      { stage:3, prompt:"You \u00b7 \ud83d\ude45 you don't want pizza", answer:"Ani lo rotse / rotsa pitsa.", wrong:["the other gender's form","ein","kafe"], en:"I don't want pizza.", es:"No quiero pizza.", hint:"\ud83d\ude45 Word: not \u2192 lo, right before the verb.", hs:"\ud83d\ude45 Palabra: no \u2192 lo, justo antes del verbo." },
      { stage:3, prompt:"Noa + Yonatan \u00b7 \ud83c\udf75 they want tea", answer:"Hem rotsim te.", wrong:["hen","rotsot","rotse"], en:"They want tea.", es:"Ellos quieren t\u00e9.", hint:"\ud83d\udc6b Form: a mixed group \u2192 hem rotsim.", hs:"\ud83d\udc6b Forma: un grupo mixto \u2192 hem rotsim." }
    ]},
    step5: { eng:"chatback", rounds:[
      { stage:1, prompt:"to eat \ud83c\udf7d\ufe0f", answer:"le'ekhol", wrong:["lishtot","ledaber","lishon"], en:"to eat", es:"comer", hint:"\ud83c\udf7d\ufe0f Word: to eat \u2192 le'ekhol.", hs:"\ud83c\udf7d\ufe0f Palabra: comer \u2192 le'ekhol." },
      { stage:1, prompt:"to drink \ud83e\udd64", answer:"lishtot", wrong:["le'ekhol","lishon","lalekhet"], en:"to drink", es:"beber", hint:"\ud83e\udd64 Word: to drink \u2192 lishtot.", hs:"\ud83e\udd64 Palabra: beber \u2192 lishtot." },
      { stage:1, prompt:"to sleep \ud83d\ude34", answer:"lishon", wrong:["lishtot","lilmod","laazor"], en:"to sleep", es:"dormir", hint:"\ud83d\ude34 Word: to sleep \u2192 lishon.", hs:"\ud83d\ude34 Palabra: dormir \u2192 lishon." },
      { stage:2, prompt:"You \u00b7 \ud83c\udf55 you want to eat pizza", answer:"Ani rotse / rotsa le'ekhol pitsa.", wrong:["the other gender's form","lishtot"], en:"I want to eat pizza.", es:"Quiero comer pizza.", hint:"\ud83c\udf55 Word: to eat \u2192 le'ekhol, after the verb want.", hs:"\ud83c\udf55 Palabra: comer \u2192 le'ekhol, despu\u00e9s del verbo querer." },
      { stage:2, prompt:"Noa \u00b7 \ud83d\udc67 she wants to sleep \ud83d\ude34", answer:"Hi rotsa lishon.", wrong:["hu","rotse","lishtot"], en:"She wants to sleep.", es:"Ella quiere dormir.", hint:"\ud83d\udc67 Form: a woman \u2192 hi rotsa.", hs:"\ud83d\udc67 Forma: una mujer \u2192 hi rotsa." },
      { stage:3, prompt:"You \u00b7 \ud83c\uddee\ud83c\uddf1 you want to speak Hebrew", answer:"Ani rotse / rotsa ledaber ivrit.", wrong:["the other gender's form","le'ekhol"], en:"I want to speak Hebrew.", es:"Quiero hablar hebreo.", hint:"\ud83d\udde3\ufe0f Word: to speak \u2192 ledaber.", hs:"\ud83d\udde3\ufe0f Palabra: hablar \u2192 ledaber." },
      { stage:3, prompt:"Yonatan \u00b7 \ud83d\udc66 he wants to drink tea \ud83c\udf75", answer:"Hu rotse lishtot te.", wrong:["hi","rotsa","le'ekhol"], en:"He wants to drink tea.", es:"\u00c9l quiere beber t\u00e9.", hint:"\ud83c\udf75 Word: to drink \u2192 lishtot.", hs:"\ud83c\udf75 Palabra: beber \u2192 lishtot." }
    ]},
    step6: { eng:"buildgame", rounds:[
      { stage:1, prompt:"You \u00b7 \ud83d\ude4b you have", answer:"Yesh li", wrong:["Yesh lo","Yesh la","Ein li"], en:"I have", es:"yo tengo", hint:"\ud83d\ude4b Word: I have \u2192 yesh li.", hs:"\ud83d\ude4b Palabra: yo tengo \u2192 yesh li." },
      { stage:1, prompt:"Yonatan \u00b7 \ud83d\udc66 he has", answer:"Yesh lo", wrong:["Yesh la","Yesh li","Ein lo"], en:"He has", es:"\u00e9l tiene", hint:"\ud83d\udc66 Word: he has \u2192 yesh lo.", hs:"\ud83d\udc66 Palabra: \u00e9l tiene \u2192 yesh lo." },
      { stage:2, prompt:"You \u00b7 \u2615 you have no coffee", answer:"Ein li kafe.", wrong:["yesh","lo","la"], en:"I don't have coffee.", es:"No tengo caf\u00e9.", hint:"\ud83d\udeab Word: don't have \u2192 ein li.", hs:"\ud83d\udeab Palabra: no tengo \u2192 ein li." },
      { stage:2, prompt:"Noa \u00b7 \ud83d\udc67 she has water \ud83d\udca7", answer:"Yesh la mayim.", wrong:["lo","li","ein"], en:"She has water.", es:"Ella tiene agua.", hint:"\ud83d\udc67 Word: she has \u2192 yesh la.", hs:"\ud83d\udc67 Palabra: ella tiene \u2192 yesh la." },
      { stage:2, prompt:"Yonatan \u00b7 \ud83d\udc66 he has no water \ud83d\udca7", answer:"Ein lo mayim.", wrong:["yesh","li","la"], en:"He doesn't have water.", es:"\u00c9l no tiene agua.", hint:"\ud83d\udc66 Word: he doesn't have \u2192 ein lo.", hs:"\ud83d\udc66 Palabra: \u00e9l no tiene \u2192 ein lo." },
      { stage:3, prompt:"Noa + Yonatan \u00b7 \ud83c\udf55 they have pizza", answer:"Yesh lahem pitsa.", wrong:["lahen","lanu","ein"], en:"They have pizza.", es:"Ellos tienen pizza.", hint:"\ud83d\udc6b Word: they (a mixed group) \u2192 lahem.", hs:"\ud83d\udc6b Palabra: ellos (un grupo mixto) \u2192 lahem." },
      { stage:3, prompt:"You + Noa \u00b7 \ud83c\udf75 we have tea", answer:"Yesh lanu te.", wrong:["li","lahem","ein"], en:"We have tea.", es:"Tenemos t\u00e9.", hint:"\ud83d\ude4c Word: we have \u2192 yesh lanu.", hs:"\ud83d\ude4c Palabra: tenemos \u2192 yesh lanu." }
    ]},
    step7: { eng:"chatback", rounds:[
      { stage:1, prompt:"where? \ud83d\udccd", answer:"eifo", wrong:["ma","mi","matai"], en:"where?", es:"\u00bfd\u00f3nde?", hint:"\ud83d\udccd Word: where \u2192 eifo.", hs:"\ud83d\udccd Palabra: d\u00f3nde \u2192 eifo." },
      { stage:1, prompt:"who? \ud83e\uddd1", answer:"mi", wrong:["ma","eifo","kama"], en:"who?", es:"\u00bfqui\u00e9n?", hint:"\ud83e\uddd1 Word: who \u2192 mi.", hs:"\ud83e\uddd1 Palabra: qui\u00e9n \u2192 mi." },
      { stage:1, prompt:"when? \ud83d\udd52", answer:"matai", wrong:["lama","eikh","mi"], en:"when?", es:"\u00bfcu\u00e1ndo?", hint:"\ud83d\udd52 Word: when \u2192 matai.", hs:"\ud83d\udd52 Palabra: cu\u00e1ndo \u2192 matai." },
      { stage:1, prompt:"how? \ud83e\udd37", answer:"eikh", wrong:["ma","lama","mi"], en:"how?", es:"\u00bfc\u00f3mo?", hint:"\ud83e\udd37 Word: how \u2192 eikh.", hs:"\ud83e\udd37 Palabra: c\u00f3mo \u2192 eikh." },
      { stage:2, prompt:"Ask Noa \u00b7 \u2615 what she wants", answer:"Ma at rotsa?", wrong:["ata","rotse","mi"], en:"What do you want?", es:"\u00bfQu\u00e9 quieres?", hint:"\ud83d\udc67 Form: Noa is a woman \u2192 at rotsa.", hs:"\ud83d\udc67 Forma: Noa es mujer \u2192 at rotsa." },
      { stage:3, prompt:"Ask Yonatan \u00b7 \ud83c\udf75 why he wants tea", answer:"Lama ata rotse te?", wrong:["at","rotsa","eikh"], en:"Why do you want tea?", es:"\u00bfPor qu\u00e9 quieres t\u00e9?", hint:"\ud83d\udc66 Word: why \u2192 lama.", hs:"\ud83d\udc66 Palabra: por qu\u00e9 \u2192 lama." },
      { stage:3, prompt:"Ask Noa \u00b7 \ud83c\udfe0 where she is from", answer:"Me-eifo at?", wrong:["ata","eifo","ma"], en:"Where are you from?", es:"\u00bfDe d\u00f3nde eres?", hint:"\ud83d\udc67 Word: from where \u2192 me-eifo.", hs:"\ud83d\udc67 Palabra: de d\u00f3nde \u2192 me-eifo." }
    ]},
    step8: { eng:"buildgame", rounds:[
      { stage:1, prompt:"\u2615 good coffee (kafe is a he-word)", answer:"kafe tov", wrong:["kafe tova","kafe tovim","kafe tovot"], en:"good coffee", es:"buen caf\u00e9", hint:"\u2615 Ending: kafe is a he-word \u2192 tov.", hs:"\u2615 Final: kafe es palabra masculina \u2192 tov." },
      { stage:1, prompt:"\ud83c\udf66 good ice cream (glida is a she-word)", answer:"glida tova", wrong:["glida tov","glida tovim","glida tovot"], en:"good ice cream", es:"buen helado", hint:"\ud83c\udf66 Ending: glida is a she-word \u2192 tova.", hs:"\ud83c\udf66 Final: glida es palabra femenina \u2192 tova." },
      { stage:2, prompt:"\ud83c\udfe0 a big house", answer:"bayit gadol", wrong:["gdola","gdolim","pitsa"], en:"a big house", es:"una casa grande", hint:"\ud83c\udfe0 Ending: bayit is a he-word \u2192 gadol.", hs:"\ud83c\udfe0 Final: bayit es palabra masculina \u2192 gadol." },
      { stage:2, prompt:"\ud83c\udf55 a big pizza", answer:"pitsa gdola", wrong:["gadol","gdolim","bayit"], en:"a big pizza", es:"una pizza grande", hint:"\ud83c\udf55 Ending: pitsa is a she-word \u2192 gdola.", hs:"\ud83c\udf55 Final: pitsa es palabra femenina \u2192 gdola." },
      { stage:2, prompt:"\ud83d\udc31 a small cat", answer:"khatul katan", wrong:["ktana","katanim","bayit"], en:"a small cat", es:"un gato peque\u00f1o", hint:"\ud83d\udc31 Ending: khatul is a he-word \u2192 katan.", hs:"\ud83d\udc31 Final: khatul es palabra masculina \u2192 katan." },
      { stage:3, prompt:"\ud83d\udc67 a good girl", answer:"yalda tova", wrong:["tov","yeled","tovot"], en:"a good girl", es:"una ni\u00f1a buena", hint:"\ud83d\udc67 Ending: yalda is a she-word \u2192 tova.", hs:"\ud83d\udc67 Final: yalda es palabra femenina \u2192 tova." },
      { stage:3, prompt:"\ud83d\udc66\ud83d\udc66 good kids", answer:"yeladim tovim", wrong:["tovot","yeladot","tov"], en:"good kids", es:"ni\u00f1os buenos", hint:"\ud83d\udc66\ud83d\udc66 Ending: many boys \u2192 tovim.", hs:"\ud83d\udc66\ud83d\udc66 Final: varios ni\u00f1os \u2192 tovim." }
    ]}
  };
  function findRound(key){
    var m;
    if ((m = /^core:(\w+)#(\d+)$/.exec(key))){ var c = CORE[m[1]]; var r = c && c.rounds[+m[2] - 1]; return r ? { r:r, eng:c.eng, id:m[1] } : null; }
    if ((m = /^B(\d)#(\d+)$/.exec(key))){ var B = PLAN39.bosses.filter(function(b){ return b.n === +m[1] && !b.placeholder; })[0]; var br = B && B.rounds.filter(function(x){ return x.n === +m[2]; })[0]; return br ? { r:br, eng:"quickpick", id:"boss" + m[1] } : null; }
    if ((m = /^(L\d\.\d+)#(\d+)$/.exec(key))){ var G = PLAN39.games[m[1]]; var gr = G && G.rounds.filter(function(x){ return x.n === +m[2]; })[0]; if (!gr) return null;
      var id = Object.keys(LIVE).filter(function(k){ return LIVE[k] === m[1]; })[0] || m[1].toLowerCase().replace(".", "_");
      return { r:gr, eng:G.engine, id:id }; }
    return null;
  }
  function keysFor(id){
    var out = [], m;
    if (CORE[id]){ CORE[id].rounds.forEach(function(r, i){ out.push("core:" + id + "#" + (i + 1)); }); return out; }
    if ((m = /^boss(\d)$/.exec(id))){ var B = PLAN39.bosses.filter(function(b){ return b.n === +m[1] && !b.placeholder; })[0]; if (B) B.rounds.forEach(function(r){ out.push("B" + m[1] + "#" + r.n); }); return out; }
    var slot = slotOf(id), G = slot && PLAN39.games[slot];
    if (G) G.rounds.forEach(function(r){ out.push(slot + "#" + r.n); });
    return out;
  }
  function doneIds(){
    var ids = [];
    allItems().forEach(function(it){ try{ if (((A[it.id] || {}).completed | 0) > 0) ids.push(it.id); }catch(e){} });
    return ids;
  }
  function modeOf(f){
    try{ return V39.prep(f.r, v39Ctx(), f.eng).mode; }catch(e){ return "pick"; }
  }

  /* about 9 rounds: what you missed first, then the latest lesson, then older lessons; formats mixed, no repeat of the last review */
  function buildReview(){
    var N = 9, done = doneIds(), order = allItems().map(function(x){ return x.id; });
    var rec = recentState(), seen = {}; (rec.s || []).forEach(function(k){ seen[k] = 1; });
    var recentIds = (rec.l || []).filter(function(id){ return done.indexOf(id) >= 0 && keysFor(id).length; });
    done.sort(function(a, b){ return order.indexOf(b) - order.indexOf(a); });
    var latest = recentIds[0] || done.filter(function(id){ return keysFor(id).length; })[0] || null;
    var cand = {}, list = [];
    function add(key, score, why){
      if (cand[key]){ if (score > cand[key].score){ cand[key].score = score; cand[key].why = why; } return; }
      var f = findRound(key); if (!f) return;
      f.key = key; f.score = score; f.why = why; f.mode = modeOf(f); cand[key] = f; list.push(f);
    }
    var miss = missState(), hasMiss = false;
    Object.keys(miss).forEach(function(k){ if (findRound(k)){ add(k, 100 + miss[k].c * 10 + (miss[k].t % 1000) / 1000, "miss"); hasMiss = true; } });
    if (latest) keysFor(latest).forEach(function(k){ add(k, 55 + Math.random() * 10 - (seen[k] ? 18 : 0), "recent"); });
    done.forEach(function(id){ if (id === latest) return; keysFor(id).forEach(function(k){ add(k, 25 + Math.random() * 12 - (seen[k] ? 12 : 0), "older"); }); });
    list.sort(function(a, b){ return b.score - a.score; });
    var pick = [], perLesson = {}, perMode = {};
    function ok(f, strict){
      if (strict && (perLesson[f.id] | 0) >= 4) return false;
      if (strict && (perMode[f.mode] | 0) >= 5) return false;
      return true;
    }
    [true, false].forEach(function(strict){
      list.forEach(function(f){
        if (pick.length >= N || pick.indexOf(f) >= 0) return;
        if (!ok(f, strict)) return;
        pick.push(f); perLesson[f.id] = (perLesson[f.id] | 0) + 1; perMode[f.mode] = (perMode[f.mode] | 0) + 1;
      });
    });
    // order: shuffled, but never the same lesson or the same format three in a row where it can be avoided
    var res = shuffle(pick);
    for (var pass = 0; pass < 6; pass++){
      for (var i = 1; i < res.length; i++){
        var bad = res[i].id === res[i - 1].id || (i > 1 && res[i].mode === res[i - 1].mode && res[i].mode === res[i - 2].mode);
        if (!bad) continue;
        for (var j = i + 1; j < res.length; j++){
          var x = res[j]; if (x.id !== res[i - 1].id && !(i > 1 && x.mode === res[i - 1].mode && x.mode === res[i - 2].mode)){ res[j] = res[i]; res[i] = x; break; }
        }
      }
    }
    /* v72: the Say it first ratings (Almost / Missed) are the same queue for the review card */
    var recall = []; try{ if (window.HHRecall) recall = HHRecall.reviewQueue(8); }catch(e){}
    return { items:res, source:pick.some(function(f){ return f.why === "miss"; }) ? "miss" : "recent", latest:latest, hasMiss:hasMiss || recall.length > 0, recall:recall };
  }

  var curKey = null;
  function reviewActive(){ try{ return !!(LG && LG.st && LG.st.review); }catch(e){ return false; } }
  var prevDoneTxt = null;

  function startReview(){
    var pack = buildReview();
    /* v72: lines rated Almost / Missed in Say it first come first: a speaking review (say it before the ring closes) */
    if (pack.recall && pack.recall.length >= 3 && window.HHRecall){ HHRecall.startReview(pack.recall); return; }
    if (!pack.items.length && pack.recall && pack.recall.length && window.HHRecall){ HHRecall.startReview(pack.recall); return; }
    if (!pack.items.length){ say(t("v70_rev_sub_recent")); return; }
    var es = lang() === "es";
    var rounds = pack.items.map(function(f, i){
      var r = JSON.parse(JSON.stringify(f.r));
      if (es && r.es){ r.en = r.es; if (r.hs) r.hint = r.hs; }
      r.n = i + 2;                       // never round 1: the "start here" glow stays off in a review
      r._key = f.key; r._eng = f.eng; r._id = f.id;
      if (r.stage < 1 || r.stage > 3) r.stage = 2;
      return r;
    });
    try{ L = null; }catch(e){}
    try{ hh41Mark("review"); }catch(e){}   // no first-time how-to-play demo: they already played a lesson
    try{ unlockAudio(); syncGameSettings(); }catch(e){}
    var G = { slot:"review", name:t("v70_rev_title"), engine:"quickpick", meta:{}, rounds:rounds };
    LG.game = G;
    LG.st = { slot:"review", review:true, i:0, first:0, said:0, streak:0, best:0, phase:"intro", thread:null, pack:pack };
    show("g16");
    var box = $("g16intro"); box.innerHTML = ""; box.hidden = false;
    $("g16round").hidden = true; $("g16end").hidden = true; $("g16doneRow").hidden = true; $("g16startRow").hidden = false; $("g16streak").hidden = true;
    $("g16stage").textContent = "\u23f1 " + t("v70_rev_title"); $("g16label").textContent = "";
    $("g16bar").style.width = "0%"; $("g16count").textContent = "";
    var ic = el("div", "v39-gicon", "\u23f1\ufe0f");
    box.append(ic, el("h2", "v39-gname", t("v70_rev_title")), el("p", "v39-theme", t("v70_rev_theme")),
      el("p", "hint v39-skill", "\ud83c\udfaf " + t(pack.hasMiss ? "v70_rev_sub_miss" : "v70_rev_sub_recent")),
      el("p", "hint", t("v70_rev_rounds", { n:rounds.length })));
    $("g16start").textContent = t("start");
    if (prevDoneTxt == null) prevDoneTxt = $("g16done").textContent;
    $("g16done").textContent = t("v70_rev_back");
    esGameSoon();
  }
  function endReviewState(){
    if (LG && LG.st && LG.st.review){ LG.st.review = false; LG.st.phase = "idle"; }
    var d = $("g16done"); if (d && prevDoneTxt != null){ d.textContent = prevDoneTxt; }
    prevDoneTxt = null; curKey = null;
    try{ LG.P.stopTimer(); v39MicRelease(); }catch(e){}
  }
  function hookReview(){
    if (typeof window.lgRound === "function" && !window.lgRound._hh70){
      var origRound = window.lgRound;
      window.lgRound = function(){
        var s = LG.st;
        if (!s || !s.review) return origRound.apply(this, arguments);
        var G = LG.game;
        if (s.i >= G.rounds.length) return reviewEnd();
        var r = G.rounds[s.i];
        G.engine = r._eng; curKey = r._key;
        s.thread = r._eng === "chatback" ? v39El("div", "v39-thread") : null;
        origRound.apply(this, arguments);
        $("g16stage").textContent = t("v70_rev_round", { i:s.i + 1, n:G.rounds.length });
        $("g16label").textContent = "";
        esGameSoon();
      };
      window.lgRound._hh70 = true;
    }
    if (typeof window.quitToList === "function" && !window.quitToList._hh70){
      var origQuit = window.quitToList;
      window.quitToList = function(){
        if (reviewActive()){ endReviewState(); try{ stopGame(); }catch(e){} return goHome(); }
        return origQuit.apply(this, arguments);
      };
      window.quitToList._hh70 = true;
    }
    var row = $("g16doneRow");
    if (row && !row._hh70){
      row._hh70 = true;
      row.addEventListener("click", function(e){
        if (!reviewActive() || LG.st.phase !== "end" || !e.target.closest("#g16done")) return;
        e.stopPropagation(); e.preventDefault();
        endReviewState(); goHome();
      }, true);
    }
    wrapPlayer(LG && LG.P, function(o){
      if (LG.st && LG.st.review) return curKey;
      return LG.st && LG.st.slot ? LG.st.slot + "#" + o.n : null;
    });
    wrapPlayer(BS && BS.P, function(o){ return BS.boss && BS.boss.n ? "B" + BS.boss.n + "#" + o.n : null; });
  }
  /* every game round: remember a miss on its first wrong answer, forget it after a first-try right answer */
  function wrapPlayer(P, keyOf){
    if (!P || P.__hh70) return;
    P.__hh70 = true;
    var orig = P.play;
    P.play = function(o, cfg){
      var key = null; try{ key = keyOf(o); }catch(e){}
      if (key && cfg){
        var onMiss = cfg.onMiss, onNext = cfg.onNext;
        cfg.onMiss = function(n){ if (n === 1) recordMiss(key, true); if (typeof onMiss === "function") onMiss.apply(this, arguments); };
        cfg.onNext = function(res){ try{ if (res && res.first) recordMiss(key, false); }catch(e){} if (typeof onNext === "function") return onNext.apply(this, arguments); };
      }
      return orig.call(this, o, cfg);
    };
  }
  function reviewEnd(){
    var s = LG.st, G = LG.game; s.phase = "end";
    $("g16round").hidden = true; $("g16bar").style.width = "100%"; $("g16count").textContent = "";
    $("g16stage").textContent = "\ud83c\udfc1 " + t("v70_rev_done"); try{ LG.P.stopTimer(); v39MicRelease(); }catch(e){}
    var box = $("g16end"); box.innerHTML = ""; box.hidden = false; box.classList.add("hh-end");
    var f = s.first / G.rounds.length;
    var line = function(cls, txt){ box.append(el("div", cls, txt)); };
    line("hh-sn-big", s.first + " / " + G.rounds.length);
    line("hint", t("v70_rev_first"));
    line("hint", t("v70_rev_streak", { n:s.best }));
    line("hh-sn-said", s.said ? t("v70_rev_said", { n:s.said }) : t("v70_rev_said0"));
    line("hh-end-rank", "\ud83c\udfc5 " + t(f >= 0.8 ? "v70_rev_rank1" : f >= 0.5 ? "v70_rev_rank2" : "v70_rev_rank3"));
    $("g16doneRow").hidden = false; snd("win");
    // a finished review counts as practice for today
    try{ A.xp = (A.xp | 0) + 5; bumpStreak(); saveA(); }catch(e){}
    var rec = recentState(); rec.s = G.rounds.map(function(r){ return r._key; }).concat(rec.s || []).slice(0, 18); lsPut(LS_RECENT, rec);
    esGameSoon();
  }

  /* home card */
  function ensureReviewCard(){
    var home = $("sHome"); if (!home) return null;
    var c = $("hh70Rev");
    if (!c){
      c = el("button", "hh70-rev"); c.type = "button"; c.id = "hh70Rev"; c.hidden = true;
      c.innerHTML = '<span class="hh70-rev-ic">' + SVG.clock + '</span><span class="hh70-rev-tx"><b></b><small></small></span><span class="hh70-rev-go"></span>';
      var hello = home.querySelector(".hh-hello");
      if (hello) hello.after(c); else home.prepend(c);
      c.addEventListener("click", function(){ snd("tap"); startReview(); });
    }
    return c;
  }
  function paintReviewCard(){
    var c = ensureReviewCard(); if (!c) return;
    var weak = 0; try{ weak = window.HHRecall ? HHRecall.weakCount() : 0; }catch(e){}
    var on = totalCompleted() >= 1 || weak > 0;
    c.hidden = !on; if (!on) return;
    var m = missState(), hasMiss = weak > 0 || Object.keys(m).some(function(k){ return !!findRound(k); });
    c.querySelector("b").textContent = t("v70_rev_title");
    c.querySelector("small").textContent = t(hasMiss ? "v70_rev_sub_miss" : "v70_rev_sub_recent");
    c.querySelector(".hh70-rev-go").textContent = t("v70_rev_btn");
    c.setAttribute("aria-label", t("v70_rev_title"));
  }

  /* ES: the shared game player has English chrome; translate the fixed labels only while a review runs */
  var ES_MAP = {
    "Check":"Comprobar", "Next":"Siguiente", "\ud83c\udf99 Say It":"\ud83c\udf99 Dilo", "\ud83c\udf99 Record":"\ud83c\udf99 Grabar", "I said it":"Lo dije", "Counted":"Contado",
    "\u25b6 Hear it":"\u25b6 Escúchalo", "\u25b6 My voice":"\u25b6 Mi voz",
    "Pick your reply":"Elige tu respuesta", "Pick the answer":"Elige la respuesta", "Fill the gap":"Completa el hueco",
    "Build your reply":"Arma tu respuesta", "Build the sentence":"Arma la frase", "\ud83d\udc42 Listen, then pick your answer":"\ud83d\udc42 Escucha y elige tu respuesta",
    "Right on the first try!":"\u00a1Bien a la primera!", "That's it!":"\u00a1Eso es!",
    "Say it out loud: record yourself, or just say it and tap I said it.":"Dilo en voz alta: grábate, o solo dilo y toca Lo dije.",
    "Say it out loud, then tap I said it.":"Dilo en voz alta y toca Lo dije.",
    "Pick the Hebrew":"Elige el hebreo", "Build it in Hebrew":"Arma en hebreo", "Fill the blank in Hebrew":"Completa en hebreo",
    "Listen":"Escucha", "Listen, then pick the answer":"Escucha y elige la respuesta", "Listen, then build what you say back":"Escucha y arma lo que respondes",
    "\ud83d\udd0a Play":"\ud83d\udd0a Escuchar"
  };
  var ES_PREFIX = [[/^Reply: /, "Responde: "], [/^Say: /, "Di: "], [/^Ask: /, "Pregunta: "], [/^Tell: /, "Cuenta: "], [/^Find the Hebrew for: /, "Busca el hebreo de: "], [/^Play your voice/, "Escucha tu voz"]];
  var esBusy = false, esTimer = 0, esObs = null;
  function esGameSoon(){ clearTimeout(esTimer); esTimer = setTimeout(esGame, 25); }
  function esGame(){
    if (esBusy || !reviewActive() || lang() !== "es") return;
    var root = $("g16"); if (!root) return;
    esBusy = true;
    try{
      var sel = ".v39-ask, .v39-check, .v39-next, .v39-say-tag, .v39-rec, .v39-said, .v39-clip, .v39-mine, .v39-hint, .v39-say-note, .hhg-task small, .hhg-task b, .v39-audio, .hhg-start";
      root.querySelectorAll(sel).forEach(function(n){
        var tx = n.textContent, out = ES_MAP[tx];
        if (!out){ for (var i = 0; i < ES_PREFIX.length; i++){ if (ES_PREFIX[i][0].test(tx)){ out = tx.replace(ES_PREFIX[i][0], ES_PREFIX[i][1]); break; } } }
        if (out && out !== tx && n.childElementCount === 0) n.textContent = out;
      });
    }catch(e){}
    esBusy = false;
  }
  function watchEs(){
    if (esObs) return;
    var g = $("g16"); if (!g) return;
    esObs = new MutationObserver(function(){ if (reviewActive() && lang() === "es") esGameSoon(); });
    esObs.observe(g, { childList:true, subtree:true, characterData:true });
  }

  /* =============================================================== settings rows + home hooks */
  function ensureRows(){
    var onb = $("sOnb"); if (!onb || $("hh70RowStart")) return;
    var push = onb.querySelector(".push");
    function row(id, fn){
      var b = el("button", "hh70-row"); b.type = "button"; b.id = id;
      b.innerHTML = '<span><b></b><small></small></span><span class="hh70-chev" aria-hidden="true">' + SVG.chev + '</span>';
      b.addEventListener("click", fn);
      if (push) onb.insertBefore(b, push); else onb.append(b);
      return b;
    }
    row("hh70RowStart", function(){ openSheet("choice", { from:"settings" }); });
    row("hh70RowSave", function(){ openSave(false); });
    var ver = $("oVer"); if (ver) ver.textContent = "Version hh-v77-rotse-video";
    paintRows();
  }
  function paintRows(){
    var a = $("hh70RowStart"), b = $("hh70RowSave"); if (!a || !b) return;
    var st = getStart(), sub = t("v70_set_start_none");
    if (st && st.c === "zero") sub = t("v70_set_start_zero");
    else if (st && st.c === "some") sub = t("v70_set_start_some") + (st.p ? " \u00b7 " + t("v70_res_title", { n:lessonNo(st.p) }) : "");
    else if (st && st.c === "skip") sub = t("v70_set_start_none");
    a.querySelector("b").textContent = t("v70_set_start"); a.querySelector("small").textContent = sub;
    b.querySelector("b").textContent = t("v70_set_save"); b.querySelector("small").textContent = t("v70_set_save_s");
  }
  function syncSettings(){ var onb = $("sOnb"); if (onb) onb.classList.toggle("is-settings", !!window._hhOnbSettings); }

  function hookPaintHome(){
    if (typeof window.paintHome !== "function" || window.paintHome._hh70) return;
    var orig = window.paintHome;
    window.paintHome = function(){
      var r = orig.apply(this, arguments);
      try{ paintReviewCard(); applyPlacement(); maybeStartSheet(); }catch(e){}
      return r;
    };
    window.paintHome._hh70 = true;
  }
  function hookOnb(){
    if (typeof window.openOnb !== "function" || window.openOnb._hh70) return;
    var orig = window.openOnb;
    window.openOnb = function(){
      var r = orig.apply(this, arguments);
      try{ ensureRows(); paintRows(); }catch(e){}
      return r;
    };
    window.openOnb._hh70 = true;
  }

  /* ?restore=<code> on load */
  function checkRestoreParam(){
    var code = qs("restore"); if (!code) return;
    restorePending = true;
    parseCode(code).then(function(o){
      SH.from = "url"; showRestore(o, true);
    }, function(){
      ensureSheet(); SH.restore = { o:null, fromUrl:true }; SH.view = "bad"; SH.from = "url"; openSheet("bad", { from:"url" });
    });
  }

  window.HH_V70 = {
    openReview: startReview, openSave: function(){ openSave(false); }, openStart: function(){ openSheet("choice", { from:"settings" }); },
    makeCode: makeCode, parseCode: parseCode, buildReview: buildReview, snapshot: snapshot,
    QS: QS, CORE: CORE, _t:{ paintReviewCard:paintReviewCard, applyPlacement:applyPlacement, maybeStartSheet:maybeStartSheet }
  };

  function boot(){
    hookGo(); hookPaintHome(); hookOnb(); hookReview(); watchEs();
    ensureSheet(); ensureRows(); ensureReviewCard(); syncSettings();
    try{ if (window.HH_I18N && HH_I18N.on) HH_I18N.on(function(){
      paintRows(); paintReviewCard();
      var s = sheet(); if (s && !s.hidden) render();
      esGameSoon();
    }); }catch(e){}
    checkRestoreParam();
    if (visible("sHome")){ try{ paintReviewCard(); applyPlacement(); maybeStartSheet(); }catch(e){} }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
