/* HEBREW HACK v85: CAFE MISSION (Level 1, Lesson 4 "Magic Four", pilot). Section g24, starters[24]. Loaded after hh-v84.js.
   An optional card in the lesson's Practice extras, behind ONE flag (HH_MISSION_ENABLED, the first line below): false removes it everywhere.
   No AI at runtime: a state machine. Every partner line is pre-written (hh-mission-data.js) and plays from audio/mission/<speaker>-<id>.mp3.
   While a clip does not exist yet, the caption shows with a small "no clip yet" note. No errors.
   Speaking: the say-first pattern of SABABA DAY (hh-sababa.js sayFirstOpen): Web Speech (he-IL) where it works, record-and-compare (v39Record) otherwise.
   Shared with SABABA DAY through window.HH_SBD: norm. Own listen(): HH_SBD.listen only says ok / not ok, and this game needs the words
   (wrong pronoun, ohev / ohevet, tsarikh / tsrikha, the yes / no branch). rotse / rotsa are the same in Hebrew script, so they are never graded.
   Colours: only the existing tokens. Gender chips m #9CC9F5, f #FFA8D2, unisex #E4E2DC. Pink #FAACCC only on buttons (.btn and the mic). */
(function(){
  "use strict";
  var HH_MISSION_ENABLED = false;          /* <<< THE feature flag. false = no card, no game, no saved changes (progress is moved back) */
  var M = window.HH_MISSION; if (!M) return;
  var byId = function(i){ return document.getElementById(i); };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang()) || "en"; }catch(e){ return "en"; } }
  var KEY = "CAF\u00C9 MISSION", GNUM = 24;
  var pk = function(p){ try{ return partKey(p); }catch(e){ return p.key || p.name; } };

  /* ---------- copy (EN here, ES next to it) ---------- */
  var HOW_EN = "You are at Caf\u00E9 Sababa. Order a coffee out loud and handle one small surprise. First you repeat, then you answer from English, then you choose your own replies.";
  var ES = {
    "CAF\u00C9 MISSION":"MISI\u00D3N CAF\u00C9", "Order a coffee, out loud":"Pide un caf\u00E9, en voz alta",
    "You are at Caf\u00E9 Sababa. Order a coffee out loud and handle one small surprise. First you repeat, then you answer from English, then you choose your own replies.":"Est\u00E1s en el Caf\u00E9 Sababa. Pide un caf\u00E9 en voz alta y resuelve una peque\u00F1a sorpresa. Primero repites, despu\u00E9s respondes desde el ingl\u00E9s y al final eliges tus propias respuestas.",
    "ordering at a caf\u00E9, out loud":"pedir en un caf\u00E9, en voz alta",
    "Turn {n} / {t}":"Turno {n} / {t}", "Repeat":"Repite", "From English":"Desde el ingl\u00E9s", "Your reply":"Tu respuesta",
    "Say it after him.":"Dilo despu\u00E9s de \u00E9l.", "Say it after her.":"Dilo despu\u00E9s de ella.",
    "\uD83C\uDFA4 Say it":"\uD83C\uDFA4 Dilo", "\uD83C\uDFA4 Listening\u2026":"\uD83C\uDFA4 Escuchando\u2026", "\uD83C\uDFA4 Again":"\uD83C\uDFA4 Otra vez", "\uD83C\uDFA4 Record":"\uD83C\uDFA4 Grabar", "\uD83C\uDFA4 Record again":"\uD83C\uDFA4 Grabar otra vez",
    "\uD83D\uDD0A Say it with me":"\uD83D\uDD0A D\u00EDlo conmigo", "\uD83D\uDD0A Hear again":"\uD83D\uDD0A Escuchar otra vez", "\u25B6 My voice":"\u25B6 Mi voz",
    "\uD83D\uDCA1 Hint {n}":"\uD83D\uDCA1 Pista {n}", "\uD83D\uDCA1 All hints used":"\uD83D\uDCA1 Pistas usadas",
    "English: {w}":"Ingl\u00E9s: {w}", "First syllables: {w}":"Primeras s\u00EDlabas: {w}", "The whole sentence. Say it after the model.":"La frase completa. Dila despu\u00E9s del modelo.",
    "\uD83D\uDD07 No clip yet. Read the caption.":"\uD83D\uDD07 A\u00FAn no hay audio. Lee el texto.",
    "I said it":"Ya lo dije", "I said yes (ken)":"Dije que s\u00ED (ken)", "I said no (lo)":"Dije que no (lo)",
    "Next \u203A":"Siguiente \u203A", "Finish":"Terminar",
    "Tap the mic and say it.":"Toca el micr\u00F3fono y dilo.", "I did not hear anything. Try again, or tap Hint.":"No escuch\u00E9 nada. Intenta otra vez o toca Pista.",
    "That was English. Say it in Hebrew. Hint 1 shows the word.":"Eso fue ingl\u00E9s. Dilo en hebreo. La pista 1 muestra la palabra.",
    "Not quite. Try again, or tap Hint.":"Casi. Intenta otra vez o toca Pista.",
    "Yes! You said: {s}":"\u00A1S\u00ED! Dijiste: {s}", "Almost! You said: {s}":"\u00A1Casi! Dijiste: {s}", "Yes!":"\u00A1S\u00ED!",
    "Listen once more, then say it with him.":"Esc\u00FAchalo otra vez y d\u00EDlo con \u00E9l.", "Listen once more, then say it with her.":"Esc\u00FAchalo otra vez y d\u00EDlo con ella.",
    "{name} says it again:":"{name} lo dice otra vez:", "Careful:":"Ojo:", "for a man":"para un hombre", "for a woman":"para una mujer", "say ani (I)":"di ani (yo)",
    "Record yourself, play your voice and the model, then tap I said it.":"Gr\u00E1bate, escucha tu voz y el modelo, y toca Ya lo dije.",
    "No microphone here. Say it out loud, then tap I said it.":"Aqu\u00ED no hay micr\u00F3fono. Dilo en voz alta y toca Ya lo dije.",
    "The microphone is blocked here. Say it out loud, then tap I said it.":"El micr\u00F3fono est\u00E1 bloqueado aqu\u00ED. Dilo en voz alta y toca Ya lo dije.",
    "Mission done!":"\u00A1Misi\u00F3n cumplida!", "turns said out loud.":"turnos dichos en voz alta.",
    "Your mission":"Tu misi\u00F3n", "Done well":"Lo hiciste bien", "One to fix":"Una cosa para mejorar", "Saved for your next warm-up.":"Guardado para tu pr\u00F3ximo calentamiento.",
    "{n} turns said out loud":"{n} turnos dichos en voz alta", "no hint":"sin pista",
    "You answered on your own, with no hint: {list}.":"Respondiste solo, sin pista: {list}.",
    "You fixed the wrong drink yourself: {s}":"Arreglaste la bebida equivocada t\u00FA solo: {s}",
    "In turn 6 you chose your own reply: {s}":"En el turno 6 elegiste tu propia respuesta: {s}",
    "You used {w} the right way for you.":"Usaste {w} en la forma correcta para ti.",
    "You said every turn out loud and compared it with the model.":"Dijiste cada turno en voz alta y lo comparaste con el modelo.",
    "You went from repeating to your own replies.":"Pasaste de repetir a tus propias respuestas.",
    "Turn {n}: for {who}, say {right} (not {wrong}).":"Turno {n}: para {who}, di {right} (no {wrong}).",
    "Turn {n}: start with ani (I), not {wrong}.":"Turno {n}: empieza con ani (yo), no con {wrong}.",
    "Turn {n} needed the model. Try again: {s}":"El turno {n} necesit\u00F3 el modelo. Intenta otra vez: {s}",
    "Turn {n} needed the whole sentence. Try again: {s}":"El turno {n} necesit\u00F3 la frase completa. Intenta otra vez: {s}",
    "Next time, answer turn 6 with a different sentence, for example: {s}":"La pr\u00F3xima vez, responde el turno 6 con otra frase, por ejemplo: {s}",
    "a man":"un hombre", "a woman":"una mujer"
  };
  function T(en, vars){
    var s = (lang() === "es" && ES[en]) ? ES[en] : en;
    if (vars) s = s.replace(/\{(\w+)\}/g, function(_, k){ return vars[k] != null ? vars[k] : ""; });
    return s;
  }
  var pickL = function(pair){ return lang() === "es" ? pair[1] : pair[0]; };
  /* the prompts say "him / he" (Yonatan); with Noa they say "her / she" */
  function gen(s){ if (!S || S.g !== "f" || lang() === "es") return s; return s.replace(/\bHe asks\b/g, "She asks").replace(/\bTell him\b/g, "Tell her"); }

  /* ---------- placing the card in Lesson 4 (Practice extras, before "Now you can") ---------- */
  function remap(id, oldKeys, newKeys){
    var st = A[id]; if (!st) return;
    var had = (st.parts && st.parts.length) || st.pos > 0 || st.completed > 0;
    if (had){
      if (st.completed > 0){ st.parts = newKeys.map(function(k, i){ return i; }); st.pos = 0; }
      else {
        st.parts = (st.parts || []).map(function(i){ return newKeys.indexOf(oldKeys[i]); }).filter(function(i){ return i >= 0; });
        var at = oldKeys[st.pos || 0], n = newKeys.indexOf(at); st.pos = n < 0 ? 0 : n;
      }
    }
    try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
  }
  function part(){ return { type:"game", sec:"Practice", opt:true, g:GNUM, key:KEY, icon:"\u2615", name:KEY, sub:"Order a coffee, out loud", xp:10, how:HOW_EN }; }
  function place(){
    var LS = LESSONS[M.lesson]; if (!LS || !LS.parts) return;
    var parts = LS.parts, keys = parts.map(pk), has = keys.indexOf(KEY);
    var st = A[M.lesson];
    if (HH_MISSION_ENABLED){
      if (has >= 0) return;
      var at = keys.indexOf("Now you can"); if (at < 0) at = parts.length;
      parts.splice(at, 0, part());
      if (st && !st.lay85){ var nk = parts.map(pk); remap(M.lesson, keys, nk); st.lay85 = 1; try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){} }
    } else if (st && st.lay85){
      /* switched off after it was on: move saved progress back to the layout without the card (it sat before "Now you can") */
      var a2 = keys.indexOf("Now you can"); if (a2 < 0) a2 = keys.length;
      var withKeys = keys.slice(); withKeys.splice(a2, 0, KEY);
      remap(M.lesson, withKeys, keys); delete st.lay85; try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
    }
  }
  try{ place(); }catch(e){ console.warn("hh85 place", e); }
  try{ if (CUR && LESSONS[CUR]) LESSON = LESSONS[CUR].parts; }catch(e){}
  if (!HH_MISSION_ENABLED){ window.HHMission = { enabled:false }; return; }

  /* ---------- Hebrew helpers (grading) ---------- */
  var NS = /[\u0591-\u05C7]/g, FIN = { "\u05DA":"\u05DB", "\u05DD":"\u05DE", "\u05DF":"\u05E0", "\u05E3":"\u05E4", "\u05E5":"\u05E6" };
  function norm(s){ return String(s || "").replace(NS, "").replace(/[\u05DA\u05DD\u05DF\u05E3\u05E5]/g, function(c){ return FIN[c]; }).replace(/[^\u05D0-\u05EA\s]/g, " ").replace(/\s+/g, " ").trim(); }
  function toks(s){ var n = norm(s); return n ? n.split(" ") : []; }
  function lev(a, b){ var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++) d[i] = [i]; for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[m][n]; }
  function has(tokens, word){
    var w = norm(word); if (!w) return false;
    return tokens.some(function(t){ if (t === w) return true; if (w.length <= 3 || t.length <= 3) return false; return 1 - lev(t, w) / Math.max(t.length, w.length) >= 0.75; });
  }
  var REV = { m:{}, f:{} };
  M.words.forEach(function(w){ var he = norm(w[1]); if (!(he in REV.m)) REV.m[he] = w[0]; REV.f[he] = w[0]; });
  M.words.forEach(function(w){ (w[4] || []).forEach(function(a){ var h = norm(a); if (!(h in REV.m)) REV.m[h] = w[0]; if (!(h in REV.f)) REV.f[h] = w[0]; }); });
  var OTHER_PRON = { "\u05D0\u05EA\u05D4":"ata", "\u05D0\u05EA":"at", "\u05D4\u05D5\u05D0":"hu", "\u05D4\u05D9\u05D0":"hi", "\u05D0\u05E0\u05D7\u05E0\u05D5":"anakhnu", "\u05D0\u05EA\u05DD":"atem", "\u05D0\u05EA\u05DF":"aten", "\u05D4\u05DD":"hem", "\u05D4\u05DF":"hen" };
  function latOf(tokens, g){ return tokens.map(function(t){ return REV[g][t]; }).filter(Boolean).join(" "); }

  /* grade(turn, alternatives from the recogniser, learner gender) -> { heard, english, ok, flags, branch, said } */
  function grade(t, alts, g){
    var out = { heard:alts.length > 0, english:false, ok:false, flags:[], branch:null, said:"", gOk:[] };
    if (!out.heard) return out;
    out.english = alts.every(function(a){ return /[A-Za-z]/.test(a) && !/[\u05D0-\u05EA]/.test(a); });
    var lists = alts.map(toks), best = lists[0] || [];
    var okIdx = -1;
    lists.some(function(tk, i){
      var ok = t.accept.some(function(alt){ return alt.every(function(group){ return group.some(function(w){ return has(tk, w); }); }); });
      if (ok){ okIdx = i; return true; } return false; });
    if (okIdx >= 0){ out.ok = true; best = lists[okIdx]; }
    out.tokens = best; out.said = latOf(best, g);
    /* gender-graded words: only the form for the other gender is an error */
    (t.gender || []).forEach(function(sp){
      var other = g === "m" ? "f" : "m", wrong = norm(sp[other].he), right = norm(sp[g].he);
      if (best.indexOf(wrong) >= 0 && best.indexOf(right) < 0) out.flags.push({ type:"gender", said:sp[other].lat, said_g:other, fix:sp[g].lat, fix_g:g });
      else if (best.indexOf(right) >= 0) out.gOk.push(sp[g].lat);
    });
    /* a wrong pronoun (the turn expects ani) */
    if (t.pron){
      var ani = best.some(function(x){ return lev(x, "\u05D0\u05E0\u05D9") <= 1 && x.length <= 4; });
      var wrongP = best.filter(function(x){ return OTHER_PRON[x]; })[0];
      if (!ani && wrongP) out.flags.push({ type:"pron", said:OTHER_PRON[wrongP], fix:"ani" });
    }
    if (t.id === "t1" && (has(best, "\u05D5\u05D0\u05EA\u05D4") || has(best, "\u05D5\u05D0\u05EA") && best.indexOf("\u05D5\u05D0\u05EA") >= 0)) out.branch = "ve";
    if (t.id === "t6" && best.indexOf("\u05DC\u05D0") >= 0 && best.indexOf("\u05DB\u05DF") < 0) out.branch = "no";
    return out;
  }

  /* ---------- speech: Web Speech where it works (own listen: it returns the words) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var spk = { rec:null, busy:false, off:false };
  function speechOk(){ var o = true; try{ if (window.HH_SBD && HH_SBD.speechOk) o = HH_SBD.speechOk(); }catch(e){} return !!SR && o && !spk.off; }
  function stopListen(){ try{ if (spk.rec){ spk.rec.__drop = true; spk.rec.abort(); } }catch(e){} spk.rec = null; spk.busy = false; }
  function listen(done){
    var r, fin = false, to;
    function end(res){ if (fin) return; fin = true; clearTimeout(to); spk.busy = false; spk.rec = null; done(res); }
    try{ r = new SR(); r.lang = "he-IL"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false; }catch(e){ spk.off = true; return done({ err:"unsupported" }); }
    spk.rec = r; spk.busy = true;
    r.onresult = function(e){ var alts = []; try{ for (var i = 0; i < e.results.length; i++) for (var j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript); }catch(x){} alts = alts.filter(function(a){ return String(a || '').trim(); }); end({ alts:alts }); };
    r.onerror = function(e){ var c = e && e.error;
      if (c === "no-speech" || c === "aborted") return end({ alts:[] });
      if (c === "not-allowed" || c === "service-not-allowed"){ spk.off = true; return end({ err:"blocked" }); }
      spk.off = true; end({ err:"unsupported" }); };
    r.onend = function(){ if (r.__drop){ fin = true; return; } end({ alts:[] }); };
    to = setTimeout(function(){ try{ r.stop(); }catch(e){} }, 6500);
    try{ stopAudio(); r.start(); }catch(e){ spk.off = true; end({ err:"unsupported" }); }
  }

  /* ---------- clips: a manifest (audio/mission/clips.json, written by tools/check-mission.js --write) says which exist ---------- */
  var HAVE = {}, manifest = null;
  function loadManifest(cb){
    if (manifest){ return cb(); }
    try{ fetch("audio/mission/clips.json").then(function(r){ return r.ok ? r.json() : { have:[] }; }).then(function(j){ (j.have || []).forEach(function(f){ HAVE[f] = 1; }); manifest = true; cb(); }).catch(function(){ manifest = true; cb(); }); }
    catch(e){ manifest = true; cb(); }
  }
  var PT = 0;
  function stopAudio(){ PT++; try{ player.onended = null; player.onerror = null; player.pause(); }catch(e){} }
  function clipOf(id){ return M.clipDir + S.P.pre + "-" + id + ".mp3"; }
  function playLines(ids, done){
    var files = ids.map(clipOf).filter(function(f){ return HAVE[f]; }), tok = ++PT;
    try{ player.onended = null; player.pause(); }catch(e){}
    if (!files.length){ if (done) setTimeout(function(){ if (tok === PT) done(false); }, 0); return false; }
    (function next(){
      if (tok !== PT) return;
      var f = files.shift();
      if (!f){ try{ player.onended = null; player.onerror = null; }catch(e){} if (done) done(true); return; }
      player.onended = function(){ setTimeout(next, 120); }; player.onerror = function(){ setTimeout(next, 0); };
      try{ player.src = AUDIO_BASE + f; player.playbackRate = 1; var p = player.play(); if (p && p.catch) p.catch(function(){ setTimeout(next, 0); }); }catch(e){ next(); }
    })();
    return true;
  }
  function lineText(id){ return M.lines[id][S.g]; }
  function gloss(id){ return lang() === "es" ? M.lines[id].es : M.lines[id].en; }

  /* ---------- the game ---------- */
  var S = null;
  function turnDef(i){ return i === 6 && S.branch === "no" ? M.turn7b : M.turns[i]; }
  function mount(){
    if (byId("g24")) return;
    var sec = el("section"); sec.id = "g24"; sec.hidden = true; sec.className = "msn-sec";
    sec.innerHTML =
      '<div class="top"><div class="bar"><i id="g24bar"></i></div><div class="count" id="g24count"></div></div>' +
      '<div class="card msn-card" id="g24card">' +
        '<div class="msn-head"><span class="msn-stage" id="g24stage"></span><span class="msn-lvl" id="g24lvl" aria-hidden="true"></span></div>' +
        '<div class="msn-round" id="g24round">' +
          '<div class="msn-who" id="g24who"></div>' +
          '<div class="msn-bubble" id="g24bubble"><div class="msn-b-lat" id="g24blat"></div><div class="msn-b-he" id="g24bhe" lang="he" dir="rtl" hidden></div><div class="msn-b-en" id="g24ben"></div>' +
            '<div class="msn-b-row"><button class="pill" id="g24hear" type="button"></button></div><div class="msn-noclip" id="g24noclip" hidden></div></div>' +
          '<div class="msn-task" id="g24task"></div>' +
          '<div class="msn-target" id="g24target" hidden><div class="msn-t-lat" id="g24tlat"></div><div class="msn-t-he" id="g24the" lang="he" dir="rtl" hidden></div><div class="msn-t-en" id="g24ten"></div></div>' +
          '<div class="msn-hint" id="g24hint" aria-live="polite" hidden></div>' +
          '<div class="msn-btns"><button class="hh-recbtn" id="g24rec" type="button"></button><button class="pill" id="g24with" type="button"></button></div>' +
          '<div class="msn-btns msn-btns2"><button class="pill" id="g24hbtn" type="button"></button><button class="pill" id="g24mine" type="button" hidden></button></div>' +
          '<div class="msn-btns msn-btns2" id="g24self" hidden></div>' +
          '<div class="msn-note" id="g24note" aria-live="polite"></div>' +
          '<div class="msn-reply" id="g24reply" hidden></div>' +
        '</div>' +
        '<div class="msn-end" id="g24end" hidden></div>' +
      '</div>' +
      '<div class="row" id="g24nextRow" hidden><button class="btn" id="g24next" type="button"></button></div>';
    byId("play").append(sec);
    byId("g24rec").addEventListener("click", onRec);
    byId("g24with").addEventListener("click", onWithMe);
    byId("g24hbtn").addEventListener("click", onHint);
    byId("g24hear").addEventListener("click", function(){ if (S) speakAsk(false); });
    byId("g24next").addEventListener("click", onNext);
    byId("g24mine").addEventListener("click", function(){ try{ if (!v39Mic.url) return; stopAudio(); player.src = v39Mic.url; var p = player.play(); if (p && p.catch) p.catch(function(){}); }catch(e){} });
    setInterval(function(){ if (sec.hidden && S && S.phase !== "idle") cleanup(); }, 500);
  }
  function cleanup(){ stopListen(); stopAudio(); try{ v39MicRelease(); }catch(e){} if (S) S.phase = "idle"; }

  function start(){
    mount();
    var g = (typeof A !== "undefined" && A && A.gender === "f") ? "f" : "m";
    S = { g:g, P:M.partner[g], i:0, branch:"yes", recs:[], t:null, phase:"idle", mode:speechOk() ? "speech" : "record" };
    show("g24"); byId("g24").hidden = false;
    loadManifest(function(){ if (S && S.phase === "idle") beginTurn(); });
    var gp = byId("gPron"); if (gp) gp.hidden = true;
    setTimeout(function(){ try{ if (window.HHStart && HHStart.unarm) HHStart.unarm(); }catch(e){} }, 0);   /* the start card needs no second Start press */
  }
  var STAGES = { A:"Repeat", B:"From English", C:"Your reply" };
  function beginTurn(){
    var def = turnDef(S.i);
    S.t = { def:def, miss:0, silence:0, eng:0, hint:0, withMe:0, done:false, outcome:null, flags:[], said:"", gOk:[], branch:null, selfBranch:null };
    S.phase = "turn";
    var sec = byId("g24"); sec.hidden = false;
    byId("g24round").hidden = false; byId("g24end").hidden = true; byId("g24nextRow").hidden = true;
    byId("g24bar").style.width = Math.round(S.i / 7 * 100) + "%";
    byId("g24count").textContent = T("Turn {n} / {t}", { n:S.i + 1, t:7 });
    byId("g24stage").textContent = def.icon + " " + T(STAGES[def.stage]);
    byId("g24lvl").textContent = def.stage === "A" ? "\u25CF\u25CF\u25CF" : def.stage === "B" ? "\u25CF\u25CF\u25CB" : "\u25CF\u25CB\u25CB";
    var who = byId("g24who"); who.innerHTML = ""; who.append(hhWhoBadge(S.P));
    byId("g24hear").textContent = T("\uD83D\uDD0A Hear again");
    var task = byId("g24task");
    task.textContent = def.stage === "A" ? T(S.g === "m" ? "Say it after him." : "Say it after her.") : gen(pickL(def.prompt));
    task.className = "msn-task st-" + def.stage;
    var tg = byId("g24target"); tg.hidden = def.stage !== "A";
    paintTarget();
    var h = byId("g24hint"); h.hidden = true; h.textContent = "";
    var hb = byId("g24hbtn"); hb.hidden = def.stage === "A"; hb.disabled = false; hb.textContent = T("\uD83D\uDCA1 Hint {n}", { n:1 });
    byId("g24with").textContent = T("\uD83D\uDD0A Say it with me"); byId("g24with").disabled = false;
    var rec = byId("g24rec"); rec.disabled = false; rec.hidden = false; rec.className = "hh-recbtn";
    rec.textContent = S.mode === "speech" ? T("\uD83C\uDFA4 Say it") : T("\uD83C\uDFA4 Record");
    byId("g24mine").hidden = true; byId("g24self").hidden = true; byId("g24self").innerHTML = "";
    byId("g24reply").hidden = true; byId("g24reply").innerHTML = "";
    var note = byId("g24note"); note.className = "msn-note"; note.textContent = S.mode === "record" ? T("Record yourself, play your voice and the model, then tap I said it.") : T("Tap the mic and say it.");
    paintBubble(def.ask);
    speakAsk(true);
    try{ window.scrollTo(0, 0); }catch(e){}
  }
  function paintTarget(){
    var def = S.t.def, L = lineText(def.model);
    byId("g24tlat").textContent = L.lat; byId("g24ten").textContent = gloss(def.model);
    var he = byId("g24the"), show = false; try{ show = !!(A && A.showHe); }catch(e){}
    he.hidden = !show; he.textContent = L.he;
  }
  function paintBubble(id){
    var L = lineText(id);
    byId("g24blat").textContent = L.lat; byId("g24ben").textContent = gloss(id);
    var he = byId("g24bhe"), show = false; try{ show = !!(A && A.showHe); }catch(e){}
    he.hidden = !show; he.textContent = L.he;
    var nc = byId("g24noclip"), miss = !HAVE[clipOf(id)];
    nc.hidden = !miss; nc.textContent = miss ? T("\uD83D\uDD07 No clip yet. Read the caption.") : "";
  }
  /* the partner's question; in a Repeat turn the model sentence follows it, so you hear it once before you say it */
  function speakAsk(first){
    var def = S.t.def, ids = [def.ask];
    if (first && def.stage === "A") ids.push(def.model);
    playLines(ids);
  }

  function onWithMe(){
    if (!S || !S.t || S.t.done) return;
    S.t.withMe++;
    byId("g24target").hidden = false; paintTarget();
    playLines([S.t.def.model]);
    var nc = !HAVE[clipOf(S.t.def.model)]; if (nc){ var n = byId("g24note"); n.className = "msn-note"; n.textContent = T("\uD83D\uDD07 No clip yet. Read the caption."); }
  }
  function onHint(){
    var t = S.t; if (!t || t.done || t.def.stage === "A") return;
    t.hint = Math.min(3, t.hint + 1); note("");
    var box = byId("g24hint"), def = t.def, hn = def.hint; box.hidden = false;
    if (t.hint === 1) box.textContent = "\uD83D\uDCA1 " + T("English: {w}", { w:pickL(hn.en) });
    else if (t.hint === 2) box.textContent = "\uD83D\uDCA1 " + T("First syllables: {w}", { w:hn[S.g] });
    else { box.textContent = "\uD83D\uDCA1 " + T("The whole sentence. Say it after the model."); byId("g24target").hidden = false; paintTarget(); playLines([def.model]); }
    var hb = byId("g24hbtn");
    if (t.hint >= 3){ hb.disabled = true; hb.textContent = T("\uD83D\uDCA1 All hints used"); }
    else hb.textContent = T("\uD83D\uDCA1 Hint {n}", { n:t.hint + 1 });
    try{ sfx("tap"); }catch(e){}
  }

  function note(txt, cls){ var n = byId("g24note"); n.className = "msn-note" + (cls ? " " + cls : ""); n.textContent = txt; }
  function onRec(){
    var t = S && S.t; if (!t || t.done) return;
    var rec = byId("g24rec");
    if (S.mode === "speech"){
      if (spk.busy){ stopListen(); rec.classList.remove("on"); rec.textContent = T("\uD83C\uDFA4 Again"); return; }
      rec.classList.add("on"); rec.textContent = T("\uD83C\uDFA4 Listening\u2026"); note("");
      listen(function(res){
        rec.classList.remove("on"); if (!S || S.t !== t || t.done) return;
        if (res.err){ S.mode = "record"; setupRecord(); note(T(res.err === "blocked" ? "The microphone is blocked here. Say it out loud, then tap I said it." : "No microphone here. Say it out loud, then tap I said it."), ""); showSelf(true); return; }
        handleSpeech(res.alts);
      });
    } else {
      if (typeof v39Record !== "function"){ note(T("No microphone here. Say it out loud, then tap I said it.")); showSelf(true); return; }
      v39Record(rec, function(){ rec.textContent = T("\uD83C\uDFA4 Record again"); byId("g24mine").hidden = false; byId("g24mine").textContent = T("\u25B6 My voice"); showSelf(false); note(T("Record yourself, play your voice and the model, then tap I said it.")); },
        function(why){ rec.hidden = true; note(T(why === "blocked" ? "The microphone is blocked here. Say it out loud, then tap I said it." : "No microphone here. Say it out loud, then tap I said it.")); showSelf(true); });
    }
  }
  function setupRecord(){ var rec = byId("g24rec"); rec.className = "hh-recbtn"; rec.textContent = T("\uD83C\uDFA4 Record"); }
  /* record-and-compare: nothing is graded; "I said it" (turn 6: yes / no) ends the turn */
  function showSelf(noMic){
    var box = byId("g24self"); box.innerHTML = ""; box.hidden = false; var t = S.t;
    function btn(label, branch){ var b = el("button", "pill msn-self", T(label)); b.type = "button"; b.addEventListener("click", function(){ if (t.done) return; t.selfBranch = branch; resolve("good", { said:"", flags:[], gOk:[], branch:branch === "no" ? "no" : null, self:true }); }); box.append(b); }
    if (t.def.id === "t6"){ btn("I said yes (ken)", "yes"); btn("I said no (lo)", "no"); } else btn("I said it", null);
  }

  function handleSpeech(alts){
    var t = S.t, def = t.def, g = grade(def, alts, S.g);
    if (!g.heard){
      t.silence++;
      if (t.silence >= 2 && def.stage !== "A" && t.hint < 3){ onHint(); }
      note(T("I did not hear anything. Try again, or tap Hint."), "bad"); byId("g24rec").textContent = T("\uD83C\uDFA4 Again"); return;
    }
    if (g.english){
      t.eng++; if (t.hint < 1 && def.stage !== "A") onHint();
      note(T("That was English. Say it in Hebrew. Hint 1 shows the word."), "bad"); byId("g24rec").textContent = T("\uD83C\uDFA4 Again"); return;
    }
    if (g.ok && !g.flags.length) return resolve("good", g);
    if (g.ok && g.flags.length) return resolve("fix", g);
    t.miss++;
    if (t.miss >= 2) return resolve("recast", g);
    playLines(["huh"]);
    note(T("Not quite. Try again, or tap Hint."), "bad"); byId("g24rec").textContent = T("\uD83C\uDFA4 Again");
    if (def.stage !== "A" && t.hint < 1) onHint();
  }

  /* ---------- the partner answers: reaction, or the one recast ---------- */
  function resolve(kind, g){
    var t = S.t, def = t.def; if (t.done) return;
    t.done = true; t.outcome = kind; t.flags = g.flags || []; t.said = g.said || ""; t.gOk = g.gOk || []; t.branch = g.branch || null;
    stopListen(); try{ v39MicRelease(); }catch(e){}
    if (def.id === "t6") S.branch = (kind !== "recast" && (g.branch === "no" || t.selfBranch === "no")) ? "no" : "yes";
    var reactId = def.react;
    if (kind === "good" || kind === "fix"){ if (def.reactBranch && g.branch && def.reactBranch[g.branch]) reactId = def.reactBranch[g.branch]; }
    S.recs.push({ id:def.id, stage:def.stage, kind:kind, hint:t.hint, withMe:t.withMe, miss:t.miss, flags:t.flags, said:t.said, gOk:t.gOk, self:!!g.self, mode:S.mode });
    ["g24rec", "g24with", "g24hbtn"].forEach(function(i){ byId(i).disabled = true; });
    byId("g24self").hidden = true; byId("g24rec").classList.remove("on"); byId("g24rec").textContent = S.mode === "speech" ? T("\uD83C\uDFA4 Say it") : T("\uD83C\uDFA4 Record");
    var rep = byId("g24reply"); rep.innerHTML = ""; rep.hidden = false;
    var seq = [];
    if (kind === "good"){
      note(!g.self && g.said ? T("Yes! You said: {s}", { s:cap(g.said) }) : T("Yes!"), "good");
      try{ sfx("good"); }catch(e){}
    } else {
      /* the single correction of this turn: the partner says the right sentence, then moves on */
      note("", "");
      if (kind === "recast"){ note(T(S.g === "m" ? "Listen once more, then say it with him." : "Listen once more, then say it with her."), "soft"); try{ sfx("soft"); }catch(e){} }
      else { try{ sfx("good"); }catch(e){} note(T("Almost! You said: {s}", { s:cap(g.said) }), "soft"); }
      var rb = el("div", "msn-recast"); rb.append(el("div", "msn-r-tag", T("{name} says it again:", { name:S.P.name })));
      var ml = lineText(def.model); rb.append(el("div", "msn-r-lat", ml.lat), el("div", "msn-r-en", gloss(def.model)));
      (g.flags || []).forEach(function(f){ rb.append(flagRow(f)); });
      rep.append(rb); seq.push(def.model);
    }
    var rl = lineText(reactId), rr = el("div", "msn-react"); rr.append(el("b", "msn-rx-lat", rl.lat), el("span", "msn-rx-en", gloss(reactId))); rep.append(rr); seq.push(reactId);
    if (kind === "good" && (g.flags || []).length){ /* not reachable: flags make it a "fix" */ }
    playLines(seq);
    var miss = seq.filter(function(id){ return !HAVE[clipOf(id)]; }).length === seq.length;
    if (miss){ var nc = byId("g24noclip"); nc.hidden = false; nc.textContent = T("\uD83D\uDD07 No clip yet. Read the caption."); }
    var last = S.i >= 6;
    byId("g24next").textContent = last ? T("Finish") : T("Next \u203A");
    byId("g24nextRow").hidden = false;
    try{ byId("g24next").scrollIntoView({ block:"nearest", behavior:"smooth" }); }catch(e){}
  }
  function cap(s){ s = String(s || ""); return s ? s.charAt(0).toUpperCase() + s.slice(1) + "." : ""; }
  function flagRow(f){
    var row = el("div", "msn-flag"); row.append(el("span", "msn-flag-tag", T("Careful:")));
    if (f.type === "gender"){
      row.append(el("span", "msn-chip " + f.said_g, f.said), el("span", "msn-arrow", "\u2192"), el("span", "msn-chip " + f.fix_g, f.fix),
        el("span", "msn-flag-why", T(f.fix_g === "m" ? "for a man" : "for a woman")));
    } else {
      row.append(el("span", "msn-chip u", f.said), el("span", "msn-arrow", "\u2192"), el("span", "msn-chip u", f.fix), el("span", "msn-flag-why", T("say ani (I)")));
    }
    return row;
  }
  function onNext(){
    if (!S || !S.t || !S.t.done || S.phase === "end") return;
    stopAudio();
    if (S.i >= 6) return end();
    S.i++; beginTurn();
  }

  /* ---------- end: 2 things done well + 1 to fix, from what was said ---------- */
  function feedback(){
    var R = S.recs, speech = R.some(function(r){ return r.mode === "speech"; });
    var good = [], fix = null, byId_ = function(id){ return R.filter(function(r){ return r.id === id; })[0]; };
    var defOf = function(id){ return id === "t7b" ? M.turn7b : M.turns.filter(function(t){ return t.id === id; })[0]; };
    var turnNo = function(r){ return R.indexOf(r) + 1; };
    var modelOf = function(r){ var d = defOf(r.id); return lineText(d.model).lat; };
    var clean = R.filter(function(r){ return r.kind === "good" && r.hint === 0 && r.withMe === 0 && r.stage !== "A"; });
    var tw = byId_("t5"), t6 = byId_("t6");
    if (speech){
      if (tw && tw.kind === "good" && tw.hint === 0 && tw.withMe === 0 && tw.said) good.push({ k:"twist", s:T("You fixed the wrong drink yourself: {s}", { s:cap(tw.said) }) });
      if (t6 && t6.kind !== "recast" && t6.said) good.push({ k:"t6", s:T("In turn 6 you chose your own reply: {s}", { s:cap(t6.said) }) });
      var gw = []; R.forEach(function(r){ (r.gOk || []).forEach(function(w){ if (gw.indexOf(w) < 0) gw.push(w); }); });
      if (gw.length) good.push({ k:"gender", s:T("You used {w} the right way for you.", { w:gw.join(" / ") }) });
      if (clean.length >= 2) good.push({ k:"clean", s:T("You answered on your own, with no hint: {list}.", { list:(lang() === "es" ? "turnos " : "turns ") + clean.map(turnNo).join(", ") }) });
    }
    good.push({ k:"said", s:T("You said every turn out loud and compared it with the model.") });
    good.push({ k:"ladder", s:T("You went from repeating to your own replies.") });
    var seen = {}, pick = []; good.forEach(function(x){ if (pick.length < 2 && !seen[x.k]){ seen[x.k] = 1; pick.push(x.s); } });
    /* the one to fix: gender, then pronoun, then a recast turn, then a turn that needed the whole sentence, else a next step */
    var fl = null; R.forEach(function(r){ r.flags.forEach(function(f){ if (!fl || (fl.f.type !== "gender" && f.type === "gender")) fl = { r:r, f:f }; }); });
    var rc = R.filter(function(r){ return r.kind === "recast"; })[0], h3 = R.filter(function(r){ return r.hint >= 3 || r.withMe > 0; }).filter(function(r){ return r.stage !== "A"; })[0];
    if (fl && fl.f.type === "gender"){
      fix = { kind:"gender", text:T("Turn {n}: for {who}, say {right} (not {wrong}).", { n:turnNo(fl.r), who:T(S.g === "m" ? "a man" : "a woman"), right:fl.f.fix, wrong:fl.f.said }), turn:fl.r.id, lat:lineText(defOf(fl.r.id).model).lat };
    } else if (fl){
      fix = { kind:"pronoun", text:T("Turn {n}: start with ani (I), not {wrong}.", { n:turnNo(fl.r), wrong:fl.f.said }), turn:fl.r.id, lat:modelOf(fl.r) };
    } else if (rc){
      fix = { kind:"recast", text:T("Turn {n} needed the model. Try again: {s}", { n:turnNo(rc), s:modelOf(rc) }), turn:rc.id, lat:modelOf(rc) };
    } else if (h3){
      fix = { kind:"hint", text:T("Turn {n} needed the whole sentence. Try again: {s}", { n:turnNo(h3), s:modelOf(h3) }), turn:h3.id, lat:modelOf(h3) };
    } else {
      var alt = S.g === "m" ? "Ani rotse uga." : "Ani rotsa uga.";
      fix = { kind:"next", text:T("Next time, answer turn 6 with a different sentence, for example: {s}", { s:alt }), turn:"t6", lat:alt };
    }
    return { good:pick, fix:fix };
  }
  function saveFix(fx){
    var d = defOfTurn(fx.turn), L = d ? lineText(d.model) : { lat:fx.lat, he:"" };
    var item = { lesson:M.lesson, mission:M.id, kind:fx.kind, lat:L.lat, he:L.he, en:d ? M.lines[d.model].en : "", es:d ? M.lines[d.model].es : "", clip:d ? clipOf(d.model) : "", gender:S.g, at:new Date().toISOString() };
    try{
      var st = JSON.parse(localStorage.getItem(M.fixKey) || "null") || { v:1, hist:[] };
      st.last = item; st.hist = (st.hist || []).concat([item]).slice(-10); localStorage.setItem(M.fixKey, JSON.stringify(st));
    }catch(e){}
    return item;
  }
  function defOfTurn(id){ return id === "t7b" ? M.turn7b : M.turns.filter(function(t){ return t.id === id; })[0]; }

  function end(){
    S.phase = "end"; stopListen(); stopAudio(); try{ v39MicRelease(); }catch(e){}
    byId("g24round").hidden = true; byId("g24nextRow").hidden = true; byId("g24bar").style.width = "100%"; byId("g24count").textContent = ""; byId("g24stage").textContent = "\uD83C\uDFC1 " + T("CAF\u00C9 MISSION"); byId("g24lvl").textContent = "";
    var fb = feedback(); saveFix(fb.fix);
    var box = byId("g24end"); box.hidden = false; box.innerHTML = "";
    var said = S.recs.length;
    box.append(el("div", "msn-big", said + " / 7"), el("div", "msn-sub", T("{n} turns said out loud", { n:said })));
    var c1 = el("div", "msn-fb ok"); c1.append(el("h3", "", "\u2B50 " + T("Done well")));
    var ul = el("ul"); fb.good.forEach(function(s){ ul.append(el("li", "", s)); }); c1.append(ul); box.append(c1);
    var c2 = el("div", "msn-fb fix"); c2.append(el("h3", "", "\uD83C\uDFAF " + T("One to fix")), el("p", "", fb.fix.text), el("p", "msn-saved", T("Saved for your next warm-up."))); box.append(c2);
    var nr = byId("g24nextRow"); nr.hidden = false; byId("g24next").textContent = T("Finish");
    byId("g24next").onclick = function(){
      byId("g24next").onclick = null;
      try{ L.said += said; }catch(e){}
      finish(T("Mission done!"), said + " / 7", T("turns said out loud."), "");
    };
    try{ sfx("win"); }catch(e){}
    try{ window.scrollTo(0, 0); }catch(e){}
    S.fb = fb;
  }

  /* ---------- wiring ---------- */
  function register(){
    try{ if (GAME_SECTIONS.indexOf("g24") < 0) GAME_SECTIONS.push("g24"); }catch(e){}
    starters[GNUM] = start;
    var _show = show;
    show = function(id){ var r = _show.apply(this, arguments); var s = byId("g24"); if (s && id !== "g24") s.hidden = true; if (id !== "g24" && S && S.phase !== "idle") cleanup(); return r; };
    var _stop = stopGame; stopGame = function(){ cleanup(); return _stop.apply(this, arguments); };
    try{ HH40_GAMES[KEY] = HH40_GAMES[KEY] || ["\u2615", "ordering at a caf\u00E9, out loud"]; }catch(e){}
    try{ if (window.HHStart && HHStart.how) HHStart.how[KEY] = HOW_EN; }catch(e){}
  }
  register();
  /* The hook for a later warm-up: HHMission.fixItem() returns the saved "one to fix" as a Say-it-first style item
     { lat, he, en, es, clip } (or null). hh-recall.js warmItems(lid) can put it first for lid "step5": warmItems -> items.unshift(HHMission.fixItem()). Not wired yet. */
  window.HHMission = { enabled:true, start:start, grade:grade, norm:norm, state:function(){ return S; },
    getFix:function(){ try{ return JSON.parse(localStorage.getItem(M.fixKey) || "null"); }catch(e){ return null; } },
    fixItem:function(){ var s = window.HHMission.getFix(); var l = s && s.last; return l ? { lat:l.lat, he:l.he, en:l.en, es:l.es, clip:l.clip } : null; } };
})();
