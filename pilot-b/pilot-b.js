/* HEBREW HACK · Pilot B (UX shell on top of hh-v87).
   A new layer, loaded last. It does not change any game, content or audio. It only changes the shell around them:
   - Home: one Level 1 journey (7 lessons + the Boss), the current lesson highlighted, one main button.
   - Lesson: a guided path in the lesson's own order. Done steps stay open for review, later steps open one by one.
     Genially and the optional practice move to "Extra practice" (never required). Empty "coming soon" slots are not shown.
   - After each activity the learner comes back to the path, sees the step marked done and the next one lit up.
   Path progress is stored under its own key ("pb_path"); all storage of this copy is also prefixed "pilotB:" (see index.html). */
(function(){
  "use strict";
  var KEY = "pb_path";
  var Q = new URLSearchParams(location.search);
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } }
  var PB = load(); PB.L = PB.L || {}; PB.x = PB.x || {};
  if (Q.get("pb") === "all") PB.all = true;
  if (Q.get("pb") === "seq") PB.all = false;
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(PB)); }catch(e){} }
  save();
  /* Pilot B starts every learner at Lesson 1 (a guided journey), so the "Where are you starting?" sheet is not shown. */
  try{ if (!localStorage.getItem("hh-start")) localStorage.setItem("hh-start", JSON.stringify({ c:"skip", p:null, s:null, t:Date.now() })); }catch(e){}

  /* ------------------------------------------------------------ text (EN / ES) */
  var TX = {
    en: { level:"LEVEL 1", lessonsDone:"{d} of {t} done", journey:"Your journey", lessonN:"LESSON {n}", boss:"BOSS",
      upNext:"Up next", done:"Done", review:"Review", start:"Start", cont:"Continue", again:"Play again",
      lockedLesson:"Finish Lesson {n} to open this one", lockedBoss:"Finish Lesson 7 to open the Boss", soon:"Coming in Pilot B soon", moreSoon:"More lessons coming soon",
      stepsDone:"{d} of {t} steps", stepN:"STEP {n}", stepOf:"Step {n} of {t}", backLevel:"Level 1", yourPath:"Your path",
      extras:"Extra practice", extrasSub:"Optional. Open any time.", optional:"Optional",
      finishFirst:"Finish step {n} first", niceWork:"Nice work!", nextIs:"Next: {x}",
      lessonDone:"Lesson complete", allDoneSub:"Every step is open for review.", backJourney:"Back to my journey",
      nextLesson:"Next: Lesson {n}", startLesson:"Start the lesson", startStep:"Start: {x}", contStep:"Continue: {x}",
      bossNext:"Next: the Boss", levelDone:"Level 1 complete. Kol hakavod!", settings:"Settings", streak:"Days in a row",
      hello:"Shalom, {name}!", helloAnon:"Shalom!", lessonCompleteN:"LESSON {n} COMPLETE",
      sec:{ watch:"WATCH", learn:"LEARN", play:"PLAY", speak:"SPEAK", practice:"PRACTICE", finish:"FINISH", "warm-up":"WARM-UP" } },
    es: { level:"NIVEL 1", lessonsDone:"{d} de {t} hechas", journey:"Tu recorrido", lessonN:"LECCIÓN {n}", boss:"BOSS",
      upNext:"Sigue", done:"Hecho", review:"Repasar", start:"Empezar", cont:"Continuar", again:"Jugar otra vez",
      lockedLesson:"Termina la lección {n} para abrir esta", lockedBoss:"Termina la lección 7 para abrir el Boss", soon:"Muy pronto en Pilot B", moreSoon:"Más lecciones muy pronto",
      stepsDone:"{d} de {t} pasos", stepN:"PASO {n}", stepOf:"Paso {n} de {t}", backLevel:"Nivel 1", yourPath:"Tu camino",
      extras:"Práctica extra", extrasSub:"Opcional. Ábrela cuando quieras.", optional:"Opcional",
      finishFirst:"Primero termina el paso {n}", niceWork:"¡Muy bien!", nextIs:"Sigue: {x}",
      lessonDone:"Lección completada", allDoneSub:"Puedes repasar cada paso.", backJourney:"Volver a mi recorrido",
      nextLesson:"Sigue: lección {n}", startLesson:"Empezar la lección", startStep:"Empezar: {x}", contStep:"Continuar: {x}",
      bossNext:"Sigue: el Boss", levelDone:"Nivel 1 completado. ¡Kol hakavod!", settings:"Ajustes", streak:"Días seguidos",
      hello:"¡Shalom, {name}!", helloAnon:"¡Shalom!", lessonCompleteN:"LECCIÓN {n} COMPLETADA",
      sec:{ watch:"MIRA", learn:"APRENDE", play:"JUEGA", speak:"HABLA", practice:"PRÁCTICA", finish:"CIERRE", "warm-up":"CALENTAMIENTO" } }
  };
  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es") ? "es" : "en"; }catch(e){ return "en"; } }
  function t(k, v){ var s = TX[lang()][k]; if (s == null) s = TX.en[k]; return String(s).replace(/\{(\w+)\}/g, function(_, n){ return v && v[n] != null ? v[n] : ""; }); }
  function secName(s){ var k = String(s || "").toLowerCase(); return TX[lang()].sec[k] || String(s || "").toUpperCase(); }

  /* ------------------------------------------------------------ helpers */
  function $(id){ return document.getElementById(id); }
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function snd(n){ try{ sfx(n); }catch(e){} }
  function say(x){ try{ toast(x); }catch(e){} }
  function items(){ try{ return V39_LEVELS[0].items; }catch(e){ return []; } }
  function isL1(id){ return items().some(function(x){ return x.id === id; }); }
  function openable(id){ try{ return !!LESSONS[id] && lessonOpen(id); }catch(e){ return false; } }
  function pbIs(id){ return !!id && isL1(id) && openable(id) && PILOT_OPEN.indexOf(id) >= 0; }
  function isGenially(p){ return !!p && (/genially/i.test(p.url || "") || !!p.slides); }
  function parts(id){ return (LESSONS[id] && LESSONS[id].parts) || []; }
  function req(id){ var o = []; parts(id).forEach(function(p, i){ if (p.type !== "soon" && !p.opt && !isGenially(p)) o.push(i); }); return o; }
  function extras(id){ var o = []; parts(id).forEach(function(p, i){ if (p.type !== "soon" && (p.opt || isGenially(p))) o.push(i); }); return o; }
  function S(id){ return PB.L[id] || (PB.L[id] = { done:[], completed:0 }); }
  function isDone(id, i){ return S(id).done.indexOf(i) >= 0; }
  function doneN(id){ return req(id).filter(function(i){ return isDone(id, i); }).length; }
  function lessonDone(id){ var s = S(id); return s.completed > 0 || (req(id).length > 0 && doneN(id) === req(id).length); }
  function nextReq(id){ var r = req(id); for (var k = 0; k < r.length; k++) if (!isDone(id, r[k])) return r[k]; return -1; }
  function unlocked(id, i){ var r = req(id), k = r.indexOf(i); if (k < 0) return true; for (var j = 0; j < k; j++) if (!isDone(id, r[j])) return false; return true; }
  function idxOf(id){ return items().findIndex(function(x){ return x.id === id; }); }
  function lessonNo(id){ var k = idxOf(id); return k + 1; }
  function itemOf(id){ return items()[idxOf(id)] || {}; }
  function titleOf(id){ var it = itemOf(id); return it.t || (LESSONS[id] && LESSONS[id].title) || id; }
  /* Phase 1 of Pilot B: only Lesson 1 has the new guided path. The other lessons and the Boss show their place in the journey. */
  var PILOT_OPEN = ["step3"];
  function inPilot(id){ return PILOT_OPEN.indexOf(id) >= 0; }
  function lessonUnlocked(id){
    if (!openable(id) || !inPilot(id)) return false;
    var k = idxOf(id); if (k <= 0 || PB.all) return true;
    return lessonDone(items()[k - 1].id);
  }
  function curLesson(){
    var it = items(); for (var k = 0; k < it.length; k++){ if (lessonUnlocked(it[k].id) && !lessonDone(it[k].id)) return it[k].id; }
    return null;
  }
  function glyph(x){ if (x.tr) return x.tr; try{ var o = STEPS.find(function(s){ return s.id === x.id; }); return o && o.tr; }catch(e){ return ""; } }
  function labelOf(id){ var it = itemOf(id); return it.boss ? t("boss") : t("lessonN", { n:lessonNo(id) }); }
  function langToggle(){
    var box = el("div", "pb-lang"); box.setAttribute("role", "group"); box.setAttribute("aria-label", "Language");
    ["en","es"].forEach(function(l){ var b = el("button", null, l.toUpperCase()); b.type = "button"; b.setAttribute("aria-pressed", String(l === lang()));
      b.addEventListener("click", function(e){ e.stopPropagation(); if (l === lang()) return; snd("tap"); try{ HH_I18N.set(l); }catch(err){} rerender(); }); box.append(b); });
    return box;
  }
  function ring(frac, size, txt){
    var R = 26, C = 2 * Math.PI * R, w = el("div", "pb-ring");
    w.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="' + R + '"/><circle class="fg" cx="32" cy="32" r="' + R +
      '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg><b></b>';
    w.querySelector("b").textContent = txt;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ var fg = w.querySelector(".fg"); if (fg) fg.style.strokeDashoffset = String(C * (1 - frac)); }); });
    return w;
  }
  function bar(frac){ var b = el("div", "pb-bar"), i = el("i"); b.append(i); requestAnimationFrame(function(){ requestAnimationFrame(function(){ i.style.width = Math.round(frac * 100) + "%"; }); }); return b; }
  function bottomBar(host, kicker, title, btnText, onGo){
    var f = el("div", "pb-foot"), l = el("div", "pb-foot-l"), b = el("button", "pb-cta", btnText);
    l.append(el("small", null, kicker), el("b", null, title)); b.type = "button";
    b.addEventListener("click", function(){ snd("tap"); onGo(); });
    f.append(l, b); host.append(f); return b;
  }

  /* ------------------------------------------------------------ HOME */
  function renderHome(){
    var home = $("sHome"); if (!home) return;
    home.classList.add("pb-home");
    var box = $("pbHome"); if (!box){ box = el("div", "pb-wrap"); box.id = "pbHome"; home.append(box); }
    box.innerHTML = ""; box.classList.remove("pb-enter"); void box.offsetWidth; box.classList.add("pb-enter");
    var it = items(), cur = curLesson();
    // top bar: logo, streak (only once there is one), EN/ES, settings
    var top = el("header", "pb-top"), brand = el("div", "pb-brand"), logo = el("img"); logo.alt = "HEBREW HACK";
    logo.src = "icons/logo-header-cream.png";   // the cream-theme logo of Level 1
    brand.append(logo);
    var right = el("div", "pb-top-r");
    var st = 0; try{ st = liveStreak(); }catch(e){}
    if (st > 0){ var sc = el("span", "pb-streak", "🔥 " + st); sc.title = t("streak"); right.append(sc); }
    right.append(langToggle());
    var gear = el("button", "pb-icon", "⚙"); gear.type = "button"; gear.setAttribute("aria-label", t("settings"));
    gear.addEventListener("click", function(){ snd("tap"); try{ openOnb(true); }catch(e){} });
    right.append(gear); top.append(brand, right); box.append(top);
    // hero: the level, its promise, the learner's progress
    var LV = {}; try{ LV = V39_LEVELS[0]; }catch(e){}
    var total = it.length, dn = it.filter(function(x){ return lessonDone(x.id); }).length;
    var hero = el("div", "pb-hero"), ht = el("div", "pb-hero-t");
    var nm = ""; try{ nm = A.name || ""; }catch(e){}
    ht.append(el("small", "pb-kick", t("level")), el("h1", null, LV.title || ""), el("p", null, LV.promise || ""));
    hero.append(ht, ring(total ? dn / total : 0, 64, dn + "/" + total));
    var hi = el("div", "pb-hello hh-gl-tr", nm ? t("hello", { name:nm }) : t("helloAnon")); box.append(hi, hero);
    // the journey
    var hd = el("div", "pb-h2"); hd.append(el("h2", null, t("journey")), el("span", null, t("lessonsDone", { d:dn, t:total }))); box.append(hd);
    var ol = el("ol", "pb-journey");
    it.forEach(function(x, k){
      var id = x.id, open = lessonUnlocked(id), done = lessonDone(id), isCur = id === cur, li = el("li", "pb-node");
      if (done) li.classList.add("is-done"); if (isCur) li.classList.add("is-cur"); if (!open) li.classList.add("is-locked"); if (x.boss) li.classList.add("is-boss");
      var dot = el("div", "pb-dot");
      if (x.boss){ var im = el("img"); im.src = "icons/av-boss1.webp"; im.alt = ""; dot.append(im); }
      else dot.append(el("span", "pb-glyph hh-gl-tr", glyph(x) || String(k + 1)));
      var card = el("button", "pb-lcard"); card.type = "button";
      var tx = el("div", "pb-lcard-t"); tx.append(el("small", null, labelOf(id)), el("b", null, titleOf(id)));
      var r = req(id), dN = doneN(id);
      var status = done ? t("done") + (S(id).completed > 1 ? " · " + S(id).completed + "×" : "") : (!openable(id) || !inPilot(id)) ? t("soon") : !open ? "" : dN > 0 ? t("stepsDone", { d:dN, t:r.length }) : t("upNext");
      if (isCur){
        var nx = nextReq(id);
        tx.append(el("span", "pb-lcard-s", dN > 0 && nx >= 0 ? t("stepOf", { n:r.indexOf(nx) + 1, t:r.length }) + " · " + parts(id)[nx].name : t("stepsDone", { d:dN, t:r.length })));
        tx.append(bar(r.length ? dN / r.length : 0));
      } else if (status) tx.append(el("span", "pb-lcard-s", status));
      card.append(tx, el("span", "pb-lcard-i", open ? (done ? "↻" : "›") : "🔒"));
      card.addEventListener("click", function(){
        if (!open){ snd("soft"); card.classList.remove("pb-shake"); void card.offsetWidth; card.classList.add("pb-shake");
          return say((!openable(id) || !inPilot(id)) ? titleOf(id) + ": " + t("soon") : x.boss ? t("lockedBoss") : t("lockedLesson", { n:k })); }
        snd("tap"); openStep(id);
      });
      li.append(dot, card); ol.append(li);
    });
    box.append(ol);
    // the 3-minute review card (v70) keeps working; it just lives under the journey now
    var rev = $("hh70Rev"); if (rev){ var slot = el("div", "pb-revslot"); slot.append(rev); box.append(slot); }
    // one main action
    var foot = cur || it.length && it[it.length - 1].id;
    if (cur){
      var nx2 = nextReq(cur), started = doneN(cur) > 0;
      bottomBar(box, labelOf(cur), titleOf(cur), started ? t("cont") : t("start"), function(){ openStep(cur); });
    } else if (foot){
      bottomBar(box, t("lessonDone"), t("moreSoon"), t("review"), function(){ openStep(it[0].id); });
    }
    try{ window.scrollTo(0, 0); }catch(e){}
  }

  /* ------------------------------------------------------------ LESSON PATH */
  var just = null;   // { id, i } the step that was just finished
  function ensurePath(){
    var s = $("sPB");
    if (!s){ s = el("div", "screen pb-screen"); s.id = "sPB"; s.hidden = true; $("app").append(s); try{ if (SCREENS.indexOf("sPB") < 0) SCREENS.push("sPB"); }catch(e){} }
    return s;
  }
  function launch(id, i, mode){
    try{ useLesson(id); }catch(e){}
    if (mode === "extra"){ PB.x[id + ":" + i] = 1; save(); }
    launching = true;
    try{ if (mode === "lesson") startAt(i); else startSingle(i); }catch(e){ launching = false; console.error(e); }
    launching = false;
  }
  function openPath(id){
    var s = ensurePath(); try{ useLesson(id); }catch(e){}
    s.innerHTML = "";
    var w = el("div", "pb-wrap pb-enter"); s.append(w);
    var r = req(id), ex = extras(id), dN = doneN(id), nx = nextReq(id), L0 = LESSONS[id] || {}, itm = itemOf(id);
    // top: back to the journey + EN/ES
    var top = el("header", "pb-top pb-top-path"), back = el("button", "pb-back", "‹ " + t("backLevel")); back.type = "button";
    back.addEventListener("click", function(){ snd("tap"); try{ paintHome(); }catch(e){} });
    top.append(back, langToggle()); w.append(top);
    // hero
    var hero = el("div", "pb-hero pb-hero-l"), ht = el("div", "pb-hero-t");
    ht.append(el("small", "pb-kick", labelOf(id)), el("h1", null, titleOf(id)));
    if (L0.intro) ht.append(el("p", null, L0.intro));
    var pr = el("div", "pb-hero-p"); pr.append(el("span", null, t("stepsDone", { d:dN, t:r.length })), bar(r.length ? dN / r.length : 0)); ht.append(pr);
    hero.append(ht);
    if (itm.boss){ var bi = el("img", "pb-hero-av"); bi.src = "icons/av-boss1.webp"; bi.alt = ""; hero.append(bi); }
    w.append(hero);
    // the path
    var hd = el("div", "pb-h2"); hd.append(el("h2", null, t("yourPath"))); w.append(hd);
    var ol = el("ol", "pb-steps");
    r.forEach(function(i, k){
      var p = parts(id)[i], done = isDone(id, i), open = unlocked(id, i), cur = i === nx;
      var li = el("li", "pb-step" + (done ? " is-done" : "") + (cur ? " is-cur" : "") + (!open ? " is-locked" : ""));
      if (just && just.id === id && just.i === i) li.classList.add("pb-justdone");
      if (just && just.id === id && cur) li.classList.add("pb-justnext");
      var dot = el("div", "pb-sdot", done ? "" : String(k + 1));
      var card = el("button", "pb-scard"); card.type = "button";
      var ic = el("span", "pb-sic", p.icon || "•");
      var tx = el("div", "pb-scard-t");
      tx.append(el("small", null, t("stepN", { n:k + 1 }) + " · " + secName(p.sec)), el("b", null, p.name));
      if (p.sub) tx.append(el("span", "pb-sub", p.sub));
      var tag = done ? el("span", "pb-tag pb-tag-done", t("review")) : cur ? el("span", "pb-tag pb-tag-cur", t("upNext")) : !open ? el("span", "pb-tag pb-tag-lock", "🔒") : null;
      card.append(ic, tx); if (tag) card.append(tag);
      card.addEventListener("click", function(){
        if (!open){ snd("soft"); card.classList.remove("pb-shake"); void card.offsetWidth; card.classList.add("pb-shake"); return say(t("finishFirst", { n:r.indexOf(nx) + 1 })); }
        snd("tap"); just = null; launch(id, i, done ? "single" : "lesson");
      });
      li.append(dot, card); ol.append(li);
    });
    w.append(ol);
    // extras: never required
    if (ex.length){
      var det = el("details", "pb-extras"), sm = el("summary"); sm.append(el("b", null, t("extras")), el("small", null, t("extrasSub")));
      det.append(sm);
      ex.forEach(function(i){
        var p = parts(id)[i], b = el("button", "pb-xcard"); b.type = "button";
        var tx = el("div"); tx.append(el("b", null, p.name), el("small", null, p.sub || t("optional")));
        b.append(el("span", "pb-sic", p.icon || "•"), tx, el("span", "pb-lcard-i", PB.x[id + ":" + i] ? "↻" : "›"));
        b.addEventListener("click", function(){ snd("tap"); just = null; launch(id, i, "extra"); });
        det.append(b);
      });
      w.append(det);
    }
    // one main action
    if (nx >= 0){
      var np = parts(id)[nx];
      var jj = just && just.id === id;
      var fb = bottomBar(w, jj ? t("niceWork") + (just.xp ? " · +" + just.xp + " XP" : "") : t("stepOf", { n:r.indexOf(nx) + 1, t:r.length }), jj ? t("nextIs", { x:np.name }) : np.name,
        dN > 0 ? t("cont") : t("start"), function(){ just = null; launch(id, nx, "lesson"); });
      if (jj) fb.parentNode.classList.add("pb-foot-nice");
    } else {
      var k = idxOf(id), nxt = items()[k + 1];
      if (nxt && lessonUnlocked(nxt.id)) bottomBar(w, t("lessonDone"), nxt.boss ? t("bossNext") : t("nextLesson", { n:k + 2 }), t("start"), function(){ just = null; openStep(nxt.id); });
      else bottomBar(w, t("lessonDone"), t("allDoneSub"), t("backJourney"), function(){ just = null; paintHome(); });
    }
    go("sPB");
    if (just && just.id === id){ var jn = s.querySelector(".pb-justnext") || s.querySelector(".pb-justdone"); if (jn) setTimeout(function(){ try{ jn.scrollIntoView({ block:"center", behavior:"smooth" }); }catch(e){} }, 350); }
    var keep = just; setTimeout(function(){ if (just === keep) just = null; }, 50);
  }

  /* ------------------------------------------------------------ hooks into the app */
  var launching = false;
  function rerender(){
    try{
      if ($("sPB") && !$("sPB").hidden && typeof CUR !== "undefined") openPath(CUR);
      else if ($("sHome") && !$("sHome").hidden) paintHome();
    }catch(e){}
  }
  function install(){
    if (window._pbInstalled) return; window._pbInstalled = true;
    ensurePath();
    var _ph = window.paintHome;
    window.paintHome = function(){ var r = _ph.apply(this, arguments); try{ renderHome(); }catch(e){ console.error(e); } return r; };
    var _os = window.openStep;
    window.openStep = function(id){
      var k = id || (typeof CUR !== "undefined" ? CUR : null);
      if (pbIs(k)){ try{ if (id) useLesson(id); }catch(e){} openPath(k); return Promise.resolve(); }
      return _os.apply(this, arguments);
    };
    // a game step opens the game itself (its own start card explains it), not the extra "Go" card before it
    var _rc = window.renderCard;
    window.renderCard = function(){
      if (L && pbIs(CUR)){
        var p = LESSON[L.pos];
        if (p && p.type === "game"){
          if (launching){ launching = false; document.body.classList.add("pb-skipcard"); var r = _rc.apply(this, arguments);
            try{ $("lGo").click(); }catch(e){} setTimeout(function(){ document.body.classList.remove("pb-skipcard"); }, 60); return r; }
          L = null; return openPath(CUR);   // the game's own ← went back: show the path, not the card
        }
      }
      return _rc.apply(this, arguments);
    };
    // a finished step goes back to the path (marked done, the next one lit up) instead of rolling straight on
    var _adv = window.advance;
    window.advance = function(prev){
      if (!(L && L.mode === "lesson" && pbIs(CUR))) return _adv.apply(this, arguments);
      var id = CUR, i = L.pos;
      try{ markPart(i); }catch(e){}
      var s = S(id); if (s.done.indexOf(i) < 0) s.done.push(i);
      var xp = (/\+(\d+) XP/.exec(prev || "") || [])[1];
      var nx = nextReq(id);
      try{ L.ms += Date.now() - L.t0; L.t0 = Date.now(); ST().pos = nx >= 0 ? nx : 0; ST().run = { said:L.said, xp:L.xp, ms:L.ms }; saveA(); }catch(e){}
      if (nx < 0){ s.completed = (s.completed || 0) + 1; save(); just = { id:id, i:i, xp:xp }; return complete(); }
      save(); just = { id:id, i:i, xp:xp }; L = null; openPath(id);
    };
    var _cp = window.complete;
    window.complete = function(){
      var id = typeof CUR !== "undefined" ? CUR : null, r = _cp.apply(this, arguments);
      try{ if (pbIs(id)){ var n = $("cStepDone"); if (n) n.textContent = itemOf(id).boss ? t("boss") : t("lessonCompleteN", { n:lessonNo(id) });
        var h = $("cHome"); if (h) h.textContent = t("backJourney"); $("sDone").classList.add("pb-done"); } }catch(e){}
      return r;
    };
    var _pl = window.partLabel;
    window.partLabel = function(){
      try{ if (L && pbIs(CUR)){ var r = req(CUR), k = r.indexOf(L.pos); return labelOf(CUR) + " · " + (k >= 0 ? t("stepOf", { n:k + 1, t:r.length }) : t("extras")); } }catch(e){}
      return _pl.apply(this, arguments);
    };
    try{ if (window.HH_I18N && HH_I18N.on) HH_I18N.on(function(){ setTimeout(rerender, 0); }); }catch(e){}
    document.documentElement.classList.add("pb-on");
    // the first paint may already have happened before this layer loaded
    if ($("sHome") && !$("sHome").hidden) paintHome();
  }
  window.PB_PILOT = { state:function(){ return PB; }, req:req, extras:extras, openPath:openPath, reset:function(){ PB = { L:{}, x:{} }; save(); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
  window.addEventListener("load", function(){ if ($("sHome") && !$("sHome").hidden) paintHome(); });
})();
