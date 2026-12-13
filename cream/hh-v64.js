/* HEBREW HACK v64: minimal SNAP and PASSPORT CHECK (one big prompt, 2-4 big choices, one decision per screen),
   tester hub (?test=1). Loaded last; patch style: replaces starters[9] and starters[18], nothing else is deleted. */
(function(){
  "use strict";
  var V = window.HH64 = {};
  var $id = function(i){ return document.getElementById(i); };
  function el(tag, cls, html){ var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function shuffle(a){ a = a.slice(); for (var j = a.length - 1; j > 0; j--){ var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l12-7z"/></svg>';
  var tok = 0;
  function playSeq(files, btn){
    var my = ++tok, list = files.filter(Boolean).slice();
    try{ player.onended = null; player.pause(); }catch(e){}
    if (btn) btn.classList.add("busy");
    function next(){
      if (my !== tok) return;
      if (!list.length){ if (btn) btn.classList.remove("busy"); player.onended = null; player.onerror = null; return; }
      var f = list.shift();
      player.onended = function(){ setTimeout(next, 120); }; player.onerror = function(){ setTimeout(next, 0); };
      try{ player.src = (/^https?:|^\//.test(f) ? "" : AUDIO_BASE) + f; player.playbackRate = 1; var p = player.play(); if (p && p.catch) p.catch(function(){ next(); }); }catch(e){ next(); }
    }
    next();
  }
  V.playSeq = playSeq;
  function stopAudio(){ tok++; try{ player.onended = null; player.pause(); }catch(e){} }
  function heOn(){ return typeof A !== "undefined" && A && A.showHe; }
  function t(k, vars){ return (window.HH_I18N && HH_I18N.t) ? HH_I18N.t(k, vars) : k; }
  function ctry(c){ return (window.HH_I18N && HH_I18N.country) ? HH_I18N.country(c) : ((typeof PC_C !== "undefined" && PC_C[c] && PC_C[c].en) || c); }

  /* the game lives inside the old section: the old children are hidden while the minimal board is up */
  function mount(secId, boxId){
    var sec = $id(secId);
    [].slice.call(sec.children).forEach(function(c){ if (c.id !== boxId && !c.hasAttribute("data-v64hide")){ c.setAttribute("data-v64hide", c.hidden ? "h" : "1"); c.hidden = true; } });
    var box = $id(boxId);
    if (!box){ box = el("div", "v64-game"); box.id = boxId; sec.append(box); }
    box.hidden = false; box.innerHTML = "";
    show(secId);
    return box;
  }
  function dotsHTML(n, i){ var s = ""; for (var k = 0; k < n; k++) s += '<i class="' + (k === i ? "on" : k < i ? "done" : "") + '"></i>'; return s; }
  function shake(b){ b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong"); }
  function goodSfx(){ try{ if (S.sound !== false){ audioBus(); SFX.good(); } }catch(e){} }   // the chime only: no "in a row" toasts
  function missNote(lat, en){ try{ if (window.HH62) HH62.miss(lat, en); }catch(e){} }

  /* intermission: one line + one button */
  function banner(box, big, small, label, go){
    box.innerHTML = "";
    var b = el("div", "v64-board v64-banner");
    b.append(el("div", "v64-bbig", big));
    if (small) b.append(el("p", "v64-bsmall", small));
    var btn = el("button", "v64-next show", label || t("go")); btn.type = "button";
    btn.addEventListener("click", function(){ try{ sfx("tap"); }catch(e){} go(); });
    b.append(btn); box.append(b);
  }
  function endGame(g, n, total, what){
    stopAudio();
    if (typeof current !== "undefined") current = String(g);
    var rank = (typeof hhRank === "function") ? hhRank(g, n, total) : "Done";
    finish(rank + "!", n + " / " + total, what, "");
  }


  /* feedback-fix: one wrong-answer pattern for SNAP and PASSPORT CHECK.
     wrong tap -> marked red + shake, the right one highlighted, one line why, then "Got it" moves on.
     A missed round comes back once, near the end. */
  var FB_T = {
    en:{ got:"Got it", again:"Once more: this one came back.", snap_about:"{p} = {m}: talking ABOUT {who}.", snap_to:"{p} = {m}: talking TO {who}.",
         flag:"The flag you heard: {c} = {n}.", badge:"{p} is {m}, from {n}: {s}" },
    es:{ got:"Entendido", again:"Otra vez: esta vuelve a salir.", snap_about:"{p} = {m}: se habla DE {who}.", snap_to:"{p} = {m}: le hablas A {who}.",
         flag:"La bandera que escuchaste: {c} = {n}.", badge:"{p} es {m}, de {n}: {s}" }
  };
  var FB_WHO = {
    en:{ hu:"one man", hi:"one woman", hem:"a group (men or mixed)", hen:"a group of women", ata:"one man", at:"one woman", atem:"a group (men or mixed)", aten:"a group of women" },
    es:{ hu:"un hombre", hi:"una mujer", hem:"un grupo (hombres o mixto)", hen:"un grupo de mujeres", ata:"un hombre", at:"una mujer", atem:"un grupo (hombres o mixto)", aten:"un grupo de mujeres" }
  };
  var FB_PSUB = {
    en:{ ani:"I", hu:"he", hi:"she", anakhnu:"we", hem:"they (men or mixed)", hen:"they (women)" },
    es:{ ani:"yo", hu:"él", hi:"ella", anakhnu:"nosotros", hem:"ellos", hen:"ellas" }
  };
  function fbLang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es") ? "es" : "en"; }catch(e){ return "en"; } }
  function fbT(k, vars){ var s = FB_T[fbLang()][k] || FB_T.en[k] || k; for (var v in (vars || {})) s = s.split("{" + v + "}").join(vars[v]); return s; }
  function fbPron(p){ try{ var m = t("pro." + p); if (m && m !== "pro." + p) return m; }catch(e){} return EN[p] || p; }
  function fbMark(scope, btn, isRight){
    [].slice.call(document.querySelectorAll(scope + " .v64-pic")).forEach(function(b){
      b.classList.remove("wrong");
      if (b === btn) b.classList.add("hhfb-bad");
      else if (isRight(b)) b.classList.add("hhfb-ok");
      else b.classList.add("hhfb-dim");
    });
    void btn.offsetWidth; btn.classList.add("hhfb-shake");
  }
  function fbBox(board, before, text, onGot){
    var old = board.querySelector(".hhfb"); if (old) old.remove();
    var box = el("div", "hhfb"); box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite");
    box.append(el("div", "hhfb-txt", text));
    var got = el("button", "hhfb-got", fbT("got")); got.type = "button"; got.id = "hhfbGot";
    got.addEventListener("click", function(){ try{ sfx("tap"); }catch(e){} onGot(); });
    box.append(got);
    board.insertBefore(box, before || null);
    try{ box.scrollIntoView({ block:"nearest", behavior:"smooth" }); }catch(e){}
  }
  function fbAgainTag(board, dots){
    var tag = el("div", "hhfb-again", "↻ " + fbT("again"));
    board.insertBefore(tag, dots ? dots.nextSibling : board.firstChild);
  }
  function fbRequeue(list, i, key){
    var r = list[i]; if (r.again) return;
    var c = {}; for (var k in r) c[k] = r[k]; c.again = true; c[key] = true;
    list.push(c);
  }

  /* ================= SNAP (minimal) ================= */
  var EN = { hu:"he", hi:"she", hem:"they (men or mixed)", hen:"they (women)", ata:"you (to a man)", at:"you (to a woman)", atem:"you (to a group, men or mixed)", aten:"you (to a group of women)" };
  var HE = { hu:"הוּא", hi:"הִיא", hem:"הֵם", hen:"הֵן", ata:"אַתָּה", at:"אַתְּ", atem:"אַתֶּם", aten:"אַתֶּן" };
  var CLIP = { hu:"hu.mp3", hi:"hi.mp3", hem:"hem.mp3", hen:"hen.mp3", ata:"ata.mp3", at:"at.mp3", atem:"atem.mp3", aten:"aten.mp3" };
  function ABOUT_Q(){ return t("snap.about_q"); }
  function TO_Q(){ return t("snap.to_q"); }
  /* figures: m = one man, f = one woman, mix = a mixed group, ff = a group of women; "to" = facing you with 💬 */
  function face(g, emo){ return '<span class="v64-who ' + g + '"><span class="v64-face">' + emo + "</span></span>"; }
  function fig(kind, to){
    var h = kind === "m" ? face("masc", "👨🏽") : kind === "f" ? face("fem", "👩🏻")
          : kind === "mix" ? '<span class="v64-group">' + face("masc", "👨🏽") + face("fem", "👩🏻") + face("masc", "👦") + "</span>"
          : '<span class="v64-group">' + face("fem", "👩🏻") + face("fem", "👩🏽") + face("fem", "👧") + "</span>";
    return '<span class="v64-fig' + (to ? " to" : "") + '">' + (to ? '<span class="v64-bub" aria-hidden="true">💬</span>' : "") + h + "</span>";
  }
  var KEY = { hu:["m",0], hi:["f",0], hem:["mix",0], hen:["ff",0], ata:["m",1], at:["f",1], atem:["mix",1], aten:["ff",1] };
  var ABOUT = { hu:["hu","hi","hem"], hi:["hi","hu","hen"], hem:["hem","hen","hu"], hen:["hen","hem","hi"] };
  var TO = { ata:["ata","at","atem"], at:["at","ata","aten"], atem:["atem","aten","ata"], aten:["aten","atem","at"] };
  var HARD = { hu:["hu","ata","hi"], ata:["ata","hu","at"], hi:["hi","at","hu"], at:["at","hi","ata"], hem:["hem","atem","hen"], atem:["atem","hem","aten"], hen:["hen","aten","hem"], aten:["aten","hen","atem"] };
  var isTo = function(p){ return KEY[p][1] === 1; };
  function snapPlan(){
    var r = [];
    shuffle(Object.keys(ABOUT)).forEach(function(p){ r.push({ p:p, ch:ABOUT[p], stage:"about" }); });
    shuffle(Object.keys(TO)).forEach(function(p){ r.push({ p:p, ch:TO[p], stage:"to" }); });
    shuffle(Object.keys(HARD)).slice(0, 4).forEach(function(p){ r.push({ p:p, ch:HARD[p], stage:"mix" }); });
    return r;
  }
  var S9 = null;
  function snapStart(){
    if (window.HH62){ HH62.g = 9; HH62.reset(); }
    stopAudio();
    S9 = V.snap = { r:snapPlan(), i:0, first:0, missed:false, said:0 };
    var box = mount("g9", "v64snap");
    S9.banner = "about";
    banner(box, t("snap.p1"), t("snap.p1s"), t("start"), function(){ S9.banner = null; snapRound(); });
  }
  function snapRound(){
    var s = S9, r = s.r[s.i], box = $id("v64snap");
    s.missed = false; s.locked = false;
    box.innerHTML = "";
    var dots = el("div", "v64-dots", dotsHTML(s.r.length, s.i));
    var b = el("div", "v64-board");
    var play = el("button", "v64-play", PLAY_SVG); play.type = "button"; play.setAttribute("aria-label", t("play_word"));
    play.addEventListener("click", function(){ playSeq([CLIP[r.p]], play); });
    var q = el("div", "v64-q" + (isTo(r.p) ? " to" : ""), isTo(r.p) ? TO_Q() + " 💬" : ABOUT_Q());
    var rev = el("div", "v64-reveal");
    var ch = el("div", "v64-choices");
    shuffle(r.ch).forEach(function(k){
      var c = el("button", "v64-pic", fig(KEY[k][0], KEY[k][1])); c.type = "button"; c.dataset.k = k;
      c.setAttribute("aria-label", (KEY[k][1] ? t("talking_to") : "") + ({ m:t("kind_m"), f:t("kind_f"), mix:t("kind_mix"), ff:t("kind_ff") })[KEY[k][0]]);
      c.addEventListener("click", function(){ snapPick(c); });
      ch.append(c);
    });
    var next = el("button", "v64-next", s.i === s.r.length - 1 ? t("done") : t("next")); next.type = "button"; next.id = "v64snapNext";
    if (r.again) fbAgainTag(b, null);
    s.fb = null;
    next.addEventListener("click", snapNext);
    var top = el("div", "v64-top"); top.append(play, q);
    var ask = el("div", "v64-askline", t("snap.ask"));   /* v65 (T-16 #1): one prompt line above the cards */
    b.append(top, rev, ask, ch, next);
    box.append(dots, b);
    setTimeout(function(){ if (S9 === s && s.r[s.i] === r) playSeq([CLIP[r.p]], play); }, 250);
  }
  function snapPick(btn){
    var s = S9, r = s.r[s.i]; if (s.locked) return;
    if (btn.dataset.k !== r.p){
      if (!s.missed){ s.missed = true; missNote(r.p, t("pro." + r.p)); }
      s.locked = true; try{ sfx("soft"); }catch(e){}
      fbMark("#v64snap", btn, function(b){ return b.dataset.k === r.p; });
      var to = isTo(r.p), L = fbLang();
      s.fb = { i:s.i, k:btn.dataset.k };
      fbRequeue(s.r, s.i, "_rq");
      snapShowFb(btn.closest(".v64-board"));
      return;
    }
    s.locked = true; if (!s.missed) s.first++;
    [].slice.call(document.querySelectorAll("#v64snap .v64-pic")).forEach(function(b){ b.classList.add(b === btn ? "yes" : "fade"); });
    var rev = document.querySelector("#v64snap .v64-reveal");
    rev.innerHTML = '<b>' + r.p + "</b> = " + t("pro." + r.p) + (heOn() ? ' <span lang="he" dir="rtl">' + HE[r.p] + "</span>" : "");
    rev.classList.add("show"); $id("v64snapNext").classList.add("show"); goodSfx();
  }
  function snapWhy(r){ var to = isTo(r.p); return fbT(to ? "snap_to" : "snap_about", { p:r.p, m:fbPron(r.p), who:FB_WHO[fbLang()][r.p] }); }
  function snapShowFb(board){
    var s = S9, r = s.r[s.i]; if (!board || !s.fb) return;
    var pics = [].slice.call(board.querySelectorAll(".v64-pic")), bad = pics.filter(function(b){ return b.dataset.k === s.fb.k; })[0];
    if (bad) fbMark("#v64snap", bad, function(b){ return b.dataset.k === r.p; });
    fbBox(board, $id("v64snapNext"), snapWhy(r), function(){ s.fb = null; snapNext(); });
  }
  function snapNext(){
    var s = S9; s.i++;
    if (s.i >= s.r.length) return endGame(9, s.first, s.r.length, t("first_try"));
    var st = s.r[s.i].stage, prev = s.r[s.i - 1].stage, box = $id("v64snap");
    if (!s.r[s.i].again && st !== prev && st === "to"){ S9.banner = "to"; return banner(box, t("snap.p2"), t("snap.p2s"), t("go"), function(){ S9.banner = null; snapRound(); }); }
    if (!s.r[s.i].again && st !== prev && st === "mix"){ S9.banner = "mix"; return banner(box, t("snap.p3"), t("snap.p3s"), t("go"), function(){ S9.banner = null; snapRound(); }); }
    snapRound();
  }
  starters[9] = snapStart;
  V.snapState = function(){ return S9 && { i:S9.i, n:S9.r.length, p:S9.r[S9.i] && S9.r[S9.i].p, stage:S9.r[S9.i] && S9.r[S9.i].stage, first:S9.first }; };

  /* ================= PASSPORT CHECK (minimal) ================= */
  var FLAG = { israel:"il", meksiko:"mx", kanada:"ca", artsot:"us", tsarfat:"fr", angliya:"gb-eng", sfarad:"es", italya:"it", brazil:"br", argentina:"ar", rusya:"ru" };
  function flagImg(c){ return '<img class="v64-flag" src="flags/' + FLAG[c] + '.svg" alt="' + t("flag_of", { country:ctry(c) }) + '" draggable="false">'; }
  var NOTE = "Quick note: mi- or me-? 'From' in Hebrew is mi-, attached to the place: mi-Mexico, mi-Israel. Before a, e, h, kh or r it often becomes me-: me-Amerika, me-Anglia, me-Rusya. Israelis mix these up all the time in everyday speech, so don't worry about it. Everyone will understand you either way.";
  var PRO = { ani:{ clip:"ani.mp3", tag:"ani", kind:"me", emo:"🙋", en:"I" }, hu:{ clip:"hu.mp3", tag:"hu", kind:"masc", emo:"👨🏽", en:"he" },
              hi:{ clip:"hi.mp3", tag:"hi", kind:"fem", emo:"👩🏻", en:"she" }, anakhnu:{ clip:"anachnu.mp3", tag:"anakhnu", kind:"me", emo:"👫", en:"we" },
              hem:{ clip:"hem.mp3", tag:"hem", kind:"masc", emo:"👨‍👩‍👦", en:"they" }, hen:{ clip:"hen.mp3", tag:"hen", kind:"fem", emo:"👭", en:"they (women)" } };
  function bareClip(c){ return pcFileBare(c); }
  function fromClip(c){ try{ return pcFileFromPlay(c); }catch(e){ return pcFileBare(c); } }
  var S18 = null;
  function pcPlan(){
    var cs = shuffle(Object.keys(PC_C));
    var quiz = cs.slice(0, 6).map(function(c){ var o = shuffle(Object.keys(PC_C).filter(function(x){ return x !== c; }))[0]; return { c:c, ch:shuffle([c, o]) }; });
    var pros = shuffle(Object.keys(PRO)), cs2 = shuffle(Object.keys(PC_C));
    var badge = pros.map(function(p, k){ var c = cs2[k]; var others = shuffle(Object.keys(PC_C).filter(function(x){ return x !== c; })).slice(0, 2); return { p:p, c:c, ch:shuffle([c].concat(others)) }; });
    return { quiz:quiz, badge:badge };
  }
  function pcStart64(){
    if (window.HH62){ HH62.g = 18; HH62.reset(); }
    stopAudio();
    var P = pcPlan();
    S18 = V.pass = { quiz:P.quiz, badge:P.badge, phase:"key", i:0, first:0, total:P.quiz.length + P.badge.length, missed:false };
    pcKey();
  }
  function pcKey(){
    var box = mount("g18", "v64pass");
    var b = el("div", "v64-board v64-key");
    b.append(el("div", "v64-q", t("pass.key")));
    b.append(el("p", "v64-bsmall", t("pass.keys")));
    var grid = el("div", "v64-kgrid");
    Object.keys(PC_C).forEach(function(c){
      var row = el("div", "v64-krow");
      var pl = el("button", "v64-play sm", PLAY_SVG); pl.type = "button"; pl.setAttribute("aria-label", t("hear_x", { name: PC_C[c].lat }));
      pl.addEventListener("click", function(){ playSeq([bareClip(c)], pl); });
      row.append(el("span", "v64-kflag", flagImg(c)));
      row.append(el("span", "v64-kname", "<b>" + PC_C[c].lat + "</b><small>" + ctry(c) + "</small>" + (heOn() ? '<small lang="he" dir="rtl">' + PC_C[c].he + "</small>" : "")));
      row.append(pl); grid.append(row);
    });
    b.append(grid);
    b.append(el("p", "v64-note", t("pass.note")));
    var go = el("button", "v64-next show", t("pass.go")); go.type = "button"; go.id = "v64passGo";
    go.addEventListener("click", function(){ try{ sfx("tap"); }catch(e){} S18.phase = "quiz"; S18.i = 0; S18.banner = "quiz";
      banner(box, t("pass.p1"), t("pass.p1s"), t("go"), function(){ S18.banner = null; pcRound(); }); });
    b.append(go); box.append(b);
    try{ if (window.HH_I18N && HH_I18N.maybeKhNote) HH_I18N.maybeKhNote(); }catch(e){}
  }
  function pcList(){ return S18.phase === "quiz" ? S18.quiz : S18.badge; }
  function pcIndex(){ return S18.phase === "quiz" ? S18.i : S18.quiz.length + S18.i; }
  function enSent(p, c){ return t("from." + p, { country: ctry(c) }); }
  var EN_ALT = { ani:["hu","hi"], hu:["hi","hem"], hi:["hu","hen"], anakhnu:["hem","hen"], hem:["hen","hu"], hen:["hem","hi"] };
  /* 3 options: the right one, same country + another pronoun, same pronoun + another country (as in Eli's example) */
  function enOpts(r){
    if (!r._en){
      var alt = shuffle(EN_ALT[r.p].slice())[0], oc = shuffle(r.ch.filter(function(c){ return c !== r.c; }))[0];
      r._en = shuffle([{ p:r.p, c:r.c }, { p:alt, c:r.c }, { p:r.p, c:oc }]);
    }
    return r._en;
  }
  function pcRound(){
    var s = S18, r = pcList()[s.i], box = $id("v64pass");
    s.missed = false; s.locked = false; s.fb = null; box.innerHTML = "";
    var dots = el("div", "v64-dots", dotsHTML(s.total, pcIndex()));
    var b = el("div", "v64-board");
    var play = el("button", "v64-play", PLAY_SVG); play.type = "button"; play.setAttribute("aria-label", t("play_again"));
    var files = s.phase === "quiz" ? [bareClip(r.c)] : [PRO[r.p].clip, fromClip(r.c)];
    play.addEventListener("click", function(){ playSeq(files, play); });
    var top = el("div", "v64-top"); top.append(play);
    if (s.phase === "quiz") top.append(el("div", "v64-q", t("pass.quiz_q")));
    else {
      var P = PRO[r.p];
      var badge = el("div", "v64-badge " + P.kind, '<span class="v64-bface">' + P.emo + '</span><span class="v64-btag">' + P.tag + "</span>");
      top.append(badge);
      /* v65 (T-16 #2): the pronoun stage is AUDIO ONLY. The Hebrew sentence is hidden; a small "Show text" button reveals it (and it shows after answering). */
      var sent = el("div", "v64-sent v65-sent", (r.p === "anakhnu" ? "Anakhnu" : r.p.charAt(0).toUpperCase() + r.p.slice(1)) + " " + pcFromText(r.c) + ".");
      sent.id = "v65sent"; sent.hidden = true;
      var showT = el("button", "v65-showtext", t("pass.show")); showT.type = "button"; showT.id = "v65showtext";
      showT.addEventListener("click", function(){ sent.hidden = false; showT.hidden = true; });
      top.append(sent, showT);
    }
    var rev = el("div", "v64-reveal");
    var ch;
    if (s.phase === "quiz"){
      ch = el("div", "v64-choices flags n" + r.ch.length);
      r.ch.forEach(function(c){
        var f = el("button", "v64-pic v64-fl", flagImg(c)); f.type = "button"; f.dataset.k = c; f.setAttribute("aria-label", ctry(c));
        f.addEventListener("click", function(){ pcPick(f); });
        ch.append(f);
      });
    } else {
      /* v65 (T-16 #2): pronoun stage options are full English sentences, e.g. "She is from Brazil" */
      ch = el("div", "v64-choices v65-enopts");
      enOpts(r).forEach(function(o){
        var f = el("button", "v64-pic v65-enopt"); f.type = "button"; f.dataset.k = o.c; f.dataset.p = o.p;
        f.innerHTML = '<span class="v65-enface" aria-hidden="true">' + PRO[o.p].emo + '</span><span class="v65-enflag" aria-hidden="true">' + flagImg(o.c) + "</span><b>" + enSent(o.p, o.c) + "</b>";
        f.addEventListener("click", function(){ pcPick(f); });
        ch.append(f);
      });
    }
    var next = el("button", "v64-next", t("next")); next.type = "button"; next.id = "v64passNext";
    next.addEventListener("click", pcNext);
    b.append(top, rev, ch, next); box.append(dots, b);
    if (r.again) fbAgainTag(b, null);
    setTimeout(function(){ if (S18 === s && pcList()[s.i] === r) playSeq(files, play); }, 250);
  }
  function pcWhy(s, r, btn){
    var L = fbLang();
    if (s.phase === "quiz") return fbT("flag", { c:PC_C[r.c].lat, n:ctry(r.c) });
    var ft = pcFromText(r.c), from;
    try{ from = t("from_short", { country:ctry(r.c) }); }catch(e){ from = ""; }
    if (!from || /^from_short/.test(from)) from = (L === "es" ? "de " : "from ") + ctry(r.c);
    var sent = (r.p === "anakhnu" ? "Anakhnu" : r.p.charAt(0).toUpperCase() + r.p.slice(1)) + " " + ft + ".";
    return fbT("badge", { p:r.p, m:FB_PSUB[L][r.p] || r.p, n:ctry(r.c), s:sent }) + (btn && btn.dataset.p && btn.dataset.p !== r.p ? "" : "");
  }
  function pcShowFb(board){
    var s = S18, r = pcList()[s.i], f = s.fb; if (!board || !f) return;
    var pics = [].slice.call(board.querySelectorAll(".v64-pic"));
    var bad = pics.filter(function(b){ return b.dataset.k === f.k && (b.dataset.p || "") === f.p; })[0];
    if (bad) fbMark("#v64pass", bad, function(b){ return b.dataset.k === r.c && (!b.dataset.p || b.dataset.p === r.p); });
    if (s.phase === "badge"){ var st0 = $id("v65sent"), sb0 = $id("v65showtext"); if (st0) st0.hidden = false; if (sb0) sb0.hidden = true; }
    fbBox(board, $id("v64passNext"), pcWhy(s, r), function(){ s.fb = null; pcNext(); });
  }
  function pcPick(btn){
    var s = S18, r = pcList()[s.i]; if (s.locked) return;
    if (btn.dataset.k !== r.c || (btn.dataset.p && btn.dataset.p !== r.p)){
      if (!s.missed){ s.missed = true; missNote(s.phase === "quiz" ? PC_C[r.c].lat : pcFromText(r.c), ctry(r.c)); }
      s.locked = true; try{ sfx("soft"); }catch(e){}
      fbMark("#v64pass", btn, function(b){ return b.dataset.k === r.c && (!b.dataset.p || b.dataset.p === r.p); });
      if (s.phase === "badge"){ var st0 = $id("v65sent"), sb0 = $id("v65showtext"); if (st0) st0.hidden = false; if (sb0) sb0.hidden = true; }
      s.fb = { phase:s.phase, i:s.i, k:btn.dataset.k, p:btn.dataset.p || "" };
      fbRequeue(pcList(), s.i, "_rq");
      pcShowFb(btn.closest(".v64-board"));
      return;
    }
    s.locked = true; if (!s.missed) s.first++;
    [].slice.call(document.querySelectorAll("#v64pass .v64-pic")).forEach(function(b){ b.classList.add(b === btn ? "yes" : "fade"); });
    var rev = document.querySelector("#v64pass .v64-reveal");
    rev.innerHTML = s.phase === "quiz" ? "<b>" + PC_C[r.c].lat + "</b> = " + ctry(r.c) + (heOn() ? ' <span lang="he" dir="rtl">' + PC_C[r.c].he + "</span>" : "")
                                       : "<b>" + pcFromText(r.c) + "</b> = " + t("from_short", { country: ctry(r.c) }) + (heOn() ? ' <span lang="he" dir="rtl">' + pcFrom(r.c).he + "</span>" : "");
    rev.classList.add("show");
    if (s.phase === "badge"){ var st = $id("v65sent"), sb = $id("v65showtext"); if (st) st.hidden = false; if (sb) sb.hidden = true; }
    var last = s.phase === "badge" && s.i === s.badge.length - 1;
    $id("v64passNext").textContent = last ? t("done") : t("next");
    $id("v64passNext").classList.add("show"); goodSfx();
  }
  function pcNext(){
    var s = S18; s.i++;
    if (s.phase === "quiz" && s.i >= s.quiz.length){ s.phase = "badge"; s.i = 0; s.banner = "badge";
      return banner($id("v64pass"), t("pass.p2"), t("pass.p2s"), t("go"), function(){ s.banner = null; pcRound(); }); }
    if (s.phase === "badge" && s.i >= s.badge.length) return endGame(18, s.first, s.total, t("first_try"));
    pcRound();
  }
  starters[18] = pcStart64;
  V.passState = function(){ var s = S18; if (!s) return null; var r = s.phase === "key" ? null : pcList()[s.i]; return { phase:s.phase, i:s.i, c:r && r.c, p:r && r.p, first:s.first, total:s.total }; };

  /* how-to texts on the lesson card follow the current language */
  try{ if (window.HH_I18N && HH_I18N.applyLessonCopy) HH_I18N.applyLessonCopy(); }catch(e){}

  function snapRedraw(){
    var box = $id("v64snap"); if (!S9 || !box || box.hidden) return;
    if (S9.banner === "about") return banner(box, t("snap.p1"), t("snap.p1s"), t("start"), function(){ S9.banner = null; snapRound(); });
    if (S9.banner === "to") return banner(box, t("snap.p2"), t("snap.p2s"), t("go"), function(){ S9.banner = null; snapRound(); });
    if (S9.banner === "mix") return banner(box, t("snap.p3"), t("snap.p3s"), t("go"), function(){ S9.banner = null; snapRound(); });
    var fb9 = S9.fb, i9 = S9.i; snapRound();
    if (fb9 && S9.i === i9){ S9.fb = fb9; S9.locked = true; snapShowFb(box.querySelector(".v64-board")); }
  }
  function pcRedraw(){
    var box = $id("v64pass"); if (!S18 || !box || box.hidden) return;
    if (S18.phase === "key") return pcKey();
    if (S18.banner === "quiz") return banner(box, t("pass.p1"), t("pass.p1s"), t("go"), function(){ S18.banner = null; pcRound(); });
    if (S18.banner === "badge") return banner(box, t("pass.p2"), t("pass.p2s"), t("go"), function(){ S18.banner = null; pcRound(); });
    var fb = S18.fb; pcRound();
    if (fb && S18.phase === fb.phase && S18.i === fb.i){ S18.fb = fb; S18.locked = true; pcShowFb(box.querySelector(".v64-board")); }
  }
  function jumpTo(stage, i){
    for (var k = 0; k < S9.r.length; k++) if (S9.r[k].stage === stage){ if (i-- <= 0) return k; }
    return 0;
  }
  /* helpers so a language change (and the local screenshot script) can show a given screen */
  V.gotoSnap = function(screen){
    if (!S9) snapStart();
    var box = $id("v64snap"); if (!box) return;
    if (screen === "p1"){ S9.i = jumpTo("about", 0); S9.banner = "about"; return snapRedraw(); }
    if (screen === "about"){ S9.banner = null; S9.i = jumpTo("about", 0); return snapRound(); }
    if (screen === "p2"){ S9.i = jumpTo("to", 0); S9.banner = "to"; return snapRedraw(); }
    if (screen === "to"){ S9.banner = null; S9.i = jumpTo("to", 0); return snapRound(); }
    if (screen === "p3"){ S9.i = jumpTo("mix", 0); S9.banner = "mix"; return snapRedraw(); }
    if (screen === "mix"){ S9.banner = null; S9.i = jumpTo("mix", 0); return snapRound(); }
  };
  V.gotoPass = function(screen){
    if (!S18) pcStart64();
    var box = $id("v64pass"); if (!box) return;
    if (screen === "key"){ S18.phase = "key"; S18.banner = null; return pcKey(); }
    if (screen === "p1"){ S18.phase = "quiz"; S18.i = 0; S18.banner = "quiz"; return pcRedraw(); }
    if (screen === "quiz"){ S18.phase = "quiz"; S18.i = 0; S18.banner = null; return pcRound(); }
    if (screen === "p2"){ S18.phase = "badge"; S18.i = 0; S18.banner = "badge"; return pcRedraw(); }
    if (screen === "badge"){ S18.phase = "badge"; S18.i = 0; S18.banner = null; return pcRound(); }
  };
  if (window.HH_I18N && HH_I18N.on){
    HH_I18N.on(function(){ try{ snapRedraw(); }catch(e){} try{ pcRedraw(); }catch(e){} });
  }
})();

/* v64 (Eli): the WHO badge also shows the person who speaks (FIRST CHAT: Dana, pink "she") and every named person a gendered form depends on.
   Audit (all generic rounds): before v64, L2.9 r3, r4, r6 and L3.6 r4 had no badge although the form depends on the person. */
(function(){
  if (typeof hhWhoFor !== "function") return;
  var _who = hhWhoFor;
  var GEND = /\b(ata|at|atem|aten|lekha|lakh|shelkha|shelakh|boi|bo|ohev|ohevet|rotse|rotsa|holekh|holekhet|yakhol|yekhola|tsarikh|tsrikha|lomed|lomedet|gar|gara|oved|ovedet|pnuya|panuy|ra'ita|ra'it|ve-ata|ve-at|korim lekha|korim lakh)\b/i;
  hhWhoFor = function(o, r){
    var out = _who(o, r) || [];
    try{
      var sc = o.scene || {}, names = Object.keys(HH_PEOPLE);
      var text = (o.answer || "") + " " + (sc.line || "") + " " + ((r && r.wrong) || []).join(" ") + " " + (o.hint || "");
      var has = function(n){ return out.some(function(w){ return w.name === n; }); };
      var add = function(n){ if (!has(n)) out.push({ name:n, g:HH_PEOPLE[n].g, face:HH_PEOPLE[n].face }); };
      var spk = names.find(function(x){ return new RegExp("\\b" + x + "\\b").test(sc.who || ""); });
      if (spk) add(spk);                                   // the speaker, always (Dana in FIRST CHAT)
      if (GEND.test(text)){
        var prompt = (sc.who || "") + " " + (sc.rest || "") + " " + (sc.text || "") + " " + ((r && r.prompt) || "");
        names.forEach(function(n){ if (new RegExp("\\b" + n + "\\b").test(prompt)) add(n); });
      }
    }catch(e){}
    return out;
  };
})();

/* ===== v64 (Eli): Key Words = the word table at the top of every lesson page.
   Every row gets a ▶. It plays Eli's existing clip for that word (or a sentence with it); rows without a recording
   keep a dimmed ▶ ("Clip coming soon"). Meet & Greet and Thanks get their Hebrew column like the other lessons. ===== */
(function(){
  var W = {};
  W.pron = [
    ["ani", "I", "🙋", "אֲנִי", "ani.mp3", ""], ["ata", "you (to a man)", "💬👨", "אַתָּה", "ata.mp3", ""], ["at", "you (to a woman)", "💬👩", "אַתְּ", "at.mp3", ""],
    ["hu", "he", "👨", "הוּא", "hu.mp3", ""], ["hi", "she", "👩", "הִיא", "hi.mp3", ""], ["anakhnu", "we", "👫", "אֲנַחְנוּ", "anachnu.mp3", ""],
    ["atem", "you (to a group, men or mixed)", "💬👨‍👩‍👦", "אַתֶּם", "atem.mp3", ""], ["aten", "you (to a group of women)", "💬👭", "אַתֶּן", "aten.mp3", ""],
    ["hem", "they (men or mixed)", "👨‍👩‍👦", "הֵם", "hem.mp3", ""], ["hen", "they (women)", "👭", "הֵן", "hen.mp3", ""]
  ];
  W.meet = [
    ["shalom", "hello", "👋", "שָׁלוֹם", "kw-shalom.mp3", "", ""],
    ["eikh korim lekha?", "what's your name? (m)", "❓", "אֵיךְ קוֹרְאִים לְךָ?", "kw-eikh-korim-lekha_q.mp3", "", "m"],
    ["eikh korim lakh?", "what's your name? (f)", "❓", "אֵיךְ קוֹרְאִים לָךְ?", "kw-eikh-korim-lakh_q.mp3", "", "f"],
    ["korim li…", "my name is…", "🙋", "קוֹרְאִים לִי…", "kw-korim-li.mp3", "", ""],
    ["me-eifo ata?", "where are you from? (m)", "📍", "מֵאֵיפֹה אַתָּה?", "kw-me-eifo-ata_q.mp3", "", "m"],
    ["me-eifo at?", "where are you from? (f)", "📍", "מֵאֵיפֹה אַתְּ?", "kw-me-eifo-at_q.mp3", "", "f"],
    ["ani mi-…", "I'm from…", "🌍", "אֲנִי מִ…", "kw-ani-mi.mp3", "", ""],
    ["na'im me'od", "nice to meet you", "🤝", "נָעִים מְאֹד", "kw-naim-meod.mp3", "", ""],
    ["ve-ata?", "and you? (m)", "↩️", "וְאַתָּה?", "kw-ve-ata_q.mp3", "", "m"],
    ["ve-at?", "and you? (f)", "↩️", "וְאַתְּ?", "kw-ve-at_q.mp3", "", "f"]
  ];
  W.thanks = [
    ["toda / toda raba", "thanks / thanks a lot", "🙏", "תּוֹדָה / תּוֹדָה רַבָּה", "", ""],
    ["bevakasha", "please; you're welcome", "🤲", "בְּבַקָּשָׁה", "", ""],
    ["slikha", "sorry; excuse me", "😬", "סְלִיחָה", "", ""],
    ["sababa", "cool, great", "😎", "סַבַּבָּה", "", ""],
    ["be-seder", "OK, fine", "👌", "בְּסֵדֶר", "", ""],
    ["ein ba'aya", "no problem", "🙂", "אֵין בְּעָיָה", "", ""],
    ["yofi", "great, nice", "✨", "יֹפִי", "", ""],
    ["ma nishma?", "what's up? how are you?", "💬", "מָה נִשְׁמָע?", "", ""],
    ["ve-ata? / ve-at?", "and you? (to a man / woman)", "↩️", "וְאַתָּה? / וְאַתְּ?", "", ""],
    ["boker tov", "good morning", "🌅", "בֹּקֶר טוֹב", "", ""],
    ["hine", "here you go", "🫴", "הִנֵּה", "", ""],
    ["lehitraot", "see you", "👋", "לְהִתְרָאוֹת", "", ""]
  ];
  W.to = [
    ["lishtot", "to drink", "🥤", "לִשְׁתּוֹת", "s5_02.mp3", "Ani rotse lishtot kafe."],
    ["ledaber", "to speak", "🗣️", "לְדַבֵּר", "s5_10.mp3", "Ani yakhol ledaber ivrit."],
    ["lilmod", "to learn, to study", "📚", "לִלְמוֹד", "", ""],
    ["lishon", "to sleep", "😴", "לִישׁוֹן", "s5_13.mp3", "Ani tsarikh lishon."],
    ["laazor", "to help", "🤝", "לַעֲזוֹר", "", ""],
    ["lesakhek", "to play", "⚽", "לְשַׂחֵק", "s5_06.mp3", "Ani ohev lesakhek kaduregel."],
    ["lenasot", "to try", "🧪", "לְנַסּוֹת", "s5_08.mp3", "Ani rotse lenasot levashel pasta."],
    ["le'ekhol", "to eat", "🍽️", "לֶאֱכוֹל", "s5_01.mp3", "Ani ohevet le'ekhol pitsa."],
    ["lehazmin", "to order", "🧾", "לְהַזְמִין", "s5_03.mp3", "Ani yekhola lehazmin glida."],
    ["leshalem", "to pay", "💳", "לְשַׁלֵּם", "s5_04.mp3", "Ani tsarikh leshalem."],
    ["liknot", "to buy", "🛍️", "לִקְנוֹת", "", ""],
    ["lalekhet", "to go", "🚶", "לָלֶכֶת", "", ""],
    ["lavo", "to come", "🏃", "לָבוֹא", "", ""],
    ["lirot", "to see, to watch", "👀", "לִרְאוֹת", "", ""],
    ["lishmoa", "to hear", "👂", "לִשְׁמוֹעַ", "", ""]
  ];
  window.HH64_WORDS = W;
  function norm(t){ return String(t || "").toLowerCase().replace(/[.,!?;:…"’]/g, "").replace(/\s+/g, " ").trim(); }
  var CLIP = {}, HEB = {};
  var GEND = {};
  Object.keys(W).forEach(function(k){ W[k].forEach(function(r){ if (r[4]) CLIP[norm(r[0])] = [r[4]]; HEB[norm(r[0])] = r[3]; if (r[6]) GEND[norm(r[0])] = r[6]; }); });
  try{ Object.keys(SAY_SETS).forEach(function(k){ (SAY_SETS[k] || []).forEach(function(x){ var n = norm(x.tr); if (n && !CLIP[n]) CLIP[n] = [x.id + ".mp3"]; }); }); }catch(e){}
  CLIP["pitsa gdola"] = CLIP["pitsa gdola"] || CLIP["pitza gdola"];
  var missing = {};
  window.HH64.keyMissing = function(){ return Object.keys(missing); };
  function deco(){
    var tb = document.getElementById("cjTable"); if (!tb) return;
    [].slice.call(tb.rows).forEach(function(r){
      if (r.querySelector(".v64-rowplay")) return;
      var trs = r.querySelectorAll(".hh-cj-tr"); if (!trs.length) return;
      var lat = trs[0].textContent, he = r.querySelector('[lang="he"]');
      if (!he && HEB[norm(lat)]){ he = document.createElement("span"); he.lang = "he"; he.textContent = HEB[norm(lat)]; trs[0].parentNode.insertBefore(he, trs[0]); }
      var gg = GEND[norm(lat)];
      if (gg && he) he.classList.add(gg);
      else if (gg) trs[0].classList.add(gg);
      if (trs.length > 1) return; /* The Magic Four verb table is a conjugation chart, not a word list: its words have their own Key words page */
      var clip = CLIP[norm(lat)];
      var label = [].slice.call(trs).map(function(x){ return x.textContent; }).join(" ");
      var td = document.createElement("td"); td.className = "v64-rowplay";
      var b = document.createElement("button"); b.type = "button"; b.className = "hh40-play" + (clip ? "" : " v64-noclip"); b.textContent = "▶";
      b.setAttribute("aria-label", clip ? "Play: " + label : "Clip coming soon");
      if (!clip){ b.title = "Clip coming soon"; missing[label] = 1; }
      b.addEventListener("click", function(e){ e.stopPropagation(); if (clip) window.HH64.playSeq(clip, b); else { try{ toast("Clip coming soon"); }catch(x){} } });
      td.append(b); r.append(td);
    });
  }
  window.HH64.keyDeco = deco;
  function hook(){
    var tb = document.getElementById("cjTable"); if (!tb || tb._v64) return; tb._v64 = 1;
    new MutationObserver(function(){ deco(); }).observe(tb, { childList:true });
    deco();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();
})();

/* ===== v64: Boss 1 audio, wired to Eli's existing clips only. Exact = the clip says the whole line.
   Stitched = the line is built from 2-4 existing clips (sounds a bit choppy; a full recording would replace it). ===== */
(function(){
  window.B1_AUDIO = {

    "At rotsa kafe?": ["at-rotza-kafe_q.mp3"],
    "Lo, ani rotsa te.": ["lo-ani-rotza-te.mp3"],
    "Atem rotsim le'ekhol uga?": ["atem-rotzim-leechol-uga_q.mp3"],
    /* stitched */
    "Ani mi-Kanada.": ["ani.mp3", "pc_mi-kanada.mp3"],
    "Yesh lakhem glida?": ["s6_05.mp3", "glida.mp3"],
    "Yesh lo kafe. Ein la te.": ["s6_02.mp3", "kafe.mp3", "s6_10.mp3", "te.mp3"],
    "Yesh lakh uga?": ["s6_13.mp3", "uga.mp3"],
    "Yesh lekha uga?": ["s6_12.mp3", "uga.mp3"],
    "Lo, ein lanu glida.": ["lo-ein-lanu-glida.mp3"],
    "Ma atem rotsim lishtot?": ["ma-atem-rotsim-lishtot_q.mp3"],
    "Ma at rotsa lishtot?": ["ma-at-rotsa-lishtot_q.mp3"],
    "Ma aten rotsot lishtot?": ["ma-aten-rotsot-lishtot_q.mp3"],
    "Lo, anakhnu rotsim lishtot.": ["lo-anakhnu-rotsim-lishtot.mp3"],
    "Efshar kafe katan, bevakasha.": ["efshar-kafe-katan-bevakasha.mp3"],
    "Efshar pitsa gdola, bevakasha.": ["efshar-pitsa-gdola-bevakasha.mp3"],
    "Hen rotsot le'ekhol pitsa.": ["hen-rotsot-leekhol-pitsa.mp3"],
    "Ein pitsa. Aten rotsot uga?": ["ein-pitsa-aten-rotsot-uga_q.mp3"],
    "Ein lakhen sukar.": ["ein-lakhen-sukar.mp3"],
    "ha-kafe ha-gadol": ["ha-kafe-ha-gadol.mp3"],
    "ha-kafe tov": ["ha-kafe-tov.mp3"],
    "ha-kafe tov!": ["ha-kafe-tov.mp3"],
    "Kama ze ole?": ["kama-ze-ole_q.mp3"],
    "Yesh lahem te.": ["yesh-lahem-te.mp3"],
    "Ze ha-kafe sheli.": ["ze-ha-kafe-sheli.mp3"],
    "Ze ha-kafe sheli!": ["ze-ha-kafe-sheli.mp3"],
    "Zot ha-glida shelakh?": ["zot-ha-glida-shelakh_q.mp3"],
    "Be-seder, ve-at?": ["be-seder-ve-at_q.mp3"],
  };
  window.B1_AUDIO_STITCHED = ["Ani mi-Kanada.", "Yesh lakhem glida?", "Yesh lo kafe. Ein la te.", "Yesh lakh uga?", "Yesh lekha uga?"];
  HH64.b1Auto = function(){};
  /* when a round (or the next item of a round) paints its phone lines, play the ones that have a clip, in order */
  function hook(){
    var host = document.getElementById("g17round"); if (!host || host._v64) return; host._v64 = 1;
    var t = 0;
    new MutationObserver(function(){
      clearTimeout(t);
      t = setTimeout(function(){
        var fresh = [].slice.call(host.querySelectorAll(".b1-ph-play")).filter(function(e){ return !e._v64played; });
        if (!fresh.length) return;
        var files = [];
        fresh.forEach(function(e){ e._v64played = 1; files = files.concat(e.dataset.audio.split(",")); });
        if (typeof S === "undefined" || S.sound !== false) HH64.playSeq(files, null);
      }, 250);
    }).observe(host, { childList:true, subtree:true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();
})();

/* ===== v64: hidden tester hub (?test=1). Not linked anywhere. Every game in the app, by level and lesson,
   each with a Play button that opens that game straight away (locks are off while the hub is open). ===== */
(function(){
  var q; try{ q = new URLSearchParams(location.search); }catch(e){ return; }
  if (q.get("test") !== "1") return;
  var SKIP = { video:1, soon:1, dlg:1, food:1, adj:1, page:1 };
  try{ hh40Locked = function(){ return false; }; }catch(e){}
  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
  function drills(p, id){
    var t = p.trains || "";
    if (!t && typeof HH40_GAMES === "object" && HH40_GAMES[p.name]) t = HH40_GAMES[p.name][1];
    t = String(t || p.sub || p.how || "").replace(/^Trains:\s*/i, "");
    if (id === "boss4") t += " (Boss 2 placeholder)";
    return t;
  }
  function list(){
    var out = [];
    (V39_LEVELS || []).forEach(function(lv){
      var g = { n:lv.n, title:lv.title || lv.name || "", lessons:[] };
      lv.items.forEach(function(it, k){
        var L0 = LESSONS[it.id]; if (!L0) return;
        var games = (L0.parts || []).map(function(p, i){ return { p:p, i:i }; }).filter(function(x){ return !SKIP[x.p.type] && x.p.name !== "Explore on your own"; });
        if (games.length) g.lessons.push({ id:it.id, k:k + 1, title:L0.title || L0.name || it.id, boss:/^boss/.test(it.id), games:games });
      });
      out.push(g);
    });
    return out;
  }
  function paint(){
    var box = document.getElementById("v64hub");
    if (!box){ box = document.createElement("div"); box.id = "v64hub"; document.body.append(box); }
    var h = '<div class="v64-hub-in"><h1>Game tester</h1><p class="v64-hub-sub">Every game in the app. Tap Play to jump straight in. Hidden page: only opens with ?test=1.</p>';
    var n = 0;
    list().forEach(function(g){
      h += '<h2>Level ' + g.n + (g.title ? ' · ' + esc(g.title) : '') + '</h2>';
      g.lessons.forEach(function(l){
        h += '<div class="v64-hub-l"><h3>' + (l.boss ? 'Boss' : 'Lesson ' + l.k) + ' · ' + esc(l.title) + ' <small>' + esc(l.id) + '</small></h3>';
        l.games.forEach(function(x){
          n++;
          h += '<div class="v64-hub-g"><div class="v64-hub-t"><b>' + esc(x.p.icon || "🎮") + ' ' + esc(x.p.name) + '</b><span>' + esc(drills(x.p, l.id)) + '</span></div>' +
               '<button type="button" class="v64-hub-play" data-id="' + esc(l.id) + '" data-i="' + x.i + '">Play</button></div>';
        });
        h += '</div>';
      });
    });
    h += '<p class="v64-hub-sub">' + n + ' games.</p></div>';
    box.innerHTML = h; box.hidden = false; box.scrollTop = 0;
    var back = document.getElementById("v64hubBtn"); if (back) back.hidden = true;
  }
  function play(id, i){
    var box = document.getElementById("v64hub"); if (box) box.hidden = true;
    var back = document.getElementById("v64hubBtn"); if (back) back.hidden = false;
    try{ if (typeof A === "object" && A && !A.gender) A.gender = "m"; }catch(e){}
    Promise.resolve(openStep(id)).then(function(){
      startSingle(i);
      setTimeout(function(){ var go = document.getElementById("lGo"); if (go && go.offsetParent) go.click(); }, 60);
    });
  }
  window.HH64.hubList = list;
  function boot(){
    document.addEventListener("click", function(e){
      var b = e.target.closest && e.target.closest(".v64-hub-play"); if (!b) return;
      e.preventDefault(); play(b.dataset.id, +b.dataset.i);
    });
    var back = document.createElement("button"); back.type = "button"; back.id = "v64hubBtn"; back.textContent = "🧪 Tester"; back.hidden = true;
    back.addEventListener("click", function(){ try{ stopAudio(); }catch(e){} paint(); });
    document.body.append(back);
    paint();
  }
  function stopAudio(){ try{ player.pause(); }catch(e){} }
  if (document.readyState === "complete") setTimeout(boot, 50); else window.addEventListener("load", function(){ setTimeout(boot, 50); });
})();
/* v64: SNAP has no camera any more, so its end ranks lose the photo words */
(function(){ try{ if (window.HH_I18N && HH_I18N.applyLessonCopy) HH_I18N.applyLessonCopy(); else HH_RANKS[9] = ["Pronoun pro", "Good ear", "Keep listening"]; }catch(e){} })();
