"use strict";
/* Scene games (game 16: 24 mini-games, engines chatback / buildgame / quickpick) and the 4 Bosses (game 17).
   Rounds come from v87 PLAN39; V39.prep turns a round into pick / frame (fill the gap) / build. */

const OPT_COLORS = ["c1", "c2", "c3", "c4"];
const ENG_ES = { "Build it":"Constrúyelo", "Chat back":"Responde", "Quick pick":"Elige rápido", "Pick one word":"Elige una palabra", "Build with chips":"Construye con fichas", "Full sentence, traps in":"Frase completa, con trampas",
  "Pick the reply":"Elige la respuesta", "Build the reply":"Construye la respuesta", "Build + a trap reply":"Construye, con una trampa", "Pick, no timer":"Elige, sin reloj", "Pick or build, no timer":"Elige o construye, sin reloj", "Timer on: 8 s":"Con reloj: 8 s",
  "Warm-up":"Calentamiento", "Build":"Construye", "Listen & respond":"Escucha y responde" };
const tE = s => es() ? (ENG_ES[s] || s) : s;

/* who is in the scene: names in the prompt, else from the hint (Noa / Yonatan), as gender chips */
function whoChips(o, r){
  const names = ["Noa", "Yonatan", "Maya", "Ben", "Yosi", "Dani", "Dana", "Yoni"];
  const txt = (r.prompt || "") + " " + (o.scene.who || "");
  let out = names.filter(n => new RegExp("\\b" + n + "\\b").test(txt)).map(n => n === "Dana" ? "Noa" : n === "Yoni" ? "Yonatan" : n);
  out = Array.from(new Set(out));
  if (!out.length && /\b(you|You)\b/.test(r.prompt || "")) return '<span class="who ' + gcls(G()) + '">🙋 ' + tx("You", "Tú") + '</span>';
  return out.map(n => '<span class="who ' + gcls(PEOPLE[n].g) + '">' + PEOPLE[n].e + ' ' + n + ' <i>' + (PEOPLE[n].g === "m" ? "HE" : "SHE") + '</i></span>').join("");
}
/* big emoji in a quick-pick prompt (the adjective-game look) */
function bigEmoji(text){ const m = String(text).match(/(\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu); return m ? m.slice(0, 3).join("") : ""; }

/* one round player. host = element; cfg: {skin, timer, onDone(firstTry)} */
function playRound(host, r, cfg){
  const o = V39.prep(r, ctx(), cfg.skin === "boss" ? "chatback" : cfg.skin);
  const sc = Object.assign({}, o.scene);
  if (es() && C.es[r.prompt]){ const t = V39.scene(C.es[r.prompt], ctx()); if (!!t.line === !!sc.line){ sc.text = t.text; sc.rest = t.rest; } }   /* Spanish prompt, same Hebrew line */
  const hintT = hp => { if (!es() || !C.es[r.hint]) return hp; const a = o.hints, b = V39.hintParts(C.es[r.hint]); return a.length === b.length ? b[a.indexOf(hp)] || hp : (a.length === 1 ? b.join(" / ") : hp); };
  let misses = 0, picked = [], done = false, timer = null, left = 0;
  const first = !!cfg.first && !cfg.timer;   /* Pimsleur anticipation: say it before you see the choices */
  const sayClip = clipOf(o.say) || clipOf(o.answer);
  const listen = o.listen;
  const sp = sc.sp || (sc.who && /Noa|Dana/.test(sc.who) ? "Noa" : sc.who && /Yonatan|Yoni/.test(sc.who) ? "Yonatan" : "");
  const lineClip = sc.line ? (charClip(sc.line, sp) || clipOf(sc.line)) : "";   /* the character's own voice first */
  const P = PEOPLE[sp] || null;
  let sceneHtml = "";
  if (sc.line){
    sceneHtml = '<div class="msg"><span class="av ' + gcls(P ? P.g : "") + '">' + (P ? P.e : "💬") + '</span><div class="bub"><small>' + h(sc.who || sp) + '</small><span id="ln">' + (listen ? '<button class="hidden-line peekbtn" type="button">• • • <small>👁 ' + tx("show", "ver") + '</small></button>' : H(sc.line)) + '</span> ' + (lineClip ? playBtn(lineClip, "sm") : "") + '</div></div>' + (sc.rest ? '<div class="rest">' + H(sc.rest) + '</div>' : "");
  } else {
    const em = cfg.skin === "quickpick" ? bigEmoji(sc.text) : "";
    sceneHtml = (em ? '<div class="pic">' + em + '</div>' : "") + '<div class="prompt">' + H(sc.text) + '</div>';
  }
  let body = "";
  if (o.mode === "pick"){
    body = '<div class="opts4">' + o.options.map((x, k) => '<button class="o4 ' + OPT_COLORS[k % 4] + '" data-o="' + h(x) + '">' + H(x) + '</button>').join("") + '</div>';
  } else if (o.mode === "frame"){
    body = '<div class="frameS">' + (o.before ? H(o.before) + " " : "") + '<span class="blank" id="bl">___</span>' + (o.glue ? "" : " ") + H(o.after || "") + H(o.punct || "") + '</div><div class="opts4">' + o.options.map((x, k) => '<button class="o4 ' + OPT_COLORS[k % 4] + '" data-o="' + h(x) + '">' + H(x) + '</button>').join("") + '</div>';
  } else {
    body = '<div class="slot" id="slot"></div><div class="tiles" id="tiles">' + o.chips.map((c, k) => '<button class="tile" data-t="' + k + '">' + H(c) + '</button>').join("") + '</div><button class="cta" id="ck" disabled>' + tx("Check", "Revisar") + '</button>';
  }
  host.innerHTML = '<div class="scene2">' + '<div class="whos">' + whoChips(o, r) + '</div>' + sceneHtml + '</div>' + (cfg.timer ? '<div class="timer"><i id="tm"></i></div>' : "") +
    (first ? '<div class="sayfirst" id="sf"><div class="kicker">🎙 ' + tx("SAY IT FIRST", "DILO PRIMERO") + '</div><svg class="ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="rg" cx="22" cy="22" r="19"/></svg><p class="sub">' + tx("What do you answer? Say the whole line out loud, then check the choices.", "¿Qué respondes? Di la frase completa en voz alta y luego mira las opciones.") + '</p><div class="pair"><button class="ghost" id="sfskip">' + tx("Show the choices", "Ver las opciones") + '</button><button class="cta" id="sfsaid">' + tx("I said it", "Ya lo dije") + ' +1⚡</button></div></div>' : "") +
    '<div id="bodyS"' + (first ? ' style="display:none"' : "") + '>' + body + '</div><div id="fbx"></div>';
  bindClips(host);
  if (lineClip) setTimeout(() => play(lineClip), 250);
  const reveal = () => { const ln = host.querySelector("#ln"); if (ln && listen) ln.innerHTML = H(sc.line); };
  { const pb = host.querySelector(".peekbtn"); pb && (pb.onclick = e => { e.stopPropagation(); reveal(); }); }
  const stopT = () => { clearInterval(timer); timer = null; };
  if (first){
    const rg = host.querySelector("#rg"); rg.style.transition = "stroke-dashoffset 6s linear"; requestAnimationFrame(() => requestAnimationFrame(() => rg.style.strokeDashoffset = "120"));
    const v = VIEW; let opened = false;
    const open = said => { if (opened) return; opened = true; if (said){ S.xp += 1; save(); sfx.pop(); } host.querySelector("#sf").remove(); host.querySelector("#bodyS").style.display = ""; };
    host.querySelector("#sfsaid").onclick = () => open(true); host.querySelector("#sfskip").onclick = () => open(false);
    setTimeout(() => { if (VIEW === v && document.body.contains(host)) open(false); }, 6000);
  }
  if (cfg.timer){
    left = cfg.timer; const bar = host.querySelector("#tm"); bar.style.transition = "width " + cfg.timer + "s linear"; requestAnimationFrame(() => requestAnimationFrame(() => bar.style.width = "0%"));
    const v = VIEW; timer = setInterval(() => { if (VIEW !== v || !document.body.contains(host)){ stopT(); return; } left -= .25; if (left <= 0){ stopT(); if (!done){ misses = 2; showHint(true); glowRight(); } } }, 250);
  }
  const fb = host.querySelector("#fbx");
  function showHint(late){ const focus = o.mode === "build" ? [o.tokens[picked.length] || o.tokens[0]] : [o.correct];
    const hint = hintT(V39.pickHint(o.hints, focus)); fb.innerHTML = '<div class="fb oops">' + (late ? tx("Time's up. ", "Se acabó el tiempo. ") : "") + H(hint) + '</div>'; }
  function glowRight(){ host.querySelectorAll("[data-o]").forEach(b => { if (b.dataset.o === o.correct) b.classList.add("glow"); });
    if (o.mode === "build"){ const want = o.tokens[picked.length]; host.querySelectorAll("[data-t]").forEach(b => { if (!b.classList.contains("used") && V39.norm(b.textContent) === want) b.classList.add("glow"); }); } }
  function miss(btn){ misses++; sfx.no(); if (btn){ btn.classList.remove("bad"); void btn.offsetWidth; btn.classList.add("bad"); } showHint(); if (misses >= 2) glowRight(); lineClip && listen && play(lineClip); }
  const full0 = () => o.mode === "frame" ? (o.before ? o.before + " " : "") + o.correct + (o.glue ? "" : " ") + (o.after || "") + (o.punct || "") : o.answer;
  function win(){
    if (done) return; done = true; stopT(); reveal(); sfx.ok();
    const stars = misses === 0 ? 2 : misses === 1 ? 1 : 0;
    if (stars < 2) addRev({ lat:o.say || full0(), en:o.sayEn || o.en, clip:clipOf(o.say) || clipOf(o.answer) }, 0);
    host.querySelectorAll(".o4, .tile").forEach(b => b.disabled = true);
    const full = o.mode === "frame" ? (o.before ? o.before + " " : "") + o.correct + (o.glue ? "" : " ") + (o.after || "") + (o.punct || "") : o.answer;
    fb.innerHTML = '<div class="saycard"><div class="kicker">🗣️ ' + tx("NOW SAY IT OUT LOUD", "AHORA DILO EN VOZ ALTA") + '</div><div class="tr">' + H(o.say || full) + '</div><div class="en">' + h(es() ? T(o.sayEn || o.en) : (o.sayEn || o.en)) + '</div>' +
      '<div class="pair">' + (sayClip ? '<button class="ghost" id="hm">▶ ' + tx("Hear it", "Escuchar") + '</button>' : "") + '<button class="rec sm" id="rc">🎙️</button><button class="cta" id="sd">' + tx("I said it", "Ya lo dije") + '</button></div><span class="sub" id="rs"></span></div>';
    if (sayClip){ $("#hm").onclick = () => play(sayClip); setTimeout(() => play(sayClip), 300); }
    recButton(host.querySelector("#rc"), host.querySelector("#rs"), u => { if (u) play(sayClip, () => playUrl(u)); });
    host.querySelector("#sd").onclick = () => { sfx.pop(); cfg.onDone(stars, o); };
    setTimeout(() => fb.scrollIntoView({ behavior:"smooth", block:"end" }), 60);
  }
  if (o.mode === "pick" || o.mode === "frame"){
    host.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { if (done) return; if (b.dataset.o === o.correct){ b.classList.add("ok"); if (o.mode === "frame") host.querySelector("#bl").textContent = lat(o.correct); win(); } else miss(b); });
  } else {
    const slot = host.querySelector("#slot"), ck = host.querySelector("#ck");
    const draw = () => { slot.innerHTML = picked.map((x, j) => '<button class="tile in" data-r="' + j + '">' + H(x.t) + '</button>').join(""); ck.disabled = !picked.length;
      host.querySelectorAll("[data-t]").forEach(b => b.classList.toggle("used", picked.some(x => x.k === +b.dataset.t)));
      slot.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { if (done) return; picked.splice(+b.dataset.r, 1); sfx.tap(); draw(); }); };
    host.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { if (done || b.classList.contains("used")) return; sfx.tap(); picked.push({ k:+b.dataset.t, t:o.chips[+b.dataset.t] }); host.querySelectorAll(".glow").forEach(x => x.classList.remove("glow")); draw(); });
    ck.onclick = () => { const w = V39.firstWrong(o, picked.map(x => x.t));
      if (w < 0){ slot.innerHTML = '<div class="built">' + H(o.answer) + '</div>'; win(); }
      else { picked = picked.slice(0, w); draw(); miss(null); } };
  }
  return { stop:stopT };
}

/* ---------- game 16 ---------- */
E.g16 = (id, i, p) => {
  const Gm = C.plan.games[p.game]; if (!Gm) return E.__missing(id, i, p);
  const EN = C.engines[Gm.engine]; const info = C.gameinfo[p.game] || {};
  let k = 0, stars = 0, first = 0; const said = [];
  const meta = Gm.meta || {};
  const run = () => {
    if (k >= Gm.rounds.length) return end();
    const r = Gm.rounds[k];
    const host = shell(id, i, '<div class="ghead ' + Gm.engine + '"><span>' + (info.icon || EN.icon) + ' ' + H(Gm.name) + '</span><b>' + tx("Stage ", "Etapa ") + r.stage + ' · ' + h(tE(EN.stage[r.stage - 1])) + '</b><span>⭐ ' + stars + '</span></div><div class="dots">' + Gm.rounds.map((x, j) => '<i class="' + (j < k ? "d" : j === k ? "c" : "") + '"></i>').join("") + '</div><div id="rh" class="stage ' + Gm.engine + '"></div>', { p:k / Gm.rounds.length * 100 });
    const timer = Gm.engine === "quickpick" && r.stage === 3 ? 8 : 0;
    playRound($("#rh"), r, { skin:Gm.engine, timer, first:true, onDone:(s, o) => { stars += s; if (s === 2) first++; said.push({ lat:o.say || o.answer, en:o.sayEn || o.en, clip:clipOf(o.say) || clipOf(o.answer) }); k++; run(); } });
  };
  const end = () => {
    const max = Gm.rounds.length * 2, rank = stars >= max * .8 ? EN.ranks[0] : stars >= max * .5 ? EN.ranks[1] : EN.ranks[2];
    S.best[p.game] = Math.max(S.best[p.game] || 0, stars); save();
    endCard(id, i, { kicker:Gm.name, big:"⭐ " + stars + " / " + max, sub:rank + " · " + first + " / " + Gm.rounds.length + " " + tx("right on the first try", "bien al primer intento"), say:said.slice(-3), msg:rank });
  };
  const stages = (meta.stages || "").replace(/^Stages:\s*/, "").split(" · ").filter(Boolean);
  intro(id, i, (info.icon || EN.icon) + " " + H(Gm.name), [["🎬", H(T(p.how || meta.theme || ""))]].concat(EN.stage.map((s, j) => [String(j + 1), h(tE(s))])).concat([["🎙", tx("Every round ends with you saying it out loud.", "Cada ronda termina contigo diciéndolo en voz alta.")]]), tx("Start", "Empezar"), run);
};

/* ---------- game 17: Bosses ---------- */
const BOSS_OF = { boss1:"COUNTER RUSH", boss4:"RUSH HOUR CAFÉ", boss2:"THE BIG FRIDAY DINNER", boss3:"THE GRAND TOUR" };
const BOSS_AV = { boss1:"av-boss1", boss4:"av-boss2", boss2:"av-boss3", boss3:"av-boss4" };
const BOSS_ICON = { boss1:"☕", boss4:"⏱", boss2:"🍽️", boss3:"🗺️" };
E.g17 = (id, i, p) => {
  if (id === "boss1" && E.boss1) return E.boss1(id, i, p);
  if (typeof BOSSX !== "undefined" && BOSSX[id] && E.bossx) return E.bossx(id, i, p, BOSSX[id]());
  const B = C.plan.bosses.find(b => b.name === BOSS_OF[id]); if (!B) return E.__missing(id, i, p);
  const PH = C.boss_phase; let k = 0, stars = 0, first = 0, stage = 0; const said = [];
  const hp = () => '<div class="hp"><span>' + BOSS_ICON[id] + '</span><div class="bar boss"><i style="width:' + ((B.rounds.length - k) / B.rounds.length * 100) + '%"></i></div><b>' + (B.rounds.length - k) + '</b></div>';
  const run = () => {
    if (k >= B.rounds.length) return end();
    const r = B.rounds[k];
    if (r.stage !== stage){ stage = r.stage; const ph = PH[stage];
      shell(id, i, '<div class="arena st' + stage + '"><img class="bossav" src="img/' + BOSS_AV[id] + '.webp" alt=""><div class="banner2">' + (ph.banner || "⚔️") + '</div><div class="kicker light">' + tx("STAGE ", "ETAPA ") + stage + ' · ' + h(tE(ph.name)).toUpperCase() + '</div><p class="sub light">' + B.rounds.filter(x => x.stage === stage).length + tx(" rounds", " rondas") + (stage === 3 ? tx(" · timer on", " · con reloj") : "") + '</p>' + hp() + '<button class="cta" id="go3">' + tx("Fight", "A luchar") + '</button></div>', { p:k / B.rounds.length * 100 });
      sfx.win(); $("#go3").onclick = run; return; }
    shell(id, i, '<div class="arena mini st' + stage + '"><div class="row"><img class="bossav sm" src="img/' + BOSS_AV[id] + '.webp" alt=""><div style="flex:1"><div class="kicker light" style="text-align:left">' + h(PH[stage].tag) + ' · ' + (k + 1) + ' / ' + B.rounds.length + '</div>' + hp() + '</div><b class="light">⭐ ' + stars + '</b></div></div><div id="rh" class="stage boss"></div>', { p:k / B.rounds.length * 100 });
    playRound($("#rh"), r, { skin:"boss", timer:stage === 3 ? 15 : 0, first:stage < 3, onDone:(s, o) => { stars += s; if (s === 2) first++; said.push({ lat:o.say || o.answer, en:o.sayEn || o.en, clip:clipOf(o.say) || clipOf(o.answer) }); k++; run(); } });
  };
  const end = () => {
    const max = B.rounds.length * 2, rank = stars >= max * .8 ? B.ranks[0] : stars >= max * .5 ? B.ranks[1] : B.ranks[2];
    S.best[id] = Math.max(S.best[id] || 0, stars); save();
    endCard(id, i, { kicker:"🏆 " + tx("BOSS DEFEATED", "BOSS DERROTADO"), big:"⭐ " + stars + " / " + max, sub:rank, say:said.slice(-3), msg:"🏆 " + rank });
  };
  intro(id, i, "★ " + H(B.name), [[BOSS_ICON[id], h(T(B.arena))]].concat([1, 2, 3].map(s => [String(s), h(tE(PH[s].name)) + " · " + B.rounds.filter(x => x.stage === s).length + tx(" rounds", " rondas") + (s === 3 ? tx(", timed", ", con reloj") : "")])).concat([["🎙", tx("Every round ends with you saying it.", "Cada ronda termina contigo diciéndolo.")]]), tx("Enter the arena", "Entrar a la arena"), run,
    '<img class="bossav big" src="img/' + BOSS_AV[id] + '.webp" alt="">');
};
E.__missing = (id, i, p) => { shell(id, i, '<p class="sub">' + tx("Missing game data.", "Faltan datos del juego.") + '</p><button class="cta" id="dn">' + tx("Done", "Listo") + '</button>'); $("#dn").onclick = () => finishStep(id, i); };
