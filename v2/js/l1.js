"use strict";
/* Level 1 custom games. SNAP! (game 9) and PASSPORT CHECK (game 18) ported from the Claude pilot; the others below. */
const SP = {
  yonatan:{ e:"👨🏽", g:"m", n:"Yonatan" }, noa:{ e:"👩🏻", g:"f", n:"Noa" }, ben:{ e:"👦🏼", g:"m", n:"Ben" },
  maya:{ e:"👧🏽", g:"f", n:"Maya" }, yosi:{ e:"👴🏻", g:"m", n:"Yosi" }
};
const ALIAS = { dani:"ben" };
const PRON = {
  ani:{ lat:"ani", clip:"ani.mp3", mode:"selfie", kind:"me1", en:"I", es:"yo" },
  anachnu:{ lat:"anakhnu", clip:"anachnu.mp3", mode:"selfie", kind:"me+", en:"we", es:"nosotros" },
  hu:{ lat:"hu", clip:"hu.mp3", mode:"cam", kind:"m1", en:"he", es:"él" },
  hi:{ lat:"hi", clip:"hi.mp3", mode:"cam", kind:"f1", en:"she", es:"ella" },
  hem:{ lat:"hem", clip:"hem.mp3", mode:"cam", kind:"mg", en:"they (men or mixed)", es:"ellos (hombres o mixto)" },
  hen:{ lat:"hen", clip:"hen.mp3", mode:"cam", kind:"fg", en:"they (women)", es:"ellas" },
  ata:{ lat:"ata", clip:"ata.mp3", mode:"call", kind:"m1", en:"you (to a man)", es:"tú (a un hombre)" },
  at:{ lat:"at", clip:"at.mp3", mode:"call", kind:"f1", en:"you (to a woman)", es:"tú (a una mujer)" },
  atem:{ lat:"atem", clip:"atem.mp3", mode:"call", kind:"mg", en:"you (a group: men or mixed)", es:"ustedes (hombres o mixto)" },
  aten:{ lat:"aten", clip:"aten.mp3", mode:"call", kind:"fg", en:"you (a group of women)", es:"ustedes (mujeres)" }
};
const pColor = g => g === "m" ? "he" : g === "f" ? "she" : "uni";
const PG = { ani:"u", anachnu:"u", hu:"m", hi:"f", hem:"m", hen:"f", ata:"m", at:"f", atem:"m", aten:"f" };

const CT = {
  israel:{ lat:"Israel", en:"Israel", es:"Israel", f:"il", slug:"israel", pre:"mi" },
  meksiko:{ lat:"Meksiko", en:"Mexico", es:"México", f:"mx", slug:"meksiko", pre:"mi" },
  kanada:{ lat:"Kanada", en:"Canada", es:"Canadá", f:"ca", slug:"kanada", pre:"mi" },
  artsot:{ lat:"Artsot ha-Brit", en:"the USA", es:"EE. UU.", f:"us", slug:"artsot-ha-brit", pre:"me" },
  tsarfat:{ lat:"Tsarfat", en:"France", es:"Francia", f:"fr", slug:"tsarfat", pre:"mi" },
  angliya:{ lat:"Angliya", en:"England", es:"Inglaterra", f:"gb-eng", slug:"angliya", pre:"me" },
  sfarad:{ lat:"Sfarad", en:"Spain", es:"España", f:"es", slug:"sfarad", pre:"mi" },
  italya:{ lat:"Italya", en:"Italy", es:"Italia", f:"it", slug:"italya", pre:"me" },
  brazil:{ lat:"Brazil", en:"Brazil", es:"Brasil", f:"br", slug:"brazil", pre:"mi" },
  argentina:{ lat:"Argentina", en:"Argentina", es:"Argentina", f:"ar", slug:"argentina", pre:"me" },
  rusya:{ lat:"Rusya", en:"Russia", es:"Rusia", f:"ru", slug:"rusya", pre:"me" }
};
const fromLat = c => CT[c].pre + "-" + CT[c].lat;
const fromClip = c => "pc_" + CT[c].pre + "-" + CT[c].slug + ".mp3";
const cClip = c => "pc_" + CT[c].slug + ".mp3";
const flagImg = (c, cls) => '<img class="' + (cls || "flag") + '" src="flags/' + CT[c].f + '.svg" alt="">';

const SNAP_EASY = [
  { t:"ani", banner:{ en:"Three modes: switch fast", es:"Tres modos: cambia rápido" } }, { t:"hu" }, { t:"at" }, { t:"hi" }, { t:"ata" }, { t:"hu" },
  { t:"anachnu", banner:{ en:"Groups: more than one", es:"Grupos: más de uno" } },
  { t:"hem", pre:["dani","noa"], banner:{ en:"Mixed groups: one boy makes it hem", es:"Grupo mixto: un chico y ya es hem" } },
  { t:"atem" }, { t:"hen", pre:["noa","maya","dani"] }, { t:"hem" }, { t:"aten", pre:["noa","maya","yosi"] }, { t:"hen" },
  { t:"ani", banner:{ en:"Faster now", es:"Ahora más rápido" } }, { t:"at" }, { t:"hi" }, { t:"anachnu" }, { t:"hem", pre:["maya","noa"] }, { t:"atem" }, { t:"hen", pre:["noa","yosi","maya"] }
];
const SNAP_CH = [
  {t:"hi",pre:["dani"],sec:4.5},{t:"at",sec:4.5},{t:"ata",pre:["maya"],sec:4.5},{t:"hu",sec:4},{t:"ani",pre:["noa"],sec:4},{t:"anachnu",sec:4},
  {t:"hen",pre:["noa","maya","dani"],sec:4},{t:"hem",sec:4},{t:"aten",pre:["noa","maya"],sec:4},{t:"atem",pre:["noa","maya","yosi"],sec:3.5},
  {t:"hen",pre:["noa","maya","yosi"],sec:3.5},{t:"hi",sec:3.5},{t:"hen",pre:["noa"],sec:3.5},{t:"aten",pre:["maya"],sec:3.5},
  {t:"ata",pre:["yonatan","dani"],sec:3.5},{t:"atem",pre:["yonatan"],sec:3},{t:"hem",pre:["yonatan","noa","maya","dani","yosi"],sec:3},
  {t:"anachnu",pre:["yonatan","noa","maya","dani","yosi"],sec:3},{t:"at",pre:["noa","maya"],sec:3},{t:"hu",pre:["noa"],sec:3},{t:"ani",sec:3},
  {t:"aten",pre:["noa","maya","dani"],sec:2.5},{t:"hem",pre:["noa","maya"],sec:2.5},{t:"hi",pre:["maya","yosi"],sec:2.5}
];
const PASS_ROUNDS = [
  {w:1,new:"israel",p:"hu",c:"israel"},{w:1,new:"meksiko",p:"ani",c:"meksiko"},{w:1,p:"hi",c:"israel",fc:"meksiko"},{w:1,new:"kanada",p:"hi",c:"kanada"},
  {w:1,p:"hu",c:"meksiko",fc:"kanada"},{w:1,p:"ani",c:"kanada",fc:"israel"},{w:2,new:"artsot",p:"ata",c:"artsot"},{w:2,p:"at",c:"israel",fp:"ata"},
  {w:2,p:"hu",c:"artsot",fc:"kanada"},{w:2,new:"tsarfat",p:"at",c:"tsarfat"},{w:2,p:"ata",c:"tsarfat",fc:"artsot"},{w:3,new:"angliya",p:"anachnu",c:"angliya"},
  {w:3,p:"hem",c:"angliya",fc:"tsarfat"},{w:3,new:"sfarad",p:"hen",c:"sfarad"},{w:3,p:"hi",c:"sfarad",fc:"angliya"},{w:3,new:"italya",p:"hu",c:"italya"},
  {w:3,p:"hen",c:"italya",fp:"hem"},{w:3,p:"anachnu",c:"meksiko",fc:"italya"},{w:4,new:"brazil",p:"atem",c:"brazil"},{w:4,p:"hi",c:"brazil",fc:"sfarad"},
  {w:4,new:"argentina",p:"aten",c:"argentina"},{w:4,p:"hem",c:"argentina",fc:"brazil"},{w:4,new:"rusya",p:"hen",c:"rusya"},{w:4,p:"at",c:"kanada",fp:"ata"},
  {w:4,p:"hem",c:"rusya",fc:"argentina"},{w:4,p:"hen",c:"italya",fc:"tsarfat"}
];
/* ============================================================ SNAP! */
const SNAP_GL = {
  ani:{en:"ani = I. Selfie, just you.",es:"ani = yo. Selfie, solo tú."},
  anachnu:{en:"anakhnu = we. Selfie, you + at least one more.",es:"anakhnu = nosotros. Selfie, tú y al menos uno más."},
  hu:{en:"hu = he. Camera, one man or boy.",es:"hu = él. Cámara, un hombre o chico."},
  hi:{en:"hi = she. Camera, one woman or girl.",es:"hi = ella. Cámara, una mujer o chica."},
  hem:{en:"hem = they. Camera, 2+ people with at least one man or boy.",es:"hem = ellos. Cámara, 2+ personas con al menos un hombre o chico."},
  hen:{en:"hen = they. Camera, 2+ people, women and girls only.",es:"hen = ellas. Cámara, 2+ personas, solo mujeres y chicas."},
  ata:{en:"ata = you, to a man. Video call, one man or boy.",es:"ata = tú, a un hombre. Videollamada, un hombre o chico."},
  at:{en:"at = you, to a woman. Video call, one woman or girl.",es:"at = tú, a una mujer. Videollamada, una mujer o chica."},
  atem:{en:"atem = you, to a group with a man. Video call, 2+ people, at least one man or boy.",es:"atem = ustedes, grupo con un hombre. Videollamada, 2+ personas, al menos un hombre o chico."},
  aten:{en:"aten = you, to a group of women. Video call, 2+ women and girls only.",es:"aten = ustedes, grupo de mujeres. Videollamada, 2+ mujeres y chicas."}
};
const MODES = { selfie:{ e:"🤳", t:{en:"Selfie",es:"Selfie"}, s:{en:"with me",es:"conmigo"} }, cam:{ e:"📷", t:{en:"Camera",es:"Cámara"}, s:{en:"about them",es:"de ellos"} }, call:{ e:"📱", t:{en:"Video call",es:"Videollamada"}, s:{en:"talking to them",es:"hablándoles"} } };
function snapCheck(p, mode, set){
  const P = PRON[p]; if (mode !== P.mode) return "mode";
  const n = set.length, ms = set.filter(x => SP[x].g === "m").length;
  const ok = { me1:n === 0, "me+":n >= 1, m1:n === 1 && ms === 1, f1:n === 1 && ms === 0, mg:n >= 2 && ms >= 1, fg:n >= 2 && ms === 0 }[P.kind];
  return ok ? "" : "who";
}
E.g9 = function(id, i, s){
  const myView = VIEW; const alive = () => VIEW === myView;
  const startGame = (shots, challenge) => {
    let k = 0, score = 0, mode = null, set = [], timer = null, locked = false; const miss = {};
    const secOf = j => challenge ? shots[j].sec : (5 - 2.5 * j / (shots.length - 1));
    const draw = () => {
      const sh = shots[k];
      const frame = (mode === "selfie" ? '<span class="pp uni">🙋<small>' + tx("You", "Tú") + '</small></span>' : "") +
        set.map(x => '<button class="pp ' + pColor(SP[x].g) + '" data-out="' + x + '">' + SP[x].e + '<small>' + SP[x].n + '</small></button>').join("") +
        (!set.length && mode !== "selfie" ? '<span class="sub">' + tx("Tap people below to put them in the frame", "Toca personas abajo para ponerlas en el cuadro") + '</span>' : "");
      const tray = Object.keys(SP).filter(x => !set.includes(x)).map(x => '<button class="pp ' + pColor(SP[x].g) + '" data-in="' + x + '">' + SP[x].e + '<small>' + SP[x].n + '</small></button>').join("");
      const b = shell(id, i, '<div class="row" style="justify-content:space-between"><b class="kicker" style="text-align:left">' + (challenge ? tx("CHALLENGE", "DESAFÍO") + " · " : "") + tx("SHOT", "FOTO") + ' ' + (k + 1) + ' / ' + shots.length + '</b><b class="kicker">📸 ' + score + '</b></div>' +
        (sh.banner ? '<span class="banner">' + h(Lo(sh.banner)) + '</span>' : "") +
        '<div class="panel" style="gap:10px"><div class="row" style="justify-content:center;gap:14px"><button class="play" id="pl" style="width:64px;height:64px;font-size:22px">▶</button><p class="q" style="font-size:18px;text-align:left">' + tx("Listen. Who's in the shot?", "Escucha. ¿Quién sale en la foto?") + '</p></div>' +
        '<div class="timer"><i id="tm"></i></div>' +
        '<div class="modes">' + Object.keys(MODES).map(m => '<button class="mode ' + (mode === m ? "on" : "") + '" data-m="' + m + '"><b>' + MODES[m].e + '</b>' + Lo(MODES[m].t) + '<br><span style="font-weight:600;opacity:.8">' + Lo(MODES[m].s) + '</span></button>').join("") + '</div>' +
        '<div class="frame ' + (mode || "") + '"><span class="lbl">' + (mode ? MODES[mode].e + " " + Lo(MODES[mode].t).toUpperCase() : tx("PICK A MODE", "ELIGE UN MODO")) + '</span>' + frame + '</div>' +
        '<div class="tray">' + tray + '</div></div><div id="fbx"></div><button class="cta" id="sn">📸 SNAP</button>', { p:k / shots.length * 100 });
      $("#pl").onclick = () => hear(false);
      $$("[data-m]").forEach(x => x.onclick = () => { if (locked) return; sfx.tap(); mode = x.dataset.m; redraw(); });
      $$("[data-in]").forEach(x => x.onclick = () => { if (locked) return; sfx.tap(); set.push(x.dataset.in); redraw(); });
      $$("[data-out]").forEach(x => x.onclick = () => { if (locked) return; sfx.tap(); set = set.filter(y => y !== x.dataset.out); redraw(); });
      $("#sn").onclick = () => shoot(false);
      if (timer && timer.left != null) runBar(timer.left, timer.total);
    };
    const redraw = () => { const keep = timer; draw(); };
    const runBar = (left, total) => { const bar = $("#tm"); if (!bar) return; bar.style.transition = "none"; bar.style.width = (left / total * 100) + "%"; void bar.offsetWidth; bar.style.transition = "width " + left + "s linear"; bar.style.width = "0%"; };
    const startTimer = () => {
      const total = secOf(k); const t0 = Date.now();
      timer = { total, left: total, t0, id: setInterval(() => { if (!timer) return; if (!alive() || !$("#sn")){ stopTimer(); return; } timer.left = Math.max(0, total - (Date.now() - t0) / 1000); if (timer.left <= 0) shoot(true); }, 100) };
      runBar(total, total);
    };
    const stopTimer = () => { if (timer){ clearInterval(timer.id); timer = null; } };
    const hear = (first) => { const pl = $("#pl"); pl && pl.classList.add("on"); play(PRON[shots[k].t].clip, () => { const p2 = $("#pl"); p2 && p2.classList.remove("on"); if (first && !locked && alive()) startTimer(); }); };
    const begin = () => { mode = null; set = (shots[k].pre || []).map(x => ALIAS[x] || x); locked = false; stopTimer(); draw(); setTimeout(() => hear(true), 250); };
    const shoot = (late) => {
      if (locked || !alive()) return; locked = true; stopTimer(); const p = shots[k].t;
      const why = late ? "late" : snapCheck(p, mode, set); flash(); sfx.snap();
      const fb = $("#fbx");
      const snb = $("#sn"); snb && (snb.style.visibility = "hidden");
      if (!why){ score++; sfx.ok(); fb.innerHTML = '<div class="fb good">📸 ' + tx("Nice shot! ", "¡Buena foto! ") + h(Lo(SNAP_GL[p])) + '</div>'; setTimeout(nextShot, 1300); }
      else {
        miss[p] = (miss[p] || 0) + 1; bump(p, 1); sfx.no();
        const head = why === "late" ? tx("Too slow. ", "Muy lento. ") : why === "mode" ? tx("Wrong mode. ", "Modo equivocado. ") : tx("Wrong people. ", "Personas equivocadas. ");
        fb.innerHTML = '<div class="fb oops">' + head + h(Lo(SNAP_GL[p])) + '</div><button class="cta" id="nx" style="margin-top:10px">' + tx("Next shot", "Siguiente foto") + '</button>';
        $("#nx").onclick = nextShot; play(PRON[p].clip);
      }
    };
    const nextShot = () => { if (!alive()) return; k++; if (k >= shots.length) return end(); begin(); };
    const end = () => {
      stopTimer();
      const worst = Object.keys(miss).sort((a, b) => miss[b] - miss[a]).slice(0, 3);
      const sayList = (worst.length ? worst : ["hen", "aten", "anachnu"]);
      shell(id, i, '<div class="say res"><div class="kicker">' + (challenge ? tx("CHALLENGE DONE", "DESAFÍO HECHO") : tx("BEACH DAY DONE", "DÍA DE PLAYA HECHO")) + '</div><div class="big">📸 ' + score + ' / ' + shots.length + '</div>' +
        '<b>🎙 ' + tx("Now say these out loud", "Ahora dilas en voz alta") + '</b><div class="lines">' + sayList.map(p => '<button data-sp="' + p + '"><span class="p" style="width:32px;height:32px;border-radius:50%;background:var(--ink);color:var(--page);display:grid;place-items:center;font-size:12px">▶</span><b>' + PRON[p].lat + '</b><span>' + h(Lo(PRON[p])) + '</span></button>').join("") + '</div></div>' +
        (challenge ? "" : '<button class="ghost" id="ch">⚡ ' + tx("Challenge mode: 24 shots, faster", "Modo desafío: 24 fotos, más rápido") + '</button>') + '<button class="cta" id="dn">' + tx("Done", "Listo") + '</button>', { p:100 });
      $$("[data-sp]").forEach(b => b.onclick = () => play(PRON[b.dataset.sp].clip));
      $("#ch") && ($("#ch").onclick = () => startGame(SNAP_CH, true));
      $("#dn").onclick = () => finishStep(id, i, "📸 " + score + "/" + shots.length + ".");
      if (score >= shots.length * .6) { sfx.win(); confetti(); }
    };
    begin();
  };
  const ht = howto(tx("SNAP! A beach day in Tel Aviv", "¡SNAP! Un día de playa en Tel Aviv"), [
    ["🎧", tx("Hear a word. Pick the camera mode, frame the right people, snap.", "Escucha una palabra. Elige el modo, encuadra a las personas correctas y dispara.")],
    ["🤳", tx("<b>Selfie</b> = with me: ani, anakhnu", "<b>Selfie</b> = conmigo: ani, anakhnu")],
    ["📷", tx("<b>Camera</b> = about them: hu, hi, hem, hen", "<b>Cámara</b> = de ellos: hu, hi, hem, hen")],
    ["📱", tx("<b>Video call</b> = talking to them: ata, at, atem, aten", "<b>Videollamada</b> = hablándoles: ata, at, atem, aten")],
    ["⏱️", tx("Some people are already in the frame. Fix it fast: the timer gets shorter.", "Algunas personas ya están en el cuadro. Corrígelo rápido: el tiempo se acorta.")]
  ], tx("Start the beach day", "Empezar el día de playa"), () => startGame(SNAP_EASY, false));
  shell(id, i, ht.html); ht.bind();
}

/* ============================================================ PASSPORT CHECK */
const SCN = { hu:[["yonatan"],["ben"],["yosi"]], hi:[["noa"],["maya"]], hem:[["yonatan","noa"],["ben","maya","yosi"],["yonatan","ben"]], hen:[["noa","maya"],["maya","noa"]], ani:[[]], anachnu:[["noa"],["yonatan"],["ben","maya"]] };
["ata","at","atem","aten"].forEach((p, j) => SCN[p] = SCN[["hu","hi","hem","hen"][j]]);
const PFAM = { selfie:["ani","anachnu"], cam:["hu","hi","hem","hen"], call:["ata","at","atem","aten"] };
function pscene(p, v){
  const P = PRON[p]; const ppl = SCN[p][v % SCN[p].length];
  const you = P.mode === "selfie" ? '<span class="pp uni">🙋</span>' : "";
  const cap2 = P.mode === "selfie" ? tx("me", "yo") + (ppl.length ? " + " + tx("friends", "amigos") : "") : P.mode === "cam" ? tx("talking ABOUT", "hablando DE") : tx("talking TO", "hablando A");
  return '<div class="scene"><span style="font-size:20px">' + MODES[P.mode].e + '</span><div class="ppl">' + you + ppl.map(x => '<span class="pp ' + pColor(SP[x].g) + '">' + SP[x].e + '</span>').join("") + '</div><span class="cap">' + cap2 + '</span></div>';
}
E.g18 = function(id, i, s){
  const W = (parts(id)[i] || {}).worlds || [1,2,3,4];
  const Q = []; PASS_ROUNDS.filter(r => W.includes(r.w)).forEach(r => { if (r.new) Q.push({ k:"intro", c:r.new }); Q.push({ k:"round", r, v:0 }); });
  const known = []; const missedC = new Set(); let pos = 0, firstTry = 0, rounds = 0;
  const myView = VIEW; const alive = () => VIEW === myView;
  const dots = () => '<div class="dots">' + W.map(w => { const cur = Q[pos] && Q[pos].k === "round" ? Q[pos].r.w : (Q[pos] ? (PASS_ROUNDS.find(r => r.new === Q[pos].c) || {}).w : 4); return '<i class="' + (w < cur ? "d" : w === cur ? "c" : "") + '"></i>'; }).join("") + '</div>';
  /* before the game: the countries of this check, with sound, and the mi- / me- rule */
  const CS = Q.filter(x => x.k === "intro").map(x => x.c);
  const countries = () => {
    shell(id, i, '<div class="kicker">' + tx("THE COUNTRIES", "LOS PAÍSES") + '</div><p class="q">' + tx("Hear each country before you check passports.", "Escucha cada país antes de revisar pasaportes.") + '</p>' +
      '<div class="wk">' + CS.map(c => '<button data-cc="' + c + '"><span class="w">' + flagImg(c, "flag sm") + ' ' + CT[c].lat + '</span><span class="m"><span class="uni">' + h(Lo(CT[c])) + '</span></span><span class="p">▶</span></button>' +
        '<button data-cf="' + c + '"><span class="w" style="padding-left:34px">' + fromLat(c) + '</span><span class="m"><span class="uni">' + tx("from ", "de ") + h(Lo(CT[c])) + '</span></span><span class="p">▶</span></button>').join("") + '</div>' +
      '<div class="fb info" style="text-align:left">💡 <b>mi-</b> = ' + tx("from", "de") + ': mi-Israel, mi-Kanada. ' + tx("Before an A or E sound it becomes", "Antes de un sonido A o E se vuelve") + ' <b>me-</b>: me-Artsot ha-Brit.</div>' +
      '<button class="cta" id="go">' + tx("Check passports", "Revisar pasaportes") + ' 🛂</button>');
    $$("[data-cc]").forEach(b => b.onclick = () => play(cClip(b.dataset.cc)));
    $$("[data-cf]").forEach(b => b.onclick = () => play(fromClip(b.dataset.cf)));
    $("#go").onclick = () => { CS.forEach(c => known.push(c)); Q.splice(0, Q.length, ...Q.filter(x => x.k !== "intro")); step(); };
  };
  const step = () => {
    if (!alive()) return;
    if (pos >= Q.length) return review();
    const it = Q[pos]; setP(pos / Q.length * 100);
    it.k === "intro" ? intro(it.c) : round(it);
  };
  const intro = c => {
    const b0 = shell(id, i, dots() + '<div class="panel" style="align-items:center;gap:10px"><div class="kicker">' + tx("NEW COUNTRY", "PAÍS NUEVO") + '</div>' + flagImg(c, "flag big") +
      '<div class="big">' + CT[c].lat + ' <span style="font-size:20px">= ' + h(Lo(CT[c])) + '</span></div><button class="ghost" id="hc">▶ ' + CT[c].lat + '</button><button class="ghost" id="hf">▶ ' + fromLat(c) + ' <span class="sub">= ' + tx("from ", "de ") + h(Lo(CT[c])) + '</span></button>' +
      '<button class="cta" id="gk">' + tx("Got it", "Entendido") + '</button></div>', { p:pos / Q.length * 100 });
    $("#hc").onclick = () => play(cClip(c)); $("#hf").onclick = () => play(fromClip(c)); setTimeout(() => alive() && play(cClip(c)), 250);
    $("#gk").onclick = () => check(c);
  };
  const check = c => {
    const other = shuffle(Object.keys(CT).filter(x => x !== c))[0];
    const opts = shuffle([c, other]);
    const b = shell(id, i, dots() + '<div class="panel"><div class="kicker">' + tx("NEW COUNTRY", "PAÍS NUEVO") + '</div><button class="play" id="pl">▶</button><p class="q">' + tx("Which flag?", "¿Qué bandera?") + '</p><div id="nmx"></div>' +
      '<div class="grid2">' + opts.map(x => '<button class="fopt" data-f="' + x + '">' + flagImg(x) + '</button>').join("") + '</div><div id="nxb"></div></div>', { p:pos / Q.length * 100 });
    const hear = () => { if (!$("#pl")) return; $("#pl").classList.add("on"); play(cClip(c), () => { const p = $("#pl"); p && p.classList.remove("on"); }); };
    $("#pl").onclick = hear; setTimeout(hear, 250);
    let solved = false;
    $$("[data-f]").forEach(x => x.onclick = () => {
      if (solved) return;
      if (x.dataset.f === c){ solved = true; sfx.ok(); x.classList.add("ok"); if (!known.includes(c)) known.push(c);
        $("#nmx").innerHTML = '<div class="big">' + CT[c].lat + ' <span style="font-size:20px">= ' + h(Lo(CT[c])) + '</span></div>';
        $("#nxb").innerHTML = '<button class="cta" id="nx">' + tx("Next", "Siguiente") + '</button>'; $("#nx").onclick = () => { pos++; step(); }; play(cClip(c)); }
      else { sfx.no(); x.classList.remove("bad"); void x.offsetWidth; x.classList.add("bad"); hear(); }
    });
  };
  const round = it => {
    const r = it.r; const sp = r.fp || r.p, sc = r.fc || r.c; const match = !r.fp && !r.fc;
    const sent = cap(PRON[sp].lat) + " " + fromLat(sc) + ".";
    const clips = [PRON[sp].clip, fromClip(sc)];
    rounds++;
    shell(id, i, dots() + '<div class="panel"><div class="kicker">' + tx("PASSPORT CHECK", "CONTROL DE PASAPORTES") + ' · ' + tx("WORLD", "MUNDO") + ' ' + r.w + '</div>' +
      '<div class="pass"><div class="pport">' + tx("PASSPORT", "PASAPORTE") + flagImg(r.c, "") + '<span style="font-size:10px">' + CT[r.c].lat.toUpperCase() + '</span></div>' + pscene(r.p, it.v) + '</div>' +
      '<div class="sent" id="st"><button class="sp" id="pl">▶</button><b>' + h(sent) + '</b></div>' +
      '<p class="sub">' + tx("Does the sentence match the passport and the people?", "¿La frase coincide con el pasaporte y las personas?") + '</p>' +
      '<div class="grid2" id="ab"><button class="o4 c2 mt" data-a="1">👍 ' + tx("MATCH", "COINCIDE") + '</button><button class="o4 c3 mt" data-a="0">👎 ' + tx("NOT A MATCH", "NO COINCIDE") + '</button></div><div id="fbx"></div></div>', { p:pos / Q.length * 100 });
    const hear = () => play(clips); $("#pl").onclick = hear; setTimeout(hear, 250);
    const right = cap(PRON[r.p].lat) + " " + fromLat(r.c) + ".";
    const why = '<b>' + PRON[r.p].lat + '</b> = ' + h(Lo(PRON[r.p])) + ' · <b>' + fromLat(r.c) + '</b> = ' + tx("from ", "de ") + h(Lo(CT[r.c]));
    let answered = false;
    $$("[data-a]").forEach(x => x.onclick = () => {
      if (answered) return; answered = true; const said = x.dataset.a === "1";
      if (said === match){
        x.classList.add("ok");
        if (match){ firstTry++; sfx.ok(); $("#fbx").innerHTML = '<div class="fb good">' + why + '</div>'; setTimeout(() => { pos++; step(); }, 1400); }
        else fix(r, sp, sc, x);
      } else {
        x.classList.add("bad"); sfx.no(); bump(r.p, 1); missedC.add(r.c);
        const msg = match ? tx("It was a match. ", "Sí coincidía. ") : (r.fc ? tx("The country is wrong. ", "El país está mal. ") : tx("The person word is wrong. ", "La palabra de la persona está mal. "));
        $("#fbx").innerHTML = '<div class="fb oops">' + msg + tx("Correct: ", "Correcto: ") + '<b>' + h(right) + '</b><br>' + why + '</div><button class="cta" id="nx" style="margin-top:10px">' + tx("Next", "Siguiente") + '</button>';
        play([PRON[r.p].clip, fromClip(r.c)]);
        Q.splice(Math.min(pos + 4, Q.length), 0, { k:"round", r, v:it.v + 1 });
        $("#nx").onclick = () => { pos++; step(); };
      }
    });
  };
  const fix = (r, sp, sc, btn) => {
    sfx.ok();
    let correct, wrongPiece, opts;
    if (r.fc){ correct = fromLat(r.c); wrongPiece = fromLat(sc); const pool = shuffle(known.filter(x => x !== r.c && x !== r.fc)); while (pool.length < 2) pool.push(shuffle(Object.keys(CT).filter(x => x !== r.c && x !== r.fc && !pool.includes(x)))[0]); opts = shuffle([correct, fromLat(pool[0]), fromLat(pool[1])]); }
    else { correct = PRON[r.p].lat; wrongPiece = PRON[sp].lat; const fam = PFAM[PRON[r.p].mode].concat(PFAM.cam).filter(x => x !== r.p && x !== sp); opts = shuffle([correct].concat(shuffle(Array.from(new Set(fam))).slice(0, 2).map(x => PRON[x].lat))); }
    const shown = r.fc ? cap(PRON[sp].lat) + ' <span class="strike">' + h(wrongPiece) + '</span>.' : '<span class="strike">' + h(cap(wrongPiece)) + '</span> ' + h(fromLat(sc)) + '.';
    $("#st").innerHTML = '<b>' + shown + '</b>';
    $("#ab").remove(); const sb = $("#st").nextElementSibling; sb && sb.classList.contains("sub") && sb.remove();
    $("#fbx").innerHTML = '<div class="fb info" style="text-align:center">' + tx("Caught it! Now fix it: what should it say?", "¡Lo viste! Ahora corrígelo: ¿qué debería decir?") + '</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">' + opts.map(o => '<button class="opt" data-o="' + h(o) + '">' + h(o) + '</button>').join("") + '</div>';
    let tries = 0;
    $$("[data-o]").forEach(x => x.onclick = () => {
      if (x.dataset.o === correct){ if (!tries) firstTry++; sfx.ok(); x.classList.add("ok"); $$("[data-o]").forEach(y => y.onclick = null);
        $("#st").innerHTML = '<b>' + h(cap(PRON[r.p].lat) + " " + fromLat(r.c) + ".") + '</b>'; play([PRON[r.p].clip, fromClip(r.c)], () => setTimeout(() => { pos++; step(); }, 500)); }
      else { tries++; sfx.no(); x.classList.remove("bad"); void x.offsetWidth; x.classList.add("bad"); if (r.fc) missedC.add(r.c); else bump(r.p, 1);
        if (tries === 1) $("#fbx .fb").innerHTML = r.fc ? tx("Look at the passport flag.", "Mira la bandera del pasaporte.") : tx("Look at the people and the camera: about them, or talking to them? Man or woman?", "Mira a las personas y la cámara: ¿de ellos o hablándoles? ¿Hombre o mujer?"); }
    });
  };
  const review = () => {
    const list = Array.from(missedC); let j = 0;
    const one = () => {
      if (j >= list.length) return end();
      const c = list[j]; const opts = shuffle([c].concat(shuffle(Object.keys(CT).filter(x => x !== c)).slice(0, 2)));
      shell(id, i, '<div class="panel"><div class="kicker">' + tx("PASSPORT REVIEW", "REPASO DE PASAPORTES") + ' · ' + (j + 1) + ' / ' + list.length + '</div>' + flagImg(c) + '<p class="q">' + tx("Which country?", "¿Qué país?") + '</p>' +
        opts.map(o => '<button class="opt" data-c="' + o + '">' + CT[o].lat + '</button>').join("") + '</div>', { p:95 });
      $$("[data-c]").forEach(x => x.onclick = () => { if (x.dataset.c === c){ sfx.ok(); x.classList.add("ok"); play(cClip(c), () => { j++; one(); }); } else { sfx.no(); x.classList.add("bad"); } });
    };
    one();
  };
  const end = () => {
    const pick = shuffle(PASS_ROUNDS.filter(r => !r.fc && !r.fp)).slice(0, 3);
    shell(id, i, '<div class="say res"><div class="kicker">' + tx("ALL PASSPORTS CHECKED", "PASAPORTES REVISADOS") + '</div><div class="big">🛂 ' + firstTry + ' / ' + rounds + '</div><span class="sub">' + tx("right on the first try", "bien al primer intento") + '</span>' +
      '<b>🎙 ' + tx("Now say these out loud", "Ahora dilas en voz alta") + '</b><div class="lines">' + pick.map((r, k) => '<button data-k="' + k + '"><span style="width:32px;height:32px;border-radius:50%;background:var(--ink);color:var(--page);display:grid;place-items:center;font-size:12px;flex:none">▶</span><b>' + h(cap(PRON[r.p].lat) + " " + fromLat(r.c) + ".") + '</b></button>').join("") + '</div>' +
      '<div class="fb info" style="font-size:13px;text-align:left">' + tx("<b>me-</b> before a vowel sound or h / kh / r: me-Artsot ha-Brit, me-Angliya. <b>mi-</b> before other sounds: mi-Tsarfat, mi-Israel (it sounds like Yisrael).", "<b>me-</b> antes de vocal o h / kh / r: me-Artsot ha-Brit, me-Angliya. <b>mi-</b> antes de otros sonidos: mi-Tsarfat, mi-Israel (suena Yisrael).") + '</div></div><button class="cta" id="dn">' + tx("Done", "Listo") + '</button>', { p:100 });
    $$(".lines [data-k]").forEach(b => b.onclick = () => { const r = pick[+b.dataset.k]; play([PRON[r.p].clip, fromClip(r.c)]); });
    $("#dn").onclick = () => finishStep(id, i);
  };
  const ht = howto(tx("PASSPORT CHECK", "CONTROL DE PASAPORTES"), [
    ["🚩", tx("First hear the countries and how to say \"from\": mi-Israel.", "Primero escucha los países y cómo decir \"de\": mi-Israel.")],
    ["🛂", tx("Then check: the passport, the people, and one sentence like <b>Hu mi-Tsarfat.</b>", "Luego revisa: el pasaporte, las personas y una frase como <b>Hu mi-Tsarfat.</b>")],
    ["⚖️", tx("Tap <b>MATCH</b> or <b>NOT A MATCH</b>. If it's wrong, only one thing is off: the country or the word for the person. Fix it.", "Toca <b>COINCIDE</b> o <b>NO COINCIDE</b>. Si no coincide, solo una cosa está mal: el país o la palabra de la persona. Corrígela.")],
    ["🔁", tx("No timer. A missed passport comes back later.", "Sin tiempo. Un pasaporte fallado vuelve más tarde.")]
  ], tx("Open the border", "Abrir la frontera"), countries);
  shell(id, i, ht.html); ht.bind();
}


/* ============================================================ SNAP! (Lesson 1, simplified: listen and tap who it is) */
E.g24 = function(id, i, s){
  const myView = VIEW; const alive = () => VIEW === myView;
  // who each word points at
  const WHO = { hu:["yonatan"], hi:["noa"], hem:["yonatan","ben"], hen:["noa","maya"], ata:["yonatan"], at:["noa"], atem:["ben","maya"], aten:["noa","maya"], ani:[], anachnu:["noa","ben"] };
  const FAM = { about:["hu","hi","hem","hen"], to:["ata","at","atem","aten"], me:["ani","anachnu"] };
  const famOf = p => PRON[p].mode === "cam" ? "about" : PRON[p].mode === "call" ? "to" : "me";
  const CUE = { about:{ e:"📷", t:tx("Talking ABOUT", "Hablando DE") , s:tx("someone you talk about", "alguien de quien hablas") },
                to:{ e:"📱", t:tx("Talking TO", "Hablando A"), s:tx("someone you talk to", "alguien a quien le hablas") },
                me:{ e:"🙋", t:tx("ME", "YO"), s:tx("me, or me + friends", "yo, o yo + amigos") } };
  const tileOf = p => { const ppl = WHO[p]; const me = famOf(p) === "me";
    return (me ? '<span class="pp uni">🙋</span>' : "") + ppl.map(x => '<span class="pp ' + pColor(SP[x].g) + '">' + SP[x].e + '</span>').join(""); };
  /* 14 rounds: 1) cue shown, ABOUT then TO · 2) cue shown, mixed · 3) no cue: tell ABOUT from TO yourself */
  const TWIN = { hu:"ata", ata:"hu", hi:"at", at:"hi", hem:"atem", atem:"hem", hen:"aten", aten:"hen", ani:"anachnu", anachnu:"ani" };
  const ST1 = ["hu","hi","hem","ata","at","aten"].map(p => ({ st:1, p }));
  const ST2 = shuffle(["hen","anachnu","atem","ani"]).map(p => ({ st:2, p }));
  const ST3 = shuffle(["at","hu","atem","hen"]).map(p => ({ st:3, p }));
  const R = ST1.concat(ST2, ST3); let k = 0, score = 0, tries = 0;
  const next = () => { if (!alive()) return; k++; tries = 0; k >= R.length ? end() : draw(); };
  const draw = () => {
    const r = R[k], ok = r.p, f = famOf(ok), cue = CUE[f];
    const noCue = r.st === 3;
    let opts;
    if (noCue){ const sib = FAM[f].find(x => x !== ok && WHO[x].length !== WHO[ok].length) || FAM[f].find(x => x !== ok); opts = shuffle([ok, TWIN[ok], sib, TWIN[sib]]); }
    else opts = shuffle(FAM[f].slice());
    const first = k === 0 || famOf(R[k - 1].p) !== f || R[k - 1].st !== r.st;
    const banner = r.st === 2 && k === ST1.length ? '<span class="banner">' + tx("Mixed: ABOUT, TO and ME", "Mezclado: DE, A y YO") + '</span>' : r.st === 3 && k === ST1.length + ST2.length ? '<span class="banner">⚡ ' + tx("Challenge: no hint. About them or to them?", "Desafío: sin pista. ¿De ellos o a ellos?") + '</span>' : "";
    shell(id, i, scoreHead("📸", "SNAP!", '<b>' + (k + 1) + ' / ' + R.length + '</b><span>⭐ ' + score + '</span>') + banner +
      (noCue ? '<div class="snapcue nocue"><b>❓ ' + tx("About them, or to them?", "¿De ellos, o a ellos?") + '</b><span>📷 ' + tx("about", "de") + ' · 📱 ' + tx("to", "a") + '</span></div>' : '<div class="snapcue ' + f + (first && r.st === 1 ? " pop" : "") + '"><b>' + cue.e + ' ' + cue.t + '</b><span>' + cue.s + '</span></div>') +
      '<div class="row" style="justify-content:center;gap:14px;margin:6px 0"><button class="play big" id="pl">▶</button><p class="q" style="text-align:left">' + tx("Who is it? Listen and tap", "¿Quién es? Escucha y toca") + '</p></div>' +
      '<div class="snapgrid">' + opts.map((x, j) => '<button class="snapt ' + OPT_COLORS[j % 4] + '" data-o="' + x + '">' + (noCue ? '<span class="mode">' + (famOf(x) === "about" ? "📷" : famOf(x) === "to" ? "📱" : "🙋") + '</span>' : "") + '<span class="ppl">' + tileOf(x) + '</span></button>').join("") + '</div><div id="fbx"></div>', { p:k / R.length * 100 });
    const hear = () => { const b = $("#pl"); b && b.classList.add("on"); play(PRON[ok].clip, () => { const b2 = $("#pl"); b2 && b2.classList.remove("on"); }); };
    $("#pl").onclick = hear; setTimeout(() => alive() && hear(), 300);
    $$("[data-o]").forEach(b => b.onclick = () => {
      if (b.disabled) return; const x = b.dataset.o;
      if (x === ok){
        sfx.ok(); try { flash(); } catch(e){} if (!tries) score++;
        $$("[data-o]").forEach(y => y.disabled = true); b.classList.add("ok");
        $("#fbx").innerHTML = '<div class="fb good">📸 <b>' + PRON[ok].lat + '</b> = ' + h(Lo(PRON[ok])) + '</div>';
        setTimeout(next, 1400);
      } else {
        sfx.no(); tries++; b.disabled = true; b.classList.add("bad");
        if (tries === 1) addRev({ lat:PRON[ok].lat, en:PRON[ok].en, es:PRON[ok].es, clip:PRON[ok].clip }, 0);
        $("#fbx").innerHTML = '<div class="fb oops">' + (noCue && famOf(x) !== f ? (f === "to" ? tx("You heard a TO word (ata, at, atem, aten): you talk TO them → 📱", "Oíste una palabra A (ata, at, atem, aten): les hablas → 📱") : tx("You heard an ABOUT word (hu, hi, hem, hen): you talk ABOUT them → 📷", "Oíste una palabra DE (hu, hi, hem, hen): hablas de ellos → 📷")) : f === "me" ? tx("Listen again: just me, or me + friends?", "Escucha otra vez: ¿solo yo, o yo + amigos?") : tx("Listen again: one person or a group? A man or a woman?", "Escucha otra vez: ¿una persona o un grupo? ¿Hombre o mujer?")) + '</div>';
        hear();
        if (tries >= 2) $$("[data-o]").forEach(y => { if (y.dataset.o === ok) y.classList.add("glow"); });
      }
    });
  };
  const end = () => { if (score >= R.length * .6){ sfx.win(); confetti(); } endCard(id, i, { kicker:"SNAP!", big:"📸 " + score + " / " + R.length }); };
  const ht = howto("SNAP! " + tx("Who is it?", "¿Quién es?"), [
    ["🎧", tx("Hear a word. Tap the person or the group it points at.", "Escucha una palabra. Toca a la persona o al grupo.")],
    ["📷", tx("<b>Talking ABOUT</b>: hu, hi, hem, hen", "<b>Hablando DE</b>: hu, hi, hem, hen")],
    ["📱", tx("<b>Talking TO</b>: ata, at, atem, aten", "<b>Hablando A</b>: ata, at, atem, aten")],
    ["🙋", tx("<b>Me</b>: ani, anakhnu", "<b>Yo</b>: ani, anakhnu")],
    ["⚡", tx("First ABOUT, then TO, then mixed. Last: no hint, you decide ABOUT or TO.", "Primero DE, luego A, luego mezclado. Al final: sin pista, tú decides DE o A.")]
  ], tx("Start", "Empezar"), () => { k = 0; score = 0; tries = 0; draw(); });
  shell(id, i, ht.html); ht.bind();
};

/* ============================================================ SAY WHO (Lesson 1): see a situation, say the word, then check */
E.g25 = function(id, i, s){
  const WHO = { hu:["yonatan"], hi:["noa"], hem:["yonatan","ben"], hen:["noa","maya"], ata:["yonatan"], at:["noa"], atem:["ben","maya"], aten:["noa","maya"], ani:[], anachnu:["noa","ben"] };
  const SIT = { cam:{ e:"📷", t:tx("You talk ABOUT", "Hablas DE") }, call:{ e:"📱", t:tx("You talk TO", "Le hablas A") }, selfie:{ e:"🙋", t:tx("You talk about YOURSELF", "Hablas de TI") } };
  const R = shuffle(["at","hu","anachnu","atem","hi","aten","hem","ani"]);
  let k = 0, got = 0;
  const one = () => {
    if (k >= R.length) return endCard(id, i, { kicker:tx("SAY WHO", "DI QUIÉN"), big:"🗣️ " + got + " / " + R.length });
    const p = R[k], m = PRON[p].mode, ppl = WHO[p];
    const names = ppl.map(x => SP[x].n).join(" + ");
    shell(id, i, '<div class="kicker">' + tx("SAY WHO", "DI QUIÉN") + ' · ' + (k + 1) + ' / ' + R.length + '</div><div class="say">' +
      '<div class="snapcue ' + (m === "cam" ? "about" : m === "call" ? "to" : "me") + '"><b>' + SIT[m].e + ' ' + (m === "selfie" ? (names ? tx("You + ", "Tú + ") + h(names) + tx(": all of you", ": todos ustedes") : tx("Just you", "Solo tú")) : SIT[m].t + ' ' + h(names)) + '</b></div>' +
      '<div class="ppl" style="display:flex;gap:6px;justify-content:center;margin:8px 0">' + (m === "selfie" ? '<span class="pp uni">🙋</span>' : "") + ppl.map(x => '<span class="pp ' + pColor(SP[x].g) + '">' + SP[x].e + '</span>').join("") + '</div>' +
      '<p class="q">' + tx("Which word do you use? Say it out loud.", "¿Qué palabra usas? Dila en voz alta.") + '</p><div id="rv"></div></div><button class="cta" id="sh">' + tx("Show me", "Muéstramelo") + '</button>', { p:k / R.length * 100 });
    $("#sh").onclick = () => {
      $("#rv").innerHTML = '<div class="tr">' + PRON[p].lat + '</div><div class="en">' + h(Lo(PRON[p])) + '</div>'; play(PRON[p].clip);
      $("#sh").outerHTML = '<div class="pair"><button class="ghost" id="nt">' + tx("Not yet", "Todavía no") + '</button><button class="cta" id="gt">' + tx("Got it", "Lo tengo") + '</button></div>';
      $("#gt").onclick = () => { sfx.ok(); got++; k++; one(); };
      $("#nt").onclick = () => { sfx.tap(); addRev({ lat:PRON[p].lat, en:PRON[p].en, es:PRON[p].es, clip:PRON[p].clip }, 0); k++; one(); };
    };
  };
  intro(id, i, tx("Say who", "Di quién"), [["👀", tx("See a situation: who are you talking about, or to?", "Mira la situación: ¿de quién hablas, o a quién?")], ["🗣️", tx("Say the word out loud before you check.", "Di la palabra en voz alta antes de revisar.")], ["🔁", tx("Not yet? It goes to your daily Review.", "¿Todavía no? Va a tu repaso diario.")]], null, one);
};
