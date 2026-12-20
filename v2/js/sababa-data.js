"use strict";
/* SABABA DAY rounds, from v87 hh-sababa.js (lines, replies, jobs, build) and its EN/ES strings. */
(function(){
  function shuffle(a){ a = a.slice(); for (var j = a.length - 1; j > 0; j--){ var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function pick(a){ return a[Math.floor(Math.random() * a.length)]; }
  function sample(a, n){ return shuffle(a).slice(0, n); }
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
  window.SB_DATA = { LINES:LINES, R:R, build:build, TX:{"en": {"sc_please": "{who} is holding something you want. Ask politely.", "sc_excuse": "You need to get past {who} in a doorway.", "sc_bump": "You bump into {who}.", "sc_hand": "You hand {who} something.", "sc_great": "{who} shares a plan for the weekend. It sounds great to you.", "sc_ask": "You meet {who}. Ask how things are.", "sc_leave": "You are leaving. {who} waves.", "h_boker": "Time: it is morning = boker tov back.", "h_welcome": "Reply: {who} said thanks = bevakasha, not toda.", "h_sorry": "Reply: {who} said sorry = ein ba'aya (no problem).", "h_hand": "Reply: {who} handed it to you = toda raba, not bevakasha.", "h_please": "Ask: efshar (can I) + bevakasha (please).", "h_excuse": "Moment: you need {who} to notice you = slikha (excuse me).", "h_bump": "Moment: you bumped into {who} = slikha (sorry).", "h_handover": "Moment: you are handing it over = hine.", "h_great": "Mood: it sounds great = sababa, not slikha.", "h_leave": "Moment: you are leaving = lehitraot.", "h_voice_m": "Voice: a man is talking = ve-ata.", "h_voice_f": "Voice: a woman is talking = ve-at.", "h_ask": "Task: you start the chat = ma nishma?", "g_boker": "Good morning!", "g_toda": "Thanks!", "g_todaraba": "Thanks a lot!", "g_slikha": "Sorry! / Excuse me!", "g_hine": "Here you go.", "g_nishma": "What's up? How are you?", "m_boker": "Good morning!", "m_bevakasha_welcome": "You're welcome.", "m_bevakasha_please": "Can I (have it), please?", "m_slikha_sorry": "Sorry!", "m_slikha_excuse": "Excuse me!", "m_einbaaya": "No problem.", "m_todaraba": "Thanks a lot!", "m_hine": "Here you go.", "m_sababa": "Cool, great!", "m_lehitraot": "See you!", "m_nishma": "What's up? How are you?", "m_bs_ata": "Fine, and you? (to a man)", "m_bs_at": "Fine, and you? (to a woman)"}, "es": {"sc_please": "{who} tiene algo que quieres. Pídelo con cortesía.", "sc_excuse": "Necesitas pasar junto a {who} en una puerta.", "sc_bump": "Chocas con {who}.", "sc_hand": "Le das algo a {who}.", "sc_great": "{who} te cuenta un plan para el fin de semana. Te parece genial.", "sc_ask": "Te encuentras con {who}. Pregunta qué tal.", "sc_leave": "Te vas. {who} te saluda con la mano.", "h_boker": "Momento: es de mañana = boker tov de vuelta.", "h_welcome": "Respuesta: {who} dio las gracias = bevakasha, no toda.", "h_sorry": "Respuesta: {who} pidió perdón = ein ba'aya (no hay problema).", "h_hand": "Respuesta: {who} te lo dio = toda raba, no bevakasha.", "h_please": "Pide: efshar (¿puedo?) + bevakasha (por favor).", "h_excuse": "Momento: necesitas que {who} te note = slikha (permiso).", "h_bump": "Momento: chocaste con {who} = slikha (perdón).", "h_handover": "Momento: se lo estás dando = hine.", "h_great": "Ánimo: suena genial = sababa, no slikha.", "h_leave": "Momento: te vas = lehitraot.", "h_voice_m": "Voz: habla un hombre = ve-ata.", "h_voice_f": "Voz: habla una mujer = ve-at.", "h_ask": "Tarea: tú empiezas la charla = ma nishma?", "g_boker": "¡Buenos días!", "g_toda": "¡Gracias!", "g_todaraba": "¡Muchas gracias!", "g_slikha": "¡Perdón! / ¡Permiso!", "g_hine": "Aquí tienes.", "g_nishma": "¿Qué tal? ¿Cómo estás?", "m_boker": "¡Buenos días!", "m_bevakasha_welcome": "De nada.", "m_bevakasha_please": "¿Me lo das, por favor?", "m_slikha_sorry": "¡Perdón!", "m_slikha_excuse": "¡Permiso!", "m_einbaaya": "No hay problema.", "m_todaraba": "¡Muchas gracias!", "m_hine": "Aquí tienes.", "m_sababa": "¡Qué bien, genial!", "m_lehitraot": "¡Hasta luego!", "m_nishma": "¿Qué tal? ¿Cómo estás?", "m_bs_ata": "Bien, ¿y tú? (a un hombre)", "m_bs_at": "Bien, ¿y tú? (a una mujer)"}} };
})();
