/* hh-v77-rotse-video: Eli's new video "rotse / yakhol / rotsim + TO-words" (110 s) as the first part of
   STEP 5 "The TO-Words" (Level 1, Lesson 3 on the map; the video's own title says "LEVEL 1 · LESSON 3 · THE TO-WORDS").
   No captions. Speed buttons under the video (0.75x, 1x, 1.25x, 1.5x) through the Vimeo Player API (setPlaybackRate).
   If Vimeo refuses speed changes (free plan) or can't load, the player swaps to the self-hosted 720p mp4, where speed always works.
   ?rotsehost=1 forces the self-hosted player (testing). */
(function(){
  "use strict";
  var ROTSE_VIMEO_ID = "1254807579";     /* Vimeo: "HEBREW HACK – Rotse / Yakhol", public, no privacy hash (Dec 12) */
  var ROTSE_VIMEO_HASH = "";
  var ROTSE_MP4 = "video/rotse-yakhol-720p.mp4";
  var RATES = [0.75, 1, 1.25, 1.5];
  var PART_KEY = "Rotse video";
  var LESSON_ID = "step5";

  function $(id){ return document.getElementById(id); }
  function pk(p){ try{ return partKey(p); }catch(e){ return p.key || p.name; } }

  /* ---------- 1) the part, first in the lesson ---------- */
  (function addPart(){
    var LS = LESSONS[LESSON_ID]; if (!LS || !LS.parts) return;
    if (LS.parts.some(function(p){ return p.key === PART_KEY; })) return;
    var oldKeys = LS.parts.map(pk);
    var id = String(ROTSE_VIMEO_ID || "").trim();
    var url = "";   /* Eli, Dec 12: always self-hosted (ROTSE_MP4); ROTSE_VIMEO_ID kept only for reference, unused */
    LS.parts.unshift({ type:"video", sec:"Watch", icon:"🎬", key:PART_KEY, name:"Rotse, yakhol, TO-words", sub:"Eli's new video · 1:50",
      url:url, xp:5, cc:false, hh77:true, how:"Want, can, need, love + the TO-words. Use the speed buttons under the video to slow down or speed up." });
    /* saved progress moves by part name (the new part sits first) */
    try{
      var st = A[LESSON_ID];
      if (st && !st.mv77rotse){
        st.mv77rotse = 1;
        if ((st.parts && st.parts.length) || st.pos > 0 || st.completed > 0){
          var keys = LS.parts.map(pk), mapI = function(i){ return keys.indexOf(oldKeys[i]); };
          st.parts = Array.from(new Set((st.parts || []).map(mapI).filter(function(k){ return k >= 0; }))).sort(function(a, b){ return a - b; });
          var pos = st.pos || 0;
          st.pos = pos >= oldKeys.length ? LS.parts.length : Math.max(0, mapI(pos));
          /* started the lesson but not finished: the new video comes first and isn't done yet */
          if (!(st.completed > 0) && st.pos > 0 && st.parts.indexOf(0) < 0) st.pos = 0;
        }
        try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
      }
    }catch(e){}
  })();

  /* ---------- 2) player + speed buttons ---------- */
  var cur = null;   /* state of the open rotse part */
  function label(r){ return (r === 1 ? "1" : String(r)) + "×"; }

  function bar(){
    var b = $("hh77Speed");
    if (!b){
      b = document.createElement("div"); b.id = "hh77Speed"; b.className = "hh77-speed"; b.setAttribute("role", "group"); b.setAttribute("aria-label", "Playback speed");
      var t = document.createElement("span"); t.className = "hh77-lbl"; t.textContent = "Speed"; b.appendChild(t);
      RATES.forEach(function(r){
        var x = document.createElement("button"); x.type = "button"; x.dataset.r = String(r); x.textContent = label(r);
        x.setAttribute("aria-pressed", r === 1 ? "true" : "false");
        x.addEventListener("click", function(){ pick(r); });
        b.appendChild(x);
      });
      var ctl = $("eCtl"); ctl.parentNode.insertBefore(b, ctl.nextSibling);
    }
    return b;
  }
  function mark(r){
    var b = bar();
    [].slice.call(b.querySelectorAll("button")).forEach(function(x){
      var on = Math.abs(+x.dataset.r - r) < 0.01; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function pick(r){
    if (!cur) return;
    try{ sfx("tap"); }catch(e){}
    cur.rate = r;
    if (cur.mode === "html5"){ if (cur.video) cur.video.playbackRate = r; mark(r); return; }
    if (!cur.player) { mark(r); return; }   /* player still loading: applied once ready */
    var c = cur, answered = false;
    cur.player.setPlaybackRate(r).then(function(){ answered = true; if (cur === c) mark(r); }).catch(function(){ answered = true; if (cur === c) toHtml5("speed-refused"); });
    setTimeout(function(){ if (!answered && cur === c && c.mode === "vimeo") toHtml5("speed-no-answer"); }, 3000);
  }

  function makeVideo(t, playing, rate){
    var v = document.createElement("video");
    v.className = "hh77-video"; v.src = ROTSE_MP4; v.controls = true; v.preload = "metadata";
    v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    v.setAttribute("controlslist", "nodownload"); v.disablePictureInPicture = false;
    /* no <track>: no captions */
    var apply = function(){ try{ v.playbackRate = rate; }catch(e){} if (t > 0){ try{ v.currentTime = t; }catch(e){} } if (playing) v.play().catch(function(){}); };
    if (v.readyState >= 1) apply(); else v.addEventListener("loadedmetadata", apply, { once:true });
    v.addEventListener("ratechange", function(){ if (cur && cur.video === v){ cur.rate = v.playbackRate; mark(v.playbackRate); } });
    return v;
  }

  function toHtml5(why){
    if (!cur || cur.mode === "html5") return;
    var c = cur, box = $("eFrame");
    var pl = c.player;
    var done = function(t, playing){
      if (cur !== c) return;
      c.mode = "html5"; c.why = why;
      try{ if (pl) pl.pause().catch(function(){}); }catch(e){}
      try{ closeFull("swap"); }catch(e){}
      box.innerHTML = "";
      c.video = makeVideo(t || 0, !!playing, c.rate);
      box.appendChild(c.video);
      $("eCtl").hidden = true;            /* our Vimeo control bar: not for the HTML5 player, which has its own controls */
      $("eFull").hidden = true;           /* the HTML5 player has its own full-screen button */
      box.classList.add("hh77-host");
      bar().hidden = false; mark(c.rate);
      box.dataset.hh77 = "html5:" + why;
    };
    if (pl){
      /* a blocked / broken Vimeo frame may never answer: don't wait more than 1.5 s for its position */
      var answered = false;
      Promise.all([pl.getCurrentTime().catch(function(){ return 0; }), pl.getPaused().catch(function(){ return true; })])
        .then(function(a){ if (!answered){ answered = true; done(a[0], !a[1]); } });
      setTimeout(function(){ if (!answered){ answered = true; done(0, false); } }, 1500);
    } else done(0, false);
  }

  function vimeoUrl(p){
    var u = new URL(p.url);
    u.searchParams.delete("texttrack");
    [["texttrack", "false"], ["title", "0"], ["byline", "0"], ["portrait", "0"], ["badge", "0"], ["dnt", "1"], ["playsinline", "1"], ["pip", "0"], ["transcript", "0"], ["speed", "1"]]
      .forEach(function(kv){ u.searchParams.set(kv[0], kv[1]); });
    return u.toString();
  }

  function setup(p){
    var box = $("eFrame"), f = box.querySelector("iframe");
    var c = cur = { mode:"vimeo", rate:1, player:null, video:null };
    var b = bar(); b.hidden = false; mark(1);
    $("eSpeed").hidden = true;            /* the shared bar's own speed selector: replaced by our row */
    $("eCC").hidden = true;
    box.classList.remove("hh77-host");
    var force = /[?&]rotsehost=1/.test(location.search);
    if (force || !p.url || !f){ c.player = null; c.mode = "vimeo"; toHtml5(force ? "forced" : "no-vimeo-id"); return; }
    f.src = vimeoUrl(p);
    /* also covers the Vimeo API script itself never loading */
    setTimeout(function(){ if (cur === c && c.mode === "vimeo" && !box.dataset.hh77) toHtml5("vimeo-timeout"); }, 12000);
    loadVimeoApi().then(function(V){
      if (cur !== c || !f.isConnected) return;
      var pl = new V.Player(f); c.player = pl;
      var ready = pl.ready().then(function(){
        if (cur !== c) return;
        pl.disableTextTrack().catch(function(){});
        /* probe: can this Vimeo account change speed? */
        return pl.getPlaybackRate().then(function(r0){
          return pl.setPlaybackRate(1.25).then(function(){ return pl.setPlaybackRate(r0 || 1); })
            .then(function(){ if (cur === c && c.mode === "vimeo"){ box.dataset.hh77 = "vimeo:speed-ok"; if (c.rate !== 1) pick(c.rate); } })
            .catch(function(){ toHtml5("speed-refused"); });
        }).catch(function(){ toHtml5("speed-refused"); });
      });
      ready.catch(function(){ toHtml5("vimeo-error"); });
      setTimeout(function(){ if (cur === c && c.mode === "vimeo" && !box.dataset.hh77) toHtml5("vimeo-timeout"); }, 12000);
      pl.on("error", function(){ toHtml5("vimeo-error"); });
    }).catch(function(){ toHtml5("vimeo-api-unavailable"); });
  }

  function teardown(){
    cur = null;
    var b = $("hh77Speed"); if (b) b.hidden = true;
    var box = $("eFrame"); if (box){ box.classList.remove("hh77-host"); delete box.dataset.hh77; }
  }

  var orig = renderEmbed;
  renderEmbed = function(p){
    teardown();
    orig(p);
    if (p && p.hh77) setup(p);
  };
  window.HH77 = { state: function(){ return cur ? { mode: cur.mode, why: cur.why || "", rate: cur.rate } : null; }, toHtml5: toHtml5 };
})();


/* ===== hh-v80-template (Eli, Dec 12): one lesson template for every level =====
   1) Old Level 1 lessons (step3-step8) reordered into the 9-part layout of Levels 2-3:
      Warm-up, Watch & learn, Explore, Word key, game 1, game 2, Say it first, Say them out loud, Now you can.
      Nothing is deleted: dialogues, extra videos and the remaining Wordwalls become optional extras ("Practice", before Now you can).
      A second video of the same lesson (step5 Rotse video, step8 part 2) stays in the Watch section.
      step4 / step5 get the same "Say them out loud" (game 12) as every other lesson; their Reply dialogue moves to the extras.
   2) Saved progress (localStorage hh_app) moves by part name; marker v:10 per lesson (step4's v check accepts 10).
   3) Word key words colored by gender (CSS), (m)/(f) glosses -> "to a man" / "to a woman", Now you can = Latin only (CSS),
      lesson-page key-word Play buttons use the same clips as the Word key part; a button is hidden only when no clip exists. */
(function(){
  "use strict";
  var TPL_V = 10;
  function pk(p){ try{ return partKey(p); }catch(e){ return p.key || p.name; } }
  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang) ? String(HH_I18N.lang()) : "en"; }catch(e){ return "en"; } }
  var SAY_HOW = "Hear it, record yourself, then play both and compare.";
  /* [part key, section]; "+SAY" = add a Say them out loud (game 12) part */
  var SPEC = {
    step3:{ core:[["Watch & learn","Watch"],["Explore on your own","Learn"],["Word key","Learn"],["SNAP!","Play"],["PASSPORT CHECK","Play"],["Say it first","Speak"],["Say them out loud","Speak"]],
            extra:["Who is it?","Pick the right word"] },
    step4:{ core:[["Warm-up","Warm-up"],["Sentence Builder","Watch"],["The Magic Four","Learn"],["Café word key","Learn"],["By Ear","Play"],["Practice 1","Play"],["Say it first","Speak"],["+SAY","Speak"]],
            extra:["At the Café","Coffee chat","Food words","Practice 2","Practice 3","Reply dialogue"] },
    step5:{ core:[["Warm-up","Warm-up"],["Rotse video","Watch"],["Watch & learn","Watch"],["Explore on your own","Learn"],["Word key","Learn"],["CHAT BACK","Play"],["The TO-Words","Play"],["Say it first","Speak"],["+SAY","Speak"]],
            extra:["Infinitives chat","What goes with it?","Say it in Hebrew","Reply dialogue"] },
    step6:{ core:[["Warm-up","Warm-up"],["Watch & learn","Watch"],["Explore on your own","Learn"],["Have word key","Learn"],["GIFT DROP","Play"],["Who has it?","Play"],["Say it first","Speak"],["Say them out loud","Speak"]],
            extra:["Have / don't have dialogue"] },
    step7:{ core:[["Warm-up","Warm-up"],["Watch & learn","Watch"],["Explore on your own","Learn"],["Question word key","Learn"],["Ask & answer","Play"],["Question words","Play"],["Say it first","Speak"],["Say them out loud","Speak"]],
            extra:["Question words dialogue"] },
    step8:{ core:[["Warm-up","Warm-up"],["Watch & learn","Watch"],["Watch & learn, part 2","Watch"],["Explore on your own","Learn"],["Hot, cold, big, small","Learn"],["PICTURE TRUTH","Play"],["Gender game","Play"],["Say it first","Speak"],["Say them out loud","Speak"]],
            extra:["Gender dialogue","Matching pairs"] }
  };
  window.HH80_SPEC = SPEC;

  function rebuild(id){
    var LS = LESSONS[id], S = SPEC[id]; if (!LS || !LS.parts || !S) return;
    var parts = LS.parts, oldKeys = parts.map(pk);
    if (parts._hh80) return;
    var byKey = {}; parts.forEach(function(p){ byKey[pk(p)] = p; });
    var used = {}, out = [];
    S.core.forEach(function(c){
      var p;
      if (c[0] === "+SAY"){ p = byKey["Say them out loud"] || SPEAK_PART(SAY_HOW); }
      else p = byKey[c[0]];
      if (!p) return;
      p.sec = c[1]; delete p.opt; if (c[1] === "Play" && p.type === "embed") p.xp = 10;   /* a Wordwall in a game slot pays like a game */
      used[pk(p)] = 1; out.push(p);
    });
    var can = byKey["Now you can"];
    var extras = S.extra.map(function(k){ return byKey[k]; }).filter(Boolean);
    parts.forEach(function(p){ var k = pk(p); if (!used[k] && k !== "Now you can" && extras.indexOf(p) < 0) extras.push(p); });   /* safety: nothing gets lost */
    extras.forEach(function(p){ p.sec = "Practice"; p.opt = true; used[pk(p)] = 1; out.push(p); });
    if (can){ can.sec = "Finish"; out.push(can); }
    parts.length = 0; out.forEach(function(p){ parts.push(p); });
    Object.defineProperty(parts, "_hh80", { value:1, enumerable:false });
    migrate(id, oldKeys, parts);
  }
  function migrate(id, oldKeys, parts){
    var st = A[id]; if (!st) return;
    if (st.v === TPL_V) return;
    var keys = parts.map(pk);
    var had = (st.parts && st.parts.length) || st.pos > 0 || st.completed > 0;
    if (had){
      if (st.completed > 0){ st.parts = keys.map(function(k, i){ return i; }); st.pos = 0; }
      else {
        var done = {};
        (st.parts || []).forEach(function(i){ done[oldKeys[i]] = 1; });
        for (var i = 0; i < Math.min(st.pos || 0, oldKeys.length); i++) done[oldKeys[i]] = 1;   /* old rule: every part before the saved place counted as done */
        st.parts = keys.map(function(k, i){ return done[k] ? i : -1; }).filter(function(i){ return i >= 0; });
        /* the place = the first part of the new order that is not done yet (so nothing undone is skipped) */
        var n = parts.findIndex(function(p, i){ return !p.opt && st.parts.indexOf(i) < 0; });
        st.pos = n < 0 ? 0 : n;
      }
    }
    st.v = TPL_V; st.mv80 = 1;
    try{ localStorage.setItem(AKEY, JSON.stringify(A)); }catch(e){}
  }
  try{ Object.keys(SPEC).forEach(rebuild); }catch(e){ console.warn("hh80 rebuild", e); }
  try{ if (CUR && SPEC[CUR]) LESSON = LESSONS[CUR].parts; }catch(e){}

  /* ---------- clips for the lesson-page key words (same clips the Word key part plays) ---------- */
  function norm(s){ return String(s || "").toLowerCase().replace(/[?!.,;:…"“”]/g, "").replace(/\s+/g, " ").replace(/-$/, "").trim(); }
  var CL = {};
  try{
    var D = (window.HH73_DATA && HH73_DATA.wk) || {};
    Object.keys(D).forEach(function(l){ D[l].forEach(function(x){ if (x.clip){ CL[l + "|" + norm(x.lat)] = x.clip; if (!CL["*|" + norm(x.lat)]) CL["*|" + norm(x.lat)] = x.clip; } }); });
  }catch(e){}
  function clipFor(lat){
    var c = ""; try{ c = CL[CUR + "|" + norm(lat)]; }catch(e){}
    if (!c) c = CL["*|" + norm(lat)];
    if (!c){
      /* "akhat-esre … esrim" / "daka / dakot": play each half that has a clip */
      var P = String(lat).split(/\s*(?:\/|…)\s*/).map(norm).filter(Boolean), out = [];
      P.forEach(function(p){ var x = (CL[(typeof CUR !== "undefined" ? CUR : "") + "|" + p] || CL["*|" + p]); if (x) out.push(x); });
      if (out.length === P.length && out.length) return out;
      /* "efshar kartis le-…?" -> the Word key's full sentence starting the same way */
      var k = norm(lat).replace(/….*$/, "").trim();
      if (k.length > 6){ var hit = Object.keys(CL).filter(function(q){ return q.indexOf((typeof CUR !== "undefined" ? CUR : "") + "|" + k) === 0; })[0]; if (hit) return [CL[hit]]; }
      return null;
    }
    return [c];
  }
  function fixPlays(){
    var tb = document.getElementById("cjTable"); if (!tb) return;
    [].slice.call(tb.querySelectorAll(".v64-rowplay button")).forEach(function(b){
      var dim = b.classList.contains("v64-noclip") || b.classList.contains("is-dim");
      if (!dim || b._hh80) return;
      var tr = b.closest("tr"), latEl = tr && tr.querySelector(".hh-cj-tr"); if (!latEl) return;
      var lat = latEl.getAttribute("data-hh76-lat") || latEl.textContent;
      var clip = clipFor(lat);
      if (!clip){ if (!b.classList.contains("v65-slot")){ b._hh80 = 1; b.style.visibility = "hidden"; b.setAttribute("aria-hidden", "true"); b.tabIndex = -1; } return; }
      var nb = document.createElement("button"); nb.type = "button"; nb.className = "hh40-play hh76-play hh80-play"; nb.textContent = "▶"; nb._hh80 = 1; nb._v65 = 1;
      nb.setAttribute("aria-label", "Play: " + lat);
      nb.addEventListener("click", function(e){ e.stopPropagation(); try{ HH64.playSeq(clip, nb); }catch(x){} });
      b.replaceWith(nb);
    });
  }

  /* ---------- (m)/(f) -> to a man / to a woman ---------- */
  var MAN = { en:"(to a man)", es:"(a un hombre)" }, WOMAN = { en:"(to a woman)", es:"(a una mujer)" };
  function relabel(el){
    if (!el || /·/.test(el.textContent)) return;
    var g = el.classList.contains("hh76-m") ? "m" : el.classList.contains("hh76-f") ? "f" : "";
    if (!g) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, l = lang() === "es" ? "es" : "en";
    while ((n = walker.nextNode())){
      var v = n.nodeValue, re = g === "m" ? /\((m|h)\)\s*$/ : /\(f\)\s*$/;
      if (re.test(v)){ n.nodeValue = v.replace(re, (g === "m" ? MAN : WOMAN)[l]); }
    }
  }
  /* The Magic Four chart (step4): "you (m) want" -> "you (to a man) want" */
  function relabelConj(){
    var tb = document.getElementById("cjTable"); if (!tb) return;
    var l = lang() === "es" ? "es" : "en";
    var walker = document.createTreeWalker(tb, NodeFilter.SHOW_TEXT, null), n;
    while ((n = walker.nextNode())){
      var v = n.nodeValue;
      if (/\((m|f|h)\)/.test(v)) n.nodeValue = v.replace(/\((m|h)\)/g, MAN[l]).replace(/\(f\)/g, WOMAN[l]);   /* the chart uses (m)/(f) in EN and ES */
    }
  }
  function relabelAll(){
    try{ if (typeof CUR !== "undefined" && CUR === "step4") relabelConj(); }catch(e){}
    [].slice.call(document.querySelectorAll("#cjTable .hh-en-pill.hh76-m, #cjTable .hh-en-pill.hh76-f, .hh40-en.hh76-chip.hh76-m, .hh40-en.hh76-chip.hh76-f")).forEach(relabel);
  }

  /* ---------- "Optional" tag on the extras in the parts list ---------- */
  function tagExtras(){
    var list = document.querySelectorAll("#sStep .hh-part"); if (!list.length) return;
    var P = null; try{ P = LESSONS[CUR] && LESSONS[CUR].parts; }catch(e){}
    if (!P || !P._hh80 || list.length !== P.length) return;
    var txt = lang() === "es" ? "Opcional" : "Optional";
    [].slice.call(list).forEach(function(btn, i){
      var t = btn.querySelector(".hh80-opt");
      if (P[i] && P[i].opt){
        btn.classList.add("hh80-extra");
        if (!t){ t = document.createElement("span"); t.className = "hh80-opt"; var b = btn.querySelector("b"); if (b) b.insertAdjacentElement("afterend", t); else btn.appendChild(t); }
        if (t.textContent !== txt) t.textContent = txt;
      } else if (t){ t.remove(); btn.classList.remove("hh80-extra"); }
    });
  }

  var q = false;
  function run(){ q = false; try{ fixPlays(); }catch(e){} try{ relabelAll(); }catch(e){} try{ tagExtras(); }catch(e){} }
  function sched(){ if (q) return; q = true; setTimeout(run, 60); }
  function start(){ new MutationObserver(sched).observe(document.body, { childList:true, subtree:true }); run(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.HH80 = { run:run, clipFor:clipFor, TPL_V:TPL_V };
})();

