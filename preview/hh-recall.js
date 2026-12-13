/* HEBREW HACK v72: recall, phase A (Pimsleur style). Loaded last, after hh-recall-data.js.
   1) "Say it first" (game 20) in every lesson's Speak section, before Say them out loud / Reply dialogue:
      the English shows, a 4-second ring runs, you say it in Hebrew (Web Speech he-IL, or record-and-compare), then the model plays
      and the Latin + Hebrew line wipes in. You rate yourself: Got it / Almost / Missed.
   2) "Warm-up" (game 20, rc:"warm") as the first part of every lesson from Lesson 2 on: 6 lines from lessons n-1, n-3, n-7,
      Missed / Almost first, plus one mixed line (older material together) when an existing clip allows.
   3) "Now you can…" (game 21) as the last part: one can-do line (EN / ES), one model Hebrew line, Share.
   Ratings live in A.rc (the app state, localStorage "hh_app"). The home review card (hh-v70.js) draws from the same queue.
   Patch style: nothing is deleted; saved progress is carried over by part name (mv72rc). */
(function(){
  "use strict";
  var D = window.HH_RC_DATA || { items:{}, combos:[], can:{} };
  var byId = function(i){ return document.getElementById(i); };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function shuffle(a){ a = a.slice(); for (var j = a.length - 1; j > 0; j--){ var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang()) || "en"; }catch(e){ return "en"; } }
  function reduced(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }

  /* ---------- copy (student facing). No: fluency, guarantee, free, transliteration, yalla, KNIZ, check marks. ---------- */
  var STR = {
    en:{
      say_name:"Say it first", say_sub:"Recall it before you hear it",
      say_how:"You see the English. Say it in Hebrew before the ring closes. Then hear the model and rate yourself.",
      warm_name:"Warm-up", warm_sub:"2 minutes from earlier lessons",
      warm_how:"Six lines from earlier lessons. The ones you found hard come first.",
      rev_name:"Say it again", rev_how:"The lines you marked Almost or Missed. Say each one before the ring closes.",
      can_name:"Now you can…", can_sub:"What you can say now",
      c1:"See the English.", c2:"Say it in Hebrew before the ring closes.", c3:"Hear the model. Rate yourself: Got it, Almost or Missed.",
      from:"From: {list}", lines:"{n} lines · about {m} min",
      q:"How do you say:", ring:"Say it before the ring closes", ring_rec:"Tap the mic, say it, tap again",
      mic:"Tap and say it", mic_line:"Record yourself, then compare with Eilai", mic_denied:"The microphone is off for this site. Say it out loud, then check yourself.", can_three:"3 sentences from this lesson", listening:"Listening…", recording:"Recording… tap to stop", mic_off:"No microphone here. Say it out loud anyway.",
      heard:"Heard it.", not_quite:"Not quite. Listen to the model.", time_up:"Time's up. Here it is:", compare:"Play your voice, then the model.",
      self:"Say it out loud, then check yourself.", no_clip:"Teacher Eilai's recording is on the way. Read it out loud.",
      hear:"Hear it again", mine:"My voice", rate:"How did it go?", got:"Got it", almost:"Almost", missed:"Missed",
      start:"Start", go:"Continue", again:"Play again", end_head:"Round done", end_got:"Got it", end_almost:"Almost", end_missed:"Missed",
      practise:"To practise again", nothing:"Nothing to practise again. Kol hakavod!", mix:"Mix",
      to_m:"to a man", to_f:"to a woman", to_pl:"to a group", to_pf:"to a group of women", as:"as {name}", you:"you",
      can_tag:"{n} · What you can say now", can_line:"Say it like this:", share:"Share", copied:"Copied. Paste it anywhere.",
      share_text:"{can} In Hebrew: \"{lat}\" (HEBREW HACK)", rev_done:"Back home", empty:"Finish a lesson first, then come back here."
    },
    es:{
      say_name:"Dilo primero", say_sub:"Recuérdalo antes de oírlo",
      say_how:"Ves la frase en español. Dila en hebreo antes de que se cierre el círculo. Luego escucha el modelo y califícate.",
      warm_name:"Calentamiento", warm_sub:"2 minutos de lecciones anteriores",
      warm_how:"Seis frases de lecciones anteriores. Primero van las que te costaron.",
      rev_name:"Dilo otra vez", rev_how:"Las frases que marcaste Casi o No me salió. Dila antes de que se cierre el círculo.",
      can_name:"Ahora puedes…", can_sub:"Lo que ya puedes decir",
      c1:"Ves la frase en español.", c2:"Dila en hebreo antes de que se cierre el círculo.", c3:"Escucha el modelo. Califícate: Lo dije, Casi o No me salió.",
      from:"De: {list}", lines:"{n} frases · unos {m} min",
      q:"¿Cómo se dice:", ring:"Dilo antes de que se cierre el círculo", ring_rec:"Toca el micrófono, dilo y toca otra vez",
      mic:"Toca y dilo", mic_line:"Grábate y luego compara con Eilai", mic_denied:"El micrófono está desactivado en este sitio. Dilo en voz alta y compruébalo tú.", can_three:"3 frases de esta lección", listening:"Escuchando…", recording:"Grabando… toca para parar", mic_off:"No hay micrófono. Dilo en voz alta de todos modos.",
      heard:"Te oí.", not_quite:"Casi. Escucha el modelo.", time_up:"Se acabó el tiempo. Así se dice:", compare:"Escucha tu voz y luego el modelo.",
      self:"Dilo en voz alta y compruébalo tú.", no_clip:"La grabación del profe Eilai llega pronto. Léelo en voz alta.",
      hear:"Escúchalo otra vez", mine:"Mi voz", rate:"¿Cómo te fue?", got:"Lo dije", almost:"Casi", missed:"No me salió",
      start:"Empezar", go:"Continuar", again:"Jugar otra vez", end_head:"Ronda terminada", end_got:"Lo dije", end_almost:"Casi", end_missed:"No me salió",
      practise:"Para practicar otra vez", nothing:"Nada que repasar. ¡Kol hakavod!", mix:"Mezcla",
      to_m:"a un hombre", to_f:"a una mujer", to_pl:"a un grupo", to_pf:"a un grupo de mujeres", as:"como {name}", you:"tú",
      can_tag:"{n} · Lo que ya puedes decir", can_line:"Dilo así:", share:"Compartir", copied:"Copiado. Pégalo donde quieras.",
      share_text:"{can} En hebreo: \"{lat}\" (HEBREW HACK)", rev_done:"Volver al inicio", empty:"Primero termina una lección y luego vuelve aquí."
    }
  };
  function T(k, vars){
    var s = (STR[lang()] || STR.en)[k]; if (s == null) s = STR.en[k]; if (s == null) return k;
    if (vars) s = s.replace(/\{(\w+)\}/g, function(_, n){ return vars[n] != null ? vars[n] : ""; });
    return s;
  }
  var ES_AUTO = window.HH_RC_ES || {};   /* Spanish for runtime items (Level 2-4 Say them out loud lines), keyed by the English */
  function nk(s){ return String(s || "").toLowerCase().replace(/[.,!?;:…"’']/g, "").replace(/\s+/g, " ").trim(); }

  /* ---------- clips ---------- */
  var KNOWN = null;
  try{ fetch("audio/new-clips.json").then(function(r){ return r.ok ? r.json() : []; }).then(function(l){ KNOWN = Array.isArray(l) ? l : []; }).catch(function(){ KNOWN = []; }); }catch(e){ KNOWN = []; }
  function hasClip(f){
    if (!f) return false;
    try{ if (typeof HH_AUDIO_FILES !== "undefined" && HH_AUDIO_FILES.indexOf(f) >= 0) return true; }catch(e){}
    if (KNOWN && KNOWN.indexOf(f) >= 0) return true;
    return /^(kw-|s[3-8]_)/.test(f) && KNOWN === null;
  }
  function play(files, btn){ files = (files || []).filter(Boolean); if (!files.length) return;
    if (window.HH_SBD && HH_SBD.playFiles) HH_SBD.playFiles(files, btn); else if (window.HH64 && HH64.playSeq) HH64.playSeq(files, btn); }
  function stopAudio(){ try{ if (window.HH_SBD) HH_SBD.stopAudio(); else { player.onended = null; player.pause(); } }catch(e){} }

  /* ---------- lessons in map order (no Bosses) ---------- */
  function lessonIds(){
    try{ return V39_LEVELS.flatMap(function(lv){ return lv.items; }).filter(function(x){ return !x.boss && LESSONS[x.id]; }).map(function(x){ return x.id; }); }
    catch(e){ return Object.keys(D.items); }
  }
  function lessonN(id){ try{ return (LESSONS[id] && LESSONS[id].n) || id; }catch(e){ return id; } }
  function lessonTitle(id){ try{ var t = LESSONS[id].title; return (window.HH_I18N && HH_I18N.tx) ? HH_I18N.tx(t) : t; }catch(e){ return id; } }

  /* ---------- items ---------- */
  function fem(){ try{ return A.gender === "f"; }catch(e){ return false; } }
  function resolve(lid, it, extra){
    var f = fem() && it.f ? it.f : null;
    var o = { lid:lid, k:it.k, en:it.en, es:it.es || "", lat:f ? f.lat : it.lat, he:f ? f.he : (it.he || ""), clip:f ? f.clip : it.clip, to:it.to || "", who:it.who || "" };
    if (o.clip && !hasClip(o.clip)) o.clip = "";
    if (extra) for (var x in extra) o[x] = extra[x];
    return o;
  }
  var LAT_OK = /^[A-Za-z][A-Za-z'’ ,.!?\-]*$/;
  function autoItems(lid){
    var out = [], seen = {};
    function add(lat, en, clip){
      lat = String(lat || "").trim(); en = String(en || "").trim();
      if (!lat || !en || !LAT_OK.test(lat) || lat.length < 3) return;
      var key = nk(lat); if (seen[key]) return; seen[key] = 1;
      out.push({ lid:lid, k:"a:" + key, en:en, es:ES_AUTO[nk(en)] || "", lat:lat.charAt(0).toUpperCase() + lat.slice(1), he:"", clip:clip && hasClip(clip) ? clip : "", to:"", who:"", auto:true });
    }
    try{ (saySet(lid) || []).forEach(function(x){ add(x.tr, x.en, x.id ? x.id + ".mp3" : ""); }); }catch(e){}
    try{ (STEP_WORDS[lid] || []).forEach(function(r){ var tr = r[1], en = r[2]; if (/[\/…+]|^-|\(/.test(tr + " " + en)) return; if (tr.indexOf(" ") < 0) return; add(tr, en, ""); }); }catch(e){}
    return out;
  }
  function allItems(lid){
    var cur = (D.items[lid] || []).map(function(it){ return resolve(lid, it); });
    var seen = {}; cur.forEach(function(x){ seen[nk(x.lat)] = 1; });
    if (cur.length < 8) autoItems(lid).forEach(function(x){ if (!seen[nk(x.lat)]){ seen[nk(x.lat)] = 1; cur.push(x); } });
    return cur;
  }

  /* ---------- ratings (A.rc) ---------- */
  function store(){ try{ if (!A.rc || typeof A.rc !== "object") A.rc = { v:1, r:{}, last:{} }; A.rc.r = A.rc.r || {}; A.rc.last = A.rc.last || {}; return A.rc; }catch(e){ return { r:{}, last:{} }; } }
  function rkey(it){ return it.lid + "|" + it.k; }
  function ratingOf(it){ var r = store().r[rkey(it)]; return r ? r.s : ""; }
  var WEIGHT = { missed:3, almost:2, "":1, got:0 };
  function rate(it, s){
    var R = store(), k = rkey(it), cur = R.r[k] || { n:0, bad:0 };
    cur.s = s; cur.t = Date.now(); cur.n = (cur.n | 0) + 1; if (s !== "got") cur.bad = (cur.bad | 0) + 1;
    R.r[k] = cur; try{ saveA(); }catch(e){}
  }
  function weakCount(){ var R = store().r, n = 0; Object.keys(R).forEach(function(k){ if (R[k].s === "missed" || R[k].s === "almost") n++; }); return n; }
  function findItem(lid, k){
    if (lid === "mix"){ var c = D.combos.filter(function(x){ return x.k === k; })[0]; return c ? resolve("mix", c, { combo:true }) : null; }
    return allItems(lid).filter(function(x){ return x.k === k; })[0] || null;
  }
  function reviewQueue(n){
    var R = store().r;
    var keys = Object.keys(R).filter(function(k){ return R[k].s === "missed" || R[k].s === "almost"; });
    keys.sort(function(a, b){ return (WEIGHT[R[b].s] - WEIGHT[R[a].s]) || ((R[b].bad | 0) - (R[a].bad | 0)) || (R[b].t - R[a].t); });
    var out = [];
    keys.forEach(function(k){ if (out.length >= (n || 8)) return; var i = k.indexOf("|"), it = findItem(k.slice(0, i), k.slice(i + 1)); if (it) out.push(it); });
    return out;
  }

  /* ---------- picking: 8 per lesson, whole phrases first, weak ones first, a new order each time ---------- */
  function pick(list, n, lastFirst){
    var scored = list.map(function(x){ return { x:x, s:(/\s/.test(x.lat.trim()) ? 2 : 0) + WEIGHT[ratingOf(x)] * 1.2 + (x.clip ? 1.5 : 0) + Math.random() * 1.6 }; });
    scored.sort(function(a, b){ return b.s - a.s; });
    var res = shuffle(scored.slice(0, n).map(function(o){ return o.x; }));
    if (res.length > 1 && lastFirst && res[0].k === lastFirst){ var t = res[0]; res[0] = res[1]; res[1] = t; }
    return res;
  }
  function sayItems(lid){ var R = store(); return pick(allItems(lid), 8, R.last[lid]); }
  function warmSources(lid){
    var ids = lessonIds(), n = ids.indexOf(lid); if (n < 1) return [];
    return [1, 3, 7].map(function(d){ return ids[n - d]; }).filter(Boolean);
  }
  function combosFor(lid){
    var ids = lessonIds(), n = ids.indexOf(lid);
    return D.combos.filter(function(c){ return (c.need || []).every(function(x){ var i = ids.indexOf(x); return i >= 0 && i < n; }); })
      .map(function(c){ return resolve("mix", c, { combo:true }); });
  }
  function warmItems(lid){
    var src = warmSources(lid); if (!src.length) return [];
    var pools = src.map(function(s){ return shuffle(allItems(s)).sort(function(a, b){ return WEIGHT[ratingOf(b)] - WEIGHT[ratingOf(a)]; }); });
    var out = [], seen = {}, quota = [3, 2, 1];
    if (src.length === 1) quota = [6]; else if (src.length === 2) quota = [4, 2];
    pools.forEach(function(p, i){ var q = quota[i]; p.forEach(function(x){ if (q > 0 && !seen[nk(x.lat)]){ seen[nk(x.lat)] = 1; out.push(x); q--; } }); });
    /* top up from the pools if one lesson had too few lines */
    pools.forEach(function(p){ p.forEach(function(x){ if (out.length < 6 && !seen[nk(x.lat)]){ seen[nk(x.lat)] = 1; out.push(x); } }); });
    /* weak ones first overall, then cut to 6 */
    out.sort(function(a, b){ return WEIGHT[ratingOf(b)] - WEIGHT[ratingOf(a)]; }); out = out.slice(0, 6);
    var mix = shuffle(combosFor(lid)).sort(function(a, b){ return WEIGHT[ratingOf(b)] - WEIGHT[ratingOf(a)]; }).filter(function(c){ return !seen[nk(c.lat)]; })[0];
    if (mix){ if (out.length >= 6) out[out.length - 1] = mix; else out.push(mix); }
    return shuffle(out);
  }

  /* ---------- section ---------- */
  var S = { mode:"say", lid:"", items:[], i:0, phase:"idle", ringT:0, tickT:0, pressed:false, rec:false, res:null, counts:null, said:0, missedList:[] };
  var CIRC = 2 * Math.PI * 52;
  function mount(){
    if (byId("g20")) return;
    var sec = el("section"); sec.id = "g20"; sec.hidden = true; sec.className = "rc-sec";
    sec.innerHTML =
      '<div class="top rc-dim"><div class="bar"><i id="g20bar"></i></div><div class="count" id="g20count"></div></div>' +
      '<div class="card rc-card" id="g20card">' +
        '<div class="rc-head rc-dim"><span class="rc-stage" id="g20stage"></span><span class="rc-mixtag" id="g20mix" hidden></span></div>' +
        '<div class="rc-intro" id="g20intro"></div>' +
        '<div class="rc-item" id="g20item" hidden>' +
          '<div class="rc-chips" id="g20chips"></div>' +
          '<p class="rc-q" id="g20q"></p><p class="rc-en" id="g20en"></p>' +
          '<div class="rc-ringwrap" id="g20ringwrap" aria-hidden="true"><svg class="rc-ring" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" id="g20ringfg" cx="60" cy="60" r="52"/></svg><b id="g20num"></b></div>' +
          '<p class="rc-ringhint" id="g20ringhint"></p>' +
          '<div class="rc-note" id="g20note" aria-live="polite"></div>' +
          '<div class="rc-ans" id="g20ans" hidden><div class="rc-lat" id="g20lat"></div><div class="rc-he" id="g20he" lang="he" dir="rtl"></div></div>' +
          '<div class="rc-aux" id="g20aux" hidden><button class="pill rc-hear" id="g20hear" type="button"></button><button class="pill" id="g20mine" type="button" hidden></button></div>' +
        '</div>' +
        '<div class="rc-end" id="g20end" hidden></div>' +
      '</div>' +
      '<div class="rc-dock" id="g20dock">' +
        '<button class="btn rc-mic" id="g20mic" type="button"><span class="rc-micdot" aria-hidden="true"></span><span id="g20mictx"></span></button>' +
        '<div class="rc-rateq" id="g20rateq" hidden></div>' +
        '<div class="rc-rate" id="g20rate" hidden>' +
          '<button class="rc-r rc-got" data-r="got" type="button"></button><button class="rc-r rc-almost" data-r="almost" type="button"></button><button class="rc-r rc-missed" data-r="missed" type="button"></button>' +
        '</div>' +
        '<button class="btn" id="g20start" type="button"></button>' +
        '<button class="btn" id="g20done" type="button" hidden></button>' +
        '<button class="pill rc-again" id="g20again" type="button" hidden></button>' +
      '</div>';
    byId("play").append(sec);
    var fg = byId("g20ringfg"); fg.style.strokeDasharray = CIRC.toFixed(1); fg.style.strokeDashoffset = "0";
    byId("g20start").addEventListener("click", function(){ if (S.phase !== "intro") return; try{ sfx("tap"); }catch(e){} S.i = 0; showItem(); });
    byId("g20mic").addEventListener("click", micPress);
    [].forEach.call(sec.querySelectorAll(".rc-r"), function(b){ b.addEventListener("click", function(){ onRate(b.dataset.r, b); }); });
    byId("g20hear").addEventListener("click", function(){ var it = S.items[S.i]; if (it && it.clip) play([it.clip], byId("g20hear")); });
    byId("g20done").addEventListener("click", endContinue);
    byId("g20again").addEventListener("click", function(){ start(S.mode, S.lid, S.mode === "review" ? reviewQueue(8) : null); });
    setInterval(function(){ if (sec.hidden && S.phase !== "idle") cleanup(); }, 500);
  }
  function setDock(which){
    byId("g20mic").hidden = which !== "mic"; byId("g20rate").hidden = which !== "rate"; byId("g20rateq").hidden = which !== "rate";
    byId("g20start").hidden = which !== "start"; byId("g20done").hidden = which !== "end"; byId("g20again").hidden = which !== "end";
  }
  function focus(on){ var s = byId("g20"); if (s) s.classList.toggle("rc-think", !!on); document.body.classList.toggle("rc-focus-on", !!on); }
  function cleanup(){
    clearTimeout(S.ringT); clearInterval(S.tickT); focus(false);
    try{ if (window.HH_SBD) HH_SBD.stopListen(); }catch(e){} try{ v39MicRelease(); }catch(e){}
    S.phase = "idle";
  }

  function modeName(m){ return m === "warm" ? T("warm_name") : m === "review" ? T("rev_name") : T("say_name"); }
  function start(mode, lid, items){
    mount();
    try{ if (window.HH62){ HH62.g = null; HH62.reset(); } }catch(e){}
    S.mode = mode; S.lid = lid || "";
    S.items = items || (mode === "warm" ? warmItems(lid) : sayItems(lid));
    if (!S.items.length && mode === "warm") S.items = sayItems(lid);
    S.i = 0; S.phase = "intro"; S.counts = { got:0, almost:0, missed:0 }; S.said = 0; S.missedList = [];
    if (mode === "say" && S.items[0]){ store().last[lid] = S.items[0].k; }
    show("g20"); byId("g20").hidden = false;
    var pb = byId("gPron"); if (pb) pb.hidden = true;
    byId("g20item").hidden = true; byId("g20end").hidden = true; byId("g20mix").hidden = true;
    byId("g20stage").textContent = (mode === "warm" ? "🔁 " : mode === "review" ? "⏱ " : "⏳ ") + modeName(mode);
    byId("g20bar").style.width = "0%"; byId("g20count").textContent = "";
    var box = byId("g20intro"); box.hidden = false; box.innerHTML = "";
    box.append(el("div", "rc-gicon", mode === "warm" ? "🔁" : "⏳"), el("h2", "rc-gname", modeName(mode)),
      el("p", "rc-theme", mode === "warm" ? T("warm_how") : mode === "review" ? T("rev_how") : T("say_how")));
    var ol = el("ol", "rc-steps"); ["c1","c2","c3"].forEach(function(k, i){ var li = el("li", "", T(k)); li.dataset.n = i + 1; ol.append(li); }); box.append(ol);
    if (mode === "warm"){ var src = warmSources(lid).map(function(s){ return lessonN(s) + " " + lessonTitle(s); }); if (src.length) box.append(el("p", "hint rc-from", T("from", { list:src.join(" · ") }))); }
    box.append(el("p", "hint", T("lines", { n:S.items.length, m:Math.max(1, Math.round(S.items.length * 18 / 60)) })));
    byId("g20start").textContent = T("start");
    setDock(S.items.length ? "start" : "end");
    if (!S.items.length){ box.append(el("p", "hint", T("empty"))); byId("g20done").textContent = T("go"); byId("g20again").hidden = true; }
  }
  function prompt(it){ var es = lang() === "es"; return es ? (it.es || (window.HH_I18N && HH_I18N.gloss ? HH_I18N.gloss(it.en, it.lat) : it.en)) : it.en; }
  function chip(cls, txt, tag){ var c = el("span", "rc-chip " + cls, txt); if (tag){ var t = el("i", "rc-mf", tag); c.append(t); } return c; }
  /* v75: v39Record rewrites the mic button with textContent ("■ Stop", "🎙 Record again", ...), which deletes
     <span id="g20mictx">. Rebuild the button content whenever the span is missing, and never touch a null span. */
  function micTx(text){
    var mic = byId("g20mic"); if (!mic) return null;
    var tx = byId("g20mictx");
    if (!tx || tx.parentNode !== mic || !mic.querySelector(".rc-micdot")){
      mic.innerHTML = '<span class="rc-micdot" aria-hidden="true"></span><span id="g20mictx"></span>';
      tx = byId("g20mictx");
    }
    if (tx && text != null) tx.textContent = text;
    return tx;
  }
  function showItem(){
    var it = S.items[S.i]; if (!it) return end();
    S.phase = "think"; S.pressed = false; S.rec = false; S.res = null; S.recUrl = null;
    byId("g20intro").hidden = true; byId("g20item").hidden = false; byId("g20end").hidden = true;
    byId("g20bar").style.width = (S.i / S.items.length * 100) + "%"; byId("g20count").textContent = (S.i + 1) + " / " + S.items.length;
    byId("g20mix").hidden = !it.combo; byId("g20mix").textContent = T("mix");
    var ch = byId("g20chips"); ch.innerHTML = "";
    if (it.to === "m" || it.to === "pl") ch.append(chip("m", T(it.to === "m" ? "to_m" : "to_pl")));
    else if (it.to === "f" || it.to === "pf") ch.append(chip("f", T(it.to === "f" ? "to_f" : "to_pf")));
    if (it.who){ var g = it.who === "Noa" ? "f" : "m"; ch.append(chip(g, (g === "f" ? "👧 " : "👦 ") + T("as", { name:it.who }))); }
    else if (it.lid !== "mix" && /^(I |I'm|My )/.test(it.en) && !it.auto) ch.append(chip("u", T("you"), fem() ? "f" : "m"));
    var q = T("q"), p = prompt(it);
    byId("g20q").textContent = q; byId("g20en").textContent = String(p).replace(/^[¡¿]/, "").replace(/[.?!]+$/, "") + "?";
    byId("g20ans").hidden = true; byId("g20ans").classList.remove("rc-wipe", "rc-pulse");
    byId("g20aux").hidden = true; byId("g20mine").hidden = true; byId("g20note").textContent = ""; byId("g20note").className = "rc-note";
    var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    var canSR = !!(window.HH_SBD && HH_SBD.speechOk() && it.he) && !(isIOS && canRec);   /* v81: iPhone records (My voice + the model) */
    S.useSR = canSR;
    byId("g20ringhint").hidden = false; byId("g20ringhint").textContent = canSR ? T("ring") : T("ring_rec");
    { var ml = byId("g20micline"); if (!ml){ ml = el("div", "rc-micline"); ml.id = "g20micline"; var mb = byId("g20mic"); mb.parentNode.insertBefore(ml, mb.nextSibling); }
      ml.textContent = T("mic_line"); ml.hidden = false; }
    var mic = byId("g20mic"); mic.classList.remove("on", "busy"); mic.disabled = false; micTx(T("mic"));
    setDock("mic"); focus(true);
    /* the ring: 4 seconds, shrinking */
    var fg = byId("g20ringfg"), wrap = byId("g20ringwrap"); wrap.classList.remove("done");
    fg.style.transition = "none"; fg.style.strokeDashoffset = "0"; void fg.getBoundingClientRect();
    fg.style.transition = "stroke-dashoffset 4s linear"; fg.style.strokeDashoffset = CIRC.toFixed(1);
    var left = 4; byId("g20num").textContent = left;
    clearInterval(S.tickT); S.tickT = setInterval(function(){ left--; if (left >= 1) byId("g20num").textContent = left; else clearInterval(S.tickT); }, 1000);
    clearTimeout(S.ringT); S.ringT = setTimeout(ringEnd, 4000);
    try{ byId("g20en").scrollIntoView({ block:"center", behavior:"auto" }); }catch(e){}
  }
  function ringEnd(){
    if (S.phase !== "think") return;
    byId("g20ringwrap").classList.add("done"); byId("g20num").textContent = "";
    if (!S.pressed) reveal({ time:true });
    else if (S.rec && typeof v39Mic !== "undefined" && v39Mic.rec && v39Mic.rec.state === "recording"){ try{ v39Record(byId("g20mic"), function(){}, function(){}); }catch(e){} }   /* v81: the ring ends the recording */
    /* pressed: wait for the recognizer / the recording to finish (they stop on their own) */
  }
  function micPress(){
    if (S.phase !== "think") return;
    var mic = byId("g20mic"), it = S.items[S.i];
    /* instant feedback (< 400 ms): the listening state shows before the recognizer or the recorder starts */
    mic.classList.add("on"); try{ sfx("tap"); }catch(e){}
    if (S.useSR){
      if (S.pressed) return;
      S.pressed = true; micTx(T("listening"));
      var spec = { he:[HH_SBD.norm(it.he)] };
      var answered = false;
      setTimeout(function(){ if (answered || S.phase !== "think" || S.items[S.i] !== it) return; try{ HH_SBD.stopListen(); }catch(e){} reveal({ time:true }); }, 7000);
      setTimeout(function(){
        HH_SBD.listen(spec, function(res){ answered = true;
          if (S.phase !== "think" || S.items[S.i] !== it) return;
          mic.classList.remove("on");
          if (res.err){ S.useSR = false; S.pressed = false; micTx(T("mic")); byId("g20ringhint").textContent = T("ring_rec"); return micRecordStart(); }
          S.said++; reveal({ heard:res.ok, tried:true });
        });
      }, 0);
      return;
    }
    if (S.rec){ try{ v39Record(mic, function(){}, function(){}); }catch(e){} return; }   /* second tap stops the recording */
    micRecordStart();
  }
  function micRecordStart(){
    var mic = byId("g20mic"), it = S.items[S.i];
    if (typeof v39Record !== "function"){ S.pressed = true; byId("g20note").textContent = T("mic_off"); return; }
    S.pressed = true; S.rec = true; mic.classList.add("on"); micTx(T("recording"));
    v39Record(mic, function(url){
      S.rec = false; if (S.phase !== "think" || S.items[S.i] !== it) return;
      S.recUrl = url; S.said++; setTimeout(function(){ micTx(T("mic")); }, 0); reveal({ rec:true });
    }, function(why){
      S.rec = false; if (S.phase !== "think") return;
      mic.classList.remove("on"); mic.disabled = true; micTx(T("mic"));
      var msg = why === "blocked" ? T("mic_denied") : why === "empty" ? (lang() === "es" ? "No se grabó nada. Dilo en voz alta y compruébalo tú." : "Nothing was recorded. Say it out loud, then check yourself.") : T("mic_off");
      if (why === "empty"){ try{ v39Mic.failed = false; }catch(e){} mic.disabled = false; }
      reveal({ self:true }); var nt = byId("g20note"); nt.textContent = msg; nt.className = "rc-note bad";   /* v81: fall back to the self-check */
    });
    /* v39Record writes its own labels into the button; keep ours */
    setTimeout(function(){ if (S.rec && S.items[S.i] === it) micTx(T("recording")); }, 30);
  }
  function reveal(r){
    if (S.phase !== "think") return;
    S.phase = "rate"; S.res = r;
    clearTimeout(S.ringT); clearInterval(S.tickT); focus(false);
    byId("g20ringwrap").classList.add("done"); byId("g20num").textContent = ""; byId("g20ringhint").hidden = true;
    { var ml = byId("g20micline"); if (ml) ml.hidden = true; }
    try{ HH_SBD.stopListen(); }catch(e){} try{ v39MicRelease(); }catch(e){}
    var it = S.items[S.i], ans = byId("g20ans");
    byId("g20lat").textContent = it.lat; byId("g20he").textContent = it.he || ""; byId("g20he").hidden = !it.he;
    ans.hidden = false; ans.classList.remove("rc-wipe"); void ans.offsetWidth; ans.classList.add("rc-wipe");
    var note = byId("g20note");
    if (r.time){ note.textContent = T("time_up"); note.className = "rc-note"; }
    else if (r.tried){ note.textContent = r.heard ? T("heard") : T("not_quite"); note.className = "rc-note " + (r.heard ? "good" : "bad"); if (r.heard){ ans.classList.add("rc-pulse"); try{ sfx("good"); }catch(e){} } }
    else if (r.rec){ note.textContent = it.clip ? T("compare") : T("self"); note.className = "rc-note"; }
    if (!it.clip){ note.textContent = (r.time ? T("time_up") + " " : r.tried ? (r.heard ? T("heard") : "") + " " : "") + T("no_clip"); }
    byId("g20aux").hidden = !it.clip && !S.recUrl;
    byId("g20hear").hidden = !it.clip; byId("g20hear").textContent = "🔊 " + T("hear");
    var mine = byId("g20mine"); mine.hidden = !S.recUrl; mine.textContent = "▶ " + T("mine");
    mine.onclick = function(){ if (!S.recUrl) return; try{ player.onended = null; player.src = S.recUrl; var p = player.play(); if (p && p.catch) p.catch(function(){}); }catch(e){} };
    if (it.clip) setTimeout(function(){ if (S.phase === "rate" && S.items[S.i] === it) play([it.clip], byId("g20hear")); }, 180);
    byId("g20rateq").textContent = T("rate");
    var rb = byId("g20rate"); [].forEach.call(rb.querySelectorAll(".rc-r"), function(b){ b.textContent = T(b.dataset.r); b.disabled = false; b.classList.remove("rc-pulse", "rc-hint"); });
    if (r.tried && r.heard) rb.querySelector(".rc-got").classList.add("rc-hint");
    setDock("rate");
  }
  function onRate(s, btn){
    if (S.phase !== "rate") return;
    S.phase = "rated";
    var it = S.items[S.i];
    [].forEach.call(byId("g20rate").querySelectorAll(".rc-r"), function(b){ b.disabled = true; });
    btn.disabled = false; btn.classList.add("rc-chosen");
    if (s === "got"){ btn.classList.remove("rc-pulse"); void btn.offsetWidth; btn.classList.add("rc-pulse"); try{ sfx("good"); }catch(e){} } else { try{ sfx("tap"); }catch(e){} }
    rate(it, s); S.counts[s]++;
    if (s !== "got") S.missedList.push(it);
    setTimeout(function(){ btn.classList.remove("rc-chosen", "rc-pulse"); stopAudio(); S.i++; showItem(); }, reduced() ? 120 : 420);
  }
  function end(){
    S.phase = "end"; cleanup(); S.phase = "end";
    byId("g20item").hidden = true; byId("g20bar").style.width = "100%"; byId("g20count").textContent = "";
    var e = byId("g20end"); e.hidden = false; e.innerHTML = "";
    e.append(el("div", "rc-endhead", "🏁 " + T("end_head")));
    var row = el("div", "rc-endrow");
    [["got","rc-got"],["almost","rc-almost"],["missed","rc-missed"]].forEach(function(p){ var b = el("div", "rc-endc " + p[1]); b.append(el("b", "", String(S.counts[p[0]])), el("span", "", T("end_" + p[0]))); row.append(b); });
    e.append(row);
    if (S.missedList.length){
      e.append(el("div", "rc-endh", T("practise")));
      var ul = el("ul", "rc-endlist");
      S.missedList.slice(0, 8).forEach(function(x){ var li = el("li"); li.append(el("b", "", x.lat), el("span", "", prompt(x))); ul.append(li); });
      e.append(ul);
    } else e.append(el("div", "rc-allgood", T("nothing")));
    byId("g20done").textContent = S.mode === "review" ? T("rev_done") : T("go"); byId("g20again").textContent = T("again");
    setDock("end");
    try{ sfx("win"); }catch(e){}
    try{ if (window.HH_V70 && HH_V70._t && HH_V70._t.paintReviewCard) HH_V70._t.paintReviewCard(); }catch(e){}
  }
  function endContinue(){
    if (S.phase !== "end" && S.phase !== "intro") return;
    var inLesson = false; try{ inLesson = !!L; }catch(e){}
    if (S.mode === "review" || !inLesson){
      S.phase = "idle";
      if (S.mode === "review"){ try{ A.xp = (A.xp | 0) + 5; bumpStreak(); saveA(); }catch(e){} }
      try{ paintHome(); }catch(e){ try{ show("home"); }catch(x){} }
      return;
    }
    try{ L.said += S.said; }catch(e){}
    try{ if (window.HH62){ HH62.g = null; HH62.ended = true; } }catch(e){}
    S.phase = "idle";
    finish(modeName(S.mode) + "!", S.counts.got + " / " + S.items.length, "", "");
  }

  /* ---------- Now you can… (game 21) ---------- */
  function canFor(lid){
    var c = D.can[lid] || null, it = null;
    if (c && c.model) it = findItem(lid, c.model);
    if (!it){ var al = allItems(lid).filter(function(x){ return x.clip; }); it = al[0] || allItems(lid)[0] || null; }
    /* v81: three real sentences from the lesson that have a clip (the model line first) */
    var three = [], seen = {};
    var isSent = function(x){ return x && x.clip && /\s/.test(String(x.lat).trim()) && !/\//.test(x.lat); };
    if (isSent(it)){ three.push(it); seen[it.lat] = 1; }
    allItems(lid).forEach(function(x){ if (three.length < 3 && isSent(x) && !seen[x.lat] && x.lid !== "mix"){ seen[x.lat] = 1; three.push(x); } });
    if (three.length < 3) allItems(lid).forEach(function(x){ if (three.length < 3 && x && x.clip && !seen[x.lat]){ seen[x.lat] = 1; three.push(x); } });
    return { en:c ? c.en : "", es:c ? c.es : "", item:three[0] || it, three:three };
  }
  function mountCan(){
    if (byId("g21")) return;
    var sec = el("section"); sec.id = "g21"; sec.hidden = true; sec.className = "rc-sec rc-can";
    sec.innerHTML =
      '<div class="card rc-card rc-cancard">' +
        '<div class="rc-cantag" id="g21tag"></div><div class="rc-canicon" aria-hidden="true">🏁</div>' +
        '<h2 class="rc-canhead" id="g21head"></h2><p class="rc-canline" id="g21line"></p>' +
        '<div class="rc-model" id="g21model"><div class="rc-modelh" id="g21mh"></div>' +
          '<div class="rc-modelrow"><button class="rc-play" id="g21play" type="button" aria-label="Play">▶</button>' +
          '<div class="rc-modeltx"><div class="rc-lat" id="g21lat"></div><div class="rc-he" id="g21he" lang="he" dir="rtl"></div><div class="rc-modelen" id="g21en"></div></div></div></div>' +
        '<div class="rc-note" id="g21note" aria-live="polite"></div>' +
      '</div>' +
      '<div class="rc-dock"><button class="pill rc-share" id="g21share" type="button"></button><button class="btn" id="g21go" type="button"></button></div>';
    byId("play").append(sec);
    byId("g21play").addEventListener("click", function(){ var it = CAN.item; if (it && it.clip) play([it.clip], byId("g21play")); });
    byId("g21share").addEventListener("click", shareCan);
    byId("g21go").addEventListener("click", function(){
      try{ if (window.HH62){ HH62.g = null; HH62.ended = true; } }catch(e){}
      stopAudio(); var inL = false; try{ inL = !!L; }catch(e){}
      if (inL) finish(T("can_name"), "", "", ""); else { try{ paintHome(); }catch(e){} }
    });
  }
  var CAN = { lid:"", item:null, text:"" };
  function startCan(lid){
    mountCan();
    try{ if (window.HH62){ HH62.g = null; HH62.reset(); } }catch(e){}
    lid = lid || (typeof CUR === "string" ? CUR : "");
    var c = canFor(lid), es = lang() === "es"; CAN.lid = lid; CAN.item = c.item;
    show("g21"); byId("g21").hidden = false;
    var pb = byId("gPron"); if (pb) pb.hidden = true;
    var n = lessonN(lid); try{ if (window.HH_I18N && es) n = n.replace(/^LESSON /, "LECCIÓN "); }catch(e){}
    byId("g21tag").textContent = T("can_tag", { n:n });
    var line = es ? c.es : c.en;
    var m = /^(Now you can|Ahora puedes)\s+/.exec(line || "");
    byId("g21head").textContent = T("can_name"); byId("g21line").textContent = m ? line.slice(m[0].length) : (line || "");
    CAN.text = line || "";
    var it = c.item, box = byId("g21model");
    box.hidden = !it; byId("g21note").textContent = "";
    if (c.three && c.three.length){
      box.hidden = false; byId("g21mh").textContent = T("can_three");
      var row0 = box.querySelector(".rc-modelrow"); if (row0) row0.hidden = true;
      var list = byId("g21list"); if (!list){ list = el("div", "rc-canlist"); list.id = "g21list"; box.append(list); } list.innerHTML = "";
      c.three.forEach(function(x){
        var row = el("div", "rc-modelrow rc-canrow"), b = el("button", "rc-play", "▶"); b.type = "button"; b.setAttribute("aria-label", "Play");
        b.addEventListener("click", function(){ play([x.clip], b); });
        var tx = el("div", "rc-modeltx"); tx.append(el("div", "rc-lat", x.lat));
        if (x.he){ var h = el("div", "rc-he", x.he); h.setAttribute("lang", "he"); h.setAttribute("dir", "rtl"); tx.append(h); }
        tx.append(el("div", "rc-modelen", prompt(x)));
        row.append(b, tx); list.append(row);
      });
      CAN.item = c.three[0];
      setTimeout(function(){ if (!byId("g21").hidden) play([c.three[0].clip], list.querySelector(".rc-play")); }, 450);
    } else if (it){
      { var l0 = byId("g21list"); if (l0) l0.innerHTML = ""; var r0 = box.querySelector(".rc-modelrow"); if (r0) r0.hidden = false; }
      byId("g21mh").textContent = T("can_line");
      byId("g21lat").textContent = it.lat; byId("g21he").textContent = it.he || ""; byId("g21he").hidden = !it.he; byId("g21en").textContent = prompt(it);
      byId("g21play").hidden = !it.clip;
      if (it.clip) setTimeout(function(){ if (!byId("g21").hidden) play([it.clip], byId("g21play")); }, 450);
      else byId("g21note").textContent = T("no_clip");
    }
    byId("g21share").textContent = "↗ " + T("share"); byId("g21go").textContent = T("go");
    try{ sfx("win"); }catch(e){}
  }
  var APP_URL = "https://yagelkniz.github.io/HEBREW-HACK--MAP/app/";
  function shareCan(){
    var b = byId("g21share"); b.classList.add("rc-tapped"); setTimeout(function(){ b.classList.remove("rc-tapped"); }, 300);
    var it = CAN.item, txt = T("share_text", { can:CAN.text, lat:it ? it.lat : "" });
    if (!it) txt = CAN.text + " (HEBREW HACK)";
    var data = { title:"HEBREW HACK", text:txt, url:APP_URL };
    function copy(){
      var full = txt + " " + APP_URL;
      var done = function(){ byId("g21note").textContent = T("copied"); try{ toast(T("copied")); }catch(e){} };
      try{ if (navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(full).then(done, function(){ legacy(full); done(); }); return; } }catch(e){}
      legacy(full); done();
    }
    function legacy(t){ try{ var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove(); }catch(e){} }
    try{ if (navigator.share){ navigator.share(data).catch(function(err){ if (!err || err.name !== "AbortError") copy(); }); return; } }catch(e){}
    copy();
  }

  /* ---------- lesson parts + safe progress move (by part name) ---------- */
  var P_SAY = function(){ return { type:"game", sec:"Speak", g:20, rc:"say", key:"Say it first", icon:"⏳", name:"Say it first", sub:"Recall it before you hear it", xp:10,
    how:"You see the English. Say it in Hebrew before the ring closes. Then hear the model and rate yourself." }; };
  var P_WARM = function(){ return { type:"game", sec:"Warm-up", g:20, rc:"warm", key:"Warm-up", icon:"🔁", name:"Warm-up", sub:"2 minutes from earlier lessons", xp:5,
    how:"Six lines from earlier lessons. The ones you found hard come first." }; };
  var P_CAN = function(){ return { type:"game", sec:"Finish", g:21, rc:"can", key:"Now you can", icon:"🏁", name:"Now you can…", sub:"What you can say now", xp:5, how:"" }; };
  function addParts(){
    var ids = lessonIds();
    ids.forEach(function(id, n){
      var LS = LESSONS[id]; if (!LS || !LS.parts) return;
      var parts = LS.parts, oldKeys = parts.map(partKey), changed = false;
      if (!parts.some(function(p){ return p.key === "Say it first"; })){
        var sp = parts.findIndex(function(p){ return p.sec === "Speak"; });
        parts.splice(sp >= 0 ? sp : parts.length, 0, P_SAY()); changed = true;
      }
      if (n > 0 && !parts.some(function(p){ return p.key === "Warm-up"; })){ parts.splice(0, 0, P_WARM()); changed = true; }
      if (!parts.some(function(p){ return p.key === "Now you can"; })){ parts.push(P_CAN()); changed = true; }
      if (changed) migrate(id, oldKeys, parts);
    });
  }
  function migrate(id, oldKeys, parts){
    var st = A[id]; if (!st || st.mv72rc) return;
    st.mv72rc = 1;
    if (!((st.parts && st.parts.length) || st.pos > 0 || st.completed > 0)) return;
    var keys = parts.map(partKey);
    var mapI = function(i){ return keys.indexOf(oldKeys[i]); };
    st.parts = Array.from(new Set((st.parts || []).map(mapI).filter(function(k){ return k >= 0; }))).sort(function(a, b){ return a - b; });
    if (st.completed > 0){
      /* a finished lesson stays finished: the new parts count as done too */
      st.parts = keys.map(function(k, i){ return i; });
      st.pos = 0;
    } else {
      var pos = st.pos || 0;
      /* the same part as before; past the end stays past the end of the old parts */
      st.pos = pos >= oldKeys.length ? keys.indexOf(oldKeys[oldKeys.length - 1]) + 1 : Math.max(0, mapI(pos));
      if (st.pos >= keys.length){ var n = keys.findIndex(function(k, i){ return st.parts.indexOf(i) < 0; }); st.pos = n < 0 ? 0 : n; }
    }
    try{ st.v = st.v; localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
  }

  /* ---------- wiring ---------- */
  function register(){
    mount(); mountCan();
    try{ if (GAME_SECTIONS.indexOf("g20") < 0) GAME_SECTIONS.push("g20", "g21"); }catch(e){}
    starters[20] = function(){ var p = null; try{ p = L && LESSON[L.pos]; }catch(e){} start(p && p.rc === "warm" ? "warm" : "say", typeof CUR === "string" ? CUR : ""); };
    starters[21] = function(){ startCan(typeof CUR === "string" ? CUR : ""); };
    var _stop = stopGame; stopGame = function(){ cleanup(); return _stop.apply(this, arguments); };
    /* Now you can… opens straight away (no extra Go card) */
    var _rc = renderCard; renderCard = function(){
      var p = null; try{ p = LESSON[L.pos]; }catch(e){}
      if (p && p.g === 21){ try{ clearEmbed(); paintBar("lBar", "lCount"); }catch(e){} return launchGame(21); }
      return _rc.apply(this, arguments);
    };
    store();
    addParts();
    /* Doherty: every tap in these screens shows something within a frame */
    document.addEventListener("pointerdown", function(e){
      var b = e.target && e.target.closest && e.target.closest(".rc-sec button, .rc-sec .btn, .rc-sec .pill");
      if (!b || b.disabled) return; b.classList.add("rc-tapped"); setTimeout(function(){ b.classList.remove("rc-tapped"); }, 260);
    }, { passive:true });
  }
  register();
  window.HHRecall = {
    itemsFor:allItems, sayItems:sayItems, warmItems:warmItems, warmSources:warmSources, combosFor:combosFor, canFor:canFor,
    reviewQueue:reviewQueue, weakCount:weakCount, rate:rate, ratingOf:ratingOf,
    startReview:function(items){ start("review", "", items && items.length ? items : reviewQueue(8)); },
    start:start, startCan:startCan, state:function(){ return S; }, data:D
  };
})();
