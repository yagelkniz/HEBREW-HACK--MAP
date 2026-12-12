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
