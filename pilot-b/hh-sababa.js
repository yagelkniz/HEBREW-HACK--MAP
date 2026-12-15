/* HEBREW HACK v71: SABABA DAY (L1.7 Thanks, Sorry, Sababa), a standalone in-app game (section g19, starters[19]).
   Audio first (the line is hidden until you answer), a speak step (Web Speech API where it works, record-and-compare otherwise),
   a reaction timer in the last stage only, ve-ata / ve-at chosen from the voice, and the two-job words bevakasha and slikha.
   Loaded last. Patch style: nothing in the other games is changed. Strings: hh-i18n.js (sbd_*, sc_*, h_*, g_*, m_*). */
(function(){
  "use strict";
  var byId = function(i){ return document.getElementById(i); };
  function T(k, vars){
    var s = (window.HH_I18N && HH_I18N.t) ? HH_I18N.t(k, vars) : k;
    if (vars && s) s = String(s).replace(/\{(\w+)\}/g, function(_, n){ return vars[n] != null ? vars[n] : ""; });
    return s;
  }
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function shuffle(a){ a = a.slice(); for (var j = a.length - 1; j > 0; j--){ var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
  function sample(a, n){ return shuffle(a).slice(0, n); }

  /* ---------- cast ---------- */
  var CAST = { y:{ id:"y", name:"Yonatan", g:"m", face:"👦" }, n:{ id:"n", name:"Noa", g:"f", face:"👧" } };
  var other = function(c){ return c === "y" ? "n" : "y"; };

  /* ---------- what the characters say (audio only until answered) ---------- */
  var LINES = {
    boker:   { y:"boker-tov-yoni.mp3",       n:"boker-tov-noa.mp3",  lat:"Boker tov!",  gl:"g_boker" },
    toda:    { y:"toda-yoni.mp3",            n:"toda-dana.mp3",      lat:"Toda!",       gl:"g_toda" },
    todaraba:{ y:"toda-raba-yonatan.mp3",                            lat:"Toda raba!",  gl:"g_todaraba" },
    slikha:  { y:"slikha-yoni.mp3",          n:"slikha-noa.mp3",     lat:"Slikha!",     gl:"g_slikha" },
    hine:    { y:"hine-yonatan.mp3",         n:"hine-noa.mp3",       lat:"Hine.",       gl:"g_hine" },
    nishma:  { y:"ma-nishma-yonatan_q.mp3",  n:"ma-nishma_q.mp3",    lat:"Ma nishma?",  gl:"g_nishma" }
  };
  /* ---------- what you say (Latin label, model clips, Hebrew words to listen for) ---------- */
  var R = {
    bevakasha:{ lat:"Bevakasha.",  model:["bevakasha.mp3"],                                 he:["בבקשה"] },
    toda:     { lat:"Toda!",       model:["kw-toda.mp3"],                                   he:["תודה"] },
    todaraba: { lat:"Toda raba!",  model:["kw-toda-raba.mp3"],                              he:["תודה רבה"] },
    slikha:   { lat:"Slikha!",     model:["slikha-eilai.mp3"],                              he:["סליחה"] },
    einbaaya: { lat:"Ein ba'aya.", model:["kw-ein-baaya.mp3"],                              he:["אין בעיה"] },
    boker:    { lat:"Boker tov!",  model:["boker-tov-eilai.mp3"],                           he:["בוקר טוב"] },
    sababa:   { lat:"Sababa!",     model:["kw-sababa.mp3"],                                 he:["סבבה"] },
    hine:     { lat:"Hine.",       model:["hine.mp3"],                                      he:["הנה"] },
    lehitraot:{ lat:"Lehitraot!",  model:["kw-lehitraot.mp3"],                              he:["להתראות"] },
    nishma:   { lat:"Ma nishma?",  model:["kw-ma-nishma_q.mp3"],                            he:["מה נשמע"] },
    bs_ata:   { lat:"Be-seder, ve-ata?", model:["be-seder-ve-ata_q.mp3"],                    he:["בסדר ואתה"], last:["ואתה"] },
    bs_at:    { lat:"Be-seder, ve-at?",  model:["be-seder-ve-at_q.mp3"],                    he:["בסדר ואת"],  last:["ואת"] },
    ve_ata:   { lat:"Ve-ata?",     model:["kw-ve-ata_q.mp3"],                               he:["ואתה"] },
    ve_at:    { lat:"Ve-at?",      model:["kw-ve-at_q.mp3"],                                he:["ואת"] },
    efshar:   { lat:"Efshar, bevakasha?", model:["kw-efshar-bevakasha.mp3"],                  he:["אפשר בבקשה"] }   /* v87 */
  };

  /* ---------- jobs: one moment each. kind "hear" = a character speaks (audio only); "scene" = a short situation ---------- */
  function wrongs(forced, pool, n){ var f = forced.slice(); var rest = shuffle(pool.filter(function(x){ return f.indexOf(x) < 0; })); return f.concat(rest).slice(0, n); }
  var JOBS = {
    boker:     function(c){ return { kind:"hear", line:"boker", who:c, answer:"boker", wrong:wrongs([], ["lehitraot","einbaaya","slikha","sababa"], 2), hint:"h_boker", mean:"m_boker", say:false }; },
    welcome:   function(c){ var l = (c === "y" && Math.random() < 0.5) ? "todaraba" : "toda";
                            return { kind:"hear", line:l, who:c, answer:"bevakasha", wrong:wrongs(["toda"], ["slikha","boker","hine"], 2), hint:"h_welcome", mean:"m_bevakasha_welcome", say:false, two:"bevakasha" }; },
    sorryReply:function(c){ return { kind:"hear", line:"slikha", who:c, answer:"einbaaya", wrong:wrongs(["bevakasha"], ["toda","boker","sababa"], 2), hint:"h_sorry", mean:"m_einbaaya", say:false, two:"slikha" }; },
    handReply: function(c){ return { kind:"hear", line:"hine", who:c, answer:"todaraba", wrong:wrongs(["bevakasha"], ["slikha","boker","einbaaya"], 2), hint:"h_hand", mean:"m_todaraba", say:false }; },
    please:    function(c){ return { kind:"scene", icon:"🙏", cap:"sc_please", who:c, answer:"efshar", wrong:wrongs(["bevakasha","todaraba"], ["hine","sababa"], 2), hint:"h_please", mean:"m_bevakasha_please", say:false, two:"bevakasha" }; },
    excuse:    function(c){ return { kind:"scene", icon:"🚪", cap:"sc_excuse", who:c, answer:"slikha", wrong:wrongs([], ["hine","sababa","toda"], 2), hint:"h_excuse", mean:"m_slikha_excuse", say:false, two:"slikha" }; },
    bump:      function(c){ return { kind:"scene", icon:"💥", cap:"sc_bump", who:c, answer:"slikha", wrong:wrongs([], ["sababa","hine"], 2), hint:"h_bump", mean:"m_slikha_sorry", say:false, two:"slikha" }; },
    handover:  function(c){ return { kind:"scene", icon:"🫴", cap:"sc_hand", who:c, answer:"hine", wrong:wrongs([], ["lehitraot","nishma","toda"], 2), hint:"h_handover", mean:"m_hine", say:false }; },
    great:     function(c){ return { kind:"scene", icon:"😎", cap:"sc_great", who:c, answer:"sababa", wrong:wrongs([], ["slikha","hine","einbaaya"], 2), hint:"h_great", mean:"m_sababa", say:false }; },
    leave:     function(c){ return { kind:"scene", icon:"👋", cap:"sc_leave", who:c, answer:"lehitraot", wrong:wrongs([], ["boker","hine","einbaaya"], 2), hint:"h_leave", mean:"m_lehitraot", say:false }; },
    voice:     function(c, hide){ var m = CAST[c].g === "m";
                            return { kind:"hear", line:"nishma", who:c, hide:!!hide, answer:m ? "bs_ata" : "bs_at", wrong:[m ? "bs_at" : "bs_ata", "lehitraot"], hint:m ? "h_voice_m" : "h_voice_f", mean:m ? "m_bs_ata" : "m_bs_at", say:false, voiceRound:true }; },
    ask:       function(c){ var m = CAST[c].g === "m";
                            return { kind:"scene", icon:"💬", cap:"sc_ask", who:c, answer:"nishma", wrong:[m ? "ve_ata" : "ve_at", "lehitraot"], hint:"h_ask", mean:"m_nishma", say:false }; }
  };

  /* ---------- build one play: 4 stages, 16 steps, shuffled each time ---------- */
  function build(){
    var rounds = [], c1 = pick(["y","n"]);
    /* stage 1: three of five easy moments, voices mixed */
    sample(["boker","handReply","great","leave","handover"], 3).forEach(function(j, k){
      var who = k % 2 === 0 ? c1 : other(c1);
      var r = JOBS[j](who); r.stage = 1; rounds.push(r);
    });
    /* stage 2: two pairs, each pair is one word in its two jobs (order of the pairs, and inside a pair, is shuffled) */
    var c2 = pick(["y","n"]);
    var pairA = [JOBS.please(c2), JOBS.welcome(other(c2))];
    var pairB = [(Math.random() < 0.5 ? JOBS.excuse : JOBS.bump)(c2), JOBS.sorryReply(other(c2))];
    var pairs = shuffle([pairA, pairB]).map(function(p){ return Math.random() < 0.5 ? p : [p[1], p[0]]; });
    pairs.forEach(function(p){ p.forEach(function(r, i){ r.stage = 2; r.say = true; r.pairEnd = (i === 1); rounds.push(r); }); });
    /* stage 3: the voice decides ve-ata or ve-at (both voices, hidden), then you start the chat */
    var c3 = pick(["y","n"]);
    shuffle([c3, other(c3)]).forEach(function(c){ var r = JOBS.voice(c, true); r.stage = 3; r.say = true; rounds.push(r); });
    var ra = JOBS.ask(pick(["y","n"])); ra.stage = 3; ra.say = true; rounds.push(ra);
    /* stage 4: two timed pass-bys of three beats each */
    var cs = shuffle(["y","n"]);
    var TPL = {
      hallway:function(c){ return [JOBS.boker(c), JOBS.voice(c, false), JOBS.leave(c)]; },
      doorway:function(c){ return [JOBS.excuse(c), JOBS.handReply(c), JOBS.bump(c)]; },
      oops:   function(c){ return [JOBS.sorryReply(c), JOBS.handover(c), JOBS.welcome(c)]; }
    };
    sample(["hallway","doorway","oops"], 2).forEach(function(t, k){
      TPL[t](cs[k]).forEach(function(r, i){ r.stage = 4; r.timed = true; r.say = (i === 2); r.scene = k + 1; r.beat = i + 1; rounds.push(r); });
    });
    rounds.forEach(function(r, i){ r.n = i; });
    return rounds;
  }

  /* ---------- audio ---------- */
  var KNOWN = null;
  function loadKnown(){
    try{ fetch("audio/new-clips.json", { cache:"no-store" }).then(function(r){ return r.ok ? r.json() : []; }).then(function(l){ KNOWN = Array.isArray(l) ? l : []; }).catch(function(){ KNOWN = []; }); }catch(e){ KNOWN = []; }
  }
  function hasClip(f){
    if (!f) return false;
    if (KNOWN && KNOWN.indexOf(f) >= 0) return true;
    try{ if (typeof HH_AUDIO_FILES !== "undefined" && HH_AUDIO_FILES.indexOf(f) >= 0) return true; }catch(e){}
    return KNOWN === null;     /* list not read yet: try to play */
  }
  function playFiles(files, btn){
    files = files.filter(Boolean);
    if (!files.length) return;
    if (window.HH64 && HH64.playSeq) HH64.playSeq(files, btn);
    else if (typeof bgPlay === "function") bgPlay(files);
  }
  function stopAudio(){ try{ player.onended = null; player.pause(); }catch(e){} }

  /* ---------- speaking: Web Speech where it works, record-and-compare otherwise ---------- */
  var NS = /[\u0591-\u05C7]/g;
  function norm(s){ return String(s || "").replace(NS, "").replace(/[^\u05D0-\u05EA\s]/g, " ").replace(/\s+/g, " ").trim(); }
  function lev(a, b){
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++){ d[i] = [i]; }
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return d[m][n];
  }
  function matches(spec, alts){
    return alts.some(function(raw){
      var t = norm(raw); if (!t) return false;
      var toks = t.split(" "), last = toks[toks.length - 1];
      if (spec.last && spec.last.indexOf(last) < 0) return false;
      return spec.he.some(function(h){
        var a = t.replace(/\s/g, ""), b = h.replace(/\s/g, "");
        if (a.indexOf(b) >= 0) return true;
        return 1 - lev(a, b) / Math.max(a.length, b.length) >= 0.78;
      });
    });
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var speech = { ok: !!SR, rec:null, busy:false };
  function stopListen(){ try{ if (speech.rec){ speech.rec.__drop = true; speech.rec.abort(); } }catch(e){} speech.rec = null; speech.busy = false; }
  function listen(spec, done){
    var r, fin = false, to;
    function end(res){ if (fin) return; fin = true; clearTimeout(to); speech.busy = false; speech.rec = null; done(res); }
    try{
      r = new SR(); r.lang = "he-IL"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    }catch(e){ speech.ok = false; return done({ err:"unsupported" }); }
    speech.rec = r; speech.busy = true;
    r.onresult = function(e){
      var alts = [];
      try{ for (var i = 0; i < e.results.length; i++) for (var j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript); }catch(x){}
      end({ ok: matches(spec, alts), heard: alts.length > 0 });
    };
    r.onerror = function(e){
      var c = e && e.error;
      if (c === "no-speech" || c === "aborted") return end({ ok:false, heard:false });
      if (c === "not-allowed" || c === "service-not-allowed"){ speech.ok = false; return end({ err:"blocked" }); }
      speech.ok = false; end({ err:"unsupported" });
    };
    r.onend = function(){ if (r.__drop) { fin = true; return; } end({ ok:false, heard:false }); };
    to = setTimeout(function(){ try{ r.stop(); }catch(e){} }, 6500);
    try{ stopAudio(); r.start(); }catch(e){ speech.ok = false; end({ err:"unsupported" }); }
  }

  /* ---------- section ---------- */
  /* v84 (Eli, Level 1 close-out): SABABA DAY no longer repeats QUICK REPLY. S.mode "say" = hear the line, SAY your reply
     out loud (no options), then hear the model. "pick" keeps the old pick-then-say flow.
     v86 (Eli, Dec 14): back to "pick": every round = hear (or read the scene) and CHOOSE the reply among the options; after a correct
     pick (or when time is up) an optional "Now say it" step: say it aloud, hear the model, optionally record and play back your voice,
     continue with Next. Speech is never checked or scored; only the choice counts. */
  var S = { st:null, rounds:[], timer:null, tick:0, tleft:0, mode:"pick" };
  var TIMER_SEC = 9;
  function tsec(){ return S.mode === "say" ? 12 : TIMER_SEC; }
  function TS(k, vars){ if (S.mode === "say"){ var k2 = "sbd2_" + String(k).replace(/^sbd_/, ""), v = T(k2, vars); if (v && v !== k2) return v; } return T(k, vars); }
  function mount(){
    if (byId("g19")) return;
    var sec = el("section"); sec.id = "g19"; sec.hidden = true; sec.className = "sbd-sec";
    sec.innerHTML =
      '<div class="top"><div class="bar"><i id="g19bar"></i></div><div class="count" id="g19count"></div></div>' +
      '<div class="card sbd-card" id="g19card">' +
        '<div class="sbd-head"><span class="sbd-stage" id="g19stage"></span><span class="hh-gd-streak" id="g19streak" hidden></span></div>' +
        '<div class="sbd-intro" id="g19intro"></div>' +
        '<div class="sbd-banner" id="g19banner" hidden></div>' +
        '<div class="sbd-round" id="g19round" hidden>' +
          '<div class="sbd-timer" id="g19timer" hidden><b></b></div>' +
          '<div class="sbd-who" id="g19who"></div>' +
          '<div class="sbd-stagebox" id="g19stagebox">' +
            '<button class="sbd-play" id="g19play" type="button"><span class="sbd-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="sbd-playtx" id="g19playtx"></span></button>' +
            '<div class="sbd-scene" id="g19scene" hidden><span class="sbd-sic" id="g19sic" aria-hidden="true"></span><span id="g19sx"></span></div>' +
            '<div class="sbd-bubble" id="g19bubble" hidden></div>' +
            '<button class="pill sbd-showwords" id="g19show" type="button"></button>' +
          '</div>' +
          '<p class="sbd-q" id="g19q"></p>' +
          '<div class="sbd-opts" id="g19opts"></div>' +
          '<div class="msg sbd-hint" id="g19hint" aria-live="polite"></div>' +
          '<div class="sbd-twochip" id="g19two" hidden></div>' +
          '<div class="sbd-say" id="g19say" hidden>' +
            '<div class="sbd-say-tag">🎙 <span id="g19saytag"></span></div>' +
            '<div class="sbd-say-lat" id="g19saylat"></div><div class="sbd-say-en" id="g19sayen"></div>' +
            '<div class="hh-reprow sbd-say-btns">' +
              '<button class="pill sbd-model" id="g19model" type="button"></button>' +
              '<button class="hh-recbtn" id="g19rec" type="button"></button>' +
              '<button class="pill" id="g19mine" type="button" hidden></button>' +
            '</div>' +
            '<div class="hh-reprow sbd-say-btns2"><button class="pill" id="g19close" type="button" hidden></button><button class="pill" id="g19isaid" type="button"></button></div>' +
            '<div class="hint sbd-say-note" id="g19saynote" aria-live="polite"></div>' +
          '</div>' +
        '</div>' +
        '<div class="hh-sn-end" id="g19end" hidden></div>' +
      '</div>' +
      '<div class="row" id="g19startRow"><button class="btn" id="g19start" type="button"></button></div>' +
      '<div class="row" id="g19goRow" hidden><button class="btn" id="g19go" type="button"></button></div>' +
      '<div class="row" id="g19nextRow" hidden><button class="btn" id="g19next" type="button"></button></div>' +
      '<div class="row" id="g19doneRow" hidden><button class="btn" id="g19done" type="button"></button></div>';
    byId("play").append(sec);
    byId("g19start").addEventListener("click", function(){ if (!S.st || S.st.phase !== "intro") return; try{ sfx("tap"); }catch(e){} nextStep(); });
    byId("g19go").addEventListener("click", function(){ if (!S.st || S.st.phase !== "banner") return; byId("g19banner").hidden = true; byId("g19goRow").hidden = true; showRound(); });
    byId("g19next").addEventListener("click", function(){ if (!S.st || S.st.phase !== "answered") return; leaveRound(); S.st.i++; nextStep(); });
    byId("g19done").addEventListener("click", function(){
      if (!S.st || S.st.phase !== "end") return;
      try{ if (typeof L !== "undefined" && L) L.said += S.st.said; }catch(e){}
      finish(T("sbd_done_title"), S.st.first + " / " + S.rounds.length, T("sbd_what") + ".", "");
    });
    byId("g19play").addEventListener("click", function(){ replay(); });
    byId("g19show").addEventListener("click", function(){ revealText(true); });
    setInterval(function(){ if (sec.hidden && S.st && S.st.phase !== "idle") cleanup(); }, 500);
  }
  function cleanup(){
    stopTimer(); stopListen(); try{ v39MicRelease(); }catch(e){}
    if (S.st) S.st.phase = "idle";
  }

  /* ---------- start / intro ---------- */
  var REG = false;
  function start(){
    mount(); loadKnown();
    S.rounds = build();
    if (S.mode === "say") S.rounds.forEach(function(r){ r.say = false; if (!speech.ok) r.timed = false; });   /* no pick step: the say step is the round; no clock without speech check */
    S.st = { i:0, first:0, said:0, streak:0, best:0, fast:0, phase:"intro", stage:0, sayDone:false, missed:[] };
    show("g19");
    byId("g19").hidden = false;
    ["g19round","g19banner","g19end","g19goRow","g19nextRow","g19doneRow"].forEach(function(i){ byId(i).hidden = true; });
    byId("g19startRow").hidden = false; byId("g19streak").hidden = true;
    byId("g19stage").textContent = "🗣️ " + T("sbd_name");
    byId("g19bar").style.width = "0%"; byId("g19count").textContent = "";
    byId("g19start").textContent = T("sbd_start");
    var box = byId("g19intro"); box.hidden = false; box.innerHTML = "";
    box.append(el("div", "sbd-gicon", "🗣️"), el("h2", "sbd-gname", T("sbd_name")), el("p", "sbd-theme", TS("sbd_theme")), el("p", "hint sbd-skill", "🎯 " + TS("sbd_skill")));
    var ol = el("ol", "sbd-cards");
    ["sbd_c1","sbd_c2","sbd_c3"].forEach(function(k, i){ var li = el("li", "", TS(k)); li.dataset.n = i + 1; ol.append(li); });
    box.append(ol);
    var ul = el("ol", "sbd-stages"); [1,2,3,4].forEach(function(n){ var li = el("li", "", T("sbd_s" + n)); li.dataset.n = n; ul.append(li); });
    box.append(ul, el("p", "hint", T("sbd_meta")));
    var pb = byId("gPron"); if (pb) pb.hidden = true;
  }
  var STAGE_ICON = { 1:"👂", 2:"🔀", 3:"🎧", 4:"⏱️" };
  function nextStep(){
    var s = S.st, r = S.rounds[s.i];
    if (!r) return end();
    byId("g19intro").hidden = true; byId("g19startRow").hidden = true; byId("g19nextRow").hidden = true;
    if (r.stage !== s.stage && r.stage > 1){
      s.stage = r.stage; s.phase = "banner";
      byId("g19round").hidden = true;
      var b = byId("g19banner"); b.innerHTML = "";
      b.append(el("div", "sbd-bicon", STAGE_ICON[r.stage]), el("h3", "", T("sbd_s" + r.stage)), el("p", "", TS("sbd_i" + r.stage)));
      b.hidden = false; byId("g19goRow").hidden = false; byId("g19go").textContent = T("sbd_go");
      byId("g19stage").textContent = T("sbd_s" + r.stage);
      try{ sfx("win"); }catch(e){}
      return;
    }
    s.stage = r.stage; showRound();
  }

  /* ---------- one step ---------- */
  var cur = null;
  function showRound(){
    var s = S.st, r = S.rounds[s.i];
    s.phase = "round";
    cur = { r:r, misses:0, helped:false, answered:false, said:false, tries:0, t0:Date.now(), revealed:false };
    var total = S.rounds.length;
    byId("g19round").hidden = false; byId("g19banner").hidden = true; byId("g19goRow").hidden = true; byId("g19nextRow").hidden = true;
    byId("g19stage").textContent = STAGE_ICON[r.stage] + " " + T("sbd_s" + r.stage);
    byId("g19bar").style.width = (s.i / total * 100) + "%"; byId("g19count").textContent = (s.i + 1) + " / " + total;
    byId("g19hint").textContent = ""; byId("g19hint").className = "msg sbd-hint";
    byId("g19say").hidden = true; byId("g19two").hidden = true;
    var who = CAST[r.who];
    /* who is up: badge (blue he / pink she), or a mystery marker when the voice has to decide */
    var wb = byId("g19who"); wb.innerHTML = "";
    if (r.hide){ var m = el("div", "sbd-mystery"); m.append(el("span", "sbd-mq", "?"), el("span", "", T("sbd_mystery"))); wb.append(m); }
    else if (typeof hhWhoBadge === "function") wb.append(hhWhoBadge(who));
    else wb.append(el("b", "", who.name));
    var hear = r.kind === "hear", line = hear ? LINES[r.line] : null, file = hear ? (line[r.who] || line.y) : "";
    cur.file = file;
    byId("g19play").hidden = !hear; byId("g19play").classList.remove("busy"); byId("g19playtx").textContent = T("sbd_listen");
    var sc = byId("g19scene"), bub = byId("g19bubble");
    bub.hidden = true; bub.innerHTML = "";
    sc.hidden = hear;
    if (!hear){ byId("g19sic").textContent = r.icon; byId("g19sx").textContent = T(r.cap, { who:who.name }); }
    byId("g19show").hidden = !hear; byId("g19show").textContent = T("sbd_show");
    byId("g19q").textContent = r.voiceRound ? TS("sbd_q_voice") : hear ? TS("sbd_q_hear") : TS("sbd_q_scene");
    var an = byId("g19ans"); if (an) an.hidden = true;
    /* options */
    var ob = byId("g19opts"); ob.innerHTML = ""; ob.hidden = S.mode === "say";
    if (S.mode !== "say") shuffle([r.answer].concat(r.wrong)).forEach(function(k){
      var b = el("button", "sbd-opt", R[k].lat); b.type = "button"; b.dataset.k = k;
      b.addEventListener("click", function(){ choose(k, b); });
      ob.append(b);
    });
    /* timer: late stage only. In a hear step it starts after the line has played */
    stopTimer(); var tm = byId("g19timer"); tm.hidden = !r.timed; tm.classList.remove("late");
    if (r.timed) tm.firstChild.style.width = "100%";
    if (hear){
      if (!hasClip(file)){ revealText(false); }   /* no clip on this device: show the words, nothing is hidden for nothing */
      else { playFiles([file], byId("g19play")); }
      if (r.timed) setTimeout(function(){ if (cur && cur.r === r && !cur.answered) startTimer(); }, 1800);
    } else if (r.timed) startTimer();
    if (S.mode === "say") sayFirstOpen();
  }
  function replay(){ if (cur && cur.file) playFiles([cur.file], byId("g19play")); }
  function renderBubble(){
    var r = cur.r, line = LINES[r.line], who = CAST[r.who], b = byId("g19bubble"); b.innerHTML = "";
    /* in a "whose voice?" step the name stays hidden until you have answered: the name would give the gender away */
    if (!(r.hide && !cur.answered)) b.append(el("b", "sbd-bn", who.name + ":"));
    b.append(el("span", "sbd-bl", " “" + line.lat + "”"), el("em", "sbd-bg", " " + T(line.gl)));
    b.hidden = false;
  }
  function revealText(helped){
    if (!cur) return;
    if (cur.revealed && !cur.answered) return;
    cur.revealed = true; if (helped && !cur.answered) cur.helped = true;
    renderBubble(); byId("g19show").hidden = true;
  }

  /* ---------- timer ---------- */
  function startTimer(){
    stopTimer();
    var r = cur.r, tm = byId("g19timer"); if (!r.timed) return;
    cur.tstart = Date.now(); S.tleft = tsec();
    S.timer = setInterval(function(){
      if (!cur || cur.answered){ stopTimer(); return; }
      var left = tsec() - (Date.now() - cur.tstart) / 1000, f = Math.max(0, left / tsec());
      tm.firstChild.style.width = (f * 100) + "%"; tm.classList.toggle("late", f < 0.34);
      if (left <= 0){ stopTimer(); timeUp(); }
    }, 100);
  }
  function stopTimer(){ if (S.timer){ clearInterval(S.timer); S.timer = null; } }
  function timeUp(){
    if (!cur || cur.answered) return;
    cur.timedOut = true; cur.misses++;
    if (S.mode === "say"){ stopListen(); try{ v39MicRelease(); }catch(e){} byId("g19say").hidden = true; sayFirstAnswer(true); }
    lockOptions(); markRight();
    showHint(T(cur.r.hint, { who:CAST[cur.r.who].name }) , "bad", T("sbd_late"));
    finishRound(false, true);
  }

  /* ---------- answering ---------- */
  function lockOptions(){ [].forEach.call(byId("g19opts").querySelectorAll(".sbd-opt"), function(b){ b.disabled = true; }); }
  function markRight(){
    var b = byId("g19opts").querySelector('.sbd-opt[data-k="' + cur.r.answer + '"]'); if (b) b.classList.add("ok");
  }
  function showHint(text, cls, head){
    var h = byId("g19hint"); h.className = "msg sbd-hint " + (cls || "");
    h.textContent = ""; if (head) h.append(el("b", "", head + " ")); h.append(document.createTextNode(text));
  }
  function choose(k, btn){
    if (!cur || cur.answered || !S.st || S.st.phase !== "round") return;
    var r = cur.r, who = CAST[r.who];
    if (k !== r.answer){
      cur.misses++; btn.disabled = true; btn.classList.add("bad");
      try{ sfx("soft"); }catch(e){}
      showHint(T(r.hint, { who:who.name }), "bad");
      if (cur.misses >= 2){ var g = byId("g19opts").querySelector('.sbd-opt[data-k="' + r.answer + '"]'); if (g) g.classList.add("glow"); }
      var c = byId("g19card"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
      return;
    }
    stopTimer(); cur.answered = true; btn.classList.add("ok"); lockOptions();
    var first = cur.misses === 0 && !cur.helped;
    var fastEnough = r.timed && cur.tstart && (Date.now() - cur.tstart) < tsec() * 600;
    if (first && fastEnough) S.st.fast++;
    try{ sfx("good"); }catch(e){}
    showHint(T(r.mean), "good", (first ? TS("sbd_ok1") : TS("sbd_ok2")) + " ·");
    finishRound(first, false);
  }
  function finishRound(first, timedOut){
    var s = S.st, r = cur.r;
    cur.answered = true; cur.first = first;
    if (r.hide || r.kind === "hear") revealText(false);
    if (r.hide){ var who = byId("g19who"); who.innerHTML = ""; if (typeof hhWhoBadge === "function") who.append(hhWhoBadge(CAST[r.who])); }
    if (first) s.first++;
    else if (s.missed){ var spec = R[r.answer]; if (!s.missed.some(function(x){ return x.lat === spec.lat; })) s.missed.push({ lat:spec.lat, en:T(r.mean) }); }   /* v86: end card lists the rounds not right on the first try */
    if (typeof hhStreak === "function") hhStreak(s, first, "g19streak");
    /* the "two jobs" chip when a pair is complete */
    if (r.two && r.pairEnd && !timedOut){
      var tc = byId("g19two"); tc.hidden = false; tc.textContent = T("sbd_two") + ": " + (r.two === "bevakasha" ? "bevakasha" : "slikha");
    }
    s.phase = "answered";
    var canSay = S.mode === "pick" ? true : (r.say && !timedOut);   /* v86: optional say step after every round in pick mode */
    if (canSay){ if (S.mode === "pick") openSayOpt(); else openSay(); } else byId("g19say").hidden = true;
    byId("g19nextRow").hidden = false; byId("g19next").textContent = T("sbd_next");
    try{ var h = byId("g19next"); h.scrollIntoView({ block:"nearest", behavior:"smooth" }); }catch(e){}
  }

  /* ---------- say it ---------- */
  function openSay(){
    var r = cur.r, spec = R[r.answer], box = byId("g19say");
    box.hidden = false; cur.sayCount = 0;
    byId("g19saytag").textContent = T("sbd_say");
    byId("g19saylat").textContent = spec.lat; byId("g19sayen").textContent = T(r.mean);
    var model = byId("g19model"); model.textContent = "🔊 " + T("sbd_model");
    model.onclick = function(){ playFiles(spec.model, model); };
    var rec = byId("g19rec"), mine = byId("g19mine"), close = byId("g19close"), isaid = byId("g19isaid"), note = byId("g19saynote");
    rec.className = "hh-recbtn"; rec.disabled = false; rec.hidden = false; mine.hidden = true; close.hidden = true;
    isaid.hidden = false; isaid.disabled = false; isaid.textContent = T("sbd_isaid"); note.textContent = ""; note.className = "hint sbd-say-note";
    cur.mode = speech.ok ? "speech" : "record";
    setMode(spec);
    isaid.onclick = function(){ countSaid(); isaid.disabled = true; isaid.textContent = T("sbd_counted"); try{ sfx("pop"); }catch(e){} };
    if (cur.mode === "speech") playFiles(spec.model, model);   /* hear the model once, then you say it */
  }
  function countSaid(){ if (!cur.said){ cur.said = true; S.st.said++; if (S.mode === "say" && !cur.answered) sayFirstDone(); } }
  function setMode(spec){
    var rec = byId("g19rec"), mine = byId("g19mine"), close = byId("g19close"), note = byId("g19saynote");
    mine.hidden = true; close.hidden = true;
    if (cur.mode === "speech"){
      rec.textContent = "🎙 " + T("sbd_say");
      rec.onclick = function(){
        if (speech.busy){ stopListen(); rec.classList.remove("on"); rec.textContent = "🎙 " + T("sbd_again"); return; }
        rec.classList.add("on"); rec.textContent = "🎙 " + T("sbd_listening"); note.textContent = ""; note.className = "hint sbd-say-note";
        listen(spec, function(res){
          rec.classList.remove("on");
          if (res.err){ cur.mode = "record"; setMode(spec); note.className = "hint sbd-say-note"; note.textContent = res.err === "blocked" ? T("sbd_blocked") : T("sbd_self_first"); return; }
          cur.tries++;
          if (res.ok){ countSaid(); rec.textContent = "🎙 " + T("sbd_again"); note.className = "hint sbd-say-note good"; note.textContent = T("sbd_heard"); byId("g19isaid").hidden = true; try{ sfx("good"); }catch(e){} }
          else { rec.textContent = "🎙 " + T("sbd_again"); note.className = "hint sbd-say-note bad"; note.textContent = TS("sbd_miss"); if (S.mode === "say") sayFirstMiss(); }
        });
      };
    } else {
      rec.textContent = "🎙 " + T("sbd_rec");
      rec.onclick = function(){
        if (typeof v39Record !== "function"){ note.textContent = T("sbd_nomic"); rec.hidden = true; return; }
        v39Record(rec, function(url){
          rec.textContent = "🎙 " + T("sbd_rec_again");
          mine.hidden = false; mine.textContent = "▶ " + T("sbd_mine"); close.hidden = false; close.textContent = T("sbd_close");
          mine.onclick = function(){ if (!v39Mic.url) return; try{ player.onended = null; player.src = v39Mic.url; var p = player.play(); if (p && p.catch) p.catch(function(){}); }catch(e){} };
          close.onclick = function(){ countSaid(); close.disabled = true; byId("g19isaid").hidden = true; note.className = "hint sbd-say-note good"; note.textContent = T("sbd_heard"); try{ sfx("good"); }catch(e){} };
          close.disabled = false;
          note.className = "hint sbd-say-note"; note.textContent = TS("sbd_self"); if (S.mode === "say") sayFirstAnswer(false);
        }, function(why){
          rec.hidden = true; note.textContent = why === "blocked" ? T("sbd_blocked") : T("sbd_nomic");
        });
      };
    }
  }
  /* ---------- v84: say-first round (no options): hear it, say your reply, then see and hear the model ---------- */
  function sayFirstOpen(){
    var r = cur.r, spec = R[r.answer], box = byId("g19say");
    cur.spec = spec; cur.sayCount = 0; cur.mode = speech.ok ? "speech" : "record";
    box.hidden = false;
    byId("g19saytag").textContent = T("sbd_say");
    byId("g19saylat").textContent = ""; byId("g19sayen").textContent = "";
    byId("g19model").hidden = true;
    var rec = byId("g19rec"), mine = byId("g19mine"), close = byId("g19close"), isaid = byId("g19isaid"), note = byId("g19saynote");
    rec.className = "hh-recbtn"; rec.disabled = false; rec.hidden = false; mine.hidden = true; close.hidden = true;
    isaid.onclick = function(){ countSaid(); isaid.disabled = true; isaid.textContent = T("sbd_counted"); try{ sfx("pop"); }catch(e){} };
    isaid.textContent = T("sbd_isaid"); isaid.disabled = false; isaid.hidden = cur.mode === "speech";   /* speech check: "I said it" only after a miss */
    note.textContent = ""; note.className = "hint sbd-say-note";
    var row = box.querySelector(".sbd-say-btns2"), hb = byId("g19hintbtn"), sb = byId("g19revealbtn");
    if (!hb){ hb = el("button", "pill", ""); hb.id = "g19hintbtn"; hb.type = "button"; row.append(hb);
      hb.addEventListener("click", function(){ if (!cur || cur.answered) return; cur.helped = true; hb.disabled = true;
        showHint(T(cur.r.hint, { who:CAST[cur.r.who].name }), "", ""); try{ sfx("tap"); }catch(e){} }); }
    if (!sb){ sb = el("button", "pill", ""); sb.id = "g19revealbtn"; sb.type = "button"; sb.hidden = true; row.append(sb);
      sb.addEventListener("click", function(){ if (!cur || cur.answered) return; cur.helped = true; cur.misses++; stopTimer(); stopListen(); try{ v39MicRelease(); }catch(e){}
        byId("g19say").hidden = true; sayFirstAnswer(true); try{ sfx("soft"); }catch(e){}
        showHint(T(cur.r.mean), "bad", ""); finishRound(false, false); }); }
    hb.textContent = "💡 " + TS("sbd_hint"); hb.disabled = false; hb.hidden = false; sb.textContent = TS("sbd_reveal"); sb.hidden = true;
    setMode(spec);
    if (cur.mode === "record") sb.hidden = false;
  }
  function sayFirstMiss(){ if (!cur) return; byId("g19isaid").hidden = false; if (cur.tries >= 2) byId("g19revealbtn").hidden = false; }
  /* the answer line (Latin + meaning + model button) under the scene; play = also play the model */
  function sayFirstAnswer(play){
    var r = cur.r, spec = R[r.answer], a = byId("g19ans");
    if (!a){ a = el("div", "sbd-ans"); a.id = "g19ans"; byId("g19stagebox").append(a); }
    a.innerHTML = ""; a.hidden = false;
    var b = el("button", "pill sbd-model", "🔊 " + TS("sbd_model_is")); b.type = "button";
    b.addEventListener("click", function(){ playFiles(spec.model, b); });
    a.append(el("b", "sbd-ans-lat", spec.lat), el("span", "sbd-ans-en", T(r.mean)), b);
    if (play) setTimeout(function(){ if (cur && cur.r === r) playFiles(spec.model, b); }, 250);
  }
  function sayFirstDone(){
    var r = cur.r, first = !cur.helped && cur.tries <= 1 && cur.misses === 0;
    stopTimer(); stopListen(); try{ v39MicRelease(); }catch(e){}
    byId("g19say").hidden = true;
    var fastEnough = r.timed && cur.tstart && (Date.now() - cur.tstart) < tsec() * 600;
    if (first && fastEnough) S.st.fast++;
    try{ sfx("good"); }catch(e){}
    sayFirstAnswer(true);
    showHint(T(r.mean), "good", (first ? TS("sbd_ok1") : TS("sbd_ok2")) + " ·");
    finishRound(first, false);
  }
  /* ---------- v86: optional "Now say it" after the choice (no speech recognition, no scoring, never blocks) ---------- */
  function openSayOpt(){
    var r = cur.r, spec = R[r.answer], box = byId("g19say");
    box.hidden = false; box.classList.add("sbd86-opt");
    byId("g19saytag").textContent = T("sbd86_now");
    byId("g19saylat").textContent = spec.lat; byId("g19sayen").textContent = T(r.mean);
    var note0 = box.querySelector(".sbd86-optnote");
    if (!note0){ note0 = el("div", "hint sbd-opt-note sbd86-optnote", ""); box.querySelector(".sbd-say-tag").after(note0); }
    note0.textContent = T("sbd86_opt");
    var model = byId("g19model"); model.hidden = false; model.textContent = "\uD83D\uDD0A " + T("sbd_model");
    model.onclick = function(){ playFiles(spec.model, model); };
    var rec = byId("g19rec"), mine = byId("g19mine"), close = byId("g19close"), isaid = byId("g19isaid"), note = byId("g19saynote");
    var canRec = typeof v39Record === "function" && !!navigator.mediaDevices && !!window.MediaRecorder;
    rec.className = "hh-recbtn"; rec.disabled = false; rec.hidden = !canRec;
    mine.hidden = true; close.hidden = true; isaid.hidden = true;
    note.textContent = canRec ? "" : T("sbd86_nomic"); note.className = "hint sbd-say-note";
    var hb = byId("g19hintbtn"), sb = byId("g19revealbtn"); if (hb) hb.hidden = true; if (sb) sb.hidden = true;
    rec.textContent = "\uD83C\uDF99 " + T("sbd_rec");
    rec.onclick = function(){
      try{ stopAudio(); }catch(e){}
      v39Record(rec, function(){
        rec.textContent = "\uD83C\uDF99 " + T("sbd_rec_again");
        mine.hidden = false; mine.textContent = "\u25B6 " + T("sbd_mine");
        mine.onclick = function(){ try{ if (!v39Mic.url) return; player.onended = null; player.src = v39Mic.url; var p = player.play(); if (p && p.catch) p.catch(function(){}); }catch(e){} };
        note.className = "hint sbd-say-note"; note.textContent = T("sbd86_play");
      }, function(why){
        if (why === "empty"){ rec.textContent = "\uD83C\uDF99 " + T("sbd_rec"); return; }
        rec.hidden = true; mine.hidden = true;
        note.className = "hint sbd-say-note"; note.textContent = why === "blocked" ? T("sbd86_blocked") : T("sbd86_nomic");
      });
    };
    try{ playFiles(spec.model, model); }catch(e){}   /* hear the model once, then say it */
  }
  function leaveRound(){ stopTimer(); stopListen(); try{ v39MicRelease(); }catch(e){} try{ if (v39Mic.rec && v39Mic.rec.state === "recording"){ v39Mic.rec.__drop = true; v39Mic.rec.stop(); } }catch(e){} stopAudio(); }

  /* ---------- end ---------- */
  function end(){
    var s = S.st; s.phase = "end"; cleanup(); S.st.phase = "end";
    byId("g19round").hidden = true; byId("g19banner").hidden = true; byId("g19nextRow").hidden = true; byId("g19goRow").hidden = true;
    byId("g19bar").style.width = "100%"; byId("g19count").textContent = ""; byId("g19stage").textContent = "🏁 " + T("sbd_name");
    var f = s.first / S.rounds.length;
    /* v86: no "said" line (the say step is optional and never counted), and the missed list comes from the choices */
    hhEndCard(byId("g19end"), { n:s.first, total:S.rounds.length, what:TS("sbd_what"), best:s.best, fast:s.fast, missed:(s.missed || []).slice(), missedTitle:(window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es") ? "Lo que fallaste" : "What you missed",
      rank: f >= 0.9 ? T("sbd_rank1") : f >= 0.65 ? T("sbd_rank2") : T("sbd_rank3") });
    byId("g19doneRow").hidden = false; byId("g19done").textContent = T("sbd_cont");
    try{ sfx("win"); }catch(e){}
  }

  /* ---------- wiring ---------- */
  function register(){
    if (REG) return; REG = true;
    try{ if (GAME_SECTIONS.indexOf("g19") < 0) GAME_SECTIONS.push("g19"); }catch(e){}
    starters[19] = start;
    window.sbdDebug = function(){ return { st:S.st, rounds:S.rounds, cur:cur }; };
    window.sbdBuild = build;
    /* v72: the speech pieces are shared with Say it first (hh-recall.js) */
    window.HH_SBD = { listen:listen, matches:matches, stopListen:stopListen, speechOk:function(){ return speech.ok; }, speechBusy:function(){ return speech.busy; }, playFiles:playFiles, stopAudio:stopAudio, norm:norm };
    var _stop = stopGame; stopGame = function(){ cleanup(); return _stop.apply(this, arguments); };
  }
  register();
})();
