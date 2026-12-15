/* hh-games-l123 add-on (loaded last, after every inline script). Everything here is idempotent and patch-style so it merges into any later build.
   A. subject cards in prompts   B. face colours on Dana / Yoni bubbles   C. PLAN39 round fixes (ambiguity)   D. L1 Hebrew-hidden default */
(function(){
  "use strict";
  /* "You · …", "Dana 🗣️", "Dana in a tight…", "Yoni's photo" (possessive keeps the noun), "Ask / Tell Dana …" (addressee card, text kept) */
  var SUBJ = /^\s*(About you|You|Noa\s*\+\s*Yonatan|Dana\s*\+\s*Yoni|Noa|Yonatan|Dana|Yoni)(?=\s*(?:[·:]|in\b|$|[^\w\s']))\s*[·:]?\s*/i;
  var YOUDANA = /^\s*You\s*\+\s*(?:Dana|Noa)(?![A-Za-z])\s*/i;
  var POSS = /^\s*(Dana|Yoni|Noa|Yonatan)['’]s(?=\s+photo\b)\s*/i;
  var ASK = /^\s*(Ask|Tell)\s+(Dana|Yoni|Noa|Yonatan)\b/i;
  function learnerG(){ try{ return (typeof A !== "undefined" && A.gender === "f") ? "f" : "m"; }catch(e){ return "m"; } }

  /* ---- A. subject card ---- */
  function card(kind, ask){
    var g = learnerG(), cls, face, name, sub;
    if (kind === "you"){ cls = g; face = g === "f" ? "👧" : "👦"; name = "You"; sub = g === "f" ? "she · (f)" : "he · (m)"; }
    else if (kind === "dana"){ cls = "f"; face = "👧"; name = "Noa"; sub = "she · (f)"; }
    else if (kind === "yoni"){ cls = "m"; face = "👦"; name = "Yonatan"; sub = "he · (m)"; }
    else if (kind === "youdana"){ cls = g === "f" ? "f" : "mf"; face = g === "f" ? "👭" : "👫"; name = "You + Noa"; sub = g === "f" ? "we · two women" : "we · a man + a woman"; }
    else { cls = "mf"; face = "👫"; name = "Noa + Yonatan"; sub = "a mixed group"; }
    var row = document.createElement("div"); row.className = "hhg-row";
    /* v73 draft2 (Eli): one person = one addressee chip, the same as the top WHO badge (Yonatan blue HE / Noa pink SHE). No half-blue half-pink chip for one person. */
    if ((kind === "dana" || kind === "yoni") && typeof hhWhoBadge === "function"){
      var P1 = kind === "dana" ? { name:"Noa", g:"f", face:"👧🏻" } : { name:"Yonatan", g:"m", face:"👦🏻" };
      var bd = hhWhoBadge(P1); bd.classList.add("hhg-who1"); bd.setAttribute("data-subj", kind);
      row.classList.add("hhg-who1row"); row.appendChild(bd);
      setTimeout(function(){ try{
        var sc = row.closest(".v39-scene"); if (!sc) return;
        var top = [].slice.call(sc.querySelectorAll(":scope > .hh62-whorow .hh62-who b")).some(function(b){ return b.textContent === P1.name; });
        if (top && row.parentNode) row.remove();
      }catch(e){} }, 0);
      return row;
    }
    var c = document.createElement("div"); c.className = "hhg-subj " + cls; c.setAttribute("data-subj", kind);
    c.innerHTML = '<span class="hhg-av" aria-hidden="true"></span><span class="hhg-nm"><span class="n"></span><small></small></span>';
    c.querySelector(".hhg-av").textContent = face; c.querySelector(".n").textContent = name; c.querySelector("small").textContent = sub;
    if (ask) c.querySelector("small").textContent = (kind === "dana" ? "you ask her" : "you ask him");
    row.appendChild(c); return row;
  }
  if (typeof v39Big === "function" && !v39Big.__hhg){
    var _big = v39Big;
    var patched = function(el, text){
      var t = String(text || ""), yd = t.match(YOUDANA), m = yd ? null : (t.match(SUBJ) || t.match(POSS)), kind = "", ask = false, am = !m && !yd && t.match(ASK);
      if (yd){ kind = "youdana"; t = t.slice(yd[0].length); }
      else if (am){ var an = am[2].toLowerCase(); kind = (an === "noa" || an === "dana") ? "dana" : "yoni"; ask = true; }   /* v73 draft2: "Ask Yonatan" was falling through to the mixed "Noa + Yonatan" chip */
      else if (m){ var s = m[1].toLowerCase().replace(/\s+/g, ""); kind = s === "about you" || s === "aboutyou" || s === "you" ? "you" : (s === "dana" || s === "noa") ? "dana" : (s === "yoni" || s === "yonatan") ? "yoni" : "group"; t = t.slice(m[0].length); }
      _big(el, t);
      if (kind) el.insertBefore(card(kind, ask), el.firstChild);
    };
    patched.__hhg = true; v39Big = patched;
  }

  /* ---- B. Dana / Yoni bubble faces get their colour ---- */
  function paintFaces(root){
    (root || document).querySelectorAll(".v39-msg").forEach(function(m){
      var who = (m.querySelector(".v39-who") || {}).textContent || "", f = m.querySelector(".v39-face"); if (!f) return;
      f.classList.toggle("hhg-f", /\b(Dana|Noa)\b/.test(who)); f.classList.toggle("hhg-m", /\b(Yoni|Yonatan)\b/.test(who));
    });
  }
  new MutationObserver(function(){ paintFaces(); }).observe(document.body, { childList:true, subtree:true });


  /* ---- E. one-line instruction per game (intro + a small line above every round) and a guided first move in round 1 ---- */
  var INSTR = {
    "L1.7":"A morning at a café with Noa: read or hear what she says, then pick or build your reply.",
    "L1.8":"Meet Noa and Yonatan: tap or build what you say, then say it out loud.",
    "L1.9":"Check the cup: tap ze or zot, then build the question or answer about whose it is.",
    "L1.10":"You are at the counter: tap or build the line you say to Yonatan.",
    "L2.1":"Read the price tag (or listen), then tap how you say it.",
    "L2.2":"Check who the card is (he or she), then tap the chips to build the sentence.",
    "L2.3":"Read the clock or listen, then tap or build how you say it.",
    "L2.4":"Noa or Yonatan asks where you are going: tap or build your answer.",
    "L2.5":"Pick the small word that glues the two ideas together.",
    "L2.6":"Check who the card is, then tap the right form of the verb.",
    "L2.7":"Look at the family photo, then tap the word or build the sentence.",
    "L2.8":"Tap or build how you feel when Noa or Yonatan asks.",
    "L2.9":"Match the picture to the hobby, then build who loves to do what.",
    "L2.10":"Plan the week in the chat: tap or build your reply.",
    "L3.1":"Look at the stall, then tap or build the word or the price question.",
    "L3.2":"Look at the clothes, then tap or build what you say to the seller.",
    "L3.3":"You are at the restaurant: tap or build what you say to Yonatan.",
    "L3.4":"Look at the arrow or listen, then tap the way to go.",
    "L3.5":"Look at the bus or listen, then tap the number, the time or the ticket line.",
    "L3.6":"Check whose it is, then tap or build the sentence with shel- or iti.",
    "L3.7":"Answer the phone: tap or build your reply to Noa or Yonatan.",
    "L3.8":"Look at the weekend plan, then build what you are going to do.",
    "L3.9":"Look at the photo or listen, then tap what happened in the past.",
    "L3.10":"Tell Noa and Yonatan about your weekend: tap or build each reply.",
    "B2":"Answer every question at the Friday dinner: tap, build or listen, then say it.",
    "B3":"Pass every stop on the tour: tap, build or listen, then say it."
  };
  function addInstr(box, key){
    var t = INSTR[key]; if (!t || !box || box.querySelector(".hhg-instr")) return;
    var p = document.createElement("p"); p.className = "hhg-instr"; p.textContent = t;
    var th = box.querySelector(".v39-theme"); if (th && th.nextSibling) box.insertBefore(p, th.nextSibling); else box.appendChild(p);
  }
  if (typeof lgStart === "function" && !lgStart.__hhg){
    var _lg = lgStart;
    lgStart = function(slot){ _lg.apply(this, arguments); try{ addInstr(document.getElementById("g16intro"), slot); roundLine("g16round", slot); }catch(e){} };
    lgStart.__hhg = true;
  }
  if (typeof bossStart === "function" && !bossStart.__hhg){
    var _bs = bossStart;
    bossStart = function(n){ _bs.apply(this, arguments); try{ if (+n > 1){ addInstr(document.getElementById("g17intro"), "B" + n); roundLine("g17round", "B" + n); } }catch(e){} };
    bossStart.__hhg = true;
  }
  function roundLine(id, key){
    var host = document.getElementById(id); if (!host) return;
    var l = host.querySelector(".hhg-roundline");
    if (!l){ l = document.createElement("div"); l.className = "hhg-roundline"; host.insertBefore(l, host.firstChild); }
    l.textContent = INSTR[key] || "";
  }

  /* ---- F. the task, big and centred above the slots (build rounds): icon + "Ask / Tell / Reply / Say: <English>" ---- */
  var ICONS = [[/time|clock|hour/i,"🕒"],[/how much|price|cost|pay|shekel/i,"💰"],[/name/i,"🏷️"],[/where|from|live|city/i,"📍"],[/menu/i,"📋"],[/bill/i,"🧾"],[/coffee/i,"☕"],[/tea\b/i,"🍵"],[/pizza/i,"🍕"],[/cake/i,"🍰"],[/ice cream/i,"🍦"],[/phone|call/i,"📞"],[/bus|train/i,"🚌"],[/beach|sea/i,"🏖️"],[/shirt|dress|pants|size|try it on/i,"👕"],[/work|job/i,"💼"],[/study|university/i,"🎓"],[/love|like/i,"❤️"],[/tired|hungry|thirsty|hot|cold|happy|sick/i,"🙂"]];
  function taskIcon(o){
    var m = String(o.scene.text || o.scene.rest || o.scene.line || "").match(typeof V39_EMO !== "undefined" ? new RegExp(V39_EMO.source, "u") : /$^/);
    if (m && m[0]) return m[0];
    var hay = (o.en || "") + " " + (o.scene.text || "");
    for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(hay)) return ICONS[i][1];
    return "🗣️";
  }
  var ABSTRACT = /^(?:🔁|🔄|➕|↔️?|↩️?|❔|❓|🤔|🚫|➡️?|⬅️?|⬆️?|⬇️?|💭|🔗|⏱️?|➗|✖️?)$/u;
  ICONS.unshift([/to the (?:right|left)|straight on|turn (?:left|right)/i, "🧭"]);
  ICONS.unshift([/sometimes|never|always|every (?:day|evening)/i, "📅"]);
  function taskIcon2(o){
    var m = String(o.scene.text || o.scene.rest || o.scene.line || "").match(/(?:\p{Extended_Pictographic}\uFE0F?)/gu) || [];
    for (var i = 0; i < m.length; i++) if (!ABSTRACT.test(m[i])) return m[i];
    var hay = (o.en || "") + " " + (o.scene.text || "");
    for (var j = 0; j < ICONS.length; j++) if (ICONS[j][0].test(hay)) return ICONS[j][1];
    return "🗣️";
  }
  function taskBanner(host, P){
    var old = host.querySelector(".hhg-task");
    if (!P || !P.r || !P.r.en){ if (old) old.remove(); return; }
    var o = P.r, key = o.n + "|" + o.mode + "|" + o.answer + "|" + (P.done ? 1 : 0);
    if (old && old.dataset.key === key) return;
    if (old) old.remove();
    var txt = o.scene.text || "";
    var verb = /^\s*Ask\b/i.test(txt) ? "Ask" : /^\s*Tell\b/i.test(txt) ? "Tell" : (o.scene.line ? "Reply" : "Say");
    var b = document.createElement("div"); b.className = "hhg-task"; b.dataset.key = key; b.setAttribute("role", "note");
    var ic = document.createElement("span"); ic.className = "hhg-task-ic"; ic.setAttribute("aria-hidden", "true");
    var tx = document.createElement("div"); tx.className = "hhg-task-tx";
    var sm = document.createElement("small"), big = document.createElement("b");
    var sentence = /[.?!]["”']?$/.test(String(o.en).trim());
    if (o.listen){ ic.textContent = "👂"; sm.textContent = "Listen"; big.textContent = o.mode === "build" ? "Listen, then build what you say back" : "Listen, then pick the answer"; }
    else {
      ic.textContent = taskIcon2(o);
      sm.textContent = o.mode === "build" ? "Build it in Hebrew" : o.mode === "frame" ? "Fill the blank in Hebrew" : "Pick the Hebrew";
      big.textContent = sentence ? verb + ": " + o.en : "Find the Hebrew for: " + o.en;
    }
    tx.append(sm, big); b.append(ic, tx);
    var anchor = host.querySelector(".v39-ask");
    if (!anchor || anchor.hidden){ var fr = host.querySelector(".v39-frame"); anchor = fr && !fr.hidden ? fr : (host.querySelector(".v39-slots:not([hidden])") || host.querySelector(".v39-opts")); }
    if (anchor) anchor.parentNode.insertBefore(b, anchor);
  }

  /* ---- G. student copy: no arrows in hints, no abstract emoji definitions ("sometimes = lifamim", not "🔁 = sometimes → lifamim") ---- */
  var PICT = "(?:\\p{Extended_Pictographic}\\uFE0F?\\u200D?)+";
  var RE_LEAD = new RegExp("^\\s*" + PICT + "\\s*", "u"), RE_DEF = new RegExp(PICT + " = ", "gu");
  function tidyHint(t){
    if (!/→|->|[➡⬅⬆↔]|\p{Extended_Pictographic}/u.test(t)) return t;
    return t.split(" / ").map(function(part){
      part = part.replace(RE_LEAD, "").replace(RE_DEF, "").replace(/➡️?/g, "right").replace(/⬅️?/g, "left").replace(/⬆️?/g, "straight on");
      var out = "", rest = part, i;
      while ((i = rest.search(/ (?:→|->) /)) >= 0){
        var head = rest.slice(0, i), after = rest.slice(i).replace(/^ (?:→|->) /, ""), cut = Math.max(head.lastIndexOf(":"), head.lastIndexOf(";")), left = head.slice(cut + 1).trim();
        out += head + (left.length <= 10 || /^(?:right|left|straight)/.test(after) ? " = " : ", so "); rest = after;
      }
      part = out + rest;
      return part;
    }).join(" / ");
  }
  function tidyHints(host){
    host.querySelectorAll(".v39-hint").forEach(function(h){
      var t = h.textContent; if (h.dataset.hhgDone === t) return; var n = tidyHint(t); h.dataset.hhgDone = n; if (n !== t) h.textContent = n;
    });
  }

  /* guided first move: round 1 of every game glows the right answer once, with a "Start here" tag */
  function guide(id){
    var host = document.getElementById(id); if (!host || host.hidden) return;
    var P = id === "g17round" ? (typeof BS !== "undefined" ? BS.P : null) : (typeof LG !== "undefined" ? LG.P : null);
    host.querySelectorAll(".hhg-guide").forEach(function(e){ e.classList.remove("hhg-guide"); });
    host.querySelectorAll(".hhg-start").forEach(function(e){ e.remove(); });
    taskBanner(host, P); tidyHints(host);
    if (!P || !P.r || P.r.n !== 1 || P.done || P.misses || host.classList.contains("hh41-lock")) return;
    if (P.r.mode !== "pick" && P.r.mode !== "frame") return;
    var b = Array.prototype.find.call(host.querySelectorAll(".v39-opt"), function(x){ return V39.norm(x.dataset.w) === V39.norm(P.r.correct); });
    if (!b) return; b.classList.add("hhg-guide");
    var tag = document.createElement("div"); tag.className = "hhg-start"; tag.textContent = "Start here: tap the glowing answer";
    var opts = host.querySelector(".v39-opts"); if (opts) opts.parentNode.insertBefore(tag, opts);
  }
  ["g16round", "g17round"].forEach(function(id){
    var host = document.getElementById(id); if (!host) return; var busy = false;
    new MutationObserver(function(){ if (busy) return; busy = true; setTimeout(function(){ busy = false; try{ guide(id); }catch(e){} }, 30); }).observe(host, { childList:true, subtree:true });
  });

  /* ---- C. round fixes: one correct answer, subject always visible (see games-matrix.md, "Ambiguity audit") ---- */
  function round(slot, n){ var G = PLAN39.games[slot]; return G && G.rounds[n - 1]; }
  function fix(slot, n, patch){ var r = round(slot, n); if (r) Object.keys(patch).forEach(function(k){ r[k] = patch[k]; }); }
  try {
    fix("L2.2", 3, { prompt:"Yonatan · 🎓 the university", wrong:["lomedet","oved","ha-universita"] });
    fix("L2.2", 5, { prompt:'Noa: "Eifo ata oved / at ovedet?" 🏠💻 you work at home' });
    fix("L2.3", 4, { prompt:"You · sometimes 🔁 🍵" });
    fix("L2.3", 5, { prompt:"Yonatan · never 🚫 🍵" });
    fix("L2.5", 5, { prompt:"If Noa comes, you come too" });
    fix("L3.2", 4, { prompt:"You · tight 👗" });
    fix("L3.2", 5, { prompt:"You · huge 👖" });
    /* plural "we" with Dana: a man + Dana = mixed (-im), two women = -ot, so the form follows the learner */
    fix("L3.8", 5, { answer:"Anakhnu holkhim / holkhot linsoa le-Eilat!" });
    fix("L2.4", 5, { answer:"Anakhnu holkhim / holkhot habayta.", wrong:["ani","the other gender's form","ba-bayit"] });
    fix("L3.1", 1, { prompt:"🍅🍅🍅 many · agvaniya (a she-word)" });
    fix("L3.1", 2, { prompt:"🍊🍊🍊 many · tapuz (a he-word)" });
    fix("L3.3", 4, { prompt:"You · 🥗 no meat", answer:"Ani tsimkhoni / tsimkhonit. Salat, bevakasha.", wrong:["the other gender's form","of"],
                      hint:"🙋 Form: it's about you → your own form: tsimkhoni (man) / tsimkhonit (woman)." });

    /* abstract emoji -> words (the English task banner is the source of truth, pictures only help) */
    fix("L2.3", 4, { prompt:"You · 📅 sometimes 🍵" });
    fix("L2.3", 5, { prompt:"Yonatan · 📅 never 🍵" });
    fix("L2.5", 1, { prompt:"☕ and 🍰" });
    fix("L2.5", 2, { prompt:"☕ or 🍵" });
    fix("L2.5", 3, { prompt:"sleepy 😴 but study 📚" });
    fix("L2.5", 4, { prompt:"not coming, because 💼 work" });
    fix("L2.5", 6, { prompt:"Every evening: home 🏠, then study 📚" });
    fix("L2.6", 1, { prompt:"Noa · speaking 🗣️ Hebrew 🇮🇱" });
    fix("L2.6", 2, { prompt:"Yonatan · cooking 🍳" });
    fix("L2.6", 3, { prompt:"You · want to speak 🗣️ Hebrew" });
    fix("L2.6", 4, { prompt:"Noa · paying 💳" });
    fix("L2.6", 5, { prompt:"Noa + Yonatan · playing ⚽" });
    fix("L2.2", 2, { prompt:"Noa · work 💼" });
    fix("L2.9", 1, { prompt:"💃 dancing" });
    fix("L2.9", 2, { prompt:"🎤 singing" });
    fix("L2.9", 4, { prompt:"Yonatan's photo · swimming 🏊, he loves it ❤️" });
    fix("L3.4", 1, { prompt:"Road sign: ➡️ right" });
    fix("L3.4", 2, { prompt:"Road sign: ⬆️ straight on" });
    fix("L3.8", 6, { prompt:"No work this weekend, so: hiking 🥾" });
    function fixB(n, rn, patch){ var B = PLAN39.bosses.filter(function(x){ return x.n === n; })[0]; var r = B && B.rounds[rn - 1]; if (r) Object.keys(patch).forEach(function(k){ r[k] = patch[k]; }); }
    fixB(1, 2, { prompt:"You · want ☕" });
    fixB(2, 4, { prompt:"You · hot 🥵" });
    fixB(3, 2, { prompt:"Road sign: ⬅️ left" });
    fixB(3, 10, { prompt:"🔊 Noa: \"Eikh magi'im la-yam?\" Route: turn right, then go straight on" });
  } catch(e){ if (window.console) console.warn("hhg round fixes", e); }

  /* ---- D. audio plumbing: recordings dropped into audio/ play with no code change ----
     1) V39.clipFor also tries the old tz / ch file spelling (existing clips are rotza, tzarich ...; lines are written rotsa, tsarikh)
     2) audio/new-clips.json (made by tools/refresh-clips.py) lists newly added mp3s; they are pushed into HH_AUDIO_FILES
     3) the L1.2 / L1.3 reply dialogues fill missing question / model clips from that list
     4) Boss 1 phone bubbles (.b1-ph) play their clip on tap (B1_FILES name, else clipFor) */
  var HH_CLIP_ALIAS = { "boker-tov":"kw-boker-tov.mp3", "slikha":"kw-slikha.mp3", "ze-ha-kafe-shelkha":"kw-ze-ha-kafe-shelkha.mp3", "zot-ha-pitza-shelakh":"kw-zot-ha-pitsa-shelakh.mp3",
    "ha-shaa-shmone-va-khetzi":"ha-shaa-shmone-va-khetsi.mp3", "lifamim-ani-rotze-te":"lifamim-ani-rotse-te.mp3", "yonatan-af-paam-lo-rotze-te":"yonatan-af-paam-lo-rotse-te.mp3",
    "ha-shaa-eser-va-khetzi":"ha-shaa-eser-va-khetsi.mp3", "ani-rotze-lishon-aval-ani-tzarikh-lilmod":"ani-rotse-lishon-aval-ani-tsarikh-lilmod.mp3",
    "ani-rotze-ledaber-ivrit":"ani-rotse-ledaber-ivrit.mp3", "ani-raev-ve-tzame":"ani-raev-ve-tsame.mp3", "be-shmone-va-khetzi-ki-ani-oved":"be-shmone-va-khetsi-ki-ani-oved.mp3",
    "ani-rotze-lirot-seret":"ani-rotse-lirot-seret.mp3", "khultza":"khultsa.mp3", "ma-ata-mamlitz":"ma-ata-mamlits_q.mp3", "akhalti-pitza":"akhalti-pitsa.mp3",
    "noa-kanta-khultza":"noa-kanta-khultsa.mp3", "ma-at-rotza-lishtot":"ma-at-rotsa-lishtot_q.mp3" };
  function audioList(){ return (typeof HH_AUDIO_FILES !== "undefined") ? HH_AUDIO_FILES : []; }
  if (typeof V39 !== "undefined" && V39.clipFor && !V39.clipFor.__hhg){
    var _cf = V39.clipFor;
    V39.clipFor = function(line, files){
      var r = _cf(line, files); if (r || !files || !line) return r;
      var base = String(line).toLowerCase().replace(/[.,!?;:"“”]/g, "").replace(/'/g, "").trim().replace(/\s+/g, "-");
      /* v80: Say-It / model lines whose clip exists under another spelling of the SAME sentence (tz / ts, rotze / rotse, kw- key-word clip) */
      var al = HH_CLIP_ALIAS[base];
      if (al && files.indexOf(al) >= 0) return al;
      var vs = [base.replace(/kh/g, "ch").replace(/ts/g, "tz"), base.replace(/ts/g, "tz")];
      for (var i = 0; i < vs.length; i++){ if (files.indexOf(vs[i] + ".mp3") >= 0) return vs[i] + ".mp3"; if (/\?$/.test(line) && files.indexOf(vs[i] + "_q.mp3") >= 0) return vs[i] + "_q.mp3"; }
      return "";
    };
    V39.clipFor.__hhg = 1;
  }
  function fillReply(){
    try{
      if (typeof HH40_REPLY === "undefined") return; var files = audioList();
      Object.keys(HH40_REPLY).forEach(function(k){ HH40_REPLY[k].items.forEach(function(it){
        it.qc = it.qc || []; it.mc = it.mc || [];
        for (var g = 0; g < 2; g++){
          if (!it.qc[g]){ var a = V39.clipFor(it.q[g], files); if (a) it.qc[g] = a; }
          if (!it.mc[g]){ var b = V39.clipFor(it.m[g], files); if (b) it.mc[g] = b; }
        }
      }); });
    }catch(e){}
  }
  fillReply();
  try{
    fetch("audio/new-clips.json", { cache:"no-store" }).then(function(r){ return r.ok ? r.json() : []; }).then(function(list){
      var files = audioList(); (list || []).forEach(function(f){ if (files.indexOf(f) < 0) files.push(f); }); fillReply();
    }).catch(function(){});
  }catch(e){}
  document.addEventListener("click", function(ev){
    var ph = ev.target && ev.target.closest && ev.target.closest(".b1-ph"); if (!ph) return;
    var line = (ph.querySelector(".b1-ph-line") || {}).textContent || ""; if (!line) return;
    var f = (window.B1_FILES && window.B1_FILES[line]) || ""; var files = audioList();
    if (!f || files.indexOf(f) < 0) f = V39.clipFor(line, files);
    if (f && typeof bgPlay === "function") bgPlay([f]);
  }, true);
})();
