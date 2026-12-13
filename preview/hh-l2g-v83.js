/* hh-l2g-v83.js — shared engine for the Level 2 main games (hh-v83): one scene, one character, 3 hearts, 6 rounds, one twist.
   Reuses the Boss 1 components (hearts row, banner, feedback card, ring-free say-it, endings) so every L2 game looks the same.
   Games register a spec: HHL2G.register("L2.1", spec). Clips are looked up by text + speaker; a missing clip degrades the round to its read variant (logged in state().readVariants). */
(function(){
  "use strict";
  if (typeof lgStart !== "function") return;
  var $id = function(i){ return document.getElementById(i); };
  function es(){ try{ return !!(window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es"); }catch(e){ return false; } }
  function heOn(){ try{ return !!A.showHe; }catch(e){ return false; } }
  var TX = {
    en:{ tap:"Tap to start", skip:"Tap to skip", replay:"Hear it again", replayCost:"Next replay costs a heart", rec:"Record", stop:"Stop", again:"Record again",
      mine:"My voice", model:"Model", right:"I said it right", retry:"Try again", said:"I said it",
      empty:"Nothing was recorded. Tap the mic and speak.", nomic:"No microphone here. Say it out loud, then tap I said it.", blocked:"The microphone is blocked here. Say it out loud, then tap I said it.",
      compare:"Play your voice and the model. Same?", compareOwn:"Play your voice. Clear?", soon:"Model audio soon", got:"Got it", cont:"Continue",
      good:"Right!", bad:"Not quite", lost:"−1 ❤️", check:"Check", clear:"Clear", sayAns:"Say:", round:"Round", hearts:"hearts", rounds6:"6 rounds", twist1:"1 twist",
      retryPh:"Retry this part", backL:"Back to lessons", st1:"Survived", st2:"2+ hearts left", st3:"No hearts lost", audioSoon:"Audio coming soon: you can read this line." },
    es:{ tap:"Toca para empezar", skip:"Toca para saltar", replay:"Escuchar otra vez", replayCost:"La próxima vez cuesta un corazón", rec:"Grabar", stop:"Parar", again:"Grabar otra vez",
      mine:"Mi voz", model:"Modelo", right:"Lo dije bien", retry:"Otra vez", said:"Lo dije",
      empty:"No se grabó nada. Toca el micrófono y habla.", nomic:"No hay micrófono. Dilo en voz alta y toca Lo dije.", blocked:"El micrófono está bloqueado. Dilo en voz alta y toca Lo dije.",
      compare:"Escucha tu voz y el modelo. ¿Igual?", compareOwn:"Escucha tu voz. ¿Se entiende?", soon:"Audio del modelo pronto", got:"Entendido", cont:"Continuar",
      good:"¡Bien!", bad:"Casi", lost:"−1 ❤️", check:"Comprobar", clear:"Borrar", sayAns:"Di:", round:"Ronda", hearts:"corazones", rounds6:"6 rondas", twist1:"1 giro",
      retryPh:"Repetir esta parte", backL:"Volver a las lecciones", st1:"Sobreviviste", st2:"2+ corazones", st3:"Sin perder corazones", audioSoon:"Audio pronto: puedes leer esta frase." } };
  var GAMES = {}, S = null, GS = null;
  /* v83b: Level 2 game avatars (costume versions of the logo character), by lesson slot. L2.2-L2.10 are mapped for when those games are built. */
  var AVATARS = { "L2.1":"icons/av-l21.webp", "L2.2":"icons/av-l22.webp", "L2.3":"icons/av-l23.webp", "L2.4":"icons/av-l24.webp", "L2.5":"icons/av-l25.webp",
    "L2.6":"icons/av-l26.webp", "L2.7":"icons/av-l27.webp", "L2.8":"icons/av-l28.webp", "L2.9":"icons/av-l29.webp", "L2.10":"icons/av-l210.webp" };
  function avatarFor(slot){ var g = GAMES[slot]; return (g && g.avatar) || AVATARS[slot] || ""; }
   // GS = the running game's spec
  function t(k){ var o = GS && GS.tx ? GS.tx[es() ? "es" : "en"] : null; if (o && o[k] != null) return o[k]; var b = TX[es() ? "es" : "en"]; return b[k] != null ? b[k] : TX.en[k]; }
  function tk(x){ var o = GS && GS.tx ? GS.tx[es() ? "es" : "en"] : null; return (x && o && o[x] != null) ? o[x] : x; }
  function clip(text, sp){ var k = text + "|" + sp; return (GS && GS.clips && GS.clips[k]) || null; }
  var known = {}; try{ (HH_AUDIO_FILES || []).forEach(function(f){ known[f] = true; }); }catch(e){}
  var probe = {};
  function hasClip(f, cb){ if (!f) return cb(false); if (known[f]) return cb(true); if (probe[f] != null) return cb(probe[f]);
    try{ fetch(AUDIO_BASE + f, { method:"HEAD", cache:"no-store" }).then(function(r){ probe[f] = !!r.ok && !/text\/html/.test(r.headers.get("content-type") || ""); cb(probe[f]); }, function(){ probe[f] = false; cb(false); }); }catch(e){ cb(false); } }

  /* ---------- audio ---------- */
  var AU = { playing:false, token:0 };
  function play(list, done){
    var tok = ++AU.token; list = (list || []).filter(Boolean);
    try{ speechSynthesis.cancel(); }catch(e){}
    var i = 0;
    function end(){ if (tok !== AU.token) return; AU.playing = false; S && paintWave(false); if (done) done(); }
    function next(){
      if (tok !== AU.token) return;
      if (i >= list.length) return end();
      var f = list[i++];
      hasClip(f, function(ok){
        if (tok !== AU.token) return;
        if (!ok) return next();
        AU.playing = true; S && paintWave(true);
        player.onended = function(){ if (tok === AU.token) next(); };
        player.onerror = function(){ if (tok === AU.token) next(); };
        player.src = AUDIO_BASE + f; player.playbackRate = 1;
        var p = player.play(); if (p && p.catch) p.catch(function(){ if (tok === AU.token) next(); });
      });
    }
    next();
  }
  function stopAudio(){ AU.token++; AU.playing = false; try{ player.onended = null; player.pause(); }catch(e){} }

  /* ---------- recorder (same approach as Boss 1; shares v39Mic) ---------- */
  function record(btn, onDone, onFail){
    var M = v39Mic;
    if (M.rec && M.rec.state === "recording"){ clearTimeout(M.t); M.rec.stop(); return; }
    if (M.asking) return;
    var go = function(){
      stopAudio(); M.chunks = [];
      var mt = "";
      try{ var ok = function(x){ return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x); };
        mt = ok("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : ok("audio/webm") ? "audio/webm" : ok("audio/mp4") ? "audio/mp4" : ok("audio/aac") ? "audio/aac" : ""; }catch(e){}
      var r;
      try{ r = M.rec = mt ? new MediaRecorder(M.stream, { mimeType:mt }) : new MediaRecorder(M.stream); }catch(e){ try{ r = M.rec = new MediaRecorder(M.stream); }catch(x){ M.failed = true; return onFail("missing"); } }
      r.ondataavailable = function(e){ if (e.data && e.data.size) M.chunks.push(e.data); };
      r.onstop = function(){ btn.classList.remove("on"); setRecLabel(btn, "again"); if (r.__drop) return;
        if (!M.chunks.length) return onFail("empty");
        if (M.url) URL.revokeObjectURL(M.url); M.url = URL.createObjectURL(new Blob(M.chunks, { type:r.mimeType || mt || "audio/mp4" })); onDone(M.url); };
      r.start(250); btn.classList.add("on"); setRecLabel(btn, "stop"); sfx("tap");
      M.t = setTimeout(function(){ try{ if (r.state === "recording") r.stop(); }catch(e){} }, 7000);
    };
    if (M.failed || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return onFail("missing");
    if (M.stream) return go();
    M.asking = true; btn.disabled = true;
    Promise.race([navigator.mediaDevices.getUserMedia({ audio:true }), new Promise(function(_, no){ setTimeout(function(){ no(new Error("timeout")); }, 8000); })])
      .then(function(st){ M.asking = false; btn.disabled = false; M.stream = st; go(); },
            function(e){ M.asking = false; M.failed = true; btn.disabled = false; onFail(e && (e.name === "NotAllowedError" || e.name === "SecurityError") ? "blocked" : "missing"); });
  }
  function setRecLabel(btn, k){ btn.innerHTML = '<span class="bx-mic-ico" aria-hidden="true">' + (k === "stop" ? "■" : "🎙") + '</span><span class="bx-mic-lab">' + t(k === "stop" ? "stop" : k === "again" ? "again" : "rec") + "</span>"; }

  /* ---------- DOM helpers ---------- */
  var FACE = { neutral:"😐", happy:"😄", annoyed:"😤", impressed:"🤩", away:"😒", caught:"😅" };
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, txt, fn){ var b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; }
  function shuffle(a){ for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function heSpan(he){ var s = el("span", "bx-he", he || ""); s.dir = "rtl"; if (!he || !heOn()) s.hidden = true; return s; }
  function root(){
    var sec = $id("g16"); if (!sec) return null;
    var r = $id("l2g");
    if (!r){ r = el("div"); r.id = "l2g"; sec.append(r); }
    sec.classList.add("l2g-on");
    return r;
  }
  function tagEl(txt, big){ var d = el("div", "l2-tag" + (big ? " big" : "")); d.append(el("i", "l2-hole"), el("b", "", txt)); return d; }

  /* ---------- start / stage ---------- */
  function start(slot){
    stopAudio(); GS = GAMES[slot];
    try{ if (LG) { LG.st = null; if (LG.P && LG.P.stopTimer) LG.P.stopTimer(); } }catch(e){}
    show("g16");
    var sec = $id("g16"); ["g16intro","g16round","g16end","g16startRow","g16doneRow","g16streak"].forEach(function(i){ var e = $id(i); if (e) e.hidden = true; });
    var m = (function(){ try{ return A.gender === "f" ? "f" : "m"; }catch(e){ return "m"; } })() === "m";
    S = { slot:slot, m:m, hearts:3, lostAny:false, phase:1, i:0, R:GS.rounds(m), phaseStartHearts:{ 1:3 }, over:false, readVariants:[], log:[] };
    var r = root(); r.innerHTML = ""; r.className = "l2-" + GS.theme + " bx-dark";
    var ent = el("div", "bx-ent");
    var scene = el("div", "bx-ent-scene l2-scene");
    var avSrc = avatarFor(slot);   /* v83b: the game's costume avatar of the logo character */
    if (avSrc){ var av = el("img", "l2-avatar"); av.src = avSrc; av.alt = ""; av.setAttribute("aria-hidden", "true"); av.decoding = "async"; scene.append(av); scene.classList.add("has-av"); }
    scene.append(el("div", "bx-sign", t("sign")), el("div", "bx-clock", t("sub")), el("div", "l2-props", GS.props));
    var nc = el("div", "bx-namecard", t("card"));
    var goal = el("p", "bx-goal", t("goal"));
    var meta = el("div", "l2-meta", "3 ❤️ · " + t("rounds6") + " · " + t("twist1"));
    var go = btn("bx-cta bx-enter", t("tap"), function(){
      try{ unlockAudio(); }catch(e){}
      sfx("pop"); ent.classList.add("bx-leave");
      setTimeout(function(){ mountStage(); nextRound(); }, 420);
    });
    ent.append(scene, nc, goal, meta, go); r.append(ent);
    paintBar();
  }
  function mountStage(){
    var r = root(); r.innerHTML = ""; r.className = "l2-" + GS.theme;
    var top = el("div", "bx-top");
    var ph = el("div", "bx-ph"); ph.id = "l2Ph";
    var hs = el("div", "bx-cups"); hs.id = "l2Hearts"; hs.setAttribute("aria-label", "hearts");
    for (var i = 0; i < 3; i++) hs.append(el("span", "bx-cup", "❤️"));
    top.append(ph, hs);
    var awn = el("div", "l2-awn"); awn.append(el("span", "", t("sign") + " · " + t("stall")));
    var ch = el("div", "bx-char bx-walk"); ch.id = "l2Char";
    ch.innerHTML = '<div class="bx-queue" aria-hidden="true"></div><div class="bx-face" aria-hidden="true"></div><div class="bx-cname"></div><div class="l2-crates" aria-hidden="true"></div>';
    ch.querySelector(".l2-crates").textContent = GS.props;
    var bub = el("div", "bx-bubble"); bub.id = "l2Bub";
    var play = el("div", "bx-play"); play.id = "l2Play";
    var fb = el("div", "bx-fb"); fb.id = "l2Fb"; fb.hidden = true;
    r.append(top, awn, ch, bub, play, fb);
    paintHearts(); who("Yonatan"); mood("neutral");
  }
  function who(n){ S.who = n; var c = $id("l2Char"); if (!c) return; c.classList.toggle("is-maya", n === "Maya");
    c.querySelector(".bx-cname").textContent = n === "Maya" ? t("noa") : t("card"); c.classList.toggle("bx-crowd", n === "Maya"); }
  function mood(m){ var c = $id("l2Char"); if (!c) return; c.dataset.mood = m; c.querySelector(".bx-face").textContent = FACE[m] || FACE.neutral;
    c.classList.remove("bx-bump"); void c.offsetWidth; c.classList.add("bx-bump"); }
  function paintHearts(shake){ var cs = document.querySelectorAll("#l2Hearts .bx-cup");
    cs.forEach(function(c, k){ c.classList.toggle("empty", k >= S.hearts); });
    if (shake != null && cs[shake]){ cs[shake].classList.add("bx-shake"); setTimeout(function(){ cs[shake] && cs[shake].classList.remove("bx-shake"); }, 600); } }
  function lose1(){
    if (S.over) return false;
    S.hearts = Math.max(0, S.hearts - 1); S.lostAny = true; paintHearts(S.hearts); sfx("bad"); mood("annoyed");
    var c = $id("l2Hearts"); if (c){ var x = el("b", "bx-minus", t("lost")); c.append(x); setTimeout(function(){ x.remove(); }, 1100); }
    return S.hearts <= 0;
  }
  function paintPh(){ var p = $id("l2Ph"); if (!p) return; var R = S.R[S.i];
    p.textContent = (S.phase === 2 ? t("ph2") : t("ph1")) + " · " + t("round") + " " + (S.i + 1) + "/" + S.R.length; paintBar(); }
  function paintBar(){ try{ var b = $id("g16bar"), c = $id("g16count"); if (b) b.style.width = Math.round(100 * (S ? S.i : 0) / (S ? S.R.length : 6)) + "%"; if (c) c.textContent = S ? (Math.min(S.i + 1, S.R.length) + "/" + S.R.length) : ""; }catch(e){} }
  function paintWave(on){ var w = document.querySelector("#l2Bub .bx-wave"); if (w) w.classList.toggle("on", !!on); }
  function banner(txt, sub, cb){
    var r = root(), b = el("button", "bx-banner", ""); b.type = "button";
    b.innerHTML = "<b></b><em></em><small></small>"; b.querySelector("b").textContent = txt; b.querySelector("em").textContent = sub || ""; b.querySelector("small").textContent = t("skip");
    var done = false, fin = function(){ if (done) return; done = true; b.classList.add("out"); setTimeout(function(){ b.remove(); cb(); }, 180); };
    b.addEventListener("click", fin); r.append(b); sfx("pop");
    setTimeout(fin, 1500);
  }
  function nextRound(){
    if (S.over) return;
    if (S.i >= S.R.length) return win();
    var R = S.R[S.i];
    if (R.ph !== S.phase){ S.phase = R.ph; S.phaseStartHearts[R.ph] = S.hearts; return banner(t("ph" + R.ph), R.ph === 2 ? t("ph2sub") : "", function(){ runRound(R); }); }
    runRound(R);
  }
  function clearRound(){ stopAudio(); try{ v39MicRelease(); }catch(e){}
    var p = $id("l2Play"); if (p) p.innerHTML = ""; var b = $id("l2Bub"); if (b){ b.innerHTML = ""; b.className = "bx-bubble"; } hideFb(); }
  function runRound(R){
    clearRound(); paintPh(); mood("neutral"); who(R.who || "Yonatan");
    S.replays = 0; S.tries = 0; S.log.push(R.type);
    var f = ({ pick:pickRound, build:buildRound, hearpick:hearPick, catch:catchRound, hearsay:hearSay })[R.type];
    f(R);
  }
  function cue(txt, extra){ var p = $id("l2Play"); p.innerHTML = ""; p.append(el("div", "bx-cue", txt)); if (extra) p.append(extra); return p; }

  /* listen bubble: waveform + replay; text hidden until answered (read variant if the clip is not recorded yet) */
  function listen(R, then){
    var b = $id("l2Bub"); b.innerHTML = ""; b.className = "bx-bubble is-listen";
    var w = el("div", "bx-wave"); for (var i = 0; i < 9; i++) w.append(el("i"));
    var txt = el("div", "bx-btxt"); txt.hidden = true;
    txt.innerHTML = "<b></b><small></small>"; txt.querySelector("b").textContent = R.line; txt.append(heSpan(R.he)); txt.querySelector("small").textContent = R.en || "";
    var rp = btn("bx-replay", "🔁", function(){
      if (AU.playing) return;
      S.replays++;
      if (S.replays >= 2){ if (lose1()) return loseScene(); }
      rp.title = t("replayCost"); play([clip(R.line, R.sp)]);
    });
    rp.setAttribute("aria-label", t("replay")); rp.title = t("replay");
    b.append(w, rp, txt);
    var f = clip(R.line, R.sp);
    hasClip(f, function(ok){
      if (!ok){ S.readVariants.push(R.line + "|" + R.sp); txt.hidden = false; w.hidden = true; rp.hidden = true; var n = el("small", "bx-soon", "🔈 " + t("audioSoon")); b.append(n); if (then){ var t1 = then; then = null; setTimeout(t1, 300); } return; }
      play([f], function(){ if (then){ var tt = then; then = null; tt(); } });
    });
  }
  function reveal(){ var x = document.querySelector("#l2Bub .bx-btxt"); if (x) x.hidden = false; }

  /* option list (full-line options) */
  function optList(opts, right, onPick){
    var list = el("div", "bx-opts");
    shuffle(opts.slice()).forEach(function(o){
      var b = btn("bx-opt", o, function(){
        if (list.classList.contains("done")) return; list.classList.add("done");
        var ok = o === right;
        if (ok) b.classList.add("ok"); else { b.classList.add("bad"); list.querySelectorAll(".bx-opt").forEach(function(x){ if (x.textContent === right) x.classList.add("ok"); }); }
        setTimeout(function(){ onPick(ok); }, 380);
      });
      b.lang = "he-Latn"; list.append(b);
    });
    return list;
  }
  function resolve(R, ok, o){   // shared: heart + feedback card, then advance
    o = o || {};
    if (ok){ sfx("good"); mood("happy"); }
    var dead = ok ? false : lose1();
    fbCard({ ok:ok, why:ok ? "" : tk(o.why || R.why || ""), ans:o.ans || R.ans, he:o.he || R.he, model:o.model || R.model, dead:dead, go:function(){ if (o.go) o.go(); else advance(); } });
  }

  /* 1. read & pick: a price tag, tap how you say it */
  function pickRound(R){
    var b = $id("l2Bub"); b.className = "bx-bubble is-goal"; b.append(tagEl(R.tag, true));
    var p = cue(t(R.cue));
    p.append(optList(R.opts, R.ans, function(ok){ resolve(R, ok); }));
  }
  /* 2. build (ask it) */
  function buildRound(R){
    var b = $id("l2Bub"); b.className = "bx-bubble is-goal"; b.innerHTML = "<div class='bx-goalic'></div>"; b.querySelector(".bx-goalic").textContent = R.goalIc;
    var p = cue(t(R.cue));
    var slots = el("div", "bx-slots"), tiles = el("div", "bx-tiles"), picked = [];
    function paint(){ slots.innerHTML = ""; for (var i = 0; i < R.build.length; i++){ var s = el("span", "bx-slot" + (picked[i] ? " full" : ""), picked[i] ? picked[i].w : ""); slots.append(s); }
      chk.disabled = picked.length !== R.build.length; }
    function reset(){ picked.forEach(function(x){ x.b.disabled = false; }); picked = []; paint(); }
    R.tiles.forEach(function(w){ var tb = btn("bx-tile", w, function(){ if (tb.disabled || picked.length >= R.build.length) return; tb.disabled = true; picked.push({ w:w, b:tb }); sfx("tap"); paint(); }); tiles.append(tb); });
    var clr = btn("bx-ghost bx-sm", t("clear"), reset);
    var chk = btn("bx-cta", t("check"), function(){
      var bad = -1; for (var i = 0; i < R.build.length; i++){ if (picked[i].w !== R.build[i]){ bad = i; break; } }
      if (bad < 0){ slots.classList.add("ok"); return setTimeout(function(){ R.say ? sayStep(R, R.say) : resolve(R, true, { ans:R.ans, he:R.he, model:R.model }); }, 500); }
      slots.children[bad].classList.add("bad");
      resolve(R, false, { why:R.why, ans:R.ans, he:R.he, model:R.model, go:reset });
    });
    var row = el("div", "bx-row2"); row.append(clr, chk);
    p.append(slots, tiles, row); paint();
  }
  /* 3. hear & pick (tags) */
  function hearPick(R){
    listen(R, function(){
      var p = cue(t(R.cue)); var grid = el("div", "l2-tags");
      shuffle(R.tagOpts.slice()).forEach(function(o){
        var b = btn("l2-tagbtn", "", function(){
          if (grid.classList.contains("done")) return; grid.classList.add("done");
          var ok = o === R.tagAns; b.classList.add(ok ? "ok" : "bad");
          if (!ok) grid.querySelectorAll(".l2-tagbtn").forEach(function(x){ if (x.dataset.v === R.tagAns) x.classList.add("ok"); });
          reveal(); setTimeout(function(){ resolve(R, ok, { ans:R.line, he:R.he, model:[clip(R.line, R.sp)] }); }, 380);
        });
        b.dataset.v = o; b.append(el("i", "l2-hole"), el("b", "", o)); grid.append(b);
      });
      p.append(grid);
    });
  }
  /* 4. catch it by ear (the twist): tag on screen, he says a different price */
  function catchRound(R){
    var p = cue(t(R.cue), tagEl(R.tag, true));
    listen(R, function(){
      var opts = el("div", "bx-opts");
      [[R.optSame, false], [R.optDiff, true]].forEach(function(x){
        var b = btn("bx-opt", tk(x[0]), function(){
          if (opts.classList.contains("done")) return; opts.classList.add("done");
          b.classList.add(x[1] ? "ok" : "bad"); reveal();
          setTimeout(function(){
            if (x[1]){ sfx("good"); mood("caught"); return sayStep(R, R.say); }
            var dead = lose1();
            fbCard({ ok:false, why:tk(R.why), ans:R.say.ans, he:R.say.he, model:R.say.model, dead:dead, go:function(){ mood("caught"); sayStep(R, R.say); } });
          }, 380);
        });
        opts.append(b);
      });
      p.append(opts);
    });
  }
  /* 6. hear & say finale */
  function hearSay(R){
    var p = cue(t(R.cue), tagEl(R.tag, true));
    listen(R, function(){ sayStep(R, R.say); });
  }

  /* say-it: record + compare, one free retry, then -1 heart and the answer */
  function sayStep(R, Z){
    var p = $id("l2Play"); p.innerHTML = "";
    p.append(el("div", "bx-cue", t(Z.cue || R.cue)));
    if (R.tag) p.append(tagEl(R.tag, false));
    var say = el("div", "bx-say");
    var ring = el("div", "bx-ringwrap");
    var mic = btn("bx-mic", "", function(){ record(mic, function(){ recorded(); }, function(why){ noMic(why); }); });
    setRecLabel(mic, "rec"); ring.append(mic);
    var tools = el("div", "bx-tools"), note = el("div", "bx-note"); note.setAttribute("aria-live", "polite");
    say.append(ring, tools, note); p.append(say);
    function recorded(){
      tools.innerHTML = "";
      var target = el("div", "bx-target"); target.innerHTML = "<small></small><b></b>"; target.querySelector("small").textContent = t("sayAns"); target.querySelector("b").textContent = Z.ans; target.append(heSpan(Z.he));
      var mine = btn("bx-pill", "▶ " + t("mine"), function(){ if (!v39Mic.url) return; stopAudio(); player.onended = null; player.src = v39Mic.url; var pp = player.play(); if (pp && pp.catch) pp.catch(function(){}); });
      tools.append(target, mine);
      var ml = (Z.model || []).filter(Boolean);
      if (ml.length){ var mb = btn("bx-pill", "▶ " + t("model"), function(){ play(ml); }); mb.hidden = true; tools.append(mb); hasClip(ml[0], function(ok){ mb.hidden = !ok; }); }
      note.textContent = t("compare");
      var row = el("div", "bx-row2");
      row.append(btn("bx-cta", t("right"), function(){ judge(true); }), btn("bx-ghost", t("retry"), function(){ judge(false); }));
      tools.append(row);
    }
    function noMic(why){
      if (why === "empty"){ note.textContent = t("empty"); return; }
      mic.hidden = true; note.textContent = t(why === "blocked" ? "blocked" : "nomic");
      tools.innerHTML = ""; tools.append(btn("bx-cta", t("said"), function(){ recorded(); }));
    }
    function judge(ok){
      if (ok){ reveal(); sfx("good"); mood("happy"); return fbCard({ ok:true, ans:Z.ans, he:Z.he, model:Z.model, go:function(){ advance(); } }); }
      S.tries++;
      if (S.tries >= 2){ reveal(); var dead = lose1(); return fbCard({ ok:false, why:tk(Z.why || ""), ans:Z.ans, he:Z.he, model:Z.model, dead:dead, go:function(){ advance(); } }); }
      tools.innerHTML = ""; setRecLabel(mic, "again"); if (mic.hidden) tools.append(btn("bx-cta", t("said"), function(){ recorded(); })); note.textContent = t("retry") + " · 1/1"; sfx("tap");
    }
  }
  function advance(){ if (S.over) return; S.i++; nextRound(); }

  /* ---------- feedback card ---------- */
  function hideFb(){ var f = $id("l2Fb"); if (f){ f.hidden = true; f.classList.remove("up"); f.innerHTML = ""; } }
  function fbCard(o){
    var f = $id("l2Fb"); f.innerHTML = ""; f.className = "bx-fb " + (o.ok ? "good" : "bad");
    f.append(el("div", "bx-fb-h", o.ok ? t("good") : t("bad")));
    if (o.why) f.append(el("p", "bx-fb-why", o.why));
    var a = el("div", "bx-fb-ans"); a.innerHTML = "<b></b>"; a.querySelector("b").textContent = o.ans || ""; a.append(heSpan(o.he)); f.append(a);
    var ml = (o.model || []).filter(Boolean), mrow = el("div", "bx-fb-row"); f.append(mrow);
    if (ml.length){
      hasClip(ml[0], function(ok){
        if (ok){ mrow.append(btn("bx-pill", "▶ " + t("model"), function(){ play(ml); })); setTimeout(function(){ if (!f.hidden) play(ml); }, 350); }
        else mrow.append(el("span", "bx-soon", "🔈 " + t("soon")));
      });
    }
    f.append(btn("hhfb-got bx-got", t("got"), function(){ sfx("tap"); stopAudio(); hideFb(); if (o.dead) return loseScene(); o.go && o.go(); }));
    f.hidden = false; void f.offsetWidth; f.classList.add("up");
  }

  /* ---------- endings ---------- */
  function win(){
    clearRound(); S.over = true; who("Yonatan"); mood("impressed");
    var stars = 1 + (S.hearts >= 2 ? 1 : 0) + (S.hearts >= 3 ? 1 : 0); S.stars = stars;
    try{ var key = "hhL2g" + S.slot.replace(".", "_"), best = JSON.parse(localStorage.getItem(key) || "0") || 0; if (stars > best) localStorage.setItem(key, String(stars)); }catch(e){}
    var b = $id("l2Bub"); b.className = "bx-bubble"; b.innerHTML = "<div class='bx-btxt'><b></b></div>"; b.querySelector("b").textContent = "Toda raba!";
    play([clip("Toda raba!", "Yonatan")]);
    var p = $id("l2Play"); p.innerHTML = "";
    var card = el("div", "bx-end win");
    card.append(el("div", "bx-end-h", t("win")));
    var st = el("div", "bx-stars"); for (var i = 0; i < 3; i++) st.append(el("span", i < stars ? "on" : "", "★")); card.append(st);
    var ul = el("ul", "bx-starlist"); [["st1", true], ["st2", S.hearts >= 2], ["st3", S.hearts >= 3]].forEach(function(x){ ul.append(el("li", x[1] ? "on" : "", (x[1] ? "★ " : "☆ ") + t(x[0]))); }); card.append(ul);
    card.append(btn("bx-cta bx-wide", t("cont"), function(){ stopAudio(); var s = S; S = null; leave(); try{ window.v39Said = 3; }catch(e){}
      finish(es() ? "¡Lo lograste!" : "Stall rush done!", s.stars + " / 3 ★", GS.name, ""); }));
    root().classList.add("bx-ending");
    p.append(card); confetti(); sfx("win");
  }
  function loseScene(){
    if (!S || S.over) return;
    clearRound(); S.over = true; S.lost = true; mood("away");
    var c = $id("l2Char"); if (c) c.classList.add("bx-turn");
    var sh = el("div", "bx-shutter"); if (c) c.append(sh); setTimeout(function(){ sh.classList.add("down"); }, 50);
    var b = $id("l2Bub"); b.className = "bx-bubble"; b.innerHTML = "<div class='bx-btxt'><b>Ha-ba ba-tor!</b><small></small></div>";
    b.querySelector("small").textContent = t("next");
    play([clip("Ha-ba ba-tor!", "Yonatan")]); sfx("bad");
    var p = $id("l2Play"); p.innerHTML = "";
    var card = el("div", "bx-end lose"); card.append(el("div", "bx-end-h", t("loseT")));
    card.append(btn("bx-cta bx-wide", t("retryPh"), function(){ retryPhase(); }));
    card.append(btn("bx-ghost bx-wide", t("backL"), function(){ stopAudio(); S = null; leave(); try{ if (typeof L !== "undefined" && L && typeof renderCard === "function" && L.mode === "lesson"){ renderCard(); } else if (typeof openStep === "function"){ openStep(); } }catch(e){} }));
    root().classList.add("bx-ending");
    p.append(card);
  }
  function retryPhase(){
    var ph = S.phase, sh = document.querySelector("#l2g .bx-shutter"); if (sh) sh.remove();
    var c = $id("l2Char"); if (c) c.classList.remove("bx-turn");
    root().classList.remove("bx-ending");
    S.over = false; S.lost = false; S.hearts = Math.max(2, S.phaseStartHearts[ph] || 3); paintHearts();
    for (var i = 0; i < S.R.length; i++){ if (S.R[i].ph === ph){ S.i = i; break; } }
    S.phase = ph; runRound(S.R[S.i]);
  }
  function leave(){ stopAudio(); try{ v39MicRelease(); }catch(e){} var sec = $id("g16"); if (sec) sec.classList.remove("l2g-on"); var r = $id("l2g"); if (r) r.innerHTML = ""; }
  function confetti(){ var r = root(), k = el("div", "bx-confetti"); for (var i = 0; i < 24; i++){ var s = el("i"); s.style.left = (Math.random() * 100) + "%"; s.style.animationDelay = (Math.random() * .6) + "s";
    s.style.background = ["#9CC9F5", "#FFA8D2", "#F9C97C", "#E4E2DC", "#F9E9C7"][i % 5]; k.append(s); } r.append(k); setTimeout(function(){ k.remove(); }, 2600); }

  /* ---------- hook: registered slots -> this engine; everything else -> the old engine ---------- */
  var _lg = lgStart;
  lgStart = function(slot){
    if (GAMES[slot]) return start(slot);
    leave(); S = null;
    return _lg.apply(this, arguments);
  };
  lgStart.__hhg = true;
  setInterval(function(){ var sec = $id("g16"); if (S && sec && sec.hidden){ stopAudio(); try{ v39MicRelease(); }catch(e){} S = null; leave(); } }, 600);
  window.HHL2G = { avatars:AVATARS, avatar:avatarFor, register:function(slot, spec){ GAMES[slot] = spec; },
    state:function(){ return S ? { hearts:S.hearts, phase:S.phase, i:S.i, over:S.over, lost:!!S.lost, stars:S.stars, types:S.log.slice(), readVariants:S.readVariants.slice(), playing:AU.playing } : null; },
    lose1:function(){ if (S && lose1()) loseScene(); }, rounds:function(slot, m){ return GAMES[slot].rounds(m); }, clips:function(slot){ var o = {}; var c = GAMES[slot].clips; Object.keys(c).forEach(function(k){ o[k] = { file:c[k], ok:!!known[c[k]] }; }); return o; } };
  window.addEventListener("load", function(){ setTimeout(function(){ var v = $id("oVer"); if (v) v.textContent = "Version hh-v83b"; }, 400); });
})();
