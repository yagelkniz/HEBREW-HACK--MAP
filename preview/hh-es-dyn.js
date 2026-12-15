/* HEBREW HACK v73 draft2: ES mode for dynamic text.
   A small DOM pass translates visible UI / instruction text and English meanings that the older screens render in English.
   - UI dictionary: existing STR/TXT/v70 ES strings + EXTRA (new).
   - Meaning dictionary (English gloss next to Hebrew): v73 Word key data, HH_RC_ES, LAT, + EXTRA.
   - Hebrew content (Latin-letter Hebrew words, Hebrew letters, answer chips) is never touched: see SKIP.
   - Switching back to EN restores the original English text. */
(function(){
  "use strict";
  var D = window.HH_ES_DICT || { UI:{}, MEAN:{}, EXTRA:{} };
  function norm(s){ return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function nk(s){ return norm(s).toLowerCase().replace(/[.,!?;:…"“”’'¿¡]/g, "").replace(/\s+/g, " ").trim(); }
  function index(obj){ var ex = {}, n = {}; for (var k in obj){ ex[norm(k)] = obj[k]; var q = nk(k); if (!(q in n)) n[q] = obj[k]; } return { ex:ex, n:n }; }
  var UI = index(Object.assign({}, D.UI, D.EXTRA));
  var MEAN = index(Object.assign({}, D.MEAN, D.EXTRA));
  function look(ix, s){ var e = norm(s); if (e === "i") return null;   /* v81: the info button "i" is not the word I */ if (e in ix.ex) return ix.ex[e]; var q = nk(s); if (q && q in ix.n) return ix.n[q]; return null; }

  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang()) || "en"; }catch(e){ return "en"; } }

  /* elements that hold Hebrew (Latin letters or Hebrew script) or answer options: never translate */
  var SKIP = "#bx82, #l2g, .hh40-lat, .hh-cj-tr, .rc-lat, .hg-lat, .hh-gl-tr, .hg-tile, .v39-opt, .hh-cb-chip, .hg-opt, .hg-flash, .sbd-opt, .sbd-say-lat, .sbd-bl, .sbd-ans-lat, .hh62-miss li b, .v39-line, .v39-txt, .v39-msg.me .v39-bub, .hh87-q-opt, .v39-slots, .hh40-sp, .hh-bg-slot, .v39-frame, .v39-chip, .hh73-tag, .hh-mf-tag, [lang=he], script, style, textarea, input, svg";
  /* English meanings shown next to Hebrew */
  var MEAN_SEL = ".hh40-en, .hh-en-pill, .hg-mean, .hg-link, .hh40-gden, .rc-en, .hh-demo-lab";

  function learner(){ try{ return (typeof A !== "undefined" && A && A.name || "").trim(); }catch(e){ return ""; } }
  function fem(){ try{ return typeof A !== "undefined" && A && A.gender === "f"; }catch(e){ return false; } }

  var PREFIX = [
    [/^Reply:\s*/i, "Responde: "], [/^Say:\s*/i, "Di: "], [/^Ask:\s*/i, "Pregunta: "], [/^Tell:\s*/i, "Cuenta: "],
    [/^Find the Hebrew for:\s*/i, "Busca el hebreo de: "], [/^Trains:\s*/i, "Practica: "], [/^Practica:\s*/i, "Practica: "],
    [/^Words for\s+/i, "Palabras de "], [/^Next:\s*/i, "Siguiente: "], [/^From:\s*/i, "De: "], [/^De:\s*/i, "De: "]
  ];
  function translateCore(s, meaning){
    var ix = meaning ? MEAN : UI;
    var hit = look(ix, s);
    if (hit == null && meaning) hit = look(UI, s);
    if (hit == null && !meaning) hit = look(MEAN, s);
    return hit;
  }
  function translateParts(s, meaning, depth){
    depth = depth || 0;
    var t = translateCore(s, meaning);
    if (t != null) return t;
    if (depth > 3) return null;
    var m;
    /* leading "1 · " / "🎯 " / emoji kept */
    m = /^((?:\d+\s*·\s*)|(?:[^\w\s¿¡]+\s*)+)(.+)$/.exec(s);
    if (m && /[A-Za-z]/.test(m[2])){
      var r = translateParts(m[2], meaning, depth + 1);
      if (r != null) return m[1] + r;
    }
    /* "Stage 2 · Pick the reply" */
    m = /^Stage\s+(\d+)\s*·\s*(.+)$/i.exec(s);
    if (m){ var rs = translateParts(m[2], meaning, depth + 1); return "Etapa " + m[1] + " · " + (rs != null ? rs : m[2]); }
    /* prefixes */
    for (var i = 0; i < PREFIX.length; i++){
      if (PREFIX[i][0].test(s)){
        var rest = s.replace(PREFIX[i][0], "");
        var rr = translateParts(rest, /^Find the Hebrew/i.test(s) ? true : meaning, depth + 1);
        if (rr != null || /^(Trains|Practica):/i.test(s)) return PREFIX[i][1] + (rr != null ? rr : rest);
        if (/^(Reply|Say|Ask|Tell):/i.test(s)) return PREFIX[i][1] + rest;
      }
    }
    /* "Yonatan asks · 1 / 5" */
    m = /^(.+?) asks · (\d+) \/ (\d+)$/.exec(s);
    if (m) return m[1] + " pregunta · " + m[2] + " / " + m[3];
    /* "Continue · +5 XP" */
    m = /^Continue · \+(\d+) XP$/.exec(s);
    if (m) return "Continuar · +" + m[1] + " XP";
    /* "step 1 of 3" */
    m = /^step (\d+) of (\d+)$/i.exec(s);
    if (m) return "paso " + m[1] + " de " + m[2];
    /* "LESSON 3 Thanks, Sorry, Sababa" (aria labels on the map) */
    m = /^(★\s*)?(LESSON|BOSS)\s+(\d+)\s+(.+)$/.exec(s);
    if (m){ var lt = translateCore(m[4], false); return (m[1] || "") + (m[2] === "LESSON" ? "LECCIÓN" : "BOSS") + " " + m[3] + " " + (lt != null ? lt : m[4]); }
    /* lesson-page status glued to the part text: "... Toca para abrir" */
    m = /^(.+?)\s+(Toca para abrir(?: de nuevo)?|Listo · toca para abrir de nuevo)$/.exec(s);
    if (m){ var rp = translateParts(m[1], meaning, depth + 1); if (rp != null) return rp + " " + m[2]; }
    /* "➕ im = with" / "kafe im khalav = coffee with milk" */
    m = /^(.+?\s=\s)(.+)$/.exec(s);
    if (m && !/[\u0590-\u05FF]/.test(m[2])){ var re_ = translateCore(m[2], true); if (re_ != null) return m[1] + re_; }
    /* lists "De: LESSON 7 Tengo / No tengo · LESSON 5 ..." */
    if (/(LESSON|BOSS)\s+\d+/.test(s) && / · /.test(s)){
      var changed = false;
      var out = s.split(" · ").map(function(p){ var x = translateParts(p, false, depth + 1); if (x != null){ changed = true; return x; } return p; });
      if (changed) return out.join(" · ");
    }
    /* learner name patterns */
    var nm = learner();
    if (nm){
      var esc = nm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      m = new RegExp("^(.*?)My name is " + esc + "([.!]?)$").exec(s);
      if (m){
        var pre = m[1], preEs = pre.trim() ? translateParts(pre.trim(), meaning, depth + 1) : "";
        if (!pre.trim() || preEs != null) return (preEs ? preEs + " " : "") + "Me llamo " + nm + m[2];
      }
      m = new RegExp("^Shalom, " + esc + "!$").exec(s);
      if (m) return "¡Shalom, " + nm + "!";
      m = new RegExp("^Welcome, " + esc + ", to the$").exec(s);
      if (m) return (fem() ? "Bienvenida, " : "Bienvenido, ") + nm + ", al";
      m = new RegExp("^" + esc + ", the café is full\\.(.*)$").exec(s);
      if (m) return nm + ", el café está lleno. Los clientes piden en voz alta, en hebreo. Escucha y toca las palabras en orden antes de que el cliente pierda la paciencia. Un hombre dice “rotse”, una mujer dice “rotsa”. 8 clientes, y luego el café cierra.";
    }
    m = /^The café is full\./.exec(s);
    if (m) return "El café está lleno. Los clientes piden en voz alta, en hebreo. Escucha y toca las palabras en orden antes de que el cliente pierda la paciencia. Un hombre dice “rotse”, una mujer dice “rotsa”. 8 clientes, y luego el café cierra.";
    return null;
  }

  var TSTATE = new WeakMap();   /* text node -> {src, out} */
  var ASTATE = new WeakMap();   /* element -> {attr: {src, out}} */
  var ATTRS = ["aria-label", "title", "placeholder"];
  var stats = { translated:0 };

  function skipped(el){
    if (!el || el.nodeType !== 1) return true;
    try{ if (el.closest(SKIP)) return true; }catch(e){}
    return false;
  }
  function isMeaning(el){ try{ return !!el.closest(MEAN_SEL); }catch(e){ return false; } }

  function fixText(node, es){
    var st = TSTATE.get(node);
    var cur = node.nodeValue;
    if (!es){
      if (st && cur === st.out) node.nodeValue = st.src;
      if (st) TSTATE.delete(node);
      return;
    }
    if (st && cur === st.out) return;
    var src = cur;
    var lead = /^\s*/.exec(src)[0], trail = /\s*$/.exec(src)[0];
    var core = src.trim();
    if (!core || !/[A-Za-z]/.test(core) || /[\u0590-\u05FF]/.test(core)) return;
    var el = node.parentElement;
    if (skipped(el) && !(el.closest(".v39-note") && look(UI, core) != null)) return;   /* v87: English situation notes in the chat thread get their ES text */
    var out = translateParts(core, isMeaning(el));
    if (out == null || out === core) return;
    node.nodeValue = lead + out + trail;
    TSTATE.set(node, { src:src, out:node.nodeValue });
    stats.translated++;
  }
  function fixAttr(el, a, es){
    var cur = el.getAttribute(a); if (cur == null) return;
    var all = ASTATE.get(el) || {}; var st = all[a];
    if (!es){ if (st && cur === st.out) el.setAttribute(a, st.src); delete all[a]; return; }
    if (st && cur === st.out) return;
    if (!/[A-Za-z]/.test(cur) || /[\u0590-\u05FF]/.test(cur)) return;
    if (skipped(el.parentElement) && !el.matches("[aria-label],[title]")) return;
    var m = /^Play:\s*(.+)$/.exec(cur.trim());
    var out = null;
    if (m) out = "Escuchar: " + m[1];
    else if (/^Play$/i.test(cur.trim()) && el.matches(".hh-vbtn, .rc-play, .hh40-play, .v65-slot")) out = "Reproducir";
    else out = translateParts(cur.trim(), isMeaning(el));
    if (out == null || out === cur.trim()) return;
    el.setAttribute(a, out);
    all[a] = { src:cur, out:out }; ASTATE.set(el, all);
  }
  var busy = false;
  function run(root){
    if (busy) return; busy = true;
    try{
      var es = lang() === "es";
      root = root || document.body;
      if (!root) return;
      var w = document.createTreeWalker(root.nodeType === 1 || root.nodeType === 9 ? root : document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      if (root.nodeType === 3) fixText(root, es);
      var n;
      while ((n = w.nextNode())){
        if (n.nodeType === 3) fixText(n, es);
        else if (n.nodeType === 1){ for (var i = 0; i < ATTRS.length; i++) if (n.hasAttribute(ATTRS[i])) fixAttr(n, ATTRS[i], es); }
      }
      if (root.nodeType === 1){ for (var j = 0; j < ATTRS.length; j++) if (root.hasAttribute(ATTRS[j])) fixAttr(root, ATTRS[j], es); }
    }catch(e){}
    busy = false;
  }
  var timer = 0, pending = [];
  function soon(node){
    if (node) pending.push(node);
    clearTimeout(timer);
    timer = setTimeout(function(){
      var list = pending; pending = [];
      if (!list.length) return run(document.body);
      var roots = [];
      list.forEach(function(n){ var r = n.nodeType === 3 ? n.parentElement : n; if (r && !roots.some(function(x){ return x.contains(r); })) roots.push(r); });
      roots.forEach(function(r){ if (document.contains(r)) run(r); });
    }, 30);
  }
  var obs = null;
  function start(){
    if (obs || !document.body) return;
    obs = new MutationObserver(function(muts){
      if (busy) return;
      muts.forEach(function(m){
        if (m.type === "characterData") soon(m.target);
        else if (m.type === "attributes") soon(m.target);
        else m.addedNodes.forEach(function(n){ soon(n); });
      });
    });
    obs.observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:ATTRS });
    try{ if (window.HH_I18N && HH_I18N.on) HH_I18N.on(function(){ setTimeout(function(){ run(document.body); }, 0); setTimeout(function(){ run(document.body); }, 250); }); }catch(e){}
    run(document.body);
  }
  window.HH_ES_DYN = { run:function(){ run(document.body); }, translate:translateParts, stats:stats };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
