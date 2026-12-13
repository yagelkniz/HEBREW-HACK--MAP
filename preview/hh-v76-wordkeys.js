/* HEBREW HACK v76: ONE Word key design everywhere (Eli, Dec 11).
   Target = the pronouns Word key on the lesson page: legend chips (to a man / to a woman / same for everyone · m/f),
   meaning chips colored by gender (blue #9CC9F5, pink #FFA8D2, gray #E4E2DC + small "m/f" on unisex), dark-green bold words,
   a vertical divider, and a round black Play button. Applied to
   1) the Key words table on every lesson page (#cjTable, except the Magic Four conjugation chart and the Boss stage lists), and
   2) the in-lesson Word key / Examples / Food words lists (.hh40-row lists; dialogue lines stay as they are: their buttons are already round).
   Words, meanings and audio are not changed. Gender comes from the existing data (v73 "g", the .m/.f classes, the (m)/(f) glosses). */
(function(){
  "use strict";

  function langNow(){ try{ return (window.HH_I18N && HH_I18N.lang) ? String(HH_I18N.lang()) : "en"; }catch(e){ return "en"; } }
  function T(k, fb){ try{ if (window.HH_I18N && HH_I18N.t){ var s = HH_I18N.t(k); if (s && s !== k) return s; } }catch(e){} return fb; }
  function norm(s){ return String(s || "").toLowerCase().replace(/[?!.,;:…"“”]/g, "").replace(/\s+/g, " ").trim(); }

  /* ---------- gender lookup from the existing data ---------- */
  var WK = {};
  try{ var D = (window.HH73_DATA && HH73_DATA.wk) || {}; Object.keys(D).forEach(function(l){ D[l].forEach(function(x){ if (x.g) WK[norm(x.lat)] = x.g; }); }); }catch(e){}

  function glossGender(en){
    var s = String(en || "").toLowerCase();
    var man = /\(m\)|\(pl, m\)|to a man|\(a man\)|\ba man\b|\(he-word\)|\bhe-word\b|\(he\)|^he\b|\bhis\b|\bhim\b|^dad$|^brother$|^grandpa$|\bboy\b/.test(s);
    var woman = /\(f\)|\(pl, f\)|to a woman|\(a woman\)|\ba woman\b|\(she-word\)|\bshe-word\b|\(she\)|^she\b|\bhers\b|^mom$|^sister$|^grandma$|\bgirl\b/.test(s);
    if (man && !woman) return "m";
    if (woman && !man) return "f";
    return "";
  }
  /* returns "m" | "f" | "u" (unisex / plural / phrase) */
  function genderFor(lat, en, dataG, cls){
    var g = dataG || WK[norm(lat)] || "";
    if (g === "m" || g === "f") return g;
    if (cls){
      var hasM = /(^|\s)m(\s|$)/.test(cls), hasF = /(^|\s)f(\s|$)/.test(cls);
      if (hasM && !hasF) return "m";
      if (hasF && !hasM) return "f";
    }
    if (g === "u" || g === "pl") { var q = glossGender(en); return (g === "pl" && q) ? q : "u"; }
    return glossGender(en) || "u";
  }


  /* ---------- v76b (Eli approved, Dec 12): nouns colored by grammatical gender ----------
     A row is colored by its noun only when the row IS that noun or a short noun phrase headed by it.
     Sentences that merely contain a noun keep their previous color. Plurals take the noun's gender.
     mayim (plural in form, masculine in agreement: mayim karim) is masculine -> blue.
     "pl" = a plural form with no gender of its own; gray, and without the "m/f" tag (m/f = same for everyone). */
  var NOUN = {
    "kafe":"m", "te":"m", "khalav":"m", "lekhem":"m", "okhel":"m", "shokolad":"m", "shekel":"m", "mayim":"m",
    "pitsa":"f", "glida":"f", "uga":"f",
    "kheshbon":"m", "shuk":"m", "kilo":"m", "kova":"m", "tafrit":"m", "salat":"m", "of":"m",
    "shulkhan":"m", "otobus":"m", "kartis":"m", "telefon":"m", "tik":"m", "bayit":"m", "yam":"m",
    "boker":"m", "kaduregel":"m", "geshem":"m", "seret":"m", "tapuz":"m", "sof shavua":"m",
    "khultsa":"f", "simla":"f", "mida":"f", "rakevet":"f", "monit":"f", "ivrit":"f", "universita":"f",
    "sha'a":"f", "daka":"f", "hoda'a":"f", "agvaniya":"f",
    "aba":"m", "akh":"m", "saba":"m", "yeled":"m", "khatul":"m", "meltsar":"m",
    "ima":"f", "akhot":"f", "savta":"f", "yalda":"f", "meltsarit":"f",
    "mikhnasayim":"m", "tapuzim":"m", "yeladim":"m",
    "na'alayim":"f", "agvaniyot":"f", "dakot":"f", "yeladot":"f"
  };
  var PLURAL_PRON = { "atem":"m", "hem":"m", "aten":"f", "hen":"f" };
  var PHRASE_START = /^(ha|ze|zot|yesh|ein|kama|efshar|shney|shtey|lirot|ba|la|be|le)-?\b/;
  function stripLat(s){
    return String(s || "").toLowerCase().replace(/[?!.,;:"\u2026\u201c\u201d]/g, "").replace(/\s+/g, " ").trim();
  }
  function bareNoun(x){
    x = String(x || "").trim().replace(/^(ha|ba|la)-/, "");
    if (NOUN[x]) return NOUN[x];
    var y = x.replace(/^(me|mi|be|le|ve|she)-/, "");
    return (y !== x && NOUN[y]) ? NOUN[y] : "";
  }
  var NUM_START = /^(akhat|shtayim|shalosh|arba|khamesh|shesh|sheva|shmone|tesha|eser|esrim|shloshim|arba'im)\b/;
  function nounGender(lat){
    var k = stripLat(lat);
    if (!k) return "";
    if (PLURAL_PRON[k]) return PLURAL_PRON[k];
    if (NOUN[k]) return NOUN[k];
    var P = k.split(/\s+\/\s+/);
    if (P.length === 2){ var a = bareNoun(P[0]), b = bareNoun(P[1]); if (a && a === b) return a; }
    if (P.length > 1) return "";
    var w = k.split(" ");
    if (w.length > 4) return "";
    if (w.length > 1 && !PHRASE_START.test(k) && !NUM_START.test(k) && !/^(hine|kafe|ma ha-)\b/.test(k) && !NOUN[w[0].replace(/^(ha|ba|la)-/, "")] ) return "";
    if (/\bsof shavua\b/.test(k)) return "m";
    for (var i = 0; i < w.length; i++){
      var x = w[i].replace(/^(ha|ba|la)-/, "");
      if (NOUN[x]) return NOUN[x];
      if (/^(me|mi|be|le|ve|she)-/.test(x) && NOUN[x.replace(/^(me|mi|be|le|ve|she)-/, "")]) return NOUN[x.replace(/^(me|mi|be|le|ve|she)-/, "")];
    }
    return "";
  }

  /* ---------- legend ---------- */
  function legend(){
    var leg = document.createElement("div");
    leg.className = "hh76-legend"; leg.setAttribute("role", "note");
    leg.setAttribute("aria-label", T("key_legend", "Color key"));
    [["m", "key_to_man", "to a man", "key_to_man_aria", "Said to a man"],
     ["f", "key_to_woman", "to a woman", "key_to_woman_aria", "Said to a woman"],
     ["all", "key_everyone", "same for everyone · m/f", "key_everyone_aria", "Same for everyone, m/f"]].forEach(function(it){
      var c = document.createElement("span");
      c.className = "hh76-leg hh76-leg-" + it[0];
      c.textContent = T(it[1], it[2]);
      c.title = T(it[3], it[4]);
      leg.appendChild(c);
    });
    return leg;
  }
  function mfTag(){ var t = document.createElement("span"); t.className = "hh76-mf"; t.textContent = "m/f"; return t; }

  /* ---------- pairs ("a / b") ---------- */
  function parts(s){ return String(s || "").split(/\s+\/\s+/); }
  function commonPrefixLen(a, b){
    var A = a.split(/\s+/), B = b.split(/\s+/), n = 0;
    while (n < A.length - 1 && n < B.length - 1 && A[n].toLowerCase() === B[n].toLowerCase()) n++;
    return n;
  }
  function paintPair(elm, colors){
    if (!elm || elm.getAttribute("data-hh76-pair")) return;
    var P = parts(elm.textContent);
    if (P.length !== colors.length) return;
    elm.setAttribute("data-hh76-pair", "1");
    elm.textContent = "";
    P.forEach(function(p, i){
      if (i) elm.appendChild(document.createTextNode(" / "));
      var pre = "", tail = p;
      if (i > 0){ var n = commonPrefixLen(P[0], p); if (n){ var w = p.split(/\s+/); pre = w.slice(0, n).join(" ") + " "; tail = w.slice(n).join(" "); } }
      if (pre) elm.appendChild(document.createTextNode(pre));
      var suf = "", mm = /^(.+?)(\s*\+.*|…)$/.exec(tail);
      if (mm && i > 0){ tail = mm[1]; suf = mm[2]; }
      var s = document.createElement("span"); s.className = "hh76-p" + colors[i]; s.textContent = tail; elm.appendChild(s);
      if (suf) elm.appendChild(document.createTextNode(suf));
    });
  }
  /* step-page tables list the same words with small spelling differences ("ani ayef / ayefa" vs "ayef / ayefa"):
     match a pair to a v73 "mf" entry when every half of that entry appears, in order, in the row */
  var MF = Object.keys(WK).filter(function(k){ return WK[k] === "mf"; }).map(function(k){ return parts(k).map(function(x){ return norm(x); }); }).filter(function(a){ return a.length === 2 && a[0] && a[1]; });
  /* step-page spellings that differ from the v73 entry: "ani raev / raeva" (v73: ra'ev / re'eva), "ma ata ohev la'asot? / ma at ohevet la'asot?" */
  var EXPLICIT_MF = /^(ani )?ra.?ev \/ ra.?eva$|^ma ata ohev la.?asot \/ ma at ohevet la.?asot$/;
  function nz(x){ return norm(x).replace(/['’]/g, "").replace(/^(ani|anakhnu|ma|eifo) /, ""); }
  function mfByHalves(lat){
    var k = nz(lat), P = parts(lat);
    if (P.length !== 2) return false;
    return MF.map(function(h){ return [nz(h[0]), nz(h[1])]; }).some(function(h){
      var i = k.indexOf(h[0]); if (i < 0) return false;
      var j = k.indexOf(h[1], i + h[0].length + 1); if (j < 0) return false;
      /* the feminine half must be the end of the second part (ignore a trailing "..." or "+ TO-word") */
      var tail = nz(P[1]).replace(/\s*\+.*$/, "").replace(/…$/, "").trim();
      return tail.slice(-h[1].length) === h[1] || nz(P[1]).indexOf(h[1]) === 0;
    });
  }
  function pairColors(lat, en, g){
    var P = parts(lat); if (P.length < 2) return null;
    if (!g && P.length === 4 && WK[norm(P[0] + " / " + P[1])] === "mf") g = "mf";   /* zol / zola / zolim / zolot */
    if (!g && mfByHalves(lat)) g = "mf";
    if (!g && P.length === 2 && EXPLICIT_MF.test(norm(lat))) g = "mf";
    var s = String(en || "").toLowerCase();
    var gendered = g === "mf" || WK[norm(lat)] === "mf" ||
      /man\s*\/\s*(a |to a )?woman|he-word\s*\/\s*she-word|\bhe \/ she\b|\(he \/ she \/ plural\)|waiter \/ waitress/.test(s);
    if (!gendered) return null;
    if (P.length === 2) return ["m", "f"];
    if (P.length === 3) return ["m", "f", "u"];
    if (P.length === 4) return ["m", "f", "m", "f"];
    return null;
  }

  function roundBtn(b){
    if (!b) return;
    b.classList.add("hh76-play");
    if (b.textContent.trim() !== "▶") b.textContent = "▶";
  }

  /* ================= 1) lesson-page Key words table ================= */
  function isConj(){
    var tabs = document.getElementById("cjTabs");
    if (tabs && !tabs.hidden) return true;
    try{ if (typeof CUR !== "undefined" && CUR === "step4") return true; }catch(e){}
    return false;
  }
  function isBoss(){ try{ return typeof CUR !== "undefined" && /^boss/.test(CUR); }catch(e){ return false; } }

  function decoTable(){
    var tb = document.getElementById("cjTable"); if (!tb) return;
    var host = tb.parentNode;
    [].slice.call(host.querySelectorAll(":scope > .hh-key-legend")).forEach(function(l){ l.remove(); });
    var ours = host.querySelector(":scope > .hh76-legend");
    if (isConj() || isBoss() || !tb.rows.length){ tb.classList.remove("hh76-kt"); if (ours) ours.remove(); return; }
    tb.classList.add("hh76-kt");
    if (!ours || ours.getAttribute("data-lang") !== langNow()){
      var fresh = legend(); fresh.setAttribute("data-lang", langNow());
      if (ours) ours.replaceWith(fresh);
      host.insertBefore(fresh, tb);
    } else if (ours.nextSibling !== tb) host.insertBefore(ours, tb);

    [].slice.call(tb.rows).forEach(function(r){
      var latEl = r.querySelector(".hh-cj-tr"); if (!latEl) return;
      var lat = latEl.getAttribute("data-hh76-lat") || latEl.textContent;
      latEl.setAttribute("data-hh76-lat", lat);
      var td = r.querySelector("td.hh-en"); if (!td) return;
      var pill = td.querySelector(".hh-en-pill");
      var en = td.getAttribute("data-hh-en") || (pill ? pill.textContent : td.textContent) || "";
      en = en.replace(/\s*m\/f\s*$/i, "").trim();
      if (!pill){ pill = document.createElement("span"); pill.className = "hh-en-pill"; var keep = td.textContent; td.textContent = ""; pill.textContent = keep.replace(/\s*m\/f\s*$/i, "").trim(); td.appendChild(pill); }
      [].slice.call(pill.querySelectorAll(".hh-mf-tag, .hh76-mf")).forEach(function(t){ t.remove(); });
      pill.classList.remove("hh76-m", "hh76-f", "hh76-u");
      if (pill.lastChild && pill.lastChild.nodeType === 3) pill.lastChild.nodeValue = pill.lastChild.nodeValue.replace(/\s+$/, "");

      var he = r.querySelector('[lang="he"]');
      var cls = he ? he.className : "";
      var pc = pairColors(lat, en, "");
      if (pc && nounGender(lat) && nounGender(lat) !== "pl" && /\//.test(lat) && !/\b(shelkha|shelakh|li)\b/.test(stripLat(lat))){
        var sg = nounGender(lat);
        pill.classList.add("hh76-" + sg);
        r.setAttribute("data-hh76-g", sg);
      } else if (pc){
        pill.classList.add("hh76-u");
        pill.appendChild(document.createTextNode(" ")); pill.appendChild(mfTag());
        paintPair(latEl, pc); if (he) paintPair(he, pc);
        r.setAttribute("data-hh76-g", "pair");
      } else {
        var g = genderFor(lat, en, "", cls);
        if (g === "u"){ var ng = nounGender(lat); if (ng) g = ng; }
        pill.classList.add("hh76-" + (g === "pl" ? "u" : g));
        if (g === "u"){ pill.appendChild(document.createTextNode(" ")); pill.appendChild(mfTag()); }
        r.setAttribute("data-hh76-g", g);
      }
      var cell = r.querySelector(".v64-rowplay");
      if (cell) roundBtn(cell.querySelector("button"));
    });
    /* v65 swaps in its audio-slot buttons on DOM changes; if a row still has the plain v64 button, ask it to refresh once */
    try{
      if (window.HH65 && HH65.refresh && tb.querySelector(".v64-rowplay button.v64-noclip:not(.v65-slot)")){
        var key = CUR + "|" + tb.rows.length + "|" + (tb.rows[0] ? tb.rows[0].textContent : "");
        if (key !== lastRefresh){ lastRefresh = key; setTimeout(function(){ try{ HH65.refresh(); }catch(e){} }, 80); }
      }
    }catch(e){}
  }
  var lastRefresh = "";

  /* ================= 2) in-lesson Word key / Examples / Food words ================= */
  var ADJ = { m: ["kham", "kar", "gadol", "katan", "tov", "khadash"], f: ["khama", "kara", "gdola", "ktana", "tova", "khadasha"] };
  function colorExample(lat){
    if (lat.getAttribute("data-hh76-ex")) return { m: 0, f: 0 };
    lat.setAttribute("data-hh76-ex", "1");
    var found = { m: 0, f: 0 };
    [].slice.call(lat.childNodes).forEach(function(n){
      if (n.nodeType !== 3) return;
      var s = n.nodeValue, re = /[A-Za-z'\-]+/g, m, out = [], last = 0, hit = false;
      while ((m = re.exec(s))){
        var w = m[0].toLowerCase(), c = ADJ.m.indexOf(w) >= 0 ? "m" : ADJ.f.indexOf(w) >= 0 ? "f" : "";
        if (!c) continue;
        hit = true; found[c]++;
        out.push(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement("span"); sp.className = "hh76-p" + c; sp.textContent = m[0]; out.push(sp);
        last = m.index + m[0].length;
      }
      if (!hit) return;
      out.push(document.createTextNode(s.slice(last)));
      out.forEach(function(x){ lat.insertBefore(x, n); }); lat.removeChild(n);
    });
    return found;
  }

  function decoRow(r, lid, isAdjWords, isExample){
    if (r.getAttribute("data-hh76")) return;
    var t = r.querySelector(".hh40-txt"); var lat = t && t.querySelector(".hh40-lat"); var en = t && t.querySelector(".hh40-en");
    if (!t || !lat || !en) return;
    r.setAttribute("data-hh76", "1");
    r.classList.add("hh76-row");
    var oldTag = lat.querySelector(".hh73-tag");
    var latTxt = lat.textContent;
    if (oldTag) latTxt = latTxt.replace(oldTag.textContent, "");
    latTxt = latTxt.trim();
    var g0 = r.getAttribute("data-g") || "";
    var enTxt = en.textContent.trim();

    var pc = null;
    if (isAdjWords && / \/ /.test(latTxt)) pc = ["m", "f"];
    else pc = pairColors(latTxt, enTxt, g0);

    var he = t.querySelector(".hh40-he");
    if (pc){
      if (lat.querySelector(".m, .f")) lat.setAttribute("data-hh76-pair", "1");
      else paintPair(lat, pc);
      if (he) paintPair(he, pc);
    }
    var exFound = isExample ? colorExample(lat) : null;

    en.classList.add("hh76-chip");
    var g;
    if (pc || isAdjWords) g = "u";
    else if (isExample) g = (exFound && exFound.m && !exFound.f) ? "m" : (exFound && exFound.f && !exFound.m) ? "f" : "u";
    else g = genderFor(latTxt, enTxt, g0, "");
    if (g === "u" && !pc && !isAdjWords && !isExample){ var ng2 = nounGender(latTxt); if (ng2) g = ng2; }
    en.classList.add("hh76-" + (g === "pl" ? "u" : g));
    if (g === "u"){ en.appendChild(document.createTextNode(" ")); en.appendChild(mfTag()); }
    if (oldTag) oldTag.style.display = "none";
    r.setAttribute("data-hh76-g", pc ? "pair" : g);

    roundBtn(r.querySelector(":scope > button"));
  }

  function decoPages(){
    var boxes = [].slice.call(document.querySelectorAll("#pBody .hh40-box, #hh40Words .hh40-box"));
    boxes.forEach(function(bx){
      var rows = [].slice.call(bx.querySelectorAll(":scope > .hh40-row"));
      if (!rows.length) return;
      if (rows.some(function(r){ return r.querySelector(".hh40-sp"); })) return;   /* dialogue lines: unchanged */
      var h = ((bx.querySelector("h3, .hh73-h3") || {}).textContent || "").trim();
      var lid = bx.getAttribute("data-lid") || "";
      var isAdjPage = false;
      try{ isAdjPage = typeof L !== "undefined" && L && LESSON[L.pos] && LESSON[L.pos].type === "adj"; }catch(e){}
      var isAdjWords = isAdjPage && rows.some(function(r){ var x = r.querySelector(".hh40-lat"); return x && /^kham \/ khama/.test(x.textContent.trim()); });
      var isExample = isAdjPage && /^(Examples|Ejemplos)/i.test(h);
      bx.classList.add("hh76-wkbox");
      var lg = bx.querySelector(":scope > .hh76-legend");
      if (!lg || lg.getAttribute("data-lang") !== langNow()){
        var fresh = legend(); fresh.setAttribute("data-lang", langNow());
        if (lg) lg.replaceWith(fresh);
        else { var head = bx.querySelector("h3, .hh73-h3"); if (head) head.insertAdjacentElement("afterend", fresh); else bx.insertBefore(fresh, bx.firstChild); }
      }
      rows.forEach(function(r){ decoRow(r, lid, isAdjWords, isExample); });
    });
  }

  var busy = false, MO = null;
  function run(){
    if (busy) return; busy = true;
    try{ decoTable(); }catch(e){ console.warn("hh76 table", e); }
    try{ decoPages(); }catch(e){ console.warn("hh76 pages", e); }
    busy = false;
    /* v80: drop the records this pass wrote itself, so it does not trigger itself again (it re-ran every 30 ms and starved the other observers) */
    try{ if (MO) MO.takeRecords(); }catch(e){}
  }
  var q = 0;
  function later(){ clearTimeout(q); q = setTimeout(run, 30); }
  function start(){
    run();
    MO = new MutationObserver(later); MO.observe(document.body, { childList: true, subtree: true });
    try{ if (window.HH_I18N && HH_I18N.on) HH_I18N.on(function(){ setTimeout(run, 60); }); }catch(e){}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.HH76 = { run: run };
})();
