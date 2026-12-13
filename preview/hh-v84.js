/* HEBREW HACK v84 (Eli, Level 1 close-out). Loaded last. Patch style: nothing is deleted; saved progress moves by part name (lay84).
   1) SWITCH IT leaves Lesson 2 (its data stays as a one-line stub so older saved progress still migrates cleanly).
   2) HHSayIt: "Say first" + "Say them out loud" become ONE card, "Say it", with two stages (game 23). Reusable: HHSayIt.merge(lessonId) for other levels.
   3) HHStart: one uniform start card (icon, title, 1-2 line how-to, optional Easy/Challenge, Start) for every Level 1 game, boss included.
   Copy follows the owner style notes (EN and ES). ES strings live in hh-es-dict.js (EXTRA). */
(function(){
  "use strict";
  var byId = function(i){ return document.getElementById(i); };
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var L1 = ["step3", "l1_8", "l1_7", "step4", "step5", "step8", "step6"];
  var pk = function(p){ try{ return partKey(p); }catch(e){ return p.key || p.name; } };

  /* =====================  2) HHSayIt: the merged speaking card  ===================== */
  var SAY_HOW = "Stage 1: hear it, say it, record yourself and compare. Stage 2: see the English and say it from memory.";
  var SI = { on:false, stage:0, lid:"", said1:0 };
  function sayPart(){ return { type:"game", sec:"Speak", g:23, key:"Say it", icon:"🎙", name:"Say it", sub:"Hear it, then say it from memory", xp:10, how:SAY_HOW }; }

  function chipFor(secId){
    var sec = byId(secId); if (!sec) return null;
    var c = byId("hhsiChip" + secId);
    if (!c){ c = el("div", "hhsi-chip"); c.id = "hhsiChip" + secId; c.setAttribute("aria-live", "polite"); var top = sec.querySelector(".top"); if (top) top.insertAdjacentElement("afterend", c); else sec.insertBefore(c, sec.firstChild); }
    return c;
  }
  function paintChips(){
    var on = SI.on;
    document.body.classList.toggle("hhsi-on", on);
    ["g12", "g20"].forEach(function(id){ var c = chipFor(id); if (!c) return;
      c.hidden = !on; if (on) c.textContent = id === "g12" ? "Say it · 1 / 2 · Hear it, say it" : "Say it · 2 / 2 · From memory"; });
  }
  function startSayIt(){
    SI.on = true; SI.stage = 1; SI.lid = (typeof CUR === "string") ? CUR : ""; SI.said1 = 0;
    try{ HH62.g = 12; HH62.reset(); }catch(e){}
    try{ current = "12"; }catch(e){}
    startSay5();           /* stage 1 = the existing "Say them out loud" engine (mic screen the first time, then hear / record / compare) */
    paintChips();
  }
  function toStage2(){
    var said = 0; try{ said = (s12 && s12.said) || 0; }catch(e){}
    SI.said1 = said; try{ L.said += said; }catch(e){}
    SI.stage = 2;
    try{ current = "20"; }catch(e){}
    var rc = window.HHRecall; if (!rc){ return endSayIt("Say it!", said + " / " + said, "", ""); }
    rc.start("say", SI.lid);       /* stage 2 = the existing "Say it first" engine (English only, ring, then the model) */
    var S = rc.state();
    if (!S.items || !S.items.length){ SI.on = false; paintChips(); try{ L.said += 0; }catch(e){} return endSayIt("Say it!", said + " / " + said, "", ""); }
    paintChips();
    var box = byId("g20intro");
    if (box){
      var h = box.querySelector(".rc-gname"), p = box.querySelector(".rc-theme");
      if (h) h.textContent = "Now from memory";
      if (p) p.textContent = "Stage 2: you see the English. Say it in Hebrew before the ring closes. Then you hear the model.";
    }
    var st = byId("g20stage"); if (st) st.textContent = "⏳ Say it · 2 / 2";
    var go = byId("g20start"); if (go) go.textContent = "Start stage 2";
  }
  var _finish0 = finish;
  function endSayIt(title, big, sub, extra){ SI.on = false; paintChips(); return _finish0.call(null, title, big, sub, extra); }
  finish = function(title, big, sub, extra){
    if (SI.on && SI.stage === 1) return toStage2();
    if (SI.on && SI.stage === 2){ return endSayIt("Say it!", big, sub, extra); }
    return _finish0.apply(this, arguments);
  };
  var _show0 = show;
  show = function(id){
    if (SI.on && id !== "g12" && id !== "g20"){ SI.on = false; paintChips(); }
    return _show0.apply(this, arguments);
  };
  starters[23] = startSayIt;
  try{ if (GAME_SECTIONS.indexOf("g12") < 0) GAME_SECTIONS.push("g12"); }catch(e){}
  try{ HH40_GAMES["Say it"] = HH40_GAMES["Say it"] || ["🎙", "hearing it, saying it, and saying it from memory"]; }catch(e){}

  /* progress: saved state follows the part NAME. "Say it" counts as done only when both old parts were done. */
  function migrate(id, oldKeys, oldOpt, parts){
    var st = A[id]; if (!st || st.lay84) return;
    st.lay84 = 1;
    var keys = parts.map(pk);
    var had = (st.parts && st.parts.length) || st.pos > 0 || st.completed > 0;
    if (had){
      if (st.completed > 0){ st.parts = keys.map(function(k, i){ return i; }); st.pos = 0; }
      else {
        var done = {};
        (st.parts || []).forEach(function(i){ if (oldKeys[i] != null) done[oldKeys[i]] = 1; });
        for (var i = 0; i < Math.min(st.pos || 0, oldKeys.length); i++) if (!oldOpt[oldKeys[i]]) done[oldKeys[i]] = 1;
        var sayDone = !!(done["Say it first"] && done["Say them out loud"]);
        st.parts = keys.map(function(k, j){ return (k === "Say it" ? sayDone : done[k]) ? j : -1; }).filter(function(j){ return j >= 0; });
        var n = parts.findIndex(function(p, j){ return !p.opt && st.parts.indexOf(j) < 0; });
        st.pos = n < 0 ? 0 : n;
      }
    }
    try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
  }
  /* merge the two speaking parts of a lesson into one "Say it" part (idempotent); returns true when it changed */
  function merge(id, opts){
    opts = opts || {};
    var LS = LESSONS[id]; if (!LS || !LS.parts) return false;
    var parts = LS.parts, oldKeys = parts.map(pk), oldOpt = {}; parts.forEach(function(p){ oldOpt[pk(p)] = !!p.opt; });
    var changed = false;
    if (opts.dropSwitchIt){
      var gi = parts.findIndex(function(p){ return p.g === 22 && p.mech === "flip" && /SWITCH IT/.test(p.key || p.name || ""); });
      if (gi >= 0){ parts.splice(gi, 1); changed = true; }
    }
    var a = parts.findIndex(function(p){ return pk(p) === "Say it first"; }), b = parts.findIndex(function(p){ return pk(p) === "Say them out loud"; });
    if (a >= 0 || b >= 0){
      var at = Math.min(a < 0 ? 1e9 : a, b < 0 ? 1e9 : b), sec = (parts[at] && parts[at].sec) || "Speak";
      [a, b].filter(function(x){ return x >= 0; }).sort(function(x, y){ return y - x; }).forEach(function(x){ parts.splice(x, 1); });
      var np = sayPart(); np.sec = sec; parts.splice(at, 0, np); changed = true;
    }
    if (changed) migrate(id, oldKeys, oldOpt, parts);
    return changed;
  }
  window.HHSayIt = { part:sayPart, merge:merge, start:startSayIt, state:function(){ return SI; }, LEVEL1:L1 };
  try{ L1.forEach(function(id){ merge(id, { dropSwitchIt:id === "l1_8" }); }); }catch(e){ console.warn("hh84 merge", e); }
  try{ if (CUR && LESSONS[CUR]) LESSON = LESSONS[CUR].parts; }catch(e){}

  /* =====================  3) HHStart: one start card for every Level 1 game  ===================== */
  var HOW = {
    "SNAP!":"Hear a word, then tap the picture that matches. Is it about someone, or to someone?",
    "PASSPORT CHECK":"Look at the flag, then hear the sentence. Tap MATCH, or NOT A MATCH and fix what is wrong.",
    "Say it":SAY_HOW,
    "FIRST CHAT":"A rooftop party: Noa and Yonatan say hi. Pick or build your reply, then say it.",
    "QUICK REPLY":"Noa and Yonatan text you through one day. Pick or build the reply, then say it.",
    "SABABA DAY":"Noa and Yonatan talk to you through one day. You do not pick: hear the line, say your reply out loud, then hear the model.",
    "PICTURE TRUTH":"Look at the photo and build a caption that is true: he or she, one or many, big or small. Then say it.",
    "COUNTER RUSH":"Café Sababa at rush hour: 12 rounds in 3 stages, from picks to timed replies. Every round ends with you saying it."
  };
  var DIFF = { 8:"g8", 9:"g9", 11:"g11", 13:"g13", 15:"g15" };
  var DIFF_CH = {
    g8:"No written sentence after the audio. Each clip plays twice. 4 choices.",
    g9:"Challenge: 10 photos with groups and traps. The camera changes every time, and the timer drops from 5 to 2.5 seconds.",
    g11:"A status card may swap the word, and Ken is not pre-filled.",
    g13:"All who-forms, plus two extra tiles.",
    g15:"Trap rounds, and no color hints."
  };
  var DKEY = "hhGameDiff";
  function dLoad(){ try{ return JSON.parse(localStorage.getItem(DKEY)) || {}; }catch(e){ return {}; } }
  function dState(k){ var o = dLoad()[k] || {}; return { mode:o.mode === "challenge" ? "challenge" : "easy", easyDone:!!o.easyDone }; }
  function dSet(k, patch){ try{ var all = dLoad(); all[k] = Object.assign(dState(k), patch); localStorage.setItem(DKEY, JSON.stringify(all)); }catch(e){} }
  function levelBox(key){
    var box = el("div", "hh42-diff hhs-lvl"); box.setAttribute("data-key", key);
    var row = el("div", "hh42-seg"); row.setAttribute("role", "group"); row.setAttribute("aria-label", "Game level");
    var easy = document.createElement("button"); easy.type = "button"; easy.dataset.v = "easy"; easy.textContent = "Easy";
    var ch = document.createElement("button"); ch.type = "button"; ch.dataset.v = "challenge"; ch.textContent = "Challenge";
    var note = el("small", "hh42-diff-note", "");
    function paint(){
      var s = dState(key), locked = !s.easyDone;
      easy.setAttribute("aria-pressed", String(s.mode === "easy")); ch.setAttribute("aria-pressed", String(s.mode === "challenge"));
      ch.disabled = locked && s.mode !== "challenge";
      note.textContent = ch.disabled ? (key === "g9" ? "Challenge opens after one Easy run." : "Try after one Easy round.")
        : s.mode === "challenge" ? DIFF_CH[key] : (key === "g9" ? "Easy: 10 photos, mostly one person. No timer at first, then 6 seconds." : "Easy: a gentle start with hints.");
    }
    row.addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b || b.disabled) return; dSet(key, { mode:b.dataset.v }); try{ sfx("tap"); }catch(x){} paint(); });
    row.append(easy, ch); box.append(el("div", "hh42-diff-lab", "Game level"), row, note); paint();
    return box;
  }
  function coveredPart(p){
    if (!p || p.type !== "game") return false;
    if (p.g === 21 || p.g === 22) return false;          /* Now you can… is the end card, not a game */
    try{ return (CUR === "boss1" || L1.indexOf(CUR) >= 0); }catch(e){ return false; }
  }
  function renderUniform(p){
    var card = byId("lCard");
    try{ clearEmbed(); paintBar("lBar", "lCount"); }catch(e){}
    card.innerHTML = ""; card.dataset.hhs = "1";
    var how = HOW[pk(p)] || p.how || "";
    card.append(el("div", "hh-emoji", p.icon), el("h2", "", p.name));
    var box = el("div", "hh40-how hhs-how"); box.append(el("b", "", "How to play"), el("p", "", how));
    card.append(box);
    if (DIFF[p.g]) card.append(levelBox(DIFF[p.g]));
    try{ if (L.prev){ toast(L.prev.split("  ·  ").filter(Boolean).slice(-1)[0]); L.prev = ""; } }catch(e){}
    byId("lGo").textContent = "Start";
    try{ paintBack(); }catch(e){}
    try{ pop(card); go("sLesson"); }catch(e){}
    try{ L._cardSkipped = -1; }catch(e){}
    setTimeout(function(){ try{ if (window.HH73 && HH73.paintHelp) HH73.paintHelp(); }catch(e){} }, 0);
  }
  var _rc0 = renderCard;
  renderCard = function(){
    var p = null; try{ p = L && LESSON[L.pos]; }catch(e){}
    if (p && coveredPart(p)){ unarm(); return renderUniform(p); }
    var c = byId("lCard"); if (c && c.dataset.hhs) delete c.dataset.hhs;
    return _rc0.apply(this, arguments);
  };

  /* After Start on the uniform card, the game's own start button / Easy-Challenge gate is pressed for the learner (once),
     so there is one start, not two. The level they chose on the card is already saved where the game reads it. */
  var ARM = null, obs = null;
  function vis(e){ return !!(e && !e.hidden && e.offsetParent !== null && !e.disabled); }
  function findStart(g){
    var q = function(sel){ var e = document.querySelector(sel); return vis(e) ? e : null; };
    if (g === 20) return q("#g20start");
    if (g === 16) return q("#g16start");
    if (g === 19) return q("#g19start");
    if (g === 8 || g === 11 || g === 13 || g === 15) return q("#g" + g + " .hh42-gate-go");
    if (g === 9) return q("#g9 .v64-next.show") || q("#g9introPlay");     /* SNAP: its first "Part 1" card; the later Part 2 / Part 3 cards stay */
    return null;
  }
  function tick(){
    if (!ARM) return;
    if (Date.now() - ARM.t > 120000){ unarm(); return; }
    var b = findStart(ARM.g);
    if (b){ var g = ARM.g; unarm(); try{ b.click(); }catch(e){} }
  }
  function arm(g){
    unarm(); ARM = { g:g, t:Date.now() };
    obs = new MutationObserver(function(){ setTimeout(tick, 0); });
    obs.observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:["hidden", "class", "style"] });
    setTimeout(tick, 0);
  }
  function unarm(){ ARM = null; if (obs){ obs.disconnect(); obs = null; } }
  byId("lGo").addEventListener("click", function(){
    var p = null; try{ p = L && LESSON[L.pos]; }catch(e){}
    if (p && coveredPart(p) && byId("lCard").dataset.hhs) arm(p.g);
  });
  /* hh-i18n sets #lGo back to "Go" after a card is drawn: keep "Start" on the uniform card (EN / ES) */
  (function(){
    var lgo = byId("lGo"); if (!lgo) return;
    function fix(){ var c = byId("lCard"); if (!c || !c.dataset.hhs) return; var es = false; try{ es = HH_I18N.lang() === "es"; }catch(e){}
      var want = es ? "Empezar" : "Start"; if (lgo.textContent !== want) lgo.textContent = want; }
    new MutationObserver(fix).observe(lgo, { childList:true, characterData:true, subtree:true });
  })();
  /* one how-to text per game: the list, the help and the card all read the same words */
  try{ L1.concat(["boss1"]).forEach(function(id){ var LS = LESSONS[id]; if (!LS || !LS.parts) return; LS.parts.forEach(function(p){ var k = pk(p); if (p.type === "game" && p.g !== 21 && p.g !== 22 && HOW[k]) p.how = HOW[k]; }); }); }catch(e){}
  window.HHStart = { render:renderUniform, how:HOW, covered:coveredPart, arm:arm, unarm:unarm };
})();
