/* HEBREW HACK v66-es pilot: EN/ES i18n for SNAP ("Who is it?" / נחש מי) and PASSPORT CHECK.
   Default English. Choice is saved in localStorage ("hh-lang"). Other screens stay English.
   Latin-letter Hebrew (kh, ts) and all Hebrew audio stay unchanged. */
(function(){
  "use strict";
  var KEY = "hh-lang";
  var lang = "en";
  try{ var v = localStorage.getItem(KEY); if (v === "es" || v === "en") lang = v; }catch(e){}
  var listeners = [];

  var STR = {
    en: {
      lang_group: "Language",
      start: "Start",
      go: "Go",
      next: "Next",
      done: "Done",
      first_try: "right on the first try",
      play_again: "Play again",
      play_word: "Play the word again",
      hear_x: "Hear {name}",
      flag_of: "{country} flag",
      from_short: "from {country}",
      talking_to: "talking to: ",
      kind_m: "a man",
      kind_f: "a woman",
      kind_mix: "a mixed group",
      kind_ff: "a group of women",
      "pro.hu": "he",
      "pro.hi": "she",
      "pro.hem": "they (men or mixed)",
      "pro.hen": "they (women)",
      "pro.ata": "you (to a man)",
      "pro.at": "you (to a woman)",
      "pro.atem": "you (to a group, men or mixed)",
      "pro.aten": "you (to a group of women)",
      "pro.ani": "I",
      "pro.anakhnu": "we",
      "from.ani": "I am from {country}",
      "from.hu": "He is from {country}",
      "from.hi": "She is from {country}",
      "from.anakhnu": "We are from {country}",
      "from.hem": "They are from {country}",
      "from.hen": "They (women) are from {country}",
      "country.israel": "Israel",
      "country.meksiko": "Mexico",
      "country.kanada": "Canada",
      "country.artsot": "the USA",
      "country.tsarfat": "France",
      "country.angliya": "England",
      "country.sfarad": "Spain",
      "country.italya": "Italy",
      "country.brazil": "Brazil",
      "country.argentina": "Argentina",
      "country.rusya": "Russia",
      "snap.p1": "Part 1: talking ABOUT someone",
      "snap.p1s": "Hu, hi, hem, hen. Hear the word, tap who it is.",
      "snap.p2": "Part 2: talking TO someone 💬",
      "snap.p2s": "Ata, at, atem, aten. The people look at you: you are talking to them.",
      "snap.p3": "Part 3: mixed",
      "snap.p3s": "ABOUT or TO? Read the question, then tap.",
      "snap.about_q": "Who are we talking ABOUT?",
      "snap.to_q": "Who am I talking TO?",
      "snap.ask": "Who is it? Listen and tap 👆",
      "snap.sub": "Who is it? Talking about, or talking to",
      "snap.how": "Hear a word and tap the right picture.",
      "snap.how1": "Tap ▶ and listen to the word.",
      "snap.how2": "Read the question: talking ABOUT someone, or talking TO someone 💬?",
      "snap.how3": "Tap the right picture.",
      "snap.rank1": "Pronoun pro",
      "snap.rank2": "Good ear",
      "snap.rank3": "Keep listening",
      "pass.key": "Flags and countries",
      "pass.keys": "Tap ▶ to hear each country.",
      "pass.go": "I know them, start",
      "pass.p1": "Part 1: which flag?",
      "pass.p1s": "Hear the country, tap its flag.",
      "pass.quiz_q": "Which flag?",
      "pass.show": "Show text",
      "pass.p2": "Part 2: where are they from?",
      "pass.p2s": "The badge says who. Listen, then tap the English sentence.",
      "pass.sub": "Flags and where people are from",
      "pass.how": "Meet the flags, then hear a country and tap its flag.",
      "pass.how1": "First, meet the flags: tap ▶ to hear each country.",
      "pass.how2": "Hear a country, tap its flag.",
      "pass.how3": "The badge says who. Listen to the sentence and tap the English sentence.",
      "pass.rank1": "Passport pro",
      "pass.rank2": "Good eye",
      "pass.rank3": "Keep exploring",
      "pass.note": "Quick note: mi- or me-? 'From' in Hebrew is mi-, attached to the place: mi-Mexico, mi-Israel. Before a, e, h, kh or r it often becomes me-: me-Amerika, me-Anglia, me-Rusya. Israelis mix these up all the time in everyday speech, so don't worry about it. Everyone will understand you either way."
    },
    es: {
      lang_group: "Idioma",
      start: "Empezar",
      go: "Sigue",
      next: "Siguiente",
      done: "Listo",
      first_try: "correctas a la primera",
      play_again: "Escuchar de nuevo",
      play_word: "Escuchar la palabra de nuevo",
      hear_x: "Escuchar {name}",
      flag_of: "bandera de {country}",
      from_short: "de {country}",
      talking_to: "hablándole a: ",
      kind_m: "un hombre",
      kind_f: "una mujer",
      kind_mix: "un grupo mixto",
      kind_ff: "un grupo de mujeres",
      "pro.hu": "él",
      "pro.hi": "ella",
      "pro.hem": "ellos (hombres o mixto)",
      "pro.hen": "ellas",
      "pro.ata": "tú (a un hombre)",
      "pro.at": "tú (a una mujer)",
      "pro.atem": "ustedes (hombres o mixto)",
      "pro.aten": "ustedes (mujeres)",
      "pro.ani": "yo",
      "pro.anakhnu": "nosotros",
      "from.ani": "Yo soy de {country}",
      "from.hu": "Él es de {country}",
      "from.hi": "Ella es de {country}",
      "from.anakhnu": "Nosotros somos de {country}",
      "from.hem": "Ellos son de {country}",
      "from.hen": "Ellas son de {country}",
      "country.israel": "Israel",
      "country.meksiko": "México",
      "country.kanada": "Canadá",
      "country.artsot": "Estados Unidos",
      "country.tsarfat": "Francia",
      "country.angliya": "Inglaterra",
      "country.sfarad": "España",
      "country.italya": "Italia",
      "country.brazil": "Brasil",
      "country.argentina": "Argentina",
      "country.rusya": "Rusia",
      "snap.p1": "Parte 1: hablamos DE alguien",
      "snap.p1s": "Hu, hi, hem, hen. Escucha la palabra y toca de quién se trata.",
      "snap.p2": "Parte 2: le hablas A alguien 💬",
      "snap.p2s": "Ata, at, atem, aten. Las personas te miran: tú les estás hablando.",
      "snap.p3": "Parte 3: mezclado",
      "snap.p3s": "¿DE alguien o A alguien? Lee la pregunta y toca.",
      "snap.about_q": "¿De quién estamos hablando?",
      "snap.to_q": "¿A quién le hablo?",
      "snap.ask": "¿Quién es? Escucha y toca 👆",
      "snap.sub": "¿Quién es? ¿Hablamos de alguien o le hablamos a alguien?",
      "snap.how": "Escucha una palabra y toca la imagen correcta.",
      "snap.how1": "Toca ▶ y escucha la palabra.",
      "snap.how2": "Lee la pregunta: ¿hablamos DE alguien o le hablamos A alguien 💬?",
      "snap.how3": "Toca la imagen correcta.",
      "snap.rank1": "As de los pronombres",
      "snap.rank2": "Buen oído",
      "snap.rank3": "Sigue escuchando",
      "pass.key": "Banderas y países",
      "pass.keys": "Toca ▶ para escuchar cada país.",
      "pass.go": "Ya los conozco, empezar",
      "pass.p1": "Parte 1: ¿cuál es la bandera?",
      "pass.p1s": "Escucha el país y toca su bandera.",
      "pass.quiz_q": "¿Cuál es la bandera?",
      "pass.show": "Ver texto",
      "pass.p2": "Parte 2: ¿de dónde son?",
      "pass.p2s": "La etiqueta dice quién. Escucha y toca la frase en español.",
      "pass.sub": "Banderas y de dónde es cada persona",
      "pass.how": "Conoce las banderas, luego escucha un país y toca su bandera.",
      "pass.how1": "Primero, conoce las banderas: toca ▶ para escuchar cada país.",
      "pass.how2": "Escucha un país y toca su bandera.",
      "pass.how3": "La etiqueta dice quién. Escucha la frase y toca la frase en español.",
      "pass.rank1": "As del pasaporte",
      "pass.rank2": "Buen ojo",
      "pass.rank3": "Sigue explorando",
      "pass.note": "Nota rápida: ¿mi- o me-? «De» en hebreo es mi-, pegado al lugar: mi-Mexico, mi-Israel. Antes de a, e, h, kh o r suele volverse me-: me-Amerika, me-Anglia, me-Rusya. Los israelíes los mezclan todo el tiempo al hablar, así que no te preocupes. Te van a entender de las dos formas.",
      kh_note: "Nota: escribimos el hebreo con letras latinas. La «kh» suena como la j en español (como en «jamón»), y la «ts» como en «tsunami».",
      kh_note_ok: "Listo"
    }
  };

  function fill(s, vars){
    if (!vars) return s;
    return String(s).replace(/\{(\w+)\}/g, function(_, k){ return vars[k] != null ? vars[k] : ""; });
  }
  function t(key, vars){
    var table = STR[lang] || STR.en;
    var s = table[key];
    if (s == null) s = STR.en[key];
    if (s == null) return key;
    return fill(s, vars);
  }
  function country(c){
    var s = t("country." + c);
    if (s && s !== "country." + c) return s;
    try{ return (PC_C[c] && PC_C[c].en) || c; }catch(e){ return c; }
  }
  function applyLessonCopy(){
    try{
      if (typeof HH40_HOW === "object" && HH40_HOW){
        HH40_HOW[9] = [t("snap.how1"), t("snap.how2"), t("snap.how3")];
        HH40_HOW[18] = [t("pass.how1"), t("pass.how2"), t("pass.how3")];
      }
      if (typeof LESSONS === "object" && LESSONS.step3 && LESSONS.step3.parts){
        LESSONS.step3.parts.forEach(function(p){
          if (p.g === 9){ p.sub = t("snap.sub"); p.how = t("snap.how"); }
          if (p.g === 18){ p.sub = t("pass.sub"); p.how = t("pass.how"); }
        });
      }
      if (typeof HH_RANKS === "object" && HH_RANKS){
        HH_RANKS[9] = [t("snap.rank1"), t("snap.rank2"), t("snap.rank3")];
        HH_RANKS[18] = [t("pass.rank1"), t("pass.rank2"), t("pass.rank3")];
      }
    }catch(e){}
  }
  function paintToggles(){
    var label = t("lang_group");
    document.querySelectorAll(".hh-lang").forEach(function(box){
      box.setAttribute("aria-label", label);
      box.querySelectorAll("button[data-lang]").forEach(function(b){
        b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
      });
    });
    try{ document.documentElement.setAttribute("data-hh-lang", lang); }catch(e){}
  }
  function makeToggle(){
    var box = document.createElement("div");
    box.className = "hh-lang";
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", t("lang_group"));
    ["en","es"].forEach(function(l){
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-lang", l);
      b.textContent = l.toUpperCase();
      b.setAttribute("aria-pressed", String(l === lang));
      b.addEventListener("click", function(e){ e.preventDefault(); e.stopPropagation(); setLang(l); });
      box.append(b);
    });
    return box;
  }
  function mountRow(hostSel, rowClass, where){
    var host = document.querySelector(hostSel);
    if (!host) return;
    if (host.querySelector(".hh-lang-row") || (host.parentElement && host.parentElement.querySelector(":scope > .hh-lang-row") && where !== "inside")) return;
    var row = document.createElement("div");
    row.className = "hh-lang-row" + (rowClass ? " " + rowClass : "");
    row.append(makeToggle());
    if (where === "inside") host.append(row);
    else host.insertAdjacentElement("afterend", row);
  }
  function mount(){
    mountRow("#sHome header.hh-top, #sHome .hh-top", "", "inside");
    mountRow("#sOnb > .hh-top", "", "inside");
    mountRow("#hhStrip", "in-play", "after");
    paintToggles();
  }
  function setLang(l){
    if (l !== "en" && l !== "es") return;
    if (lang === l){ paintToggles(); return; }
    lang = l;
    try{ localStorage.setItem(KEY, lang); }catch(e){}
    applyLessonCopy();
    paintToggles();
    try{
      if (typeof openStep === "function" && document.getElementById("sStep") && !document.getElementById("sStep").hidden && typeof CUR !== "undefined"){
        openStep(CUR);
      }
    }catch(e){}
    listeners.forEach(function(fn){ try{ fn(lang); }catch(err){} });
    maybeKhNote();
  }

  var NOTE_KEY = "hh-es-kh-note";
  function khSeen(){ try{ return localStorage.getItem(NOTE_KEY) === "1"; }catch(e){ return false; } }
  function markKhSeen(){ try{ localStorage.setItem(NOTE_KEY, "1"); }catch(e){} }
  function dismissKhNote(){
    markKhSeen();
    var wrap = document.getElementById("hhKhNoteWrap"); if (wrap) wrap.remove();
    document.querySelectorAll(".hh-kh-note").forEach(function(n){ n.remove(); });
  }
  function khNoteEl(){
    var box = document.createElement("div");
    box.className = "v64-note hh-kh-note";
    box.setAttribute("role", "note");
    var p = document.createElement("p");
    p.textContent = t("kh_note");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hh-kh-note-ok";
    btn.textContent = t("kh_note_ok");
    btn.addEventListener("click", function(e){
      e.preventDefault(); e.stopPropagation();
      try{ sfx("tap"); }catch(err){}
      dismissKhNote();
    });
    box.append(p, btn);
    return box;
  }
  function maybeKhNote(){
    if (lang !== "es" || khSeen()){
      var leftover = document.getElementById("hhKhNoteWrap"); if (leftover) leftover.remove();
      document.querySelectorAll(".hh-kh-note").forEach(function(n){ n.remove(); });
      return;
    }
    var key = document.querySelector("#v64pass .v64-key");
    if (key){
      var wrap = document.getElementById("hhKhNoteWrap"); if (wrap) wrap.remove();
      if (!key.querySelector(".hh-kh-note")){
        var note = khNoteEl();
        var grid = key.querySelector(".v64-kgrid");
        if (grid) key.insertBefore(note, grid);
        else key.append(note);
      }
      return;
    }
    if (document.getElementById("hhKhNoteWrap")) return;
    var wrap = document.createElement("div");
    wrap.id = "hhKhNoteWrap";
    wrap.className = "hh-kh-note-wrap";
    wrap.addEventListener("click", function(e){ if (e.target === wrap) dismissKhNote(); });
    wrap.append(khNoteEl());
    document.body.append(wrap);
  }

  window.HH_I18N = {
    t: t,
    lang: function(){ return lang; },
    set: setLang,
    on: function(fn){ listeners.push(fn); },
    country: country,
    applyLessonCopy: applyLessonCopy,
    mount: mount,
    maybeKhNote: maybeKhNote,
    dismissKhNote: dismissKhNote,
    strings: STR
  };
  function boot(){ mount(); applyLessonCopy(); maybeKhNote(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
