"use strict";
/* BOSS 1 · COUNTER RUSH — a shift at Yonatan's café in 5 short phases, each a different game.
   Level 1 material only. Boss HP goes down with every right answer; a streak counter; 3 hearts in the Rush;
   misses go to the daily Review. */
E.boss1 = (id, i, p) => {
  const myView = VIEW; const alive = () => VIEW === myView;
  const me = G(), oth = me === "f" ? "m" : "f";
  const rs = me === "f" ? "rotsa" : "rotse";
  const TOTAL = 16;
  let hp = TOTAL, stars = 0, max = 0, streak = 0, best = 0, hearts = 3; const missed = [];

  const head = (phase, k, n) => '<div class="arena mini b1"><div class="row"><img class="bossav sm" src="img/' + BOSS_AV[id] + '.webp" alt=""><div style="flex:1">' +
    '<div class="kicker light" style="text-align:left">' + phase + ' · ' + k + ' / ' + n + '</div>' +
    '<div class="hp"><span>☕</span><div class="bar boss"><i style="width:' + (hp / TOTAL * 100) + '%"></i></div><b>' + hp + '</b></div></div>' +
    '<div class="b1side"><b class="light">⭐ ' + stars + '</b>' + (streak >= 2 ? '<span class="streak">🔥 ×' + streak + '</span>' : "") + '</div></div></div>';
  const hit = (s) => { stars += s; max += 2; hp = Math.max(0, hp - 1); if (s === 2){ streak++; best = Math.max(best, streak); } else streak = 0; };
  const miss1 = (item) => { streak = 0; if (item) missed.push(item); };

  /* phase banner between phases */
  const banner = (ico, name, line, go) => {
    shell(id, i, '<div class="arena b1ph"><img class="bossav" src="img/' + BOSS_AV[id] + '.webp" alt=""><div class="b1ico">' + ico + '</div><div class="kicker light">' + name + '</div><p class="sub light">' + line + '</p><button class="cta" id="go">' + tx("Go", "Vamos") + ' ⚡</button></div>');
    sfx.pop(); $("#go").onclick = go;
  };

  /* ---------- Phase 1 · Who's who (listen and tap) ---------- */
  const WHO = { hu:["yonatan"], hi:["noa"], hem:["yonatan","ben"], hen:["noa","maya"], ata:["yonatan"], at:["noa"], atem:["ben","maya"], aten:["noa","maya"], ani:[], anachnu:["noa","ben"] };
  const FAM = { cam:["hu","hi","hem","hen"], call:["ata","at","atem","aten"], selfie:["ani","anachnu"] };
  const CUE = { cam:"📷 " + tx("Talking ABOUT", "Hablando DE"), call:"📱 " + tx("Talking TO", "Hablando A"), selfie:"🙋 " + tx("ME", "YO") };
  const tile = p => (PRON[p].mode === "selfie" ? '<span class="pp uni">🙋</span>' : "") + WHO[p].map(x => '<span class="pp ' + pColor(SP[x].g) + '">' + SP[x].e + '</span>').join("");
  const P1 = ["hen", "at", "anachnu"];
  const phase1 = k => {
    if (k >= P1.length) return banner("🧾", tx("PHASE 2 · TAKE THE ORDER", "FASE 2 · TOMA EL PEDIDO"), tx("Read the ticket. Build what the customer wants.", "Lee el ticket. Arma lo que quiere el cliente."), () => phase2(0));
    const ok = P1[k], f = PRON[ok].mode, opts = shuffle(FAM[f].slice()); let tries = 0;
    shell(id, i, head(tx("WHO'S WHO", "¿QUIÉN ES?"), k + 1, P1.length) + '<div class="stage boss"><div class="snapcue ' + (f === "cam" ? "about" : f === "call" ? "to" : "me") + '"><b>' + CUE[f] + '</b></div>' +
      '<div class="row" style="justify-content:center;gap:12px;margin:6px 0"><button class="play big" id="pl">▶</button><p class="q" style="text-align:left">' + tx("A customer walks in. Who is it?", "Entra un cliente. ¿Quién es?") + '</p></div>' +
      '<div class="snapgrid">' + opts.map((x, j) => '<button class="snapt ' + OPT_COLORS[j % 4] + '" data-o="' + x + '"><span class="ppl">' + tile(x) + '</span></button>').join("") + '</div><div id="fbx"></div></div>', { p:(TOTAL - hp) / TOTAL * 100 });
    const hear = () => play(PRON[ok].clip); $("#pl").onclick = hear; setTimeout(() => alive() && hear(), 300);
    $$("[data-o]").forEach(b => b.onclick = () => {
      if (b.disabled) return;
      if (b.dataset.o === ok){ sfx.ok(); $$("[data-o]").forEach(y => y.disabled = true); b.classList.add("ok"); hit(tries ? 1 : 2);
        $("#fbx").innerHTML = '<div class="fb good">' + PRON[ok].lat + ' = ' + h(Lo(PRON[ok])) + '</div>'; setTimeout(() => alive() && phase1(k + 1), 1200); }
      else { sfx.no(); tries++; b.disabled = true; b.classList.add("bad"); if (tries === 1) miss1({ lat:PRON[ok].lat, en:PRON[ok].en, es:PRON[ok].es, clip:PRON[ok].clip }); hear();
        $("#fbx").innerHTML = '<div class="fb oops">' + tx("One person or a group? A man or a woman?", "¿Una persona o un grupo? ¿Hombre o mujer?") + '</div>';
        if (tries >= 2) $$("[data-o]").forEach(y => { if (y.dataset.o === ok) y.classList.add("glow"); }); }
    });
  };

  /* ---------- Phase 2 · Take the order (build from the ticket) ---------- */
  const P2 = [
    { n:1, stage:2, kind:"build", prompt:"🧾 Noa · wants ☕ coffee 🔥 hot", answer:"Hi rotsa kafe kham.", en:"She wants hot coffee.", wrong:["hu", "rotse", "khama"], hint:"👩 Noa → hi rotsa. ☕ kafe is a he-word → kham." },
    { n:2, stage:2, kind:"build", prompt:"🧾 Yonatan · wants 🍦 ice cream 🐘 big", answer:"Hu rotse glida gdola.", en:"He wants a big ice cream.", wrong:["hi", "rotsa", "gadol"], hint:"👨 Yonatan → hu rotse. 🍦 glida is a she-word → gdola." },
    { n:3, stage:2, kind:"build", prompt:"🧾 You · want 🍕 pizza 👍 good", answer:"Ani rotse / rotsa pitsa tova.", en:"I want good pizza.", wrong:["ata", "tov", "at"], hint:"🙋 You → ani. 🍕 pitsa is a she-word → tova." }
  ];
  const phase2 = k => {
    if (k >= P2.length) return banner("⚡", tx("PHASE 3 · RUSH!", "FASE 3 · ¡PRISA!"), tx("Hear what the customer says, tap what it means. Fast! You have 3 ❤️.", "Escucha lo que dice el cliente y toca lo que significa. ¡Rápido! Tienes 3 ❤️."), () => phase3(0));
    shell(id, i, head(tx("TAKE THE ORDER", "TOMA EL PEDIDO"), k + 1, P2.length) + '<div id="rh" class="stage boss"></div>', { p:(TOTAL - hp) / TOTAL * 100 });
    playRound($("#rh"), P2[k], { skin:"boss", timer:0, first:false, onDone:(s, o) => { hit(s); if (s < 2) miss1({ lat:o.say || o.answer, en:o.en, es:o.en, clip:clipOf(o.answer) }); phase2(k + 1); } });
  };

  /* ---------- Phase 3 · Rush (listen, pick the picture, timer + hearts) ---------- */
  const P3 = [
    { clip:"hi-rotza-kafe.mp3", lat:"Hi rotsa kafe.", en:"She wants coffee.", ok:["👩 💭 ☕", tx("She wants coffee", "Ella quiere café")], bad:[["👨 💭 ☕", tx("He wants coffee", "Él quiere café")], ["👩 💭 🍵", tx("She wants tea", "Ella quiere té")]] },
    { clip:"hu-rotze-glida-gdola.mp3", lat:"Hu rotse glida gdola.", en:"He wants a big ice cream.", ok:["👨 🍦🐘", tx("He wants a big ice cream", "Él quiere un helado grande")], bad:[["👨 🍦🐜", tx("He wants a small ice cream", "Él quiere un helado pequeño")], ["👩 🍦🐘", tx("She wants a big ice cream", "Ella quiere un helado grande")]] },
    { clip:"lo-hi-rotza-mayim.mp3", lat:"Lo, hi rotsa mayim.", en:"No, she wants water.", ok:["👩 💭 💧", tx("No, she wants water", "No, ella quiere agua")], bad:[["👩 💭 ☕", tx("No, she wants coffee", "No, ella quiere café")], ["👨 💭 💧", tx("No, he wants water", "No, él quiere agua")]] },
    { clip:"ani-ohev-kafe-chazak.mp3", lat:"Ani ohev kafe khazak.", en:"I love strong coffee.", ok:["🙋 ❤️ ☕💪", tx("I love strong coffee", "Me encanta el café fuerte")], bad:[["🙋 💭 ☕💪", tx("I want strong coffee", "Quiero café fuerte")], ["👨 ❤️ ☕💪", tx("He loves strong coffee", "A él le encanta el café fuerte")]] },
    { clip:"ein-lekha-pitsa.mp3", lat:"Ein lekha pitsa.", en:"You don't have pizza.", ok:["📱👨 🚫🍕", tx("You (to a man) don't have pizza", "Tú (a un hombre) no tienes pizza")], bad:[["📱👨 🍕", tx("You (to a man) have pizza", "Tú (a un hombre) tienes pizza")], ["📷👨 🚫🍕", tx("He doesn't have pizza", "Él no tiene pizza")]] }
  ];
  const phase3 = k => {
    if (k >= P3.length) return banner("💬", tx("PHASE 4 · CHAT WITH NOA", "FASE 4 · CHARLA CON NOA"), tx("Noa asks. Your card tells you what to answer.", "Noa pregunta. Tu tarjeta te dice qué responder."), () => phase4(0));
    const it = P3[k], opts = shuffle([it.ok].concat(it.bad)); const SEC = 12; let done = false, t0 = Date.now(), tm = null;
    shell(id, i, head(tx("RUSH!", "¡PRISA!"), k + 1, P3.length) + '<div class="stage boss"><div class="row" style="justify-content:space-between"><span class="hearts">' + "❤️".repeat(hearts) + "🤍".repeat(3 - hearts) + '</span><span class="sub">⏱ ' + SEC + 's</span></div>' +
      '<div class="timer"><i id="tm"></i></div><div class="row" style="justify-content:center;gap:12px;margin:6px 0"><button class="play big" id="pl">▶</button><p class="q" style="text-align:left">' + tx("What did you hear?", "¿Qué escuchaste?") + '</p></div>' +
      '<div class="col" style="gap:10px">' + opts.map((x, j) => '<button class="o4 ' + OPT_COLORS[j % 4] + ' rushopt" data-o="' + h(x[0]) + '"><span class="re">' + x[0] + '</span><span class="rl">' + h(x[1]) + '</span></button>').join("") + '</div><div id="fbx"></div></div>', { p:(TOTAL - hp) / TOTAL * 100 });
    const bar = $("#tm"); const go = () => { bar.style.transition = "width " + SEC + "s linear"; bar.style.width = "0%"; t0 = Date.now(); tm = setTimeout(() => finish(null), SEC * 1000); };
    $("#pl").onclick = () => play(it.clip); setTimeout(() => { if (!alive()) return; play(it.clip); requestAnimationFrame(() => requestAnimationFrame(go)); }, 300);
    const finish = (pickd) => {
      if (done || !alive()) return; done = true; clearTimeout(tm); $$("[data-o]").forEach(y => y.disabled = true);
      const right = pickd === it.ok[0];
      $$("[data-o]").forEach(y => { if (y.dataset.o === it.ok[0]) y.classList.add(right ? "ok" : "glow"); });
      if (right){ sfx.ok(); hit(2); $("#fbx").innerHTML = '<div class="fb good">' + H(it.lat) + ' = ' + h(it.en) + '</div>'; }
      else { sfx.no(); hearts = Math.max(0, hearts - 1); max += 2; streak = 0; miss1({ lat:it.lat, en:it.en, es:it.en, clip:it.clip });
        $("#fbx").innerHTML = '<div class="fb oops">' + (pickd ? "" : tx("Too slow! ", "¡Muy lento! ")) + H(it.lat) + ' = ' + h(it.en) + '</div>'; play(it.clip); }
      setTimeout(() => alive() && phase3(k + 1), right ? 1300 : 2400);
    };
    $$("[data-o]").forEach(b => b.onclick = () => finish(b.dataset.o));
  };

  /* ---------- Phase 4 · Chat with Noa (your card dictates the answer) ---------- */
  const tsr = me === "f" ? "tsrikha" : "tsarikh";
  const P4 = [
    { q:(me === "f" ? "At rotsa lishon?" : "Ata rotse lishon?"), card:"👎 ❗ 📚", en:tx("No, I need to study.", "No, necesito estudiar."),
      rows:[["ken", "lo"], ["ani", me === "f" ? "at" : "ata"], [tsr, rs], ["lishon", "lilmod"]], ans:["lo", "ani", tsr, "lilmod"] },
    { q:(me === "f" ? "Yesh lakh kafe?" : "Yesh lekha kafe?"), card:"👍 ☕", en:tx("Yes, I have coffee.", "Sí, tengo café."),
      rows:[["ken", "lo"], ["yesh", "ein"], ["li", me === "f" ? "lakh" : "lekha", "la"], ["kafe", "te"]], ans:["ken", "yesh", "li", "kafe"] }
  ];
  const line = w => w.length ? cap(w[0]) + (w[0] === "ken" || w[0] === "lo" ? "," : "") + (w.length > 1 ? " " + w.slice(1).join(" ") : "") : "";
  const phase4 = k => {
    if (k >= P4.length) return banner("🎤", tx("PHASE 5 · CLOSING TIME", "FASE 5 · HORA DE CERRAR"), tx("Say 3 sentences from memory. Record yourself if you want.", "Di 3 frases de memoria. Grábate si quieres."), () => phase5(0));
    const it = P4[k]; let pick = it.rows.map(() => null), tries = 0;
    const draw = fb => {
      shell(id, i, head(tx("CHAT WITH NOA", "CHARLA CON NOA"), k + 1, P4.length) + '<div class="stage chatback"><div class="chat"><div class="msg"><span class="av she">👩🏻</span><div class="bub"><small>Noa</small>' + H(it.q) + '</div></div>' +
        '<div class="mycard"><small>' + tx("Your answer", "Tu respuesta") + '</small><div class="mc">' + it.card + '</div><div class="mce">' + h(it.en) + '</div></div>' +
        (pick.some(Boolean) ? '<div class="msg me"><div class="bub">' + H(line(pick.filter(Boolean))) + '</div></div>' : "") + '</div>' +
        it.rows.map((row, ri) => '<div class="tiles">' + shuffle(row.slice()).map(w => '<button class="tile' + (pick[ri] === w ? " in" : "") + '" data-r="' + ri + '" data-w="' + h(w) + '">' + H(w) + '</button>').join("") + '</div>').join("") +
        '<div id="fbx">' + (fb || "") + '</div><button class="cta" id="snd" ' + (pick.every(Boolean) ? "" : "disabled") + '>' + tx("Send", "Enviar") + ' ➤</button></div>', { p:(TOTAL - hp) / TOTAL * 100 });
      $$("[data-r]").forEach(b => b.onclick = () => { sfx.tap(); pick[+b.dataset.r] = b.dataset.w; draw(); });
      $("#snd").onclick = () => {
        if (pick.join(" ") === it.ans.join(" ")){ sfx.ok(); hit(tries ? 1 : 2);
          $("#fbx").innerHTML = '<div class="fb good">' + H(line(it.ans)) + '. = ' + h(it.en) + '</div>'; $("#snd").remove(); setTimeout(() => alive() && phase4(k + 1), 1500); }
        else { tries++; sfx.no(); if (tries === 1) miss1({ lat:line(it.ans) + ".", en:it.en, es:it.en, clip:"" });
          const w = it.ans.findIndex((x, j) => pick[j] !== x);
          draw('<div class="fb oops">' + [tx("Yes or no? Look at 👍 / 👎.", "¿Sí o no? Mira 👍 / 👎."), tx("Noa asks about YOU: answer with ani / li, not ata / lekha.", "Noa pregunta por TI: responde con ani / li, no ata / lekha."), tx("Look at your card again.", "Mira tu tarjeta otra vez."), tx("Look at your card again.", "Mira tu tarjeta otra vez.")][w] + '</div>'); }
      };
    };
    draw();
  };

  /* ---------- Phase 5 · Closing time (say it from memory, record, compare) ---------- */
  const P5 = [
    { en:tx("I want coffee.", "Quiero café."), lat:mine("Ani rotse kafe."), emo:"🙋💭☕" },
    { en:tx("He wants a big ice cream.", "Él quiere un helado grande."), lat:"Hu rotse glida gdola.", emo:"👨🍦🐘" },
    { en:tx("I can talk.", "Puedo hablar."), lat:mine("Ani yakhol ledaber."), emo:"🙋💪🗣️" }
  ].map(x => Object.assign(x, { clip:clipOf(x.lat) }));
  const phase5 = k => {
    if (k >= P5.length) return end();
    const it = P5[k]; let mine2 = null;
    shell(id, i, head(tx("CLOSING TIME", "HORA DE CERRAR"), k + 1, P5.length) + '<div class="say"><div class="emo">' + it.emo + '</div><div class="en big2">' + h(it.en) + '</div><p class="askline">' + tx("🗣️ <b>How do you say this in Hebrew?</b><br>Say it out loud, then tap <b>Show me</b>.", "🗣️ <b>¿Cómo se dice en hebreo?</b><br>Dilo en voz alta y toca <b>Muéstramelo</b>.") + '</p>' +
      '<div class="row" style="justify-content:center;gap:10px"><button class="rec" id="rc">🎙️</button><span class="sub" id="rs" style="text-align:left">' + tx("Optional", "Opcional") + '</span></div><div id="rv"></div></div><button class="cta" id="sh">' + tx("Show me", "Muéstramelo") + '</button>', { p:(TOTAL - hp) / TOTAL * 100 });
    recButton($("#rc"), $("#rs"), u => { mine2 = u; });
    $("#sh").onclick = () => {
      $("#rv").innerHTML = '<div class="tr">' + H(it.lat) + '</div>' + (mine2 ? '<div class="pair"><button class="ghost" id="pm2" style="flex:1">▶ Eilai</button><button class="ghost" id="py2" style="flex:1">▶ ' + tx("Me", "Yo") + '</button></div>' : "");
      it.clip && play(it.clip); if (mine2){ $("#pm2").onclick = () => play(it.clip); $("#py2").onclick = () => playUrl(mine2); }
      $("#sh").outerHTML = '<div class="pair"><button class="ghost" id="nt">' + tx("Not yet", "Todavía no") + '</button><button class="cta" id="gt">' + tx("Got it", "Lo tengo") + '</button></div>';
      $("#gt").onclick = () => { sfx.ok(); hit(2); phase5(k + 1); };
      $("#nt").onclick = () => { sfx.tap(); hit(1); miss1({ lat:it.lat, en:it.en, es:it.en, clip:it.clip }); phase5(k + 1); };
    };
  };

  /* ---------- the end ---------- */
  const end = () => {
    missed.forEach(m => addRev(m, 0));
    const ratio = max ? stars / max : 0, rank = ratio >= .8 ? B.ranks[0] : ratio >= .5 ? B.ranks[1] : B.ranks[2];
    S.best[id] = Math.max(S.best[id] || 0, stars); save();
    if (ratio >= .6){ sfx.win(); confetti(); }
    endCard(id, i, { kicker:"🏆 " + tx("SHIFT DONE · BOSS DEFEATED", "TURNO TERMINADO · BOSS DERROTADO"), big:"⭐ " + stars + " / " + max,
      sub:rank + " · 🔥 " + tx("best streak ", "mejor racha ") + best + (missed.length ? " · " + missed.length + tx(" lines added to your Review", " frases a tu repaso") : ""), msg:"🏆 " + rank });
  };

  const B = C.plan.bosses.find(b => b.name === BOSS_OF[id]);
  intro(id, i, "★ COUNTER RUSH", [
    ["☕", tx("Your shift at Yonatan's café. Five quick phases:", "Tu turno en el café de Yonatan. Cinco fases rápidas:")],
    ["🚪", tx("<b>Who's who</b>: hear a word, tap the customer", "<b>¿Quién es?</b>: escucha y toca al cliente")],
    ["🧾", tx("<b>Take the order</b>: build it from the ticket", "<b>Toma el pedido</b>: ármalo con el ticket")],
    ["⚡", tx("<b>Rush!</b>: hear it, tap the picture, fast, 3 ❤️", "<b>¡Prisa!</b>: escucha, toca la imagen, rápido, 3 ❤️")],
    ["💬", tx("<b>Chat with Noa</b>: your card tells you the answer", "<b>Charla con Noa</b>: tu tarjeta te dice la respuesta")],
    ["🎤", tx("<b>Closing time</b>: say it from memory", "<b>Hora de cerrar</b>: dilo de memoria")]
  ], tx("Start the shift", "Empezar el turno"), () => banner("🚪", tx("PHASE 1 · WHO'S WHO", "FASE 1 · ¿QUIÉN ES?"), tx("Customers walk in. Hear the word, tap who it is.", "Entran clientes. Escucha la palabra y toca quién es."), () => phase1(0)),
    '<img class="bossav big" src="img/' + BOSS_AV[id] + '.webp" alt="">');
};
