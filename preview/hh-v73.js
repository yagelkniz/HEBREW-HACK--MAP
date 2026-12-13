/* HEBREW HACK v73 (draft): 1) Word key in every lesson that had none, 2) a second game (game 22, 6 mechanics) in 22 lessons,
   3) help pilot: a small "i" on every part of The Magic Four (HELP_PILOT_LESSONS) with a spoken / written tip.
   Loaded last, after hh-recall.js and hh-v73-data.js. Patch style: nothing is deleted; saved progress moves by part name (mv73).
   Copy rules (EN / ES): no fluency, guarantee, free, transliteration, yalla, KNIZ, check marks; ES no gratis, fluidez, garantía, transliteración. */
(function(){
  "use strict";
  var D = window.HH73_DATA; if (!D) return;
  var byId = function(i){ return document.getElementById(i); };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function shuffle(a){ a = a.slice(); for (var j = a.length - 1; j > 0; j--){ var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang()) || "en"; }catch(e){ return "en"; } }
  function reduced(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
  function nk(s){ return String(s || "").toLowerCase().replace(/[.,!?;:…"’']/g, "").replace(/\s+/g, " ").trim(); }
  function snd(n){ try{ sfx(n); }catch(e){} }

  var STR = {
    en:{
      wk_title:"Key words", wk_note:"Tap ▶ to hear it. Blue: a he-word or talking to a man. Pink: a she-word or talking to a woman. Gray m/f: the same for both.",
      wk_soon:"Some recordings are still on the way. Read those out loud.", wk_how:"Hear each word and phrase before you play.", wk_sub:"Tap to hear each word",
      start:"Start", go:"Continue", again:"Play again", next:"Next", round:"Round {i} / {n}", stage:"Stage {s}",
      lives_out:"Out of hearts. Play again to beat it, or continue.", time_up:"Time's up", right:"Right!", wrong:"Not quite.",
      score:"{n} / {t}", end_head:"Game done", end_miss:"To practise again", end_clean:"Nothing missed. Kol hakavod!",
      true_:"True", trap_:"Trap", is_true:"It's true.", is_trap:"It's a trap.",
      what_means:"What did it mean?", pick_form:"Tap the new sentence", say_it:"Now say it out loud.",
      chain_watch:"Remember the order", chain_tap:"Tap them in the same order", chain_left:"{n} to go",
      sprint_left:"{n} to go", sprint_streak:"Streak ×{n}", pairs_wave:"Wave {w} / 3", pairs_tap:"Tap a word, then its meaning",
      flash_ready:"Watch closely…", blink_how:"Watch it flash, then tap what it means."
    },
    es:{
      wk_title:"Palabras clave", wk_note:"Toca ▶ para escucharla. Azul: palabra masculina o le hablas a un hombre. Rosa: palabra femenina o le hablas a una mujer. Gris m/f: igual para los dos.",
      wk_soon:"Algunas grabaciones llegan pronto. Lee esas en voz alta.", wk_how:"Escucha cada palabra y frase antes de jugar.", wk_sub:"Toca para escuchar cada palabra",
      start:"Empezar", go:"Continuar", again:"Jugar otra vez", next:"Siguiente", round:"Ronda {i} / {n}", stage:"Etapa {s}",
      lives_out:"Sin corazones. Juega otra vez para superarlo, o continúa.", time_up:"Se acabó el tiempo", right:"¡Bien!", wrong:"Casi.",
      score:"{n} / {t}", end_head:"Juego terminado", end_miss:"Para practicar otra vez", end_clean:"Nada fallado. ¡Kol hakavod!",
      true_:"Verdad", trap_:"Trampa", is_true:"Es verdad.", is_trap:"Es una trampa.",
      what_means:"¿Qué significaba?", pick_form:"Toca la nueva frase", say_it:"Ahora dila en voz alta.",
      chain_watch:"Recuerda el orden", chain_tap:"Tócalas en el mismo orden", chain_left:"Faltan {n}",
      sprint_left:"Faltan {n}", sprint_streak:"Racha ×{n}", pairs_wave:"Oleada {w} / 3", pairs_tap:"Toca una palabra y luego su significado",
      flash_ready:"Mira bien…", blink_how:"Mírala aparecer y toca lo que significa."
    }
  };
  function T(k, v){ var s = (STR[lang()] || STR.en)[k]; if (s == null) s = STR.en[k]; if (s == null) return k; if (v) s = s.replace(/\{(\w+)\}/g, function(_, n){ return v[n] != null ? v[n] : ""; }); return s; }
  function gname(G){ try{ return (window.HH_I18N && HH_I18N.tx) ? HH_I18N.tx(G.name) : G.name; }catch(e){ return G.name; } }
  function mean(c){ return lang() === "es" ? (c.es || c.en) : c.en; }

  /* the six mechanics: card copy (EN / ES via hh-i18n TXT too) */
  var MECH = {
    blink:{ sub:"Flash reading", how:"A Hebrew line flashes for a moment. Catch it and tap what it means. The flash gets shorter.",
      es_sub:"Lectura relámpago", es_how:"Una frase en hebreo aparece un momento. Atrápala y toca lo que significa. Cada vez dura menos.",
      steps:["A line flashes, then hides.","Tap what it meant.","Three hearts. The flash gets faster."],
      es_steps:["Una frase aparece y se esconde.","Toca lo que significaba.","Tres corazones. Cada vez más rápido."], trains:"reading a line in a flash" },
    pairs:{ sub:"Match them against the clock", how:"Three waves of pairs. Tap a Hebrew word, then its meaning, before the clock runs out.",
      es_sub:"Empareja contra el reloj", es_how:"Tres oleadas de parejas. Toca una palabra en hebreo y luego su significado antes de que se acabe el tiempo.",
      steps:["Tap a Hebrew word.","Tap its meaning.","Each wave has less time. A wrong pair costs 3 seconds."],
      es_steps:["Toca una palabra en hebreo.","Toca su significado.","Cada oleada tiene menos tiempo. Un error cuesta 3 segundos."], trains:"matching words fast" },
    trap:{ sub:"Spot the wrong meaning", how:"Each card has Hebrew and a meaning. Is it true, or a trap? Watch the small words and the endings.",
      es_sub:"Encuentra el significado falso", es_how:"Cada tarjeta tiene hebreo y un significado. ¿Es verdad o una trampa? Fíjate en las palabras pequeñas y las terminaciones.",
      steps:["Read the Hebrew and the meaning.","Tap True or Trap.","Three hearts. Later cards have a clock."],
      es_steps:["Lee el hebreo y el significado.","Toca Verdad o Trampa.","Tres corazones. Las últimas tarjetas tienen reloj."], trains:"spotting what is wrong" },
    flip:{ sub:"Change who it's about", how:"You see a sentence and who it is for now. Tap the new sentence with the right endings.",
      es_sub:"Cambia de quién se habla", es_how:"Ves una frase y para quién es ahora. Toca la nueva frase con las terminaciones correctas.",
      steps:["Read the sentence.","See who it is for now.","Tap the new sentence. Three hearts, and a clock later on."],
      es_steps:["Lee la frase.","Mira para quién es ahora.","Toca la nueva frase. Tres corazones y luego reloj."], trains:"changing the ending for a man, a woman or a group" },
    chain:{ sub:"Remember the order", how:"A row of meanings shows for a moment. Tap the Hebrew words in the same order. The row gets longer.",
      es_sub:"Recuerda el orden", es_how:"Una fila de significados aparece un momento. Toca las palabras en hebreo en el mismo orden. La fila crece.",
      steps:["Look at the row of meanings.","It hides.","Tap the Hebrew in the same order. Three hearts."],
      es_steps:["Mira la fila de significados.","Se esconde.","Toca el hebreo en el mismo orden. Tres corazones."], trains:"holding words in memory, in order" },
    sprint:{ sub:"12 right before the clock stops", how:"See the meaning, tap the Hebrew. Get 12 right before the clock runs out. A wrong tap costs 4 seconds.",
      es_sub:"12 aciertos antes de que pare el reloj", es_how:"Ves el significado y tocas el hebreo. Logra 12 aciertos antes de que se acabe el tiempo. Un error cuesta 4 segundos.",
      steps:["See the meaning.","Tap the Hebrew.","12 right to win. Three in a row builds a streak."],
      es_steps:["Ves el significado.","Toca el hebreo.","12 aciertos para ganar. Tres seguidos hacen racha."], trains:"finding the Hebrew fast" }
  };
  window.HH73_MECH = MECH;

  /* ---------- clips ---------- */
  function play(f, btn){ if (!f) return; try{ if (window.HH_SBD && HH_SBD.playFiles) HH_SBD.playFiles([f], btn); else if (typeof hh40Play === "function") hh40Play(f, btn); }catch(e){} }
  /* audio-after-answer (Eli): SWITCH IT / WHO'S DOING IT? (flip), TRUE OR TRAP (trap) and MEMORY CHAIN play the correct
     sentence only AFTER the learner answers, when the feedback is revealed. Never before. Missing clip = silence. */
  var FILE_OK = {};
  function slug(lat){ return String(lat || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9?]+/g, "-").replace(/\?/g, "_q").replace(/^-+|-+$/g, ""); }
  function fileClip(lat){
    var base = slug(lat); if (!base) return "";
    var names = [base + ".mp3", base.replace(/_q$/, "") + ".mp3", "kw-" + base + ".mp3"];
    var known = (typeof HH_AUDIO_FILES !== "undefined" && HH_AUDIO_FILES && HH_AUDIO_FILES.length > 50) ? HH_AUDIO_FILES : null;
    for (var i = 0; i < names.length; i++){
      var f = names[i];
      if (known){ if (known.indexOf(f) >= 0) return f; continue; }   /* the audio list is the truth: no probing, so no 404s */
      if (FILE_OK[f] === undefined){
        FILE_OK[f] = false;
        (function(f){ try{ fetch("audio/" + f, { method:"HEAD" }).then(function(r){ FILE_OK[f] = !!(r && r.ok); }).catch(function(){}); }catch(e){} })(f);
      }
      if (FILE_OK[f]) return f;
    }
    return "";
  }
  /* trap cards have no clip field. A TRUE card plays its own sentence. A TRAP whose Hebrew is wrong plays the corrected
     form (the clip that exists for it); a TRAP whose Hebrew is right but whose translation is wrong plays its own sentence. */
  var TRAP_FIX = {
    "zot ha-kafe sheli": "ze ha-kafe sheli",          /* l1_9 */
    "ze ha-glida shelakh": "zot ha-glida shelakh?",
    "ze ha-kafe shelkha": "ze ha-kafe shelakh?",
    "zot ha-pitsa shelakh": "zot ha-pitsa shelkha?",
    "ze kafe": "ze ha-kafe",
    "ani holekh ba-bayit": "ani holekh habayta",      /* l2_4 */
    "eifo at holekhet": "le-an at holekhet?",
    "hi holekh habayta": "hi holekhet habayta",
    "ani holekhet habayta": "ani holekh habayta",
    "ata pnuya": "ata panuy?",                        /* l3_7 */
    "bo nipagesh": "boi nipagesh",
    "shlakh li hodaa": "shilkhi li hodaa",
    "noa holekh levaker be-eilat": "noa holekhet levaker be-eilat",   /* l3_8 */
    "hem holkhot linsoa": "hem holkhim linsoa"
  };
  function trapClip(card){
    try{
      if (card.clip) return card.clip;
      var fix = !card.ok && TRAP_FIX[nk(card.lat)];
      return clipFor(fix || card.lat);
    }catch(e){ return ""; }
  }
  function preloadClips(G){
    try{ var xs = [];
      (G.trap || []).forEach(function(c){ xs.push(c.lat); var f = TRAP_FIX[nk(c.lat)]; if (f) xs.push(f); });
      ((G.flip && G.flip.rounds) || []).forEach(function(r){ xs.push(r.ans); });
      (G.chain || []).forEach(function(c){ xs.push(c.lat); });
      xs.forEach(function(x){ if (!clipFor(x)) fileClip(x); });
    }catch(e){}
  }
  function clipFor(lat, own){
    if (own) return own;
    try{ var k = nk(lat); if (!k) return "";
      var pools = [(S.G && S.G.cards) || []];
      try{ for (var g in D.games) if (D.games[g] !== S.G && D.games[g].cards) pools.push(D.games[g].cards); }catch(e){}
      try{ for (var w in D.wk) if (D.wk[w] && D.wk[w].length) pools.push(D.wk[w]); }catch(e){}
      for (var j = 0; j < pools.length; j++) for (var i = 0; i < pools[j].length; i++) if (pools[j][i].clip && nk(pools[j][i].lat) === k) return pools[j][i].clip;
      /* not in the data: look the clip up by its file name (e.g. be-Eilat -> be-eilat.mp3); a missing file stays silent */
      var byName = fileClip(lat); if (byName) return byName;
    }catch(e){}
    return "";
  }
  function playAfter(list){
    try{ list = (list || []).filter(Boolean); if (!list.length) return;
      if (window.HH64 && HH64.playSeq) HH64.playSeq(list); else play(list[0]); }catch(e){}
  }
  function stopAudio(){ try{ if (window.HH_SBD) HH_SBD.stopAudio(); }catch(e){} try{ hh40Stop(); }catch(e){} }

  /* ================= 1) Word key ================= */
  var TAG = { m:["m","m"], f:["f","f"], u:["u","m/f"], pl:["u","pl"] };
  function wkBox(lid){
    var list = D.wk[lid] || [], es = lang() === "es";
    var b = el("div", "hh40-box hh73-wk"); b.setAttribute("data-lid", lid);
    b.append(el("div", "hh73-h3", T("wk_title")), el("div", "hh73-note", T("wk_note")));
    var tl = el("div", "hh40-tools"); try{ tl.append(hh40HeToggle()); }catch(e){} b.append(tl);
    var noClip = 0;
    list.forEach(function(x){
      var r = hh40Row({ tr:x.lat, en:x.en, he:x.he, f:x.clip || "", mf:x.g === "mf" });
      var en = r.querySelector(".hh40-en"); if (en){ en.textContent = es ? x.es : x.en; en.setAttribute("data-hh-skip", "1"); }
      if (TAG[x.g]){ var lat = r.querySelector(".hh40-lat"); var t = el("i", "hh73-tag " + TAG[x.g][0], TAG[x.g][1]); if (lat) lat.append(" ", t); }
      r.classList.add("hh73-row"); if (x.g) r.setAttribute("data-g", x.g);
      if (!x.clip){ noClip++; r.classList.add("hh73-noclip"); }
      b.append(r);
    });
    if (noClip) b.append(el("div", "hh73-note hh73-soon", T("wk_soon")));
    return b;
  }
  var _food = window.hh40Food;
  window.hh40Food = function(body, p){
    if (p && typeof p.list === "string" && p.list.indexOf("v73:") === 0){ body.append(wkBox(p.list.slice(4))); return; }
    return _food.apply(this, arguments);
  };
  try{ if (window.HH_I18N && HH_I18N.on) HH_I18N.on(function(){ var b = document.querySelector("#pBody .hh73-wk"); if (b){ var nb = wkBox(b.getAttribute("data-lid")); b.replaceWith(nb); try{ hh40ApplyHe(); }catch(e){} } }); }catch(e){}

  /* ================= 2) game 22 ================= */
  var S = { lid:"", G:null, mech:"", rounds:[], i:0, lives:3, ok:0, total:0, miss:[], phase:"idle", t0:0, tLeft:0, tMax:0, tick:0, to:0, lock:false };
  function clearT(){ clearInterval(S.tick); clearTimeout(S.to); S.tick = 0; S.to = 0; }
  function mount(){
    if (byId("g22")) return;
    var sec = el("section", "rc-sec hg-sec"); sec.id = "g22"; sec.hidden = true;
    sec.innerHTML =
      '<div class="top"><div class="bar"><i id="g22bar"></i></div><div class="count" id="g22count"></div></div>' +
      '<div class="card rc-card hg-card" id="g22card">' +
        '<div class="rc-head"><span class="rc-stage" id="g22stage"></span><span class="hg-lives" id="g22lives" aria-label="hearts"></span></div>' +
        '<div class="hg-timer" id="g22timer" hidden><i id="g22tfill"></i></div>' +
        '<div class="rc-intro" id="g22intro"></div>' +
        '<div class="hg-play" id="g22play" hidden></div>' +
        '<div class="rc-end" id="g22end" hidden></div>' +
      '</div>' +
      '<div class="rc-dock" id="g22dock">' +
        '<div class="hg-tf" id="g22tf" hidden><button class="hg-big hg-true" id="g22true" type="button"></button><button class="hg-big hg-trap" id="g22trap" type="button"></button></div>' +
        '<button class="btn" id="g22start" type="button"></button>' +
        '<button class="btn" id="g22next" type="button" hidden></button>' +
        '<button class="btn" id="g22done" type="button" hidden></button>' +
        '<button class="pill rc-again" id="g22again" type="button" hidden></button>' +
      '</div>';
    byId("play").append(sec);
    byId("g22start").addEventListener("click", function(){ if (S.phase !== "intro") return; snd("tap"); S.i = 0; nextRound(); });
    byId("g22next").addEventListener("click", function(){ if (S.phase !== "fb") return; S.i++; nextRound(); });
    byId("g22done").addEventListener("click", endContinue);
    byId("g22again").addEventListener("click", function(){ start(S.lid); });
    byId("g22true").addEventListener("click", function(){ trapAnswer(true); });
    byId("g22trap").addEventListener("click", function(){ trapAnswer(false); });
    setInterval(function(){ if (sec.hidden && S.phase !== "idle"){ clearT(); S.sprintOn = false; S.phase = "idle"; } }, 500);
  }
  function dock(w){ ["start","next","done","again"].forEach(function(k){ byId("g22" + k).hidden = w.indexOf(k) < 0; }); byId("g22tf").hidden = w.indexOf("tf") < 0; }
  function paintLives(){ var l = byId("g22lives"); if (S.mech === "pairs" || S.mech === "sprint"){ l.textContent = ""; return; } l.textContent = "❤".repeat(Math.max(0, S.lives)) + "♡".repeat(Math.max(0, 3 - S.lives)); }
  function bar(){ byId("g22bar").style.width = Math.min(100, S.i / S.total * 100) + "%"; byId("g22count").textContent = Math.min(S.i + 1, S.total) + " / " + S.total; }
  function stageOf(i){ return i < S.total / 3 ? 1 : i < S.total * 2 / 3 ? 2 : 3; }
  /* round timer: secs, onEnd */
  function timer(secs, onEnd){
    clearT(); var box = byId("g22timer"), fill = byId("g22tfill");
    if (!secs){ box.hidden = true; return; }
    box.hidden = false; S.tMax = secs * 1000; S.tLeft = S.tMax; var last = Date.now();
    fill.style.width = "100%"; fill.classList.remove("low");
    S.tick = setInterval(function(){ var now = Date.now(); S.tLeft -= now - last; last = now;
      var f = Math.max(0, S.tLeft / S.tMax); fill.style.width = (f * 100) + "%"; fill.classList.toggle("low", f < .3);
      if (S.tLeft <= 0){ clearT(); onEnd(); } }, 100);
  }
  function addTime(ms){ S.tLeft = Math.max(0, Math.min(S.tMax, S.tLeft + ms)); }

  /* distractors: same-lesson cards, the closest first (gender twins, shared words, same start) */
  function sim(a, b){
    var A = nk(a).split(" "), B = nk(b).split(" "), s = 0;
    A.forEach(function(w){ if (B.indexOf(w) >= 0) s += 2; });
    if (nk(a).slice(0, 3) === nk(b).slice(0, 3)) s += 1;
    if (Math.abs(A.length - B.length) <= 1) s += 1;
    return s;
  }
  function pickWrong(card, pool, n, key, hard){
    var seen = {}; seen[nk(key(card))] = 1;
    var c = pool.filter(function(x){ var k = nk(key(x)); if (seen[k] || nk(x.lat) === nk(card.lat)) return false; seen[k] = 1; return true; });
    c = shuffle(c);
    if (hard) c.sort(function(x, y){ return sim(y.lat, card.lat) + sim(key(y), key(card)) - sim(x.lat, card.lat) - sim(key(x), key(card)); });
    return c.slice(0, n);
  }
  function optButtons(box, opts, correct, onPick, cls){
    var wrap = el("div", "hg-opts " + (cls || "")); box.append(wrap);
    opts.forEach(function(o){ var b = el("button", "hg-opt", o.label); b.type = "button"; b.setAttribute("data-ok", o.ok ? "1" : "0");
      b.addEventListener("click", function(){ if (S.lock) return; onPick(o, b, wrap); }); wrap.append(b); });
    return wrap;
  }
  function markOpts(wrap, chosen){ [].forEach.call(wrap.querySelectorAll(".hg-opt"), function(b){ b.disabled = true; if (b.getAttribute("data-ok") === "1") b.classList.add("ok"); else if (b === chosen) b.classList.add("bad"); }); }
  function note(box, ok, txt){ var n = el("div", "rc-note hg-fb " + (ok ? "good" : "bad"), txt); n.setAttribute("aria-live", "polite"); box.append(n); return n; }
  function pulse(e){ if (!e || reduced()) return; e.classList.remove("rc-pulse"); void e.offsetWidth; e.classList.add("rc-pulse"); }
  function result(ok, card, why){
    if (ok){ S.ok++; snd("good"); } else { S.lives--; snd("soft"); if (card) S.miss.push(card); }
    paintLives();
  }
  function afterAnswer(ok, auto){
    S.phase = "fb"; S.lock = true; clearT();
    if (S.lives <= 0 && S.mech !== "pairs" && S.mech !== "sprint") { return setTimeout(function(){ end(true); }, 900); }
    if (ok && auto){ S.to = setTimeout(function(){ if (S.phase === "fb"){ S.i++; nextRound(); } }, reduced() ? 700 : 1000); dock([]); }
    else { byId("g22next").textContent = S.i + 1 >= S.total ? T("go") : T("next"); dock(["next"]); }
  }

  function start(lid){
    mount(); stopAudio(); clearT();
    try{ if (window.HH62){ HH62.g = null; HH62.reset(); } }catch(e){}
    var G = D.games[lid]; if (!G) return;
    S.sprintOn = false; S.lid = lid; S.G = G; S.mech = G.mech; S.i = 0; S.lives = 3; S.ok = 0; S.miss = []; S.lock = false; S.streak = 0; preloadClips(G);
    S.rounds = build(G); S.total = S.rounds.length;
    show("g22"); byId("g22").hidden = false; var pb = byId("gPron"); if (pb) pb.hidden = true;
    var M = MECH[G.mech], es = lang() === "es";
    byId("g22stage").textContent = G.icon + " " + gname(G); paintLives();
    byId("g22timer").hidden = true; byId("g22play").hidden = true; byId("g22end").hidden = true;
    byId("g22bar").style.width = "0%"; byId("g22count").textContent = "";
    var box = byId("g22intro"); box.hidden = false; box.innerHTML = "";
    box.append(el("div", "rc-gicon", G.icon), el("h2", "rc-gname", gname(G)), el("p", "rc-theme", es ? M.es_how : M.how));
    var ol = el("ol", "rc-steps"); (es ? M.es_steps : M.steps).forEach(function(s, i){ var li = el("li", "", s); li.dataset.n = i + 1; ol.append(li); }); box.append(ol);
    byId("g22start").textContent = T("start"); dock(["start"]);
    S.phase = "intro";
  }
  /* rounds for each mechanic, new random order every play, easy -> hard */
  function build(G){
    var cards = G.cards.filter(function(c){ return c.lat && c.en; });
    var short = cards.filter(function(c){ return c.lat.split(" ").length <= 3; }), long = cards.filter(function(c){ return c.lat.split(" ").length > 3; });
    var ordered = shuffle(short).concat(shuffle(long));
    if (G.mech === "blink" || G.mech === "sprint"){
      var r = []; while (r.length < 12){ r = r.concat(ordered); } r = r.slice(0, 12);
      /* thirds: shuffle inside each third so the order differs, longer lines stay late */
      return shuffle(r.slice(0, 4)).concat(shuffle(r.slice(4, 8)), shuffle(r.slice(8, 12)));
    }
    if (G.mech === "pairs"){
      var u = [], seenM = {}; ordered.forEach(function(c){ var k = nk(c.en); if (!seenM[k]){ seenM[k] = 1; u.push(c); } });
      while (u.length < 12) u = u.concat(u);
      return [u.slice(0, 4), u.slice(4, 8), u.slice(8, 12)];
    }
    if (G.mech === "trap"){ var t = G.trap.slice(); return shuffle(t.slice(0, 4)).concat(shuffle(t.slice(4, 8)), shuffle(t.slice(8))); }
    if (G.mech === "flip"){ var f = G.flip.rounds.slice(); return shuffle(f.slice(0, 4)).concat(shuffle(f.slice(4, 8)), shuffle(f.slice(8))); }
    if (G.mech === "chain"){ var L = [2,2,3,3,3,4,4,4,5,5]; return L.map(function(n){ return shuffle(G.chain).slice(0, Math.min(n, G.chain.length)); }); }
    return [];
  }
  function nextRound(){
    S.lock = false; clearT(); stopAudio();
    if (S.mech === "sprint") return sprintNext();
    if (S.i >= S.total) return end(false);
    S.phase = "play"; bar();
    byId("g22intro").hidden = true; byId("g22end").hidden = true;
    var box = byId("g22play"); box.hidden = false; box.innerHTML = "";
    box.append(el("div", "hg-stage", T("stage", { s:stageOf(S.i) }) + " · " + T("round", { i:S.i + 1, n:S.total })));
    dock([]);
    ({ blink:blinkRound, pairs:pairsRound, trap:trapRound, flip:flipRound, chain:chainRound })[S.mech](box, S.rounds[S.i]);
  }

  /* --- BLINK --- */
  function blinkRound(box, card){
    var st = stageOf(S.i), flash = [2000, 1400, 900][st - 1];
    var f = el("div", "hg-flash", card.lat); f.setAttribute("aria-live", "polite"); box.append(el("p", "rc-q", T("flash_ready")), f);
    if (card.clip) play(card.clip);
    S.to = setTimeout(function(){
      f.classList.add("gone"); f.textContent = "?"; box.querySelector(".rc-q").textContent = T("what_means");
      var wrong = pickWrong(card, S.G.cards, st === 1 ? 2 : 3, mean, st > 1);
      var opts = shuffle([{ label:mean(card), ok:true }].concat(wrong.map(function(w){ return { label:mean(w), ok:false }; })));
      var wrap = optButtons(box, opts, card, function(o, b, w){ answer(o.ok, b, w); });
      if (st === 3) timer(6, function(){ answer(false, null, wrap, true); });
      function answer(ok, b, w, late){
        if (S.lock) return; S.lock = true; markOpts(w, b); f.classList.remove("gone"); f.textContent = card.lat; f.classList.add("back");
        result(ok, card); note(box, ok, (late ? T("time_up") + ". " : ok ? T("right") + " " : T("wrong") + " ") + card.lat + " = " + mean(card)); pulse(f);
        if (card.clip) play(card.clip);
        afterAnswer(ok, true);
      }
    }, reduced() ? flash + 400 : flash);
  }

  /* --- PAIRS --- */
  function pairsRound(box, wave){
    var w = S.i + 1, secs = [40, 32, 25][S.i] || 25, left = el("div", "hg-col"), right = el("div", "hg-col"), done = 0, sel = null;
    byId("g22count").textContent = T("pairs_wave", { w:w });
    box.querySelector(".hg-stage").textContent = T("pairs_wave", { w:w }) + " · " + T("pairs_tap");
    var grid = el("div", "hg-grid"); grid.append(left, right); box.append(grid);
    function tile(col, c, side){ var b = el("button", "hg-tile " + side, side === "l" ? c.lat : mean(c)); b.type = "button"; b._c = c; b._side = side;
      b.addEventListener("click", function(){ tap(b); }); col.append(b); }
    shuffle(wave).forEach(function(c){ tile(left, c, "l"); }); shuffle(wave).forEach(function(c){ tile(right, c, "r"); });
    function tap(b){
      if (S.lock || b.disabled) return; snd("tap");
      if (!sel || sel._side === b._side){ if (sel) sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
      var a = sel; sel = null; a.classList.remove("sel");
      if (a._c === b._c){ a.disabled = b.disabled = true; a.classList.add("ok"); b.classList.add("ok"); done++; S.ok++; snd("good"); if (a._c.clip) play(a._c.clip);
        if (done >= wave.length){ clearT(); S.lock = true; note(box, true, T("right")); afterAnswer(true, true); } }
      else { a.classList.add("bad"); b.classList.add("bad"); snd("soft"); addTime(-3000); setTimeout(function(){ a.classList.remove("bad"); b.classList.remove("bad"); }, 450);
        /* feedback-fix: say which meaning goes with the Hebrew tile that was tapped */
        (function(){ var L0 = a._side === "l" ? a : b, R0 = a._side === "r" ? a : b, c0 = L0._c, es = lang() === "es";
          var mate = [].slice.call(grid.querySelectorAll(".hg-tile.r")).filter(function(t){ return t._c === c0; })[0];
          if (mate){ mate.classList.remove("hhfb-ok"); void mate.offsetWidth; mate.classList.add("hhfb-ok"); setTimeout(function(){ mate.classList.remove("hhfb-ok"); }, 2600); }
          var old = box.querySelector(".hhfb-pair"); if (old) old.remove();
          var nt = el("div", "hg-fb bad hhfb-pair", (es ? "Casi. " : "Not quite. ") + c0.lat + " = " + mean(c0) + (R0._c && R0._c !== c0 ? (es ? " (no " : " (not ") + mean(R0._c) + ")" : ""));
          nt.setAttribute("aria-live", "polite"); box.append(nt); setTimeout(function(){ if (nt.parentNode) nt.remove(); }, 3200); })();
        if (S.miss.indexOf(a._c) < 0) S.miss.push(a._side === "l" ? a._c : b._c); }
    }
    timer(secs, function(){ S.lock = true; [].forEach.call(grid.querySelectorAll(".hg-tile.l:not(:disabled)"), function(t){ if (S.miss.indexOf(t._c) < 0) S.miss.push(t._c); });
      note(box, false, T("time_up")); afterAnswer(false, false); });
  }

  /* --- TRUE OR TRAP --- */
  var TR = null;
  function trapRound(box, card){
    var st = stageOf(S.i);
    var c = el("div", "hg-tcard"); c.append(el("div", "hg-lat", card.lat), el("div", "hg-eq", "="), el("div", "hg-mean", lang() === "es" ? card.es : card.en)); box.append(c);
    byId("g22true").textContent = T("true_"); byId("g22trap").textContent = T("trap_");
    [byId("g22true"), byId("g22trap")].forEach(function(b){ b.disabled = false; b.classList.remove("ok", "bad"); });
    TR = { box:box, card:card }; dock(["tf"]);
    if (st > 1) timer(st === 2 ? 8 : 6, function(){ trapAnswer(null); });
  }
  function trapAnswer(said){
    if (!TR || S.lock || S.phase !== "play" || S.mech !== "trap") return; S.lock = true; clearT();
    var card = TR.card, ok = said === card.ok, es = lang() === "es";
    var bt = byId("g22true"), bp = byId("g22trap"); bt.disabled = bp.disabled = true; (card.ok ? bt : bp).classList.add("ok"); if (said !== null && !ok) (said ? bt : bp).classList.add("bad");
    result(ok, card.ok ? { lat:card.lat, en:card.en, es:card.es } : { lat:card.lat, en:"Trap: " + card.en + " · " + card.why, es:"Trampa: " + card.es + " · " + card.whyEs });
    var msg = (said === null ? T("time_up") + ". " : ok ? T("right") + " " : T("wrong") + " ") + (card.ok ? T("is_true") : T("is_trap") + " " + (es ? card.whyEs : card.why));
    note(TR.box, ok, msg); playAfter([trapClip(card)]); afterAnswer(ok, card.ok && ok);
    if (!byId("g22next").hidden) byId("g22tf").hidden = true;
  }

  /* --- SWITCH IT (flip) --- */
  function tokens(s){ return String(s).split(" "); }
  function splitTok(t){ var m = t.match(/^(.*-)?([^.,!?;:]+)([.,!?;:]*)$/); return m ? { pre:m[1] || "", core:m[2], post:m[3] || "" } : { pre:"", core:t, post:"" }; }
  function capLike(src, w){ return src.charAt(0) === src.charAt(0).toUpperCase() && /[A-Za-z]/.test(src.charAt(0)) ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
  function setOf(sets, w){ var l = w.toLowerCase(); for (var i = 0; i < sets.length; i++) if (sets[i].indexOf(l) >= 0) return sets[i]; return null; }
  function variants(r, sets){
    var A = tokens(r.ans), out = {}, src = tokens(r.src), srcForms = {};
    src.forEach(function(t){ var p = splitTok(t), s = setOf(sets, p.core); if (s) srcForms[sets.indexOf(s)] = (srcForms[sets.indexOf(s)] || []).concat(p.core.toLowerCase()); });
    var keep = [];
    /* the "forgot to change it" sentence: answer with the source's forms back in */
    var used = {}, back = A.map(function(t){ var p = splitTok(t), s = setOf(sets, p.core); if (!s) return t; var k = sets.indexOf(s), list = srcForms[k] || [], u = used[k] | 0; used[k] = u + 1; var w = list[u] || list[0]; return w ? p.pre + capLike(p.pre ? "x" : p.core, w) + p.post : t; }).join(" ");
    if (back !== r.ans) keep.push(back);
    A.forEach(function(t, i){ var p = splitTok(t), s = setOf(sets, p.core); if (!s) return;
      s.forEach(function(w){ if (w === p.core.toLowerCase()) return; var B = A.slice(); B[i] = p.pre + capLike(p.pre ? "x" : p.core, w) + p.post; out[B.join(" ")] = 1; }); });
    var rest = shuffle(Object.keys(out).filter(function(v){ return v !== r.ans && keep.indexOf(v) < 0; }));
    return keep.concat(rest);
  }
  function flipRound(box, r){
    var st = stageOf(S.i), cue = D.cues[r.cue] || { en:r.cue, es:r.cue, g:"u" }, es = lang() === "es";
    var srcBox = el("div", "hg-src"); srcBox.append(el("div", "hg-lat", r.src)); box.append(srcBox);
    var chip = el("div", "hg-cue " + (cue.g === "pl" ? "u" : cue.g), "➜ " + (es ? cue.es : cue.en)); if (cue.g === "u" || cue.g === "pl") chip.append(el("i", "rc-mf", cue.g === "pl" ? "pl" : "m/f"));
    box.append(chip, el("p", "rc-q", T("pick_form")));
    var wr = variants(r, S.G.flip.sets);
    if (wr.length < 3){ S.G.flip.rounds.forEach(function(x){ [x.src, x.ans].forEach(function(s){ if (s !== r.ans && wr.indexOf(s) < 0 && sim(s, r.ans) > 1) wr.push(s); }); }); }
    wr = wr.slice(0, st === 1 ? 2 : 3);
    var opts = shuffle([{ label:r.ans, ok:true }].concat(wr.map(function(w){ return { label:w, ok:false }; })));
    var wrap = optButtons(box, opts, r, function(o, b, w){ answer(o.ok, b, w); }, "hg-long");
    if (st > 1) timer(st === 2 ? 12 : 9, function(){ answer(false, null, wrap, true); });
    function answer(ok, b, w, late){
      if (S.lock) return; S.lock = true; markOpts(w, b);
      result(ok, { lat:r.ans, en:(es ? cue.es : cue.en), es:cue.es });
      note(box, ok, (late ? T("time_up") + ". " : ok ? T("right") + " " : T("wrong") + " ") + r.ans + " " + T("say_it"));
      playAfter([clipFor(r.ans, r.clip)]);
      afterAnswer(ok, false);
    }
  }

  /* --- MEMORY CHAIN --- */
  function chainRound(box, seq){
    var st = stageOf(S.i), per = [1300, 1100, 900][st - 1], es = lang() === "es";
    box.append(el("p", "rc-q", T("chain_watch")));
    var row = el("div", "hg-chain"); seq.forEach(function(c, k){ var s = el("span", "hg-link", (k + 1) + ". " + (es ? c.es : c.en)); row.append(s); }); box.append(row);
    var slots = el("div", "hg-slots"); box.append(slots);
    S.to = setTimeout(function(){
      row.classList.add("hid"); [].forEach.call(row.children, function(s){ s.textContent = "•••"; });
      box.querySelector(".rc-q").textContent = T("chain_tap");
      var extra = shuffle(S.G.chain.filter(function(c){ return seq.indexOf(c) < 0; })).slice(0, st === 1 ? 2 : 3);
      var bank = el("div", "hg-bank"), got = 0; box.append(bank);
      shuffle(seq.concat(extra)).forEach(function(c){ var b = el("button", "hg-opt hg-chip", c.lat); b.type = "button";
        b.addEventListener("click", function(){ if (S.lock || b.disabled) return;
          if (c === seq[got]){ b.disabled = true; b.classList.add("ok"); slots.append(el("span", "hg-slot ok", c.lat)); got++; snd("tap");
            if (got >= seq.length){ S.lock = true; result(true); note(box, true, T("right")); playAfter(seq.map(function(x){ return clipFor(x.lat, x.clip); })); afterAnswer(true, true); } }
          else { S.lock = true; b.classList.add("bad"); seq.forEach(function(x){ S.miss.indexOf(x) < 0 && S.miss.push(x); }); result(false);
            row.classList.remove("hid"); seq.forEach(function(x, k){ row.children[k].textContent = (k + 1) + ". " + (es ? x.es : x.en) + " = " + x.lat; });
            note(box, false, T("wrong") + " " + seq.map(function(x){ return x.lat; }).join(" → ")); playAfter(seq.map(function(x){ return clipFor(x.lat, x.clip); })); afterAnswer(false, false); } });
        bank.append(b); });
    }, (reduced() ? 600 : 0) + per * seq.length + 700);
  }

  /* --- SPRINT --- */
  function sprintNext(){
    S.phase = "play"; byId("g22intro").hidden = true; byId("g22end").hidden = true;
    if (S.i === 0 && !S.sprintOn){ S.sprintOn = true; S.ans = 0; S.k = 0; timer(75, function(){ S.sprintOn = false; end(false, true); }); }
    if (S.ok >= 12){ S.sprintOn = false; clearT(); return end(false); }
    var card = S.rounds[S.k % S.rounds.length]; S.k++;
    var box = byId("g22play"); box.hidden = false; box.innerHTML = "";
    byId("g22bar").style.width = (S.ok / 12 * 100) + "%"; byId("g22count").textContent = T("sprint_left", { n:12 - S.ok });
    box.append(el("div", "hg-stage", (S.streak >= 3 ? "🔥 " + T("sprint_streak", { n:S.streak }) : T("stage", { s:S.ok < 4 ? 1 : S.ok < 8 ? 2 : 3 }))));
    box.append(el("div", "hg-prompt", mean(card)));
    var wrong = pickWrong(card, S.G.cards, 3, function(x){ return x.lat; }, S.ok >= 4);
    wrong = wrong.filter(function(w){ return nk(mean(w)) !== nk(mean(card)); });
    var opts = shuffle([{ label:card.lat, ok:true }].concat(wrong.map(function(w){ return { label:w.lat, ok:false }; })));
    optButtons(box, opts, card, function(o, b, w){
      if (S.lock) return; S.lock = true; markOpts(w, b);
      if (o.ok){ S.ok++; S.streak++; snd("good"); if (card.clip) play(card.clip); }
      else { S.streak = 0; snd("soft"); addTime(-4000); S.miss.indexOf(card) < 0 && S.miss.push(card); note(box, false, card.lat + " = " + mean(card)); }
      S.to = setTimeout(function(){ if (!S.sprintOn) return; S.lock = false; S.i++; sprintNext(); }, o.ok ? (reduced() ? 250 : 380) : 1300);
    }, "hg-long");
  }
  /* timer end inside sprint keeps the round count */
  function end(outOfLives, timeUp){
    clearT(); S.sprintOn = false; S.phase = "end"; stopAudio();
    byId("g22timer").hidden = true; byId("g22play").hidden = true; byId("g22intro").hidden = true;
    var box = byId("g22end"); box.hidden = false; box.innerHTML = "";
    var tot = S.mech === "pairs" ? 12 : S.mech === "sprint" ? 12 : S.total;
    byId("g22bar").style.width = "100%"; byId("g22count").textContent = "";
    box.append(el("div", "rc-gicon", outOfLives ? "💔" : S.ok >= tot * .8 ? "🏆" : "⭐"), el("div", "rc-endhead", T("end_head")), el("div", "hg-score", T("score", { n:S.ok, t:tot })));
    if (outOfLives) box.append(el("p", "hint", T("lives_out")));
    if (timeUp) box.append(el("p", "hint", T("time_up")));
    var miss = []; var seen = {}; S.miss.forEach(function(m){ if (m && m.lat && !seen[m.lat]){ seen[m.lat] = 1; miss.push(m); } });
    if (miss.length){ box.append(el("div", "rc-endh", T("end_miss"))); var ul = el("ul", "rc-endlist"); miss.slice(0, 8).forEach(function(m){ var li = el("li"); li.append(el("b", "", m.lat), el("span", "", mean(m))); ul.append(li); }); box.append(ul); }
    else box.append(el("p", "rc-allgood", T("end_clean")));
    byId("g22done").textContent = T("go"); byId("g22again").textContent = "↻ " + T("again"); dock(["done","again"]);
    if (!outOfLives) snd("win");
  }
  function endContinue(){
    if (S.phase !== "end") return;
    var inLesson = false; try{ inLesson = !!L; }catch(e){}
    S.phase = "idle";
    if (!inLesson){ try{ paintHome(); }catch(e){ try{ show("home"); }catch(x){} } return; }
    try{ L.said += S.ok; }catch(e){}
    try{ if (window.HH62){ HH62.g = null; HH62.ended = true; } }catch(e){}
    var tot = S.mech === "pairs" || S.mech === "sprint" ? 12 : S.total;
    var nm = gname(S.G); finish(/[?!]$/.test(nm) ? nm : nm + "!", S.ok + " / " + tot, "", "");
  }

  /* ---------- lesson parts + safe progress move ---------- */
  function lessonIds(){ try{ return V39_LEVELS.flatMap(function(lv){ return lv.items; }).filter(function(x){ return !x.boss && LESSONS[x.id]; }).map(function(x){ return x.id; }); }catch(e){ return Object.keys(LESSONS); } }
  function P_WK(lid){ return { type:"food", sec:"Learn", icon:"📋", key:"Word key", name:"Word key", sub:"Tap to hear each word", xp:5, list:"v73:" + lid, how:"Hear each word and phrase before you play." }; }
  function P_G2(lid){ var G = D.games[lid], M = MECH[G.mech]; return { type:"game", sec:"Play", g:22, mech:G.mech, key:"G2 " + G.name, icon:G.icon, name:G.name, sub:M.sub, xp:10, trains:M.trains, how:M.how }; }
  function addParts(){
    lessonIds().forEach(function(id){
      var LS = LESSONS[id]; if (!LS || !LS.parts) return;
      var parts = LS.parts, oldKeys = parts.map(partKey), changed = false;
      if (D.wk[id] && !parts.some(function(p){ return p.type === "food" || p.type === "adj"; })){
        var ex = parts.findIndex(function(p){ return p.name === "Explore on your own"; });
        if (ex < 0) ex = parts.findIndex(function(p){ return p.name === "Watch & learn"; });
        var at = ex >= 0 ? ex + 1 : (parts[0] && parts[0].key === "Warm-up" ? 1 : 0);
        parts.splice(at, 0, P_WK(id)); changed = true;
      }
      if (D.games[id] && !parts.some(function(p){ return p.g === 22; })){
        var g1 = -1; parts.forEach(function(p, k){ if (p.type === "game" && p.sec === "Play" && p.g !== 22) g1 = k; });
        var at2 = g1 >= 0 ? g1 + 1 : parts.findIndex(function(p){ return p.key === "Say it first"; });
        if (at2 < 0) at2 = parts.length;
        parts.splice(at2, 0, P_G2(id)); changed = true;
      }
      if (changed) migrate(id, oldKeys, parts);
    });
  }
  function migrate(id, oldKeys, parts){
    var st = A[id]; if (!st || st.mv73) return;
    st.mv73 = 1;
    if (!((st.parts && st.parts.length) || st.pos > 0 || st.completed > 0)) return;
    var keys = parts.map(partKey), mapI = function(i){ return keys.indexOf(oldKeys[i]); };
    st.parts = Array.from(new Set((st.parts || []).map(mapI).filter(function(k){ return k >= 0; }))).sort(function(a, b){ return a - b; });
    if (st.completed > 0){ st.parts = keys.map(function(k, i){ return i; }); st.pos = 0; }
    else {
      var pos = st.pos || 0;
      st.pos = pos >= oldKeys.length ? keys.indexOf(oldKeys[oldKeys.length - 1]) + 1 : Math.max(0, mapI(pos));
      /* a new part that now sits before the saved place and is not done: start there */
      var gap = keys.findIndex(function(k, i){ return i < st.pos && st.parts.indexOf(i) < 0 && oldKeys.indexOf(k) < 0; });
      if (gap >= 0) st.pos = gap;
      if (st.pos >= keys.length){ var n = keys.findIndex(function(k, i){ return st.parts.indexOf(i) < 0; }); st.pos = n < 0 ? 0 : n; }
    }
    try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
  }

  /* ================= 3) help pilot ================= */
  var HELP_PILOT_LESSONS = ["step4"];
  var HELP = {
    "Warm-up":{ en:"Six lines from earlier lessons. See the English, say it in Hebrew, then rate yourself.", es:"Seis frases de lecciones anteriores. Ves el español, lo dices en hebreo y te calificas." },
    "Sentence Builder":{ en:"Watch Teacher Eilai. Pause any time and repeat each sentence out loud.", es:"Mira al profe Eilai. Pausa cuando quieras y repite cada frase en voz alta." },
    "The Magic Four":{ en:"Tap through the slides at your own pace. Open full screen to see them bigger.", es:"Pasa las diapositivas a tu ritmo. Ábrelas en pantalla completa para verlas más grandes." },
    "Café word key":{ en:"Tap play to hear each word, then say it. Show in Hebrew adds the Hebrew letters.", es:"Toca play para escuchar cada palabra y dila. Mostrar en hebreo añade las letras hebreas." },
    "At the Café":{ en:"Watch the café scene. Then play it again and say each line with them.", es:"Mira la escena del café. Luego ponla otra vez y di cada frase con ellos." },
    "Coffee chat":{ en:"Tap play on a line, or Play all. Listen, then say each line with Yonatan and Noa.", es:"Toca play en una frase o Reproducir todo. Escucha y di cada frase con Yonatan y Noa." },
    "By Ear":{ en:"Listen to the sentence, then tap the one you heard. You can play it again.", es:"Escucha la frase y toca la que oíste. Puedes oírla otra vez." },
    "Food words":{ en:"Hear each food word before the pairs game. Say it out loud after the voice.", es:"Escucha cada palabra de comida antes del juego de parejas. Dila en voz alta después de la voz." },
    "Practice 1":{ en:"Find the pairs: match each food and drink word to its meaning.", es:"Encuentra las parejas: une cada comida y bebida con su significado." },
    "Practice 2":{ en:"Sort the verbs: put each one with he, she or they.", es:"Ordena los verbos: pon cada uno con él, ella o ellos." },
    "Practice 3":{ en:"Read the Hebrew and the English. Do they match? Tap true or false.", es:"Lee el hebreo y el español. ¿Coinciden? Toca verdadero o falso." },
    "Say it first":{ en:"See the English. Say it in Hebrew before the ring closes. Then hear the model.", es:"Ves el español. Dilo en hebreo antes de que se cierre el círculo. Luego escucha el modelo." },
    "Reply dialogue":{ en:"Yonatan asks you something. Record your answer, compare it with the model, then hear his reply.", es:"Yonatan te pregunta algo. Graba tu respuesta, compárala con el modelo y escucha su reacción." },
    "Now you can":{ en:"This is what you can say now. Hear the model, say it, and share it if you like.", es:"Esto es lo que ya puedes decir. Escucha el modelo, dilo y compártelo si quieres." }
  };
  /* v73 draft2 (Eli): games that open with their own styled intro (how-to + Start) no longer show the old lesson card (Go) first.
     Games: 16 (the L1-L3 mini-games), 20 (Warm-up / Say it first), 22 (second games), 11 / 13 / 15 (hh42 gate).
     Leaving such a game with its back arrow shows the lesson parts list instead of the removed card.
     Game parts with a help icon (help pilot) keep their card, because the "i" lives on it. */
  var OWN_INTRO_GAMES = [11, 13, 15, 16, 20, 22];
  function skipCard(p){
    if (!p || p.type !== "game" || OWN_INTRO_GAMES.indexOf(p.g) < 0) return false;
    try{ if (helpFor(p)) return false; }catch(e){}
    return true;
  }
  (function(){
    var _rc = renderCard;
    renderCard = function(){
      var p = null; try{ p = L && LESSON[L.pos]; }catch(e){}
      if (skipCard(p)){
        try{ clearEmbed(); paintBar("lBar", "lCount"); }catch(e){}
        try{ L._cardSkipped = L.pos; }catch(e){}
        return launchGame(p.g);
      }
      try{ if (L) L._cardSkipped = -1; }catch(e){}
      return _rc.apply(this, arguments);
    };
    var _show = show;
    show = function(id){
      var p = null, skipped = false;
      try{ skipped = !!(L && L.mode === "lesson" && L._cardSkipped === L.pos); p = L && LESSON[L.pos]; }catch(e){}
      var isGame = false; try{ isGame = GAME_SECTIONS.indexOf(id) >= 0; }catch(e){}
      if (skipped && !isGame && p && p.type === "game"){
        try{ L._cardSkipped = -1; }catch(e){}
        try{ closePron(); }catch(e){}
        var r = _show.apply(this, arguments);
        try{ stopGame(); }catch(e){}
        try{ path = null; }catch(e){}
        try{ if (window.earRelease) window.earRelease(); }catch(e){}
        try{ L = null; openStep(); }catch(e){}
        return r;
      }
      return _show.apply(this, arguments);
    };
  })();

  window.HH73_HELP = { lessons:HELP_PILOT_LESSONS, map:HELP };
  var helpAu = new Audio(), helpOk = {};
  function helpKey(k){ return String(k).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* v73 draft2: the 14 help clips (pilot, step4) are Eli's cloned voice, recorded in English only: audio/help/<key>.mp3.
     Both EN and ES play that clip. (Before, ES asked for <key>-es.mp3, which does not exist, so ES learners heard nothing.) */
  function helpFile(k){ return "audio/help/" + helpKey(k) + ".mp3"; }
  function helpPlay(k){
    var f = helpFile(k);
    try{ stopAudio(); helpAu.src = f; var p = helpAu.play(); if (p && p.catch) p.catch(function(){}); }catch(e){}
  }
  function curPart(){ try{ return (L && LESSON[L.pos]) || null; }catch(e){ return null; } }
  function helpFor(p){ if (!p) return null; var inPilot = false; try{ inPilot = HELP_PILOT_LESSONS.indexOf(CUR) >= 0; }catch(e){} if (!inPilot) return null; var k = partKey(p); return HELP[k] ? k : (HELP[p.name] ? p.name : null); }
  function closeBubble(){ var b = byId("hh73Bubble"); if (b) b.remove(); try{ helpAu.pause(); }catch(e){} }
  function helpBtn(k){
    var b = el("button", "hh73-help", "i"); b.type = "button"; b.setAttribute("aria-label", lang() === "es" ? "Cómo funciona" : "How it works"); b.setAttribute("data-help", k);
    b.addEventListener("click", function(e){ e.stopPropagation(); e.preventDefault();
      if (byId("hh73Bubble") && byId("hh73Bubble")._k === k){ closeBubble(); return; }
      closeBubble(); var H = HELP[k], bub = el("div", "hh73-bubble"); bub.id = "hh73Bubble"; bub._k = k; bub.setAttribute("role", "status");
      var tx = el("span", "", lang() === "es" ? H.es : H.en), x = el("button", "hh73-bx", "×"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.addEventListener("click", function(ev){ ev.stopPropagation(); closeBubble(); });
      bub.append(el("b", "hh73-bi", "🔊"), tx, x);
      var host = b.closest(".hh73-hhost") || b.parentNode; host.append(bub); snd("tap"); helpPlay(k); });
    return b;
  }
  function paintHelp(){
    document.querySelectorAll(".hh73-help").forEach(function(b){ b.remove(); }); closeBubble();
    var p = curPart(), k = helpFor(p); if (!k) return;
    var host = null;
    if (byId("g21") && !byId("g21").hidden && byId("play") && !byId("play").hidden) host = byId("g21").querySelector(".rc-canhead, h2");
    else if (byId("sLesson") && !byId("sLesson").hidden) host = byId("lCard") && byId("lCard").querySelector("h2");
    else if (byId("sEmbed") && !byId("sEmbed").hidden) host = byId("eName");
    else if (byId("sPage") && !byId("sPage").hidden) host = byId("pName");
    if (!host) return;
    var wrap = host.parentNode; wrap.classList.add("hh73-hhost");
    host.insertAdjacentElement("afterend", helpBtn(k));
  }
  function later(){ setTimeout(paintHelp, 0); }
  ["renderCard", "renderEmbed", "hh40Render", "launchGame"].forEach(function(n){ try{ var o = window[n]; if (typeof o !== "function") return; window[n] = function(){ var r = o.apply(this, arguments); later(); return r; }; }catch(e){} });
  document.addEventListener("click", function(e){ var b = byId("hh73Bubble"); if (b && !b.contains(e.target) && !(e.target.closest && e.target.closest(".hh73-help"))) closeBubble(); });

  /* ---------- wiring ---------- */
  function register(){
    mount();
    try{ if (GAME_SECTIONS.indexOf("g22") < 0) GAME_SECTIONS.push("g22"); }catch(e){}
    starters[22] = function(){ start(typeof CUR === "string" ? CUR : ""); };
    var _stop = stopGame; stopGame = function(){ clearT(); S.phase = S.phase === "idle" ? "idle" : S.phase; return _stop.apply(this, arguments); };
    addParts();
    try{ HH40_GAMES["Word key"] = HH40_GAMES["Word key"] || ["📋", "the key words of this lesson"]; Object.keys(D.games).forEach(function(id){ var G = D.games[id]; HH40_GAMES[G.name] = [G.icon, MECH[G.mech].trains]; }); }catch(e){}
    document.addEventListener("pointerdown", function(e){ var b = e.target && e.target.closest && e.target.closest(".hg-sec button"); if (!b || b.disabled) return; b.classList.add("rc-tapped"); setTimeout(function(){ b.classList.remove("rc-tapped"); }, 220); }, { passive:true });
  }
  register();
  window.HH73 = { start:start, state:function(){ return S; }, data:D, trapAnswer:trapAnswer, paintHelp:paintHelp, wkBox:wkBox, variants:variants };
})();
