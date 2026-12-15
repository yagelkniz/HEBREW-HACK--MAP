/* HEBREW HACK v62: results screens (score, What you missed, Play again, Continue), RUSH HOUR redesign (audio-only orders, 8 orders).
   Loaded last. Patch style: it wraps functions of the main script, nothing is deleted. */
(function(){
  "use strict";
  var H = window.HH62 = { g:null, items:new Map(), said:new Set(), ended:false, MAXLIST:6 };
  H.reset = function(){ H.items.clear(); H.said.clear(); H.ended = false; };
  H.miss = function(lat, en){ lat = String(lat || "").replace(/\s+/g, " ").trim(); if (!lat) return; if (!H.items.has(lat)) H.items.set(lat, { lat:lat, en:String(en || "").trim() }); };

  /* ---------- which game is running; a fresh list of misses for every run ---------- */
  Object.keys(starters).forEach(function(k){
    if (k === "path") return;
    var f = starters[k];
    starters[k] = function(){
      H.g = Number(k); H.reset();
      var r = f.apply(this, arguments);
      if (H.g === 7) rushAfterStart();
      return r;
    };
  });
  if (typeof snapGoLevel === "function"){ var _sgl = snapGoLevel; snapGoLevel = function(v){ H.reset(); return _sgl(v); }; }

  /* ---------- what was missed: read from the game that is running, at the moment of a wrong answer ---------- */
  var RES = {
    9:  function(){ return typeof s9 !== "undefined" && s9 && !s9.demo && s9.cur && { lat:snapTr(s9.cur.t), en:SNAP_EN[s9.cur.t] }; },
    10: function(){ return typeof r10 !== "undefined" && r10 && !r10.demo && r10.ans && { lat:snapTr(r10.ans), en:SNAP_EN[r10.ans] }; },
    11: function(){ if (typeof c11 === "undefined" || !c11 || c11.demo || !c11.cur || !c11.P) return null; var o = c11.cur, P = c11.P;
                    return { lat:cbSay(o, [P.ap, P.verbA, o.inf]), en:"" }; },
    8:  function(){ return typeof e8 !== "undefined" && e8 && e8.cur && e8.cur.ids && { lat:trOf(e8.cur.ids, e8.cur.q), en:e8.cur.en }; },
    7:  function(){ return typeof r7 !== "undefined" && r7 && !r7.demo && r7.cur && r7.cur.ids && { lat:trOf(r7.cur.ids), en:r7.cur.en }; },
    18: function(){ if (typeof s18 === "undefined" || !s18 || !s18.cur || s18.phase === "review" || s18.phase === "revdone") return null; var c = s18.cur.c;
                    return { lat:pcFromText(c), en:"from " + PC_C[c].en }; }
  };
  function bgItem(){ var G = typeof BG !== "undefined" && BG[H.g]; return G && !G.demo && G.r && { lat:G.r.say, en:G.r.en }; }
  function v39Item(P){ var r = P && P.r; return r && !P.demo && { lat:r.say || r.correct, en:r.sayEn || r.en || "" }; }
  function b1Item(){ try{ var s = window.B1 && B1.st, r = s && s.cur; return r && { lat:r.say || r.correct || (r.answer) || r.prompt, en:r.sayEn || r.en || (r.say ? "" : "") }; }catch(e){ return null; } }
  H.onMiss = function(){
    var g = H.g, it = null;
    if (g >= 13 && g <= 15) it = bgItem();
    else if (g === 16) it = v39Item(LG.P);
    else if (g === 17) it = (typeof BS !== "undefined" && BS.P && BS.P.r && !$("g17").hidden && BS.st && BS.st.phase === "round") ? v39Item(BS.P) : b1Item();
    else if (RES[g]) it = RES[g]();
    if (it && it.lat) H.miss(it.lat, it.en);
  };
  var _sfx = sfx;
  sfx = function(name){ if (name === "soft" || name === "bad"){ try{ H.onMiss(); }catch(e){} } return _sfx.apply(this, arguments); };

  /* Say them out loud: remember which lines were said */
  if (typeof spCount === "function"){ var _spc = spCount; spCount = function(){ try{ if (s12 && s12.cur && !s12.saidNow) H.said.add(s12.cur.tr); }catch(e){} return _spc.apply(this, arguments); }; }

  /* ---------- the shared end card: score (already there) + What you missed + Play again ---------- */
  var _hhEndCard = hhEndCard;
  hhEndCard = function(el, o){
    _hhEndCard(el, o);
    H.ended = true;
    var g = H.g;
    var list = o.missed || Array.from(H.items.values());
    var box = document.createElement("div"); box.className = "hh62-res";
    if (g !== 5){
      var title = o.missedTitle || "What you missed";
      if (list.length){
        var h = document.createElement("div"); h.className = "hh62-miss-h"; h.textContent = title; box.append(h);
        var ul = document.createElement("ul"); ul.className = "hh62-miss";
        list.slice(0, H.MAXLIST).forEach(function(x){ var li = document.createElement("li"); var b = document.createElement("b"); b.textContent = x.lat; li.append(b);
          if (x.en){ var s = document.createElement("span"); s.textContent = x.en; li.append(s); } ul.append(li); });
        box.append(ul);
        if (list.length > H.MAXLIST){ var m = document.createElement("div"); m.className = "hh62-more"; m.textContent = "+ " + (list.length - H.MAXLIST) + " more"; box.append(m); }
      } else { var n = document.createElement("div"); n.className = "hh62-allgood"; n.textContent = o.nothing || ((window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es") ? "Nada fallado. ¡Muy bien!" : "Nothing missed. Well done!"); box.append(n); }
    }
    var again = document.createElement("button"); again.type = "button"; again.className = "hh62-again"; again.textContent = "Play again";
    again.addEventListener("click", function(){ H.playAgain(); });
    box.append(again);
    el.append(box);
  };
  H.playAgain = function(){
    var g = H.g; if (g == null || !starters[g]) return;
    try{ hhEndHide(); }catch(e){}
    ["g9end","g10end","g11end","g16end","g17end","g18end"].forEach(function(id){ var e = document.getElementById(id); if (e){ e.hidden = true; } });
    try{ sfx("tap"); }catch(e){}
    starters[g]();
  };
  var _hhEndOverlay = hhEndOverlay;
  hhEndOverlay = function(o, onGo){ H.ended = true; return _hhEndOverlay(o, onGo); };

  /* ---------- games that used to jump straight to the next part: a results screen first ---------- */
  var _finish = finish;
  finish = function(title, big, sub, extra){
    var inLesson = typeof L !== "undefined" && L;
    if (!inLesson || H.ended || H.g == null){ H.ended = false; return _finish(title, big, sub, extra); }
    var es81 = !!(window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es");
    var ES81 = { "Well said":"Bien dicho", "sentences said out loud":"frases dichas en voz alta", "Hebrew sentences said out loud, from memory":"frases en hebreo dichas en voz alta, de memoria",
      "Hebrew sentences said out loud in this lesson":"frases en hebreo dichas en voz alta en esta lección", "Lesson done":"Lección terminada" };
    var tr81 = function(t){ t = String(t || ""); return es81 ? (ES81[t] || t) : t; };
    var o = { tag:es81 ? "RESULTADOS" : "RESULTS", big:String(big), what:tr81(String(sub || "").replace(/\.$/, "")), rank:tr81(String(title || "").replace(/!$/, "")) };
    if (H.g === 12){
      try{ o.missed = s12.set.filter(function(x){ return !H.said.has(x.tr); }).map(function(x){ return { lat:x.tr, en:x.en }; });
           o.missedTitle = es81 ? "Aún sin decir en voz alta" : "Not said out loud yet"; o.nothing = es81 ? "Dijiste cada frase en voz alta." : "You said every sentence out loud."; }catch(e){}
    }
    if (extra && typeof extra === "string") o.extra = [extra];
    hhEndOverlay(o, function(){ H.ended = true; _finish(title, big, sub, extra); });
  };

  /* ================= RUSH HOUR v62: 8 audio-only orders that get harder ================= */
  Object.assign(LEX, {
    glida:{ he:"גְּלִידָה", tr:"glida" }, kham:{ he:"חַם", tr:"kham" }, kar:{ he:"קַר", tr:"kar" }, ve:{ he:"וְ", tr:"ve" },
    khazak:LEX.chazak || { he:"חָזָק", tr:"khazak" }
  });
  if (!LEX.ktana) LEX.ktana = { he:"קְטַנָּה", tr:"ktana" };
  if (!LEX.gdola) LEX.gdola = { he:"גְּדוֹלָה", tr:"gdola" };
  var ICON = { kafe:"☕", te:"🍵", pitza:"🍕", uga:"🍰", mayim:"💧", glida:"🍦", chalav:"🥛" };
  var EN1 = { kafe:"coffee", te:"tea", pitza:"pizza", uga:"cake", mayim:"water" };
  function pickDiff(list, not){ var l = list.filter(function(x){ return x !== not; }); return l[Math.floor(Math.random() * l.length)]; }
  var rushPlan = null;
  function rushBuild(){
    var first = pickDiff(["kafe","te","pitza","uga","mayim"]), second = pickDiff(["kafe","te","pitza","uga","mayim"], first);
    var adj = Math.random() < .5 ? "chazak" : "chalash";
    var O = [
      { ids:["ani","rotze",first], g:"m", en:"I want " + EN1[first], icon:ICON[first], traps:["rotza"] },
      { ids:["ani","rotze",second], g:"m", en:"I want " + EN1[second], icon:ICON[second], traps:["rotza"] },
      { ids:["ani","ohev","kafe",adj], g:"m", en:"I love " + (adj === "chazak" ? "strong" : "weak") + " coffee", icon:"☕" + (adj === "chazak" ? "💪" : "🪶"), traps:["ohevet", adj === "chazak" ? "chalash" : "chazak"] },
      { ids:["ani","rotze","glida","ktana","ve","kafe","kham"], g:"m", en:"I want a small ice cream and a hot coffee", icon:"🍦☕", traps:["rotza","gdola","kar"] },
      { ids:["ani","rotze","te","bli","sukar"], g:"m", en:"I want tea without sugar", icon:"🍵🚫🍬", traps:["rotza","kafe","im"],
        surprise:{ pre:["ani","rotze","kafe"], fix:["lo","ani","rotze","te","bli","sukar"], preEn:"I want coffee" } },
      { ids:["ani","lo","rotze","chalav"], g:"m", en:"I don't want milk", icon:"🚫🥛", traps:["rotza","kafe"] },
      { ids:["ani","rotza","kafe","im","chalav"], g:"f", en:"I want coffee with milk", icon:"☕➕🥛", traps:["rotze","bli","te"] },
      { ids:["ani","lo","rotza","kafe"], g:"f", en:"I don't want coffee", icon:"🚫☕", traps:["rotze","te"] }
    ];
    return O;
  }
  var rushMake = function(){
    if (!rushPlan || !r7.seen) rushPlan = rushBuild();
    var o = rushPlan[Math.min(r7.seen, rushPlan.length - 1)];
    return JSON.parse(JSON.stringify(o));
  };
  makeOrder = rushMake;
  var _startRushHook = null;
  function rushAfterStart(){
    RUSH.customers = 8; rushPlan = null;
    if (typeof r7 !== "undefined" && r7){ r7.chq = null; }
    var st = document.getElementById("g7story");
    if (st) st.textContent = (name() ? name() + ", the" : "The") + " café is full. Customers order out loud, in Hebrew. Listen, then tap the words in order before the customer loses patience. A man says “rotse”, a woman says “rotsa”. 8 customers, then the café closes.";
  }
  /* orders: only heard. No clip yet? Show the Latin line (never English) */
  var rushTok = 0;
  function urlFor(ids){ return audioUrl(ids); }
  function playUrls(urls, slow, done){
    var tok = ++rushTok, i = 0;
    try{ player.onended = null; player.pause(); }catch(e){}
    function next(){
      if (tok !== rushTok){ return; }
      if (i >= urls.length){ player.onended = null; if (done) done(); return; }
      var u = urls[i++]; if (!u){ next(); return; }
      player.onended = function(){ setTimeout(next, 250); }; player.onerror = function(){ setTimeout(next, 0); };
      try{ player.src = u; player.playbackRate = slow ? 0.75 : 1; var p = player.play(); if (p && p.catch) p.catch(function(){}); }catch(e){ next(); }
    }
    next();
  }
  H.rushHasAudio = function(o){ return o.surprise ? !!(urlFor(o.surprise.pre) && urlFor(o.surprise.fix)) : !!urlFor(o.ids); };
  function rushHear(slow){
    var o = r7 && r7.cur; if (!o || r7.phase === "end") return;
    if (o.surprise){ playUrls([urlFor(o.surprise.pre), urlFor(o.surprise.fix)], slow); return; }
    playUrls([urlFor(o.ids)], slow);
  }
  H.rushHear = rushHear;
  function rushUI(){
    var o = r7.cur; if (!o) return;
    var box = document.getElementById("g7audio");
    if (!box){
      box = document.createElement("div"); box.id = "g7audio"; box.className = "hh62-rushaudio";
      box.innerHTML = '<button type="button" id="g7again" class="hh62-rbtn">🔊 Hear again</button><button type="button" id="g7slowb" class="hh62-rbtn">🐢 Slower</button>';
      document.getElementById("g7ord").after(box);
      document.getElementById("g7again").addEventListener("click", function(){ rushHear(false); });
      document.getElementById("g7slowb").addEventListener("click", function(){ rushHear(true); });
    }
    box.hidden = false;
    var has = H.rushHasAudio(o), ord = document.getElementById("g7ord");
    if (has){ ord.textContent = "🔊 Listen to the order"; ord.classList.add("hh62-listen"); }
    else {   // no recording yet: the Latin line, never English
      ord.classList.remove("hh62-listen");
      ord.textContent = "“" + (o.surprise ? trOf(o.surprise.pre) + ". … " + trOf(o.surprise.fix) : trOf(o.ids)) + ".”";
      box.hidden = true;
    }
    document.getElementById("g7tell").textContent = o.surprise ? "Listen to the whole order, to the end. Then build what the customer wants." : "Tap the words in the order you heard.";
    r7.total += 3000 + (o.surprise ? 3000 : 0); r7.end += 3000 + (o.surprise ? 3000 : 0);   // time to listen
    if (has) rushHear(false);
    if (o.surprise && has){ setTimeout(function(){ if (r7.cur === o && r7.phase === "play"){ var m = document.getElementById("g7msg"); m.className = "msg hh-sn-msg hh60-instr"; m.textContent = "The customer changed their mind!"; } }, 2300); }
  }
  var _nc = nextCustomer;
  nextCustomer = function(){ makeOrder = rushMake; _nc.apply(this, arguments); makeOrder = rushMake;   /* the v42 Challenge wrapper puts the old generator back after every customer */ try{ rushUI(); }catch(e){ console.warn("rushUI", e); } };
  var _a7 = after7;
  after7 = function(fn){
    var box = document.getElementById("g7audio"); if (box) box.hidden = true;
    try{ if (r7.cur && !r7.demo && r7.idx >= r7.cur.ids.length){ var m = document.getElementById("g7msg"); _a7(fn); m.textContent = "Yes! Served: " + r7.cur.en + ". " + (H.rushHasAudio(r7.cur) ? "Listen, then say it out loud." : "Say it out loud."); return; } }catch(e){}
    return _a7(fn);
  };
  document.getElementById("g7hear") && document.getElementById("g7hear").addEventListener("click", function(){ /* after serving: the final order is played by the original handler */ });
})();
