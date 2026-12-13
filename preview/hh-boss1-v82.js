/* hh-boss1-v82.js — Boss 1 "COUNTER RUSH at Café Sababa" (hh-v82).
   Replaces the old Boss 1 player, keeps the boss1 id/route (game 17, bossStart(1)).
   Patience 5 cups, 3 phases, 8 rounds, say-it = record + compare self-check (no speech API).
   Clips are looked up by text + speaker; new (not yet recorded) lines degrade to text + "model audio soon" on the feedback card only. */
(function(){
  "use strict";
  if (typeof bossStart !== "function") return;
  var $id = function(i){ return document.getElementById(i); };
  function es(){ try{ return !!(window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es"); }catch(e){ return false; } }
  var TX = {
    en:{ tap:"Tap to enter", goal:"Get your name on a cup, your order and your friend's order before Yonatan gives up on you.",
      card:"YONATAN · barista · patience: low", maya:"MAYA · regular at the counter", rush:"RUSH HOUR", last:"LAST CALL", open:"OPENING",
      skip:"Tap to skip", replay:"Hear it again", replayCost:"Next replay costs a cup", rec:"Record", stop:"Stop", again:"Record again",
      mine:"My voice", model:"Model", right:"I said it right", retry:"Try again", said:"I said it", useOpts:"Show the options (−1 cup)",
      empty:"Nothing was recorded. Tap the mic and speak.", nomic:"No microphone here. Say it out loud, then tap I said it.", blocked:"The microphone is blocked here. Say it out loud, then tap I said it.",
      compare:"Play your voice and the model. Same?", compareOwn:"Play your voice. Clear?", soon:"Model audio soon", got:"Got it", cont:"Continue",
      good:"Right!", bad:"Not quite", lost:"−1 cup", you:"You", friend:"Your friend", check:"Check", clear:"Clear",
      pickWho:"Who is she asking?", heard:"You heard:", sayAns:"Say:", timeUp:"Time's up!",
      r1:"He greets you. Greet him back.", r2:"He needs a name for your cup. Answer him.", r3b:"Answer from your passport.",
      r4:"He thinks you want coffee. You want tea.", r5:"Build it, then say it: you want a small ice cream.", r5say:"Now say it.",
      r6:"He turned his back. Get his attention and ask if they have ice cream.", r7:"Answer for both of you: no coffee, you want to eat pizza.",
      r8:"Answer out loud before the ring closes.", win:"You beat the rush!", unlocked:"Level 2 unlocked", loseT:"Yonatan closed the counter.",
      next:"\"Next!\"", retryPh:"Retry phase", backL:"Back to lessons", stars:"Stars", st1:"Survived", st2:"3+ cups left", st3:"No options used",
      whyListen:"Listen for ata (to a man) or at (to a woman).", whyPick:"Pick the Hebrew line that answers him.", whyBuild:"glida is feminine: ktana. You are {g}: {v}.",
      mascF:"a woman", mascM:"a man", phase:"Phase", round:"Round", passport:"PASSPORT", tea:"tea", nocoffee:"no coffee",
      fyes:"yes", fno:"no", why8:"Answer with your own form: {f}." },
    es:{ tap:"Toca para entrar", goal:"Consigue tu nombre en el vaso, tu pedido y el de tu amigo antes de que Yonatan pierda la paciencia.",
      card:"YONATAN · barista · paciencia: poca", maya:"MAYA · clienta de siempre", rush:"HORA PICO", last:"ÚLTIMA RONDA", open:"APERTURA",
      skip:"Toca para saltar", replay:"Escuchar otra vez", replayCost:"La próxima vez cuesta una taza", rec:"Grabar", stop:"Parar", again:"Grabar otra vez",
      mine:"Mi voz", model:"Modelo", right:"Lo dije bien", retry:"Otra vez", said:"Lo dije", useOpts:"Ver las opciones (−1 taza)",
      empty:"No se grabó nada. Toca el micrófono y habla.", nomic:"No hay micrófono. Dilo en voz alta y toca Lo dije.", blocked:"El micrófono está bloqueado. Dilo en voz alta y toca Lo dije.",
      compare:"Escucha tu voz y el modelo. ¿Igual?", compareOwn:"Escucha tu voz. ¿Se entiende?", soon:"Audio del modelo pronto", got:"Entendido", cont:"Continuar",
      good:"¡Bien!", bad:"Casi", lost:"−1 taza", you:"Tú", friend:"Tu amigo/a", check:"Comprobar", clear:"Borrar",
      pickWho:"¿A quién le pregunta?", heard:"Escuchaste:", sayAns:"Di:", timeUp:"¡Se acabó el tiempo!",
      r1:"Te saluda. Salúdalo.", r2:"Necesita un nombre para tu vaso. Respóndele.", r3b:"Responde con tu pasaporte.",
      r4:"Cree que quieres café. Tú quieres té.", r5:"Arma la frase y dila: quieres un helado pequeño.", r5say:"Ahora dila.",
      r6:"Te da la espalda. Llama su atención y pregunta si tienen helado.", r7:"Responde por los dos: café no, quieren comer pizza.",
      r8:"Responde en voz alta antes de que se cierre el círculo.", win:"¡Sobreviviste a la hora pico!", unlocked:"Nivel 2 desbloqueado", loseT:"Yonatan cerró el mostrador.",
      next:"\"¡El siguiente!\"", retryPh:"Repetir la fase", backL:"Volver a las lecciones", stars:"Estrellas", st1:"Sobreviviste", st2:"3+ tazas", st3:"Sin opciones",
      whyListen:"Escucha ata (a un hombre) o at (a una mujer).", whyPick:"Elige la frase en hebreo que le responde.", whyBuild:"glida es femenino: ktana. Eres {g}: {v}.",
      mascF:"mujer", mascM:"hombre", phase:"Fase", round:"Ronda", passport:"PASAPORTE", tea:"té", nocoffee:"sin café",
      fyes:"sí", fno:"no", why8:"Responde con tu forma: {f}." } };
  function t(k){ var o = TX[es() ? "es" : "en"]; return o[k] != null ? o[k] : TX.en[k]; }

  /* ---------- clips: text + speaker -> file ---------- */
  var NEW = {   // not recorded yet: wired to the file names they will get
    "Lo, ani rotse te.|Yonatan":"b1n-lo-ani-rotse-te.mp3",
    "Ani mi-Kanada.|Yonatan":"b1n-ani-mi-kanada-y.mp3",
    "Ken, ani ohev shokolad.|Yonatan":"b1n-ken-ani-ohev-shokolad-y.mp3",
    "Ata sababa!|Yonatan":"b1n-ata-sababa.mp3",
    "At sababa!|Yonatan":"b1n-at-sababa.mp3",
    "Ha-ba ba-tor!|Yonatan":"b1n-ha-ba-ba-tor.mp3",
    "Ken, ani ohevet shokolad.|Maya":"b1n-ken-ani-ohevet-shokolad-m.mp3",
    "Lo, anakhnu rotsot le'ekhol pitsa.|Maya":"b1n-lo-anakhnu-rotsot-leekhol-pitsa.mp3" };
  var CLIPS = {
    "Boker tov!|Yonatan":"boker-tov-yoni.mp3", "Boker tov!|Maya":"boker-tov-noa.mp3",
    "Eikh korim lekha?|Yonatan":"eikh-korim-lekha_q.mp3", "Eikh korim lakh?|Yonatan":"eikh-korim-lakh_q.mp3",
    "Me-eifo ata?|Maya":"me-eifo-ata_q.mp3", "Me-eifo at?|Maya":"me-eifo-at_q-dana.mp3",
    "Ani mi-Kanada.|Maya":"ani-mi-kanada.mp3",
    "Ata rotse kafe?|Yonatan":"ata-rotze-kafe_q.mp3", "At rotsa kafe?|Yonatan":"at-rotsa-kafe_q.mp3",
    "Lo, ani rotsa te.|Maya":"lo-ani-rotsa-te.mp3",
    "Ani rotse glida ktana.|Yonatan":"cafe-03-yonatan-ani-rotse-glida-ktana.mp3", "Ani rotsa glida ktana.|Maya":"p1b-05-maya-ani-rotsa-glida-ktana.mp3",
    "Slikha!|Yonatan":"slikha-yoni.mp3", "Slikha!|Maya":"slikha-noa.mp3", "Yesh lakhem glida?|Yonatan":"yesh-lakhem-glida_q.mp3",
    "Atem rotsim kafe?|Yonatan":"atem-rotzim-kafe_q.mp3", "Lo, anakhnu rotsim le'ekhol pitsa.|Yonatan":"lo-anachnu-rotzim-leechol-pitza.mp3",
    "Ata ohev shokolad?|Yonatan":"ata-ohev-shokolad_q.mp3", "At ohevet shokolad?|Yonatan":"at-ohevet-shokolad_q.mp3",
    "Ata tsarikh khalav?|Yonatan":"ata-tsarikh-khalav_q.mp3", "At tsrikha khalav?|Yonatan":"at-tsrikha-khalav_q.mp3",
    "Toda raba!|Yonatan":"toda-raba-yonatan.mp3",
    "Ken, ani ohevet shokolad.|Maya":"ken-ani-ohevet-shokolad.mp3",
    /* v82b: newly recorded */
    "Lo, ani rotse te.|Yonatan":"b1n-lo-ani-rotse-te.mp3", "Ani mi-Kanada.|Yonatan":"b1n-ani-mi-kanada-y.mp3",
    "Ken, ani ohev shokolad.|Yonatan":"b1n-ken-ani-ohev-shokolad-y.mp3", "Ata sababa!|Yonatan":"b1n-ata-sababa.mp3",
    "At sababa!|Yonatan":"b1n-at-sababa.mp3", "Ha-ba ba-tor!|Yonatan":"b1n-ha-ba-ba-tor.mp3",
    "Lo, anakhnu rotsot le'ekhol pitsa.|Maya":"b1n-lo-anakhnu-rotsot-leekhol-pitsa.mp3",
    "Lo, ani lo tsarikh khalav.|Yonatan":"b1n-lo-ani-lo-tsarikh-khalav-y.mp3", "Lo, ani lo tsrikha khalav.|Maya":"lo-ani-lo-tsrikha-khalav.mp3" };   // already recorded in Maya (inventory)
  var known = {};
  try{ (HH_AUDIO_FILES || []).forEach(function(f){ known[f] = true; }); }catch(e){}
  var probe = {};
  function clip(text, sp){ var k = text + "|" + sp; return CLIPS[k] || NEW[k] || null; }
  function hasClip(f, cb){ if (!f) return cb(false); if (known[f]) return cb(true); if (probe[f] != null) return cb(probe[f]);
    try{ fetch(AUDIO_BASE + f, { method:"HEAD", cache:"no-store" }).then(function(r){ probe[f] = !!r.ok && !/text\/html/.test(r.headers.get("content-type") || ""); cb(probe[f]); }, function(){ probe[f] = false; cb(false); }); }catch(e){ cb(false); } }
  window.hhBoss1Clips = function(){ var out = {}; Object.keys(CLIPS).forEach(function(k){ out[k] = { file:CLIPS[k], ok:!!known[CLIPS[k]] }; }); Object.keys(NEW).forEach(function(k){ out[k] = { file:NEW[k], ok:!!known[NEW[k]], isNew:true }; }); return out; };

  /* ---------- audio: one chain on the app player, reports when it ends ---------- */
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

  /* ---------- recorder (same iOS-safe approach as v39Record, shares v39Mic) ---------- */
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
      r.start(250); btn.classList.add("on"); setRecLabel(btn, "stop"); sfx("tap"); if (S && S.onRecStart) S.onRecStart();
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

  /* ---------- the round script ---------- */
  function rounds(g, fg){
    var m = g === "m", both = g === "f" && fg === "f";
    return [
      { n:1, ph:1, type:"A", sp:"Yonatan", line:"Boker tov!", he:"בֹּקֶר טוֹב!", en:"Good morning!", cue:"r1",
        ans:"Boker tov!", ansHe:"בֹּקֶר טוֹב!", alt:"Shalom!", model:[clip("Boker tov!", m ? "Yonatan" : "Maya")],
        opts:["Boker tov!", "Lehitraot!", "Toda!"] },
      { n:2, ph:1, type:"A", sp:"Yonatan", line:m ? "Eikh korim lekha?" : "Eikh korim lakh?", he:m ? "אֵיךְ קוֹרְאִים לְךָ?" : "אֵיךְ קוֹרְאִים לָךְ?", en:"What's your name?", cue:"r2",
        ans:"Korim li " + nm() + ".", ansHe:"קוֹרְאִים לִי " + nm() + ".", own:true, model:[],
        opts:["Korim li " + nm() + ".", m ? "Eikh korim lekha?" : "Eikh korim lakh?", "Lehitraot!"] },
      { n:3, ph:1, type:"B", sp:"Maya", line:m ? "Me-eifo ata?" : "Me-eifo at?", he:m ? "מֵאֵיפֹה אַתָּה?" : "מֵאֵיפֹה אַתְּ?", en:"Where are you from?", cue:"r3b",
        ans:"Ani mi-Kanada.", ansHe:"אֲנִי מִקָּנָדָה.", model:[clip("Ani mi-Kanada.", m ? "Yonatan" : "Maya")],
        opts:["Ani mi-Kanada.", "Ani mi-Meksiko.", m ? "Me-eifo ata?" : "Me-eifo at?"] },
      { n:4, ph:2, type:"C", sp:"Yonatan", line:m ? "Ata rotse kafe?" : "At rotsa kafe?", he:m ? "אַתָּה רוֹצֶה קָפֶה?" : "אַתְּ רוֹצָה קָפֶה?", en:"Do you want coffee?", cue:"r4",
        ans:m ? "Lo, ani rotse te." : "Lo, ani rotsa te.", ansHe:m ? "לֹא, אֲנִי רוֹצֶה תֵּה." : "לֹא, אֲנִי רוֹצָה תֵּה.",
        model:[clip(m ? "Lo, ani rotse te." : "Lo, ani rotsa te.", m ? "Yonatan" : "Maya")],
        opts:[m ? "Lo, ani rotse te." : "Lo, ani rotsa te.", m ? "Ken, ani rotse kafe." : "Ken, ani rotsa kafe.", m ? "Lo, ani rotsa te." : "Lo, ani rotse te."] },
      { n:5, ph:2, type:"D", cue:"r5", ans:m ? "Ani rotse glida ktana." : "Ani rotsa glida ktana.", ansHe:m ? "אֲנִי רוֹצֶה גְּלִידָה קְטַנָּה." : "אֲנִי רוֹצָה גְּלִידָה קְטַנָּה.",
        build:["Ani", m ? "rotse" : "rotsa", "glida", "ktana"], tiles:["ktana", "rotsa", "Ani", "katan", "glida", "rotse"],
        model:[clip(m ? "Ani rotse glida ktana." : "Ani rotsa glida ktana.", m ? "Yonatan" : "Maya")],
        opts:[m ? "Ani rotse glida ktana." : "Ani rotsa glida ktana.", m ? "Ani rotse glida katan." : "Ani rotsa glida katan.", m ? "Ani rotsa glida ktana." : "Ani rotse glida ktana."] },
      { n:6, ph:2, type:"E", cue:"r6", ans:"Slikha! Yesh lakhem glida?", ansHe:"סְלִיחָה! יֵשׁ לָכֶם גְּלִידָה?",
        model:[clip("Slikha!", m ? "Yonatan" : "Maya"), clip("Yesh lakhem glida?", "Yonatan")],
        opts:["Slikha! Yesh lakhem glida?", "Toda! Yesh li glida.", "Slikha! Ein lakhem glida."] },
      { n:7, ph:3, type:"F", sp:"Yonatan", line:"Atem rotsim kafe?", he:"אַתֶּם רוֹצִים קָפֶה?", en:"Do you (all) want coffee?", cue:"r7", time:12,
        ans:both ? "Lo, anakhnu rotsot le'ekhol pitsa." : "Lo, anakhnu rotsim le'ekhol pitsa.",
        ansHe:both ? "לֹא, אֲנַחְנוּ רוֹצוֹת לֶאֱכֹל פִּיצָה." : "לֹא, אֲנַחְנוּ רוֹצִים לֶאֱכֹל פִּיצָה.",
        model:[clip(both ? "Lo, anakhnu rotsot le'ekhol pitsa." : "Lo, anakhnu rotsim le'ekhol pitsa.", both ? "Maya" : "Yonatan")] },
      { n:8, ph:3, type:"H", sp:"Yonatan", cue:"r8", time:8, qs:[
        { line:m ? "Ata ohev shokolad?" : "At ohevet shokolad?", he:m ? "אַתָּה אוֹהֵב שׁוֹקוֹלָד?" : "אַתְּ אוֹהֶבֶת שׁוֹקוֹלָד?", en:"Do you like chocolate?",
          ans:m ? "Ken, ani ohev shokolad." : "Ken, ani ohevet shokolad.", ansHe:m ? "כֵּן, אֲנִי אוֹהֵב שׁוֹקוֹלָד." : "כֵּן, אֲנִי אוֹהֶבֶת שׁוֹקוֹלָד.", form:m ? "ohev" : "ohevet",
          model:[clip(m ? "Ken, ani ohev shokolad." : "Ken, ani ohevet shokolad.", m ? "Yonatan" : "Maya")] },
        { line:m ? "Ata tsarikh khalav?" : "At tsrikha khalav?", he:m ? "אַתָּה צָרִיךְ חָלָב?" : "אַתְּ צְרִיכָה חָלָב?", en:"Do you need milk?",
          ans:m ? "Lo, ani lo tsarikh khalav." : "Lo, ani lo tsrikha khalav.", ansHe:m ? "לֹא, אֲנִי לֹא צָרִיךְ חָלָב." : "לֹא, אֲנִי לֹא צְרִיכָה חָלָב.", form:m ? "tsarikh" : "tsrikha",
          model:[clip(m ? "Lo, ani lo tsarikh khalav." : "Lo, ani lo tsrikha khalav.", m ? "Yonatan" : "Maya")] } ] } ];
  }
  function nm(){ var n = ""; try{ n = (A.name || "").trim(); }catch(e){} return n || (es() ? "…" : "…"); }

  /* ---------- state + DOM ---------- */
  var S = null;
  var FACE = { neutral:"😐", happy:"😄", annoyed:"😤", impressed:"🤩", away:"😒" };
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, txt, fn){ var b = el("button", cls, txt); b.type = "button"; b.addEventListener("click", fn); return b; }
  function root(){
    var sec = $id("g17"); if (!sec) return null;
    var r = $id("bx82");
    if (!r){ r = el("div", "bx82"); r.id = "bx82"; sec.append(r); }
    sec.classList.add("bx82-on");
    return r;
  }
  function g(){ try{ return A.gender === "f" ? "f" : "m"; }catch(e){ return "m"; } }

  function start(){
    stopAudio();
    try{ if (typeof B1 !== "undefined" && B1) B1.st = null; }catch(e){}
    try{ if (typeof BS !== "undefined" && BS){ BS.st = null; if (BS.P) BS.P.stopTimer(); } }catch(e){}
    show("g17");
    var fg = Math.random() < 0.5 ? "f" : "m";
    S = { g:g(), fg:fg, pat:5, chips:false, phase:1, i:0, R:rounds(g(), fg), phaseStartPat:{ 1:5 }, over:false };
    var r = root(); r.innerHTML = "";
    r.className = "bx82 bx-dark";
    var ent = el("div", "bx-ent");
    var scene = el("div", "bx-ent-scene"); scene.innerHTML = '<div class="bx-sign">CAFÉ SABABA</div><div class="bx-clock">08:00 · Tel Aviv</div>';
    var nc = el("div", "bx-namecard", t("card"));
    var goal = el("p", "bx-goal", t("goal"));
    var go = btn("bx-cta bx-enter", t("tap"), function(){
      try{ unlockAudio(); }catch(e){}
      sfx("pop"); ent.classList.add("bx-leave");
      setTimeout(function(){ mountStage(); nextRound(); }, 420);
    });
    var dv = el("img", "bx-devil bx-devil-ent"); dv.src = BOSS_AV[1]; dv.alt = ""; dv.setAttribute("aria-hidden", "true"); dv.decoding = "async";
    scene.prepend(dv);
    ent.append(scene, nc, goal, go); r.append(ent);
  }

  function mountStage(){
    var r = root(); r.innerHTML = ""; r.className = "bx82";
    var top = el("div", "bx-top");
    var ph = el("div", "bx-ph"); ph.id = "bxPh";
    var cups = el("div", "bx-cups"); cups.id = "bxCups"; cups.setAttribute("aria-label", "patience");
    for (var i = 0; i < 5; i++){ var c = el("span", "bx-cup", "☕"); cups.append(c); }
    top.append(ph, cups);
    var ch = el("div", "bx-char bx-walk"); ch.id = "bxChar";
    ch.innerHTML = '<div class="bx-queue" aria-hidden="true"></div><div class="bx-face" aria-hidden="true"></div><div class="bx-cname"></div>';
    var bub = el("div", "bx-bubble"); bub.id = "bxBub";
    var play = el("div", "bx-play"); play.id = "bxPlay";
    var fb = el("div", "bx-fb"); fb.id = "bxFb"; fb.hidden = true;
    r.append(top, ch, bub, play, fb);
    paintCups(); who("Yonatan"); mood("neutral");
  }
  function who(n){ S.who = n; var c = $id("bxChar"); if (!c) return; c.classList.toggle("is-maya", n === "Maya");
    c.querySelector(".bx-cname").textContent = n === "Maya" ? t("maya") : t("card"); }
  function mood(m){ var c = $id("bxChar"); if (!c) return; c.dataset.mood = m; c.querySelector(".bx-face").textContent = FACE[m] || FACE.neutral;
    c.classList.remove("bx-bump"); void c.offsetWidth; c.classList.add("bx-bump"); }
  function paintCups(shake){ var cs = document.querySelectorAll("#bxCups .bx-cup");
    cs.forEach(function(c, k){ var on = k < S.pat; c.classList.toggle("empty", !on); });
    if (shake != null && cs[shake]){ cs[shake].classList.add("bx-shake"); setTimeout(function(){ cs[shake] && cs[shake].classList.remove("bx-shake"); }, 600); } }
  function lose1(){
    if (S.over) return false;
    S.pat = Math.max(0, S.pat - 1); paintCups(S.pat); sfx("bad"); mood("annoyed");
    toastCup();
    return S.pat <= 0;
  }
  function toastCup(){ var c = $id("bxCups"); if (!c) return; var x = el("b", "bx-minus", t("lost")); c.append(x); setTimeout(function(){ x.remove(); }, 1100); }
  function paintPh(){ var p = $id("bxPh"); if (!p) return; var R = S.R[S.i];
    p.textContent = (S.phase === 2 ? t("rush") : S.phase === 3 ? t("last") : t("open")) + " · " + t("round") + " " + R.n + "/8"; }
  function paintWave(on){ var w = document.querySelector("#bxBub .bx-wave"); if (w) w.classList.toggle("on", !!on); }

  function banner(txt, cb){
    var r = root(), b = el("button", "bx-banner", ""); b.type = "button";
    b.innerHTML = "<b></b><small></small>"; b.querySelector("b").textContent = txt; b.querySelector("small").textContent = t("skip");
    var done = false, fin = function(){ if (done) return; done = true; b.classList.add("out"); setTimeout(function(){ b.remove(); cb(); }, 180); };
    b.addEventListener("click", fin); r.append(b); sfx("pop");
    var q = $id("bxChar"); if (q) q.classList.toggle("bx-crowd", true);
    setTimeout(fin, 1200);
  }

  function nextRound(){
    if (S.over) return;
    if (S.i >= S.R.length) return win();
    var R = S.R[S.i];
    if (R.ph !== S.phase){ S.phase = R.ph; S.phaseStartPat[R.ph] = S.pat; return banner(R.ph === 2 ? t("rush") : t("last"), function(){ runRound(R); }); }
    runRound(R);
  }
  function clearRound(){ stopAudio(); stopRing(); try{ v39MicRelease(); }catch(e){} S.onRecStart = null;
    var p = $id("bxPlay"); if (p) p.innerHTML = ""; var b = $id("bxBub"); if (b){ b.innerHTML = ""; b.className = "bx-bubble"; } hideFb(); }
  function runRound(R){
    clearRound(); paintPh(); mood("neutral"); who(R.sp === "Maya" ? "Maya" : "Yonatan");
    S.replays = 0; S.tries = 0; S.chipped = false; S.answered = false;
    if (R.type === "A" || R.type === "C" || R.type === "F") return listen(R, R.line, R.he, R.en, function(){ sayIt(R); });
    if (R.type === "B") return listen(R, R.line, R.he, R.en, function(){ pickWho(R); });
    if (R.type === "D") return buildRound(R);
    if (R.type === "E") return goalRound(R);
    if (R.type === "H") return rapid(R, 0);
  }

  /* listen bubble: waveform + replay, text hidden until answered */
  function listen(R, line, he, en, then){
    var b = $id("bxBub"); b.innerHTML = ""; b.className = "bx-bubble is-listen";
    var w = el("div", "bx-wave"); for (var i = 0; i < 9; i++) w.append(el("i"));
    var txt = el("div", "bx-btxt"); txt.hidden = true;
    txt.innerHTML = "<b></b><span class='bx-he' dir='rtl'></span><small></small>";
    txt.querySelector("b").textContent = line; txt.querySelector(".bx-he").textContent = he; txt.querySelector("small").textContent = en;
    var rp = btn("bx-replay", "🔁", function(){
      if (AU.playing) return;
      S.replays++;
      if (S.replays >= 2){ if (lose1()) return loseScene(); }
      rp.title = S.replays >= 1 ? t("replayCost") : t("replay");
      pauseRing(true); play([clip(line, R.sp)], function(){ pauseRing(false); });
    });
    rp.setAttribute("aria-label", t("replay")); rp.title = t("replay");
    b.append(w, rp, txt);
    var f = clip(line, R.sp);
    pauseRing(true);
    play([f], function(){ pauseRing(false); if (then){ var tt = then; then = null; tt(); } });
  }
  function reveal(){ var x = document.querySelector("#bxBub .bx-btxt"); if (x) x.hidden = false; S.answered = true; }

  /* cue strip under the bubble */
  function cue(R, extra){
    var p = $id("bxPlay"); p.innerHTML = "";
    var c = el("div", "bx-cue"); c.textContent = t(R.cue); p.append(c);
    if (extra) p.append(extra);
    return p;
  }
  function statusChips(R){
    var row = el("div", "bx-status");
    if (R.type === "C"){ row.append(el("span", "bx-st no", "👎☕"), el("span", "bx-st yes", "👍🍵")); }
    if (R.type === "F"){
      var me = el("span", "bx-st who " + S.g, (S.g === "f" ? "🙋🏻‍♀️ " : "🙋🏻‍♂️ ") + t("you"));
      var fr = el("span", "bx-st who " + S.fg, (S.fg === "f" ? "👧🏽 " : "👦🏽 ") + t("friend"));
      row.append(me, el("span", "bx-plus", "+"), fr, el("span", "bx-st yes", "🍕"), el("span", "bx-st no", "👎☕"));
    }
    if (R.type === "B"){ row.append(el("span", "bx-pass", "🛂 " + t("passport") + " · 🇨🇦 Kanada")); }
    return row;
  }

  /* say-it: record + compare, one free retry, then options at −1 (phase 3: no options) */
  function sayIt(R, opt){
    opt = opt || {};
    var extra = el("div", "bx-saywrap");
    if (R.type === "C" || R.type === "F" || R.type === "B") extra.append(statusChips(R));
    var p = cue(R, extra);
    if (opt.cueKey){ p.querySelector(".bx-cue").textContent = t(opt.cueKey); }
    var say = el("div", "bx-say");
    var ring = el("div", "bx-ringwrap");
    var mic = btn("bx-mic", "", function(){ record(mic, function(){ recorded(); }, function(why){ noMic(why); }); });
    setRecLabel(mic, "rec");
    ring.append(mic);
    if (R.time || opt.time){ ring.prepend(ringSvg()); }
    var tools = el("div", "bx-tools");
    var note = el("div", "bx-note"); note.setAttribute("aria-live", "polite");
    say.append(ring, tools, note); p.append(say);
    var ans = opt.ans || R.ans, ansHe = opt.ansHe || R.ansHe, model = opt.model || R.model;
    function recorded(){
      tools.innerHTML = "";
      var target = el("div", "bx-target"); target.innerHTML = "<small></small><b></b><span class='bx-he' dir='rtl'></span>";
      target.querySelector("small").textContent = t("sayAns"); target.querySelector("b").textContent = ans; target.querySelector(".bx-he").textContent = ansHe;
      if (R.alt) target.querySelector("b").textContent = ans + " / " + R.alt;
      var mine = btn("bx-pill", "▶ " + t("mine"), function(){ if (!v39Mic.url) return; stopAudio(); player.onended = null; player.src = v39Mic.url; var pp = player.play(); if (pp && pp.catch) pp.catch(function(){}); });
      tools.append(target, mine);
      var ml = (model || []).filter(Boolean);
      if (!R.own && ml.length){
        var mb = btn("bx-pill", "▶ " + t("model"), function(){ play(ml); }); mb.hidden = true; tools.append(mb);
        hasClip(ml[0], function(ok){ mb.hidden = !ok; });
      }
      note.textContent = R.own ? t("compareOwn") : t("compare");
      var row = el("div", "bx-row2");
      row.append(btn("bx-cta", t("right"), function(){ judge(true); }), btn("bx-ghost", t("retry"), function(){ judge(false); }));
      tools.append(row);
      stopRing();
    }
    function noMic(why){
      if (why === "empty"){ note.textContent = t("empty"); return; }
      mic.hidden = true; note.textContent = t(why === "blocked" ? "blocked" : "nomic");
      tools.innerHTML = ""; tools.append(btn("bx-cta", t("said"), function(){ recorded(); }));
    }
    function judge(ok){
      if (ok){ reveal(); return good(R, ans, ansHe, model, opt.after); }
      S.tries++;
      if (S.phase === 3 && (R.type === "H" || S.tries >= 2)){   // last call: no options (rapid fire: no retry)
        reveal(); var dead = lose1(); return bad(R, ans, ansHe, model, dead, opt.after);
      }
      if (S.tries === 1){ tools.innerHTML = ""; setRecLabel(mic, "again"); if (mic.hidden) tools.append(btn("bx-cta", t("said"), function(){ recorded(); })); note.textContent = t("retry") + " · 1/1"; sfx("tap"); return; }
      tools.innerHTML = ""; note.textContent = "";
      tools.append(btn("bx-ghost bx-opts-btn", t("useOpts"), function(){ if (lose1()) return loseScene(); S.chips = true; S.chipped = true; chips(R, opt); }));
    }
    S.onRecStart = function(){ stopRing(); };
    if (R.time || opt.time) startRing(opt.time || R.time, function(){ // time is up
      try{ if (v39Mic.rec && v39Mic.rec.state === "recording") return; }catch(e){}
      reveal(); var dead = lose1(); note.textContent = t("timeUp"); bad(R, ans, ansHe, model, dead, opt.after, true);
    });
  }
  function chips(R, opt){
    var p = $id("bxPlay"); p.innerHTML = "";
    var c = el("div", "bx-cue", t("whyPick")); p.append(c);
    var list = el("div", "bx-opts"), right = (opt && opt.ans) || R.ans;
    shuffle(R.opts.slice()).forEach(function(o){
      var b = btn("bx-opt", o, function(){
        if (list.classList.contains("done")) return;
        list.classList.add("done");
        if (o === right){ b.classList.add("ok"); reveal(); return good(R, R.ans, R.ansHe, R.model); }
        b.classList.add("bad"); list.querySelectorAll(".bx-opt").forEach(function(x){ if (x.textContent === right) x.classList.add("ok"); });
        reveal(); var dead = lose1(); bad(R, R.ans, R.ansHe, R.model, dead, null, false, true);
      });
      b.lang = "he-Latn"; list.append(b);
    });
    p.append(list);
  }
  function shuffle(a){ for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* B. hear & pick: who is she asking? then the passport answer */
  function pickWho(R){
    var p = $id("bxPlay"); p.innerHTML = "";
    p.append(el("div", "bx-cue", t("pickWho")));
    var other;
    if (S.fg !== S.g) other = { g:S.fg, name:t("friend"), face:S.fg === "f" ? "👧🏽" : "👦🏽" };
    else other = S.g === "f" ? { g:"m", name:"Yonatan", face:"👦🏻" } : { g:"f", name:"Noa", face:"👧🏻" };
    var me = { g:S.g, name:t("you"), face:S.g === "f" ? "🙋🏻‍♀️" : "🙋🏻‍♂️", me:true };
    var row = el("div", "bx-who");
    shuffle([me, other]).forEach(function(x){
      var b = btn("bx-whob " + x.g, "", function(){
        if (row.classList.contains("done")) return; row.classList.add("done");
        if (x.me){ b.classList.add("ok"); sfx("good"); mood("happy"); setTimeout(function(){ sayIt(R); }, 500); return; }
        b.classList.add("bad"); row.querySelectorAll(".bx-whob").forEach(function(y){ if (y !== b) y.classList.add("ok"); });
        reveal(); var dead = lose1();
        fbCard({ ok:false, why:t("whyListen"), ans:R.line, he:R.he, model:[clip(R.line, R.sp)], dead:dead, go:function(){ sayIt(R); } });
      });
      b.innerHTML = "<span class='av'></span><b></b><small></small>";
      b.querySelector(".av").textContent = x.face; b.querySelector("b").textContent = x.name; b.querySelector("small").textContent = x.g === "f" ? t("mascF") : t("mascM");
      row.append(b);
    });
    p.append(row);
  }

  /* D. build & say */
  function buildRound(R){
    var b = $id("bxBub"); b.className = "bx-bubble is-goal"; b.innerHTML = "<div class='bx-goalic'>🍦 <small>small</small></div>";
    if (es()) b.querySelector("small").textContent = "pequeño";
    var p = cue(R);
    var slots = el("div", "bx-slots"), tiles = el("div", "bx-tiles"), picked = [];
    function paint(){ slots.innerHTML = ""; for (var i = 0; i < R.build.length; i++){ var s = el("span", "bx-slot" + (picked[i] ? " full" : ""), picked[i] ? picked[i].w : ""); slots.append(s); }
      chk.disabled = picked.length !== R.build.length; }
    R.tiles.forEach(function(w){ var tb = btn("bx-tile", w, function(){ if (tb.disabled || picked.length >= R.build.length) return; tb.disabled = true; picked.push({ w:w, b:tb }); sfx("tap"); paint(); }); tiles.append(tb); });
    var clr = btn("bx-ghost bx-sm", t("clear"), function(){ picked.forEach(function(x){ x.b.disabled = false; }); picked = []; paint(); });
    var chk = btn("bx-cta", t("check"), function(){
      var bad = -1; for (var i = 0; i < R.build.length; i++){ if (picked[i].w !== R.build[i]){ bad = i; break; } }
      if (bad < 0){ sfx("good"); mood("happy"); slots.classList.add("ok"); setTimeout(function(){ sayIt(R, { cueKey:"r5say", showBuilt:true }); showBuilt(R); }, 600); return; }
      slots.children[bad].classList.add("bad");
      var dead = lose1();
      fbCard({ ok:false, why:t("whyBuild").replace("{g}", S.g === "f" ? t("mascF") : t("mascM")).replace("{v}", R.build[1]), ans:R.ans, he:R.ansHe, model:R.model, dead:dead,
        go:function(){ picked.forEach(function(x){ x.b.disabled = false; }); picked = []; paint(); } });
    });
    var row = el("div", "bx-row2"); row.append(clr, chk);
    p.append(slots, tiles, row); paint();
  }
  function showBuilt(R){ var b = $id("bxBub"); b.innerHTML = ""; var x = el("div", "bx-built", R.ans); b.append(x); }

  /* E. ask it */
  function goalRound(R){
    var b = $id("bxBub"); b.className = "bx-bubble is-goal"; b.innerHTML = "<div class='bx-goalic'>🙋 ❓🍦</div>";
    who("Yonatan"); var c = $id("bxChar"); if (c) c.classList.add("bx-back");
    sayIt(R, { after:function(){ var cc = $id("bxChar"); if (cc) cc.classList.remove("bx-back"); } });
  }

  /* H. rapid fire: 2 heard questions, 8 s each, no text, no options */
  function rapid(R, k){
    var q = R.qs[k];
    var Rq = { n:R.n, ph:3, type:"H", sp:"Yonatan", cue:"r8", time:R.time, ans:q.ans, ansHe:q.ansHe, model:q.model, form:q.form };
    S.replays = 0; S.tries = 0;
    var p = $id("bxPlay"); p.innerHTML = "";
    listen(Rq, q.line, q.he, q.en, null);
    sayIt(Rq, { after:function(){ if (k + 1 < R.qs.length){ rapidNext = true; } } , time:R.time });
    var note = document.querySelector("#bxPlay .bx-cue"); if (note) note.textContent = t("r8") + " (" + (k + 1) + "/2)";
    S.rapidK = k;
  }
  var rapidNext = false;

  /* ---------- feedback card (one pattern: result, one-line why, correct form + model, Got it) ---------- */
  function good(R, ans, he, model, after){
    sfx("good"); mood("happy");
    fbCard({ ok:true, ans:ans, he:he, model:R.own ? [] : model, own:R.own, go:function(){ if (after) after(); advance(R); } });
  }
  function bad(R, ans, he, model, dead, after, timeUp, picked){
    var why = R.type === "H" ? t("why8").replace("{f}", R.form || "") : picked ? t("whyPick") : "";
    fbCard({ ok:false, why:timeUp ? t("timeUp") + " " + why : why, ans:ans, he:he, model:R.own ? [] : model, dead:dead, go:function(){ if (after) after(); advance(R); } });
  }
  function advance(R){
    if (S.over) return;
    if (R.type === "H" && S.rapidK === 0){ return rapid(S.R[S.i], 1); }
    S.i++; nextRound();
  }
  function hideFb(){ var f = $id("bxFb"); if (f){ f.hidden = true; f.classList.remove("up"); f.innerHTML = ""; } }
  function fbCard(o){
    var f = $id("bxFb"); f.innerHTML = ""; f.className = "bx-fb " + (o.ok ? "good" : "bad");
    var h = el("div", "bx-fb-h", o.ok ? t("good") : t("bad")); f.append(h);
    if (o.why) f.append(el("p", "bx-fb-why", o.why));
    var a = el("div", "bx-fb-ans"); a.innerHTML = "<b></b><span class='bx-he' dir='rtl'></span>"; a.querySelector("b").textContent = o.ans; a.querySelector(".bx-he").textContent = o.he || ""; f.append(a);
    var ml = (o.model || []).filter(Boolean);
    var mrow = el("div", "bx-fb-row"); f.append(mrow);
    if (o.own && v39Mic.url){ mrow.append(btn("bx-pill", "▶ " + t("mine"), function(){ stopAudio(); player.src = v39Mic.url; var pp = player.play(); if (pp && pp.catch) pp.catch(function(){}); })); }
    if (ml.length){
      hasClip(ml[0], function(ok){
        if (ok){ mrow.append(btn("bx-pill", "▶ " + t("model"), function(){ play(ml); })); setTimeout(function(){ if (!f.hidden) play(ml); }, 350); }
        else mrow.append(el("span", "bx-soon", "🔈 " + t("soon")));
      });
    } else if (!o.own && o.ans) mrow.append(el("span", "bx-soon", "🔈 " + t("soon")));
    var go = btn("hhfb-got bx-got", t("got"), function(){ sfx("tap"); stopAudio(); hideFb(); if (o.dead) return loseScene(); o.go && o.go(); });
    f.append(go);
    f.hidden = false; void f.offsetWidth; f.classList.add("up");
  }

  /* ---------- ring timer (pauses while a clip plays) ---------- */
  var RG = { id:0, left:0, total:0, paused:false, cb:null };
  function ringSvg(){ var d = el("div", "bx-ring"); d.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="46"/><circle class="fg" cx="50" cy="50" r="46"/></svg><b class="bx-ringn"></b>'; return d; }
  function startRing(sec, cb){ stopRing(); RG.left = sec * 1000; RG.total = sec * 1000; RG.cb = cb; RG.last = performance.now();
    RG.id = setInterval(function(){ var now = performance.now(), dt = now - RG.last; RG.last = now; if (RG.paused || AU.playing) return; RG.left -= dt; paintRing(); if (RG.left <= 0){ var c = RG.cb; stopRing(); c && c(); } }, 100); paintRing(); }
  function stopRing(){ clearInterval(RG.id); RG.id = 0; RG.cb = null; }
  function pauseRing(p){ RG.paused = p; }
  function paintRing(){ var fg = document.querySelector("#bxPlay .bx-ring .fg"), n = document.querySelector("#bxPlay .bx-ringn"), w = document.querySelector("#bxPlay .bx-ring"); if (!fg) return;
    var fr = Math.max(0, RG.left / RG.total), C = 2 * Math.PI * 46; fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C * (1 - fr);
    if (n) n.textContent = Math.max(0, Math.ceil(RG.left / 1000)); if (w) w.classList.toggle("red", RG.left <= 3000); }

  /* ---------- endings ---------- */
  function win(){
    clearRound(); S.over = true; mood("impressed");
    var stars = 1 + (S.pat >= 3 ? 1 : 0) + (!S.chips ? 1 : 0);
    S.stars = stars;
    try{ if (window.hhDiffMarkDone) hhDiffMarkDone("boss1", true); }catch(e){}
    try{ if (!A.boss1 || typeof A.boss1 !== "object") A.boss1 = { done:[] }; if (!Array.isArray(A.boss1.done)) A.boss1.done = []; A.boss1.won = 1; A.boss1.stars = Math.max(A.boss1.stars || 0, stars); if (typeof saveA === "function") saveA(); }catch(e){}
    try{ var best = JSON.parse(localStorage.getItem("hhBoss1v82Best") || "0") || 0; if (stars > best) localStorage.setItem("hhBoss1v82Best", String(stars)); }catch(e){}
    var line = S.g === "f" ? "At sababa!" : "Ata sababa!", lineHe = S.g === "f" ? "אַתְּ סַבָּבָה!" : "אַתָּה סַבָּבָה!";
    var b = $id("bxBub"); b.className = "bx-bubble"; b.innerHTML = "<div class='bx-btxt'><b></b><span class='bx-he' dir='rtl'></span></div>";
    b.querySelector("b").textContent = "Toda raba! " + line; b.querySelector(".bx-he").textContent = "תּוֹדָה רַבָּה! " + lineHe;
    play([clip("Toda raba!", "Yonatan"), clip(line, "Yonatan")]);
    var p = $id("bxPlay"); p.innerHTML = "";
    var dv = el("img", "bx-devil bx-devil-win"); dv.src = BOSS_AV[1]; dv.alt = ""; dv.setAttribute("aria-hidden", "true"); dv.decoding = "async";
    var card = el("div", "bx-end win");
    card.append(dv, el("div", "bx-end-h", t("win")));
    var st = el("div", "bx-stars"); for (var i = 0; i < 3; i++) st.append(el("span", i < stars ? "on" : "", "★")); card.append(st);
    var ul = el("ul", "bx-starlist"); [["st1", true], ["st2", S.pat >= 3], ["st3", !S.chips]].forEach(function(x){ ul.append(el("li", x[1] ? "on" : "", (x[1] ? "★ " : "☆ ") + t(x[0]))); }); card.append(ul);
    card.append(el("div", "bx-unlock", "🔓 " + t("unlocked")));
    card.append(btn("bx-cta bx-wide", t("cont"), function(){ stopAudio(); var s = S; S = null; leave(); try{ window.v39Said = 8; }catch(e){}
      finish(es() ? "¡Jefe superado!" : "Boss beaten!", s.stars + " / 3 ★", "Counter Rush · Café Sababa", ""); }));
    root().classList.add("bx-ending");
    p.append(card); confetti(); sfx("win");
  }
  function loseScene(){
    if (!S || S.over) return;
    clearRound(); S.over = true; S.lost = true; mood("away");
    var c = $id("bxChar"); if (c) c.classList.add("bx-turn");
    var r = root(); var sh = el("div", "bx-shutter"); r.append(sh); setTimeout(function(){ sh.classList.add("down"); }, 50);
    var b = $id("bxBub"); b.className = "bx-bubble"; b.innerHTML = "<div class='bx-btxt'><b>Ha-ba ba-tor!</b><span class='bx-he' dir='rtl'>הַבָּא בַּתּוֹר!</span><small></small></div>";
    b.querySelector("small").textContent = t("next");
    play([clip("Ha-ba ba-tor!", "Yonatan")]); sfx("bad");
    var p = $id("bxPlay"); p.innerHTML = "";
    var dv = el("img", "bx-devil bx-devil-lose"); dv.src = BOSS_AV[1]; dv.alt = ""; dv.setAttribute("aria-hidden", "true"); dv.decoding = "async";
    var card = el("div", "bx-end lose"); card.append(dv); card.append(el("div", "bx-end-h", t("loseT")));
    card.append(btn("bx-cta bx-wide", t("retryPh"), function(){ retryPhase(); }));
    card.append(btn("bx-ghost bx-wide", t("backL"), function(){ stopAudio(); S = null; leave(); var bk = document.querySelector("#g17 .back"); if (bk) bk.click(); else { try{ if (typeof openStep === "function") openStep(); }catch(e){} } }));
    root().classList.add("bx-ending");
    p.append(card);
  }
  function retryPhase(){
    var ph = S.phase, sh = document.querySelector("#bx82 .bx-shutter"); if (sh) sh.remove();
    var c = $id("bxChar"); if (c) c.classList.remove("bx-turn");
    S.over = false; S.lost = false; S.pat = Math.max(3, S.phaseStartPat[ph] || 5); paintCups();
    for (var i = 0; i < S.R.length; i++){ if (S.R[i].ph === ph){ S.i = i; break; } }
    S.phase = ph; runRound(S.R[S.i]);
  }
  function leave(){ stopRing(); stopAudio(); try{ v39MicRelease(); }catch(e){} var sec = $id("g17"); if (sec) sec.classList.remove("bx82-on"); var r = $id("bx82"); if (r) r.innerHTML = ""; }
  function confetti(){ var r = root(), k = el("div", "bx-confetti"); for (var i = 0; i < 24; i++){ var s = el("i"); s.style.left = (Math.random() * 100) + "%"; s.style.animationDelay = (Math.random() * .6) + "s";
    s.style.background = ["#9CC9F5", "#FFA8D2", "#FAACCC", "#E4E2DC", "#F9E9C7"][i % 5]; k.append(s); } r.append(k); setTimeout(function(){ k.remove(); }, 2600); }

  /* ---------- hook: boss 1 -> this; other bosses -> the old engine ---------- */
  var _bs = bossStart;
  bossStart = function(n){
    if (+n === 1) return start();
    leave(); S = null;
    return _bs.apply(this, arguments);
  };
  bossStart.__hhg = true;
  starters[17] = function(){ return bossStart((typeof L !== "undefined" && L && LESSON[L.pos] && LESSON[L.pos].boss) || 1); };
  // leaving the section: stop sound, mic and timers
  setInterval(function(){ var sec = $id("g17"); if (S && sec && sec.hidden){ stopRing(); stopAudio(); try{ v39MicRelease(); }catch(e){} S = null; leave(); } }, 600);
  window.hhBoss1v82 = { state:function(){ return S ? { pat:S.pat, phase:S.phase, i:S.i, chips:S.chips, over:S.over, lost:!!S.lost, stars:S.stars, g:S.g, fg:S.fg, playing:AU.playing, ring:RG.left } : null; },
    lose1:function(){ if (S && lose1()) loseScene(); }, start:start };
  (function(){ var prev = bossStart; bossStart = function(n){ var r = prev.apply(this, arguments); try{ bossIntroAvatar(); }catch(e){} return r; }; bossStart.__hhg = true; })();
  window.addEventListener("load", function(){ setTimeout(function(){ var v = $id("oVer"); if (v) v.textContent = "Version hh-v82c"; }, 400); });

  /* v83b: each boss has its own costume avatar of the logo character. Keyed by the boss number SHOWN on the map
     (map order: internal boss 1 = BOSS 1, 4 = BOSS 2, 2 = BOSS 3, 3 = BOSS 4). icons/eli-devil-boss.webp stays as a fallback file. */
  var BOSS_AV = { 1:"icons/av-boss1.webp", 2:"icons/av-boss2.webp", 3:"icons/av-boss3.webp", 4:"icons/av-boss4.webp" };
  function bossShownOfInternal(n){ try{ if (typeof V63_BOSSNUM === "object" && V63_BOSSNUM[n]) return V63_BOSSNUM[n]; }catch(e){} return ({ 1:1, 4:2, 2:3, 3:4 })[n] || 1; }
  function bossShown(node){ var m = String(node && node.id || "").match(/^node-boss(\d)$/); return bossShownOfInternal(m ? +m[1] : 1); }
  /* v83b: Bosses 2-4 (old arena engine): the intro icon becomes that boss's avatar. */
  function bossIntroAvatar(){
    try{
      var sec = $id("g17"); if (!sec || !sec.dataset.boss) return;
      var shown = bossShownOfInternal(+sec.dataset.boss); if (shown === 1) return;
      var ic = document.querySelector("#g17intro .v39-gicon"); if (!ic || ic.querySelector("img.hh-boss-av")) return;
      ic.textContent = ""; ic.classList.add("hh-boss-av-host");
      var img = document.createElement("img"); img.className = "hh-boss-av"; img.src = BOSS_AV[shown]; img.alt = ""; img.setAttribute("aria-hidden", "true"); img.decoding = "async";
      ic.append(img);
    }catch(e){}
  }
  /* v82c: the map's boss nodes show Eli's devil badge instead of the emoji icon (all 4 bosses, both themes). */
  function devilMap(){
    var nodes = document.querySelectorAll("#hMap .hh-node.hh-boss");
    for (var k = 0; k < nodes.length; k++){
      var n = nodes[k]; if (n.querySelector(".hh-devil-badge")) continue;
      var g = n.querySelector(".hh-glyph"); if (g) g.classList.add("hh-devil-hide");
      var img = document.createElement("img"); img.className = "hh-devil-badge"; img.src = BOSS_AV[bossShown(n)] || BOSS_AV[1]; img.alt = ""; img.setAttribute("aria-hidden", "true"); img.decoding = "async";
      n.append(img);
      if (n.classList.contains("done")){ var st = document.createElement("span"); st.className = "hh-devil-star"; st.textContent = "★"; st.setAttribute("aria-hidden", "true"); n.append(st); }
    }
  }
  function hookMap(){
    devilMap();
    var m = document.getElementById("hMap");
    if (m && !m.__devilObs){ m.__devilObs = true; new MutationObserver(function(){ devilMap(); }).observe(m, { childList:true }); }
    if (typeof window.paintHome === "function" && !window.paintHome.__devil){
      var orig = window.paintHome;
      window.paintHome = function(){ var r = orig.apply(this, arguments); try{ devilMap(); }catch(e){} return r; };
      window.paintHome.__devil = true;
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hookMap); else hookMap();
  window.addEventListener("load", function(){ setTimeout(hookMap, 300); });
})();
