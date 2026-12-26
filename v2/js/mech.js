"use strict";
/* The 6 G2 mechanics (game 22) for Levels 2-4: trap, pairs, sprint, blink, chain, flip. Data: v87 HH73_DATA.games[lesson]. */

const M_ES = { "True":"Verdad", "Trap":"Trampa" };
function g2(id, p){ return (p && p.deck && C.g2[p.deck]) || C.g2[id]; }
const mean = c => es() ? (c.es || T(c.en)) : c.en;
function hearts(n){ return '<span class="hearts">' + "❤️".repeat(Math.max(0, n)) + "🤍".repeat(Math.max(0, 3 - n)) + '</span>'; }
function mechIntro(id, i, g, start){
  const M = C.g2mech[g.mech];
  intro(id, i, (g.icon || "🎮") + " " + H(g.name), (es() ? M.es_steps : M.steps).map((s, k) => [String(k + 1), h(s)]).concat([["🎙", tx("At the end: say the lines out loud.", "Al final: di las frases en voz alta.")]]), tx("Start", "Empezar"), start,
    '<p class="sub" style="text-align:left">' + h(es() ? M.es_how : M.how) + '</p>');
}
function mechEnd(id, i, g, score, max, cards){
  const say = shuffle(cards.filter(c => c.clip)).slice(0, 3).map(c => ({ lat:c.lat, en:mean(c), clip:c.clip }));
  S.best[id + ":g2"] = Math.max(S.best[id + ":g2"] || 0, score); save();
  endCard(id, i, { kicker:g.name, big:(g.icon || "⭐") + " " + score + (max ? " / " + max : ""), say, msg:praise() });
}
const head = (g, extra) => '<div class="ghead g2"><span>' + (g.icon || "🎮") + ' ' + H(g.name) + '</span>' + (extra || "") + '</div>';

/* TRUE OR TRAP */
E.g22trap = (id, i, p) => {
  const g = g2(id, p); const deck = shuffle(g.trap || []); let k = 0, life = 3, score = 0;
  const one = () => {
    if (k >= deck.length || life <= 0) return mechEnd(id, i, g, score, deck.length + deck.filter(c => !c.ok && c.fix).length, g.cards);
    const c = deck[k]; const timed = k >= Math.floor(deck.length * .6);
    shell(id, i, head(g, hearts(life) + '<b>' + (k + 1) + ' / ' + deck.length + '</b>') + '<div class="stage trap"><div class="card3"><div class="tr">' + H(c.lat) + '</div><div class="eq">=</div><div class="en big2">' + h(es() ? c.es : c.en) + '</div></div>' + (timed ? '<div class="timer"><i id="tm"></i></div>' : "") +
      (timed ? '<div class="timer"><i id="tm"></i></div>' : "") +
      '<div class="grid2"><button class="o4 c4" data-a="1">' + tx("True", "Verdad") + '</button><button class="o4 c3" data-a="0">' + tx("Trap", "Trampa") + '</button></div><div id="fbx"></div></div>', { p:k / deck.length * 100 });
    let done = false, t = null; const v = VIEW;
    const answer = a => { if (done) return; done = true; clearTimeout(t); const right = a === c.ok;
      if (right){ score++; sfx.ok(); } else { life--; sfx.no(); }
      $("#fbx").innerHTML = '<div class="fb ' + (right ? "good" : "oops") + '">' + (right ? praise() + " " : "") + (c.ok ? tx("True.", "Verdad.") : "🕵️ " + h(es() ? c.whyEs : c.why)) + '</div>';
      const cl = clipOf(c.lat); cl && c.ok && play(cl);
      if (!right) addRev({ lat:c.fix || c.lat, en:c.en, es:c.es, clip:clipOf(c.fix || c.lat) }, 0);
      /* a trap card with a fix: don't stop at "it's wrong", pick the right version, then say it */
      if (!c.ok && c.fix){ $$("[data-a]").forEach(b => b.disabled = true);
        const sw = t2 => t2.replace(/\bZe\b/, "@").replace(/\bZot\b/, "Ze").replace("@", "Zot").replace(/\bshelkha\b/, "#").replace(/\bshelakh\b/, "shelkha").replace("#", "shelakh");
        const opts = shuffle([...new Set([c.fix, c.lat, sw(c.fix)])]);
        $("#fbx").innerHTML += '<p class="q" style="font-size:17px;margin-top:8px">🛠️ ' + tx("Fix it: which one is right?", "Corrígelo: ¿cuál es la correcta?") + '</p><div class="col" style="gap:8px">' + opts.map((o, j) => '<button class="o4 ' + ["c1","c2","c3"][j] + '" data-fx="' + h(o) + '">' + H(o) + '</button>').join("") + '</div>';
        $$("[data-fx]").forEach(b => b.onclick = () => { if (b.disabled) return; $$("[data-fx]").forEach(x => x.disabled = true);
          const ok2 = b.dataset.fx === c.fix; ok2 ? (score++, sfx.ok()) : sfx.no(); $$("[data-fx]").forEach(x => { if (x.dataset.fx === c.fix) x.classList.add(ok2 ? "ok" : "glow"); });
          if (!ok2) addRev({ lat:c.fix, en:c.en, es:c.es, clip:clipOf(c.fix) }, 0);
          const fc = clipOf(c.fix); fc && play(fc);
          $("#fbx").insertAdjacentHTML("beforeend", '<div class="fb good">🗣️ ' + tx("Say it out loud: ", "Dilo en voz alta: ") + '<b>' + H(c.fix) + '</b></div><button class="cta" id="nx">' + tx("Next", "Siguiente") + '</button>');
          $("#nx").onclick = () => { if (VIEW === v){ k++; one(); } }; });
        return; }
      setTimeout(() => { if (VIEW === v){ k++; one(); } }, right ? 1300 : 2600); };
    $$("[data-a]").forEach(b => b.onclick = () => answer(b.dataset.a === "1"));
    if (timed && $("#tm")){ const bar = $("#tm"); bar.style.transition = "width 6s linear"; requestAnimationFrame(() => requestAnimationFrame(() => bar.style.width = "0%")); t = setTimeout(() => { if (VIEW === v && !done){ answer(null); } }, 6000); }
  };
  mechIntro(id, i, g, one);
};

/* PAIRS: three waves against the clock */
E.g22pairs = (id, i, p) => {
  const g = g2(id, p); const cards = g.cards.filter(c => c.lat && c.en); const waves = [shuffle(cards).slice(0, 5), shuffle(cards).slice(0, 5), shuffle(cards).slice(0, 6)]; const secs = [45, 35, 28];
  let w = 0, score = 0;
  const wave = () => {
    if (w >= waves.length) return mechEnd(id, i, g, score, waves.flat().length, cards);
    const set = waves[w]; let left = secs[w], selL = null, matched = 0; const v = VIEW;
    const L = shuffle(set.map((c, k) => k)), R = shuffle(set.map((c, k) => k));
    shell(id, i, head(g, '<b>' + tx("Wave ", "Oleada ") + (w + 1) + ' / 3</b><b id="clk">⏱ ' + left + '</b>') + '<div class="stage pairs"><div class="pcols"><div>' + L.map(k => '<button class="pc l" data-l="' + k + '">' + H(set[k].lat) + '</button>').join("") + '</div><div>' + R.map(k => '<button class="pc r" data-r="' + k + '">' + h(mean(set[k])) + '</button>').join("") + '</div></div></div>', { p:w / 3 * 100 });
    const tick = setInterval(() => { if (VIEW !== v){ clearInterval(tick); return; } left--; const c = $("#clk"); c && (c.textContent = "⏱ " + Math.max(0, left)); if (left <= 0){ clearInterval(tick); toast(tx("Time! Next wave.", "¡Tiempo! Siguiente oleada.")); w++; setTimeout(wave, 900); } }, 1000);
    $$("[data-l]").forEach(b => b.onclick = () => { if (b.classList.contains("ok")) return; $$("[data-l]").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); selL = +b.dataset.l; set[selL].clip && play(set[selL].clip); });
    $$("[data-r]").forEach(b => b.onclick = () => { if (selL == null || b.classList.contains("ok")) return; const r = +b.dataset.r;
      if (r === selL){ sfx.ok(); score++; matched++; b.classList.add("ok"); $('[data-l="' + selL + '"]').classList.add("ok"); selL = null; if (matched >= set.length){ clearInterval(tick); w++; setTimeout(wave, 700); } }
      else { sfx.no(); left = Math.max(0, left - 3); b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 400); } });
  };
  mechIntro(id, i, g, wave);
};

/* SPRINT: 12 right before the clock stops */
E.g22sprint = (id, i, p) => {
  const g = g2(id, p); const cards = g.cards.filter(c => c.lat && c.en); let left = 60, right = 0, streak = 0; const v = VIEW; let tick = null;
  const one = () => {
    if (right >= 12 || left <= 0){ clearInterval(tick); return mechEnd(id, i, g, right, 12, cards); }
    const c = cards[Math.floor(Math.random() * cards.length)]; const opts = shuffle([c].concat(shuffle(cards.filter(x => x.lat !== c.lat)).slice(0, 3)));
    shell(id, i, head(g, '<b>🎯 ' + right + ' / 12</b><b id="clk">⏱ ' + left + '</b>' + (streak >= 3 ? '<b>🔥 ' + streak + '</b>' : "")) + '<div class="stage sprint"><div class="pic">' + (c.emo || "") + '</div><div class="prompt big2">' + h(mean(c)) + '</div><div class="opts4">' + opts.map((x, k) => '<button class="o4 ' + OPT_COLORS[k] + '" data-o="' + h(x.lat) + '">' + H(x.lat) + '</button>').join("") + '</div></div>', { p:right / 12 * 100 });
    $$("[data-o]").forEach(b => b.onclick = () => { if (b.dataset.o === c.lat){ right++; streak++; sfx.ok(); c.clip && play(c.clip); b.classList.add("ok"); setTimeout(one, 350); } else { streak = 0; left = Math.max(0, left - 4); sfx.no(); b.classList.add("bad"); } });
  };
  mechIntro(id, i, g, () => { tick = setInterval(() => { if (VIEW !== v){ clearInterval(tick); return; } left--; const k = $("#clk"); k && (k.textContent = "⏱ " + Math.max(0, left)); if (left <= 0){ clearInterval(tick); one(); } }, 1000); one(); });
};

/* BLINK: a line flashes, tap what it meant */
E.g22blink = (id, i, p) => {
  const g = g2(id, p); const cards = g.cards.filter(c => c.lat && c.en); const deck = shuffle(cards).slice(0, 12); let k = 0, life = 3, score = 0;
  const one = () => {
    if (k >= deck.length || life <= 0) return mechEnd(id, i, g, score, deck.length, cards);
    const c = deck[k], ms = Math.max(800, 2400 - k * 140); const v = VIEW;
    const opts = shuffle([c].concat(shuffle(cards.filter(x => x.en !== c.en)).slice(0, 3)));
    shell(id, i, head(g, hearts(life) + '<b>' + (k + 1) + ' / ' + deck.length + '</b>') + '<div class="stage blink"><div class="flashcard" id="fc"><span class="kicker light">' + tx("GET READY", "PREPÁRATE") + '</span></div><div class="opts4" id="op" style="visibility:hidden">' + opts.map((x, j) => '<button class="o4 ' + OPT_COLORS[j] + '" data-o="' + h(x.en) + '">' + h(mean(x)) + '</button>').join("") + '</div><div id="fbx"></div></div>', { p:k / deck.length * 100 });
    setTimeout(() => { if (VIEW !== v) return; $("#fc").innerHTML = '<span class="tr light">' + H(c.lat) + '</span>';
      setTimeout(() => { if (VIEW !== v) return; $("#fc").innerHTML = '<span class="kicker light">' + tx("WHAT WAS IT?", "¿QUÉ ERA?") + '</span>'; $("#op").style.visibility = "visible"; }, ms); }, 700);
    let done = false;
    $$("[data-o]").forEach(b => b.onclick = () => { if (done) return; done = true; const ok = b.dataset.o === c.en;
      if (ok){ score++; sfx.ok(); b.classList.add("ok"); } else { life--; sfx.no(); b.classList.add("bad"); }
      $("#fc").innerHTML = '<span class="tr light">' + H(c.lat) + '</span>'; c.clip && play(c.clip);
      setTimeout(() => { if (VIEW === v){ k++; one(); } }, ok ? 1100 : 2000); });
  };
  mechIntro(id, i, g, one);
};

/* CHAIN: remember the order */
E.g22chain = (id, i, p) => {
  const g = g2(id, p); const items = g.chain || g.cards; let len = 2, life = 3, score = 0, rounds = 0;
  const one = () => {
    if (rounds >= 7 || life <= 0) return mechEnd(id, i, g, score, 7, g.cards);
    const seq = shuffle(items).slice(0, Math.min(len, items.length)); const pool = shuffle(seq.concat(shuffle(items.filter(x => !seq.includes(x))).slice(0, 2))); const v = VIEW; let got = 0;
    shell(id, i, head(g, hearts(life) + '<b>' + tx("Row of ", "Fila de ") + seq.length + '</b>') + '<div class="stage chain"><div class="row chainrow" id="cr">' + seq.map((x, j) => '<span class="ch">' + (j + 1) + '. ' + h(mean(x)) + '</span>').join("") + '</div><p class="sub light" id="cs">' + tx("Remember the order…", "Recuerda el orden…") + '</p><div class="tiles" id="tl" style="visibility:hidden">' + pool.map((x, j) => '<button class="tile" data-j="' + j + '">' + H(x.lat) + '</button>').join("") + '</div><div id="fbx"></div></div>', { p:rounds / 7 * 100 });
    setTimeout(() => { if (VIEW !== v) return; $("#cr").innerHTML = seq.map((x, j) => '<span class="ch q">' + (j + 1) + '</span>').join(""); $("#cs").textContent = tx("Tap the Hebrew in the same order", "Toca el hebreo en el mismo orden"); $("#tl").style.visibility = "visible"; }, 1600 + seq.length * 900);
    let over = false;
    $$("[data-j]").forEach(b => b.onclick = () => { if (over) return; const x = pool[+b.dataset.j];
      if (x === seq[got]){ sfx.ok(); b.classList.add("used"); const slots = $$(".ch.q"); slots[got].textContent = lat(x.lat); slots[got].classList.add("ok"); got++; const c = clipOf(x.lat); c && play(c);
        if (got >= seq.length){ over = true; score++; rounds++; len++; setTimeout(() => { if (VIEW === v) one(); }, 900); } }
      else { over = true; sfx.no(); life--; rounds++; b.classList.add("bad"); $("#fbx").innerHTML = '<div class="fb oops">' + seq.map(s => H(s.lat)).join(" → ") + '</div>'; setTimeout(() => { if (VIEW === v) one(); }, 2200); } });
  };
  mechIntro(id, i, g, one);
};

/* FLIP: change who it is about */
E.g22flip = (id, i, p) => {
  const g = g2(id, p); const F = g.flip; if (!F || !F.rounds) return E.__missing(id, i, p);
  const deck = F.rounds; let k = 0, life = 3, score = 0;
  const swaps = ans => { const W = ans.split(" "), out = new Set();
    W.forEach((w, j) => { const core = w.replace(/[.,!?]/g, ""), pn = w.slice(core.length); const set = F.sets.find(s => s.some(x => x.toLowerCase() === core.toLowerCase()));
      if (set) set.forEach(alt => { if (alt.toLowerCase() !== core.toLowerCase()){ const W2 = W.slice(); W2[j] = (j === 0 ? cap(alt) : alt) + pn; out.add(W2.join(" ")); } }); });
    return Array.from(out); };
  const one = () => {
    if (k >= deck.length || life <= 0) return mechEnd(id, i, g, score, deck.length + deck.filter(c => !c.ok && c.fix).length, g.cards);
    const r = deck[k], cue = C.cues[r.cue] || { en:r.cue, es:r.cue, g:"u" }; const v = VIEW;
    const opts = shuffle([r.ans].concat(shuffle(swaps(r.ans).filter(x => x !== r.ans && x !== r.src)).slice(0, 2), r.src !== r.ans ? [r.src] : []).slice(0, 4));
    const timed = k >= Math.floor(deck.length * .6);
    shell(id, i, head(g, hearts(life) + '<b>' + (k + 1) + ' / ' + deck.length + '</b>') + '<div class="stage flip"><div class="card3"><div class="tr">' + H(r.src) + '</div></div><div class="cue ' + gcls(cue.g === "pl" ? "m" : cue.g) + '">🔄 ' + h(Lo(cue)) + '</div>' + (timed ? '<div class="timer"><i id="tm"></i></div>' : "") +
      '<div class="col">' + opts.map((x, j) => '<button class="o4 wide ' + OPT_COLORS[j] + '" data-o="' + h(x) + '">' + H(x) + '</button>').join("") + '</div><div id="fbx"></div></div>', { p:k / deck.length * 100 });
    let done = false, t = null;
    const answer = x => { if (done) return; done = true; clearTimeout(t); const ok = x === r.ans; if (ok){ score++; sfx.ok(); } else { life--; sfx.no(); }
      $$("[data-o]").forEach(b => { if (b.dataset.o === r.ans) b.classList.add("ok"); else if (b.dataset.o === x) b.classList.add("bad"); });
      const c = clipOf(r.ans); c && play(c); setTimeout(() => { if (VIEW === v){ k++; one(); } }, ok ? 1200 : 2200); };
    $$("[data-o]").forEach(b => b.onclick = () => answer(b.dataset.o));
    if (timed && $("#tm")){ const bar = $("#tm"); bar.style.transition = "width 8s linear"; requestAnimationFrame(() => requestAnimationFrame(() => bar.style.width = "0%")); t = setTimeout(() => { if (VIEW === v && !done) answer(null); }, 8000); }
  };
  mechIntro(id, i, g, one);
};
