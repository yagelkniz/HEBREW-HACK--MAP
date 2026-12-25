"use strict";
/* Generic boss in the Boss 1 style: phases from data (build · rush · say), boss HP, streak, 3 hearts in the Rush,
   phase banners, misses go to Review. Used by Bosses 2–4. Content in BOSSX[id](). */
E.bossx = (id, i, p, D) => {
  const myView = VIEW; const alive = () => VIEW === myView;
  const PH = D.phases; const TOTAL = PH.reduce((a, f) => a + f.items.length, 0);
  let hp = TOTAL, stars = 0, max = 0, streak = 0, best = 0, hearts = 3; const missed = [];
  const head = (phase, k, n) => '<div class="arena mini b1"><div class="row"><img class="bossav sm" src="img/' + BOSS_AV[id] + '.webp" alt=""><div style="flex:1">' +
    '<div class="kicker light" style="text-align:left">' + phase + ' · ' + k + ' / ' + n + '</div>' +
    '<div class="hp"><span>' + (BOSS_ICON[id] || "★") + '</span><div class="bar boss"><i style="width:' + (hp / TOTAL * 100) + '%"></i></div><b>' + hp + '</b></div></div>' +
    '<div class="b1side"><b class="light">⭐ ' + stars + '</b>' + (streak >= 2 ? '<span class="streak">🔥 ×' + streak + '</span>' : "") + '</div></div></div>';
  const hit = s => { stars += s; max += 2; hp = Math.max(0, hp - 1); if (s === 2){ streak++; best = Math.max(best, streak); } else streak = 0; };
  const miss1 = item => { streak = 0; if (item) missed.push(item); };
  const prog = () => ({ p:(TOTAL - hp) / TOTAL * 100 });
  const banner = (f, n, go) => {
    shell(id, i, '<div class="arena b1ph"><img class="bossav" src="img/' + BOSS_AV[id] + '.webp" alt=""><div class="b1ico">' + f.icon + '</div><div class="kicker light">' + tx("PHASE ", "FASE ") + n + ' · ' + f.title + '</div><p class="sub light">' + f.line + '</p><button class="cta" id="go">' + tx("Go", "Vamos") + ' ➤</button></div>');
    sfx.pop(); $("#go").onclick = go;
  };
  const runPhase = (pi) => {
    if (pi >= PH.length) return end();
    const f = PH[pi];
    banner(f, pi + 1, () => (f.kind === "rush" ? rush : f.kind === "say" ? say : build)(f, 0, () => runPhase(pi + 1)));
  };
  /* build / chat: rounds through the scene engine */
  const build = (f, k, next) => {
    if (k >= f.items.length) return next();
    shell(id, i, head(f.title, k + 1, f.items.length) + '<div id="rh" class="stage boss"></div>', prog());
    playRound($("#rh"), f.items[k], { skin:"boss", timer:0, first:false, onDone:(s, o) => { hit(s); if (s < 2) miss1({ lat:o.say || o.answer, en:o.en, es:o.en, clip:clipOf(o.answer) }); build(f, k + 1, next); } });
  };
  /* rush: hear (or read, when there is no clip), pick the picture, timer + hearts */
  const rush = (f, k, next) => {
    if (k >= f.items.length) return next();
    const it = f.items[k], clip = it.clip || clipOf(it.lat), opts = shuffle([it.ok].concat(it.bad)); const SEC = clip ? 12 : 10; let done = false, tm = null;
    shell(id, i, head(f.title, k + 1, f.items.length) + '<div class="stage boss"><div class="row" style="justify-content:space-between"><span class="hearts">' + "❤️".repeat(hearts) + "🤍".repeat(3 - hearts) + '</span><span class="sub">⏱ ' + SEC + 's</span></div>' +
      '<div class="timer"><i id="tm"></i></div>' +
      (clip ? '<div class="row" style="justify-content:center;gap:12px;margin:6px 0"><button class="play big" id="pl">▶</button><p class="q" style="text-align:left">' + tx("What did you hear?", "¿Qué escuchaste?") + '</p></div>'
            : '<p class="q">' + tx("What does it mean?", "¿Qué significa?") + '</p><div class="tr" style="text-align:center;margin:4px 0 10px">' + H(it.lat) + '</div>') +
      '<div class="col" style="gap:10px">' + opts.map((x, j) => '<button class="o4 ' + OPT_COLORS[j % 4] + ' rushopt" data-o="' + h(x[0]) + '"><span class="re">' + x[0] + '</span><span class="rl">' + h(x[1]) + '</span></button>').join("") + '</div><div id="fbx"></div></div>', prog());
    const bar = $("#tm"); const go = () => { bar.style.transition = "width " + SEC + "s linear"; bar.style.width = "0%"; tm = setTimeout(() => finish(null), SEC * 1000); };
    if (clip){ $("#pl").onclick = () => play(clip); setTimeout(() => { if (!alive()) return; play(clip); requestAnimationFrame(() => requestAnimationFrame(go)); }, 300); }
    else requestAnimationFrame(() => requestAnimationFrame(go));
    const finish = pickd => {
      if (done || !alive()) return; done = true; clearTimeout(tm); $$("[data-o]").forEach(y => y.disabled = true);
      const right = pickd === it.ok[0];
      $$("[data-o]").forEach(y => { if (y.dataset.o === it.ok[0]) y.classList.add(right ? "ok" : "glow"); });
      if (right){ sfx.ok(); hit(2); $("#fbx").innerHTML = '<div class="fb good">' + H(it.lat) + ' = ' + h(it.en) + '</div>'; }
      else { sfx.no(); hearts = Math.max(0, hearts - 1); max += 2; streak = 0; miss1({ lat:it.lat, en:it.en, es:it.en, clip });
        $("#fbx").innerHTML = '<div class="fb oops">' + (pickd ? "" : tx("Too slow! ", "¡Muy lento! ")) + H(it.lat) + ' = ' + h(it.en) + '</div>'; clip && play(clip); }
      setTimeout(() => alive() && rush(f, k + 1, next), right ? 1300 : 2400);
    };
    $$("[data-o]").forEach(b => b.onclick = () => finish(b.dataset.o));
  };
  /* say: from memory, record, compare */
  const say = (f, k, next) => {
    if (k >= f.items.length) return next();
    const it = f.items[k], clip = it.clip || clipOf(it.lat); let mine2 = null;
    shell(id, i, head(f.title, k + 1, f.items.length) + '<div class="say"><div class="emo">' + it.emo + '</div><div class="en big2">' + h(it.en) + '</div><p class="askline">' + tx("🗣️ <b>How do you say this in Hebrew?</b><br>Say it out loud, then tap <b>Show me</b>.", "🗣️ <b>¿Cómo se dice en hebreo?</b><br>Dilo en voz alta y toca <b>Muéstramelo</b>.") + '</p>' +
      '<div class="row" style="justify-content:center;gap:10px"><button class="rec" id="rc">🎙️</button><span class="sub" id="rs" style="text-align:left">' + tx("Optional", "Opcional") + '</span></div><div id="rv"></div></div><button class="cta" id="sh">' + tx("Show me", "Muéstramelo") + '</button>', prog());
    recButton($("#rc"), $("#rs"), u => { mine2 = u; });
    $("#sh").onclick = () => {
      $("#rv").innerHTML = '<div class="tr">' + H(it.lat) + '</div>' + (mine2 ? '<div class="pair"><button class="ghost" id="pm2" style="flex:1">▶ Eilai</button><button class="ghost" id="py2" style="flex:1">▶ ' + tx("Me", "Yo") + '</button></div>' : "");
      clip && play(clip); if (mine2){ $("#pm2").onclick = () => play(clip); $("#py2").onclick = () => playUrl(mine2); }
      $("#sh").outerHTML = '<div class="pair"><button class="ghost" id="nt">' + tx("Not yet", "Todavía no") + '</button><button class="cta" id="gt">' + tx("Got it", "Lo tengo") + '</button></div>';
      $("#gt").onclick = () => { sfx.ok(); hit(2); say(f, k + 1, next); };
      $("#nt").onclick = () => { sfx.tap(); hit(1); miss1({ lat:it.lat, en:it.en, es:it.en, clip }); say(f, k + 1, next); };
    };
  };
  const B = C.plan.bosses.find(b => b.name === BOSS_OF[id]) || { ranks:["Legend", "Regular", "New in Town"] };
  const end = () => {
    missed.forEach(m => addRev(m, 0));
    const ratio = max ? stars / max : 0, rank = ratio >= .8 ? B.ranks[0] : ratio >= .5 ? B.ranks[1] : B.ranks[2];
    S.best[id] = Math.max(S.best[id] || 0, stars); save();
    if (ratio >= .6){ sfx.win(); confetti(); }
    endCard(id, i, { kicker:"🏆 " + tx("BOSS DEFEATED", "BOSS DERROTADO"), big:"⭐ " + stars + " / " + max,
      sub:rank + " · 🔥 " + tx("best streak ", "mejor racha ") + best + (missed.length ? " · " + missed.length + tx(" lines added to your Review", " frases a tu repaso") : ""), msg:"🏆 " + rank });
  };
  intro(id, i, "★ " + D.name, [[BOSS_ICON[id] || "★", D.arena]].concat(PH.map(f => [f.icon, '<b>' + f.title + '</b>: ' + f.line])), D.start, () => runPhase(0),
    '<img class="bossav big" src="img/' + BOSS_AV[id] + '.webp" alt="">');
};

/* ---------- content ---------- */
const BOSSX = {

  /* Level 4 · Out in Israel */
  boss3: () => {
    const f = G() === "f";
    const R = (prompt, answer, en, wrong, hint) => ({ stage:2, kind:"build", prompt, answer, en, wrong, hint });
    return {
      name:"THE GRAND TOUR", start:tx("Start the tour", "Empezar el recorrido"),
      arena:tx("One day across Israel with Noa and Yonatan: the shuk, a fitting room, the station, the beach, dinner. Four quick phases:", "Un día por Israel con Noa y Yonatan: el shuk, un probador, la estación, la playa, la cena. Cuatro fases rápidas:"),
      phases:[
        { kind:"build", icon:"🧺", title:tx("MORNING: SHUK & SHOPS", "MAÑANA: SHUK Y TIENDAS"), line:tx("Read the card. Build the Hebrew.", "Lee la tarjeta. Arma el hebreo."), items:[
          R("🧺 At the shuk. Ask the price of a kilo of oranges 🍊.", "Kama ole kilo tapuzim?", "How much is a kilo of oranges?", ["tapuzot", "ma"], "⚖️ Many oranges → tapuzim."),
          R("👕 The shirt is big on you. Say it.", "Ha-khultsa gdola alay.", "The shirt is big on me.", ["gadol", "li"], "🧍 On me → alay. / 👕 khultsa is a she-word → gdola."),
          R("🎫 At the station. Ask for a ticket to Tel Aviv.", "Efshar kartis le-Tel Aviv?", "Can I have a ticket to Tel Aviv?", ["be-Tel Aviv", "otobus"], "➡️ TO Tel Aviv → le-Tel Aviv.")] },
        { kind:"rush", icon:"⚡", title:tx("ON THE MOVE", "EN MOVIMIENTO"), line:tx("People talk fast. Tap what it means. You have 3 ❤️.", "La gente habla rápido. Toca lo que significa. Tienes 3 ❤️."), items:[
          { lat:"Tifni yamina.", en:tx("Turn right. (to a woman)", "Gira a la derecha. (a una mujer)"), ok:["➡️", tx("Turn right", "Gira a la derecha")], bad:[["⬅️", tx("Turn left", "Gira a la izquierda")], ["⬆️", tx("Go straight on", "Sigue derecho")]] },
          { lat:"Esrim dakot.", en:tx("Twenty minutes.", "Veinte minutos."), ok:["⏱️ 20", tx("20 minutes", "20 minutos")], bad:[["⏱️ 12", tx("12 minutes", "12 minutos")], ["⏱️ 2", tx("2 minutes", "2 minutos")]] },
          { lat:"Ze rakhok.", en:tx("It's far.", "Está lejos."), ok:["📍↔️", tx("It's far", "Está lejos")], bad:[["📍👣", tx("It's close", "Está cerca")], ["⬆️", tx("Straight on", "Derecho")]] },
          { lat:"Akhalti pitsa.", en:tx("I ate pizza.", "Comí pizza."), ok:["🙋🍕", tx("I ate pizza", "Comí pizza")], bad:[["👩🍕", tx("She ate pizza", "Ella comió pizza")], ["🍕❓", tx("Do you want pizza?", "¿Quieres pizza?")]] },
          { lat:"Ani holekh letayel.", en:tx("I'm going to hike.", "Voy a hacer senderismo."), ok:["🥾", tx("I'm going to hike", "Voy a caminar")], bad:[["🚗", tx("I'm going to drive", "Voy a manejar")], ["👋", tx("I'm going to visit", "Voy a visitar")]] }] },
        { kind:"build", icon:"🍽️", title:tx("DINNER", "LA CENA"), line:tx("They ask. Answer them.", "Te preguntan. Responde."), items:[
          R('Yonatan (the waiter): "Kama atem?" You + Noa 👫.', "Shulkhan le-shnayim, bevakasha.", "A table for two, please.", ["shney", "shtayim"], "👫 The two of you → le-shnayim."),
          R('Yonatan: "Ma ata mazmin / at mazmina?" You\'re vegetarian 🥗.', "Ani tsimkhoni / tsimkhonit. Salat, bevakasha.", "I'm vegetarian. A salad, please.", ["of", "bli"], "🙋 About you → tsimkhoni (man) / tsimkhonit (woman)."),
          R('Noa: "Eifo hayita / hayit etmol?" You were at the shuk 🧺.', "Hayiti ba-shuk!", "I was at the market!", ["haya", "be-shuk"], "🧺 THE market → ba-shuk.")] },
        { kind:"say", icon:"🎤", title:tx("GOOD NIGHT, ISRAEL", "BUENAS NOCHES, ISRAEL"), line:tx("Say these from memory. Record yourself if you want.", "Dilas de memoria. Grábate si quieres."), items:[
          { en:tx("It was fun! I went to the beach.", "¡Fue divertido! Fui a la playa."), lat:"Haya kef! Halakhti la-yam.", emo:"🎉🏖️" },
          { en:tx("Can I try it on?", "¿Me lo puedo probar?"), lat:"Efshar limdod?", emo:"👕🪞" },
          { en:tx("Turn left, and then straight on. (to a man)", "Gira a la izquierda y luego sigue derecho. (a un hombre)"), lat:"Tipne smola ve-az yashar.", emo:"⬅️⬆️" },
          { en:tx("Your turn: tell what YOU did yesterday, your way. (Example below.)", "Tu turno: cuenta qué hiciste TÚ ayer, a tu manera. (Ejemplo abajo.)"), lat:"Etmol hayiti ba-bayit ve-akhalti pitsa.", emo:"📅✨" }] }
      ]
    };
  },

  /* Level 3 · My People, My Week */
  boss2: () => {
    const f = G() === "f";
    const R = (prompt, answer, en, wrong, hint) => ({ stage:2, kind:"build", prompt, answer, en, wrong, hint });
    return {
      name:"THE BIG FRIDAY DINNER", start:tx("Sit down at the table", "Siéntate a la mesa"),
      arena:tx("Friday dinner with Noa's family. Yonatan is there too, and questions come from all sides of the table. Four quick phases:", "Cena del viernes con la familia de Noa. Yonatan también está, y llegan preguntas de todos lados de la mesa. Cuatro fases rápidas:"),
      phases:[
        { kind:"build", icon:"🍽️", title:tx("MEET THE FAMILY", "CONOCE A LA FAMILIA"), line:tx("Read the card. Build the Hebrew.", "Lee la tarjeta. Arma el hebreo."), items:[
          R("🍽️ Noa points at a woman 👩. Ask Noa: is this your mom?", "Zot ima shelakh?", "Is this your mom?", ["ze", "shelkha", "sheli"], "👩 ima is a she-word → zot. To Noa → shelakh."),
          R("🍽️ Tell the table: you have a brother 👦 and a sister 👧.", "Yesh li akh ve-akhot.", "I have a brother and a sister.", ["ein", "o", "akhayot"], "➕ Both → ve-."),
          R("🍽️ Noa's dad 👨 speaks Hebrew and he is cooking 🍳. Say it.", "Hu medaber ivrit ve-mevashel.", "He speaks Hebrew and is cooking.", ["mevashelet", "levashel"], "👨 Form: hu → mevashel.")] },
        { kind:"rush", icon:"⚡", title:tx("TABLE TALK", "CHARLA DE MESA"), line:tx("Everyone talks at once. Tap what it means. You have 3 ❤️.", "Todos hablan a la vez. Toca lo que significa. Tienes 3 ❤️."), items:[
          { lat:"Ani atsuva.", en:tx("I'm sad. (a woman)", "Estoy triste. (mujer)"), ok:["😢", tx("I'm sad", "Estoy triste")], bad:[["😄", tx("I'm happy", "Estoy feliz")], ["😴", tx("I'm tired", "Estoy cansada")]] },
          { lat:"Ha-agvaniyot yekarot.", en:tx("The tomatoes are expensive.", "Los tomates están caros."), ok:["🍅😬", tx("The tomatoes are expensive", "Los tomates están caros")], bad:[["🍅😮", tx("The tomatoes are cheap", "Los tomates están baratos")], ["🍊😬", tx("The oranges are expensive", "Las naranjas están caras")]] },
          { lat:"Noa ohevet lirkod.", en:tx("Noa loves to dance.", "A Noa le encanta bailar."), ok:["👩💃", tx("Noa loves to dance", "A Noa le encanta bailar")], bad:[["👩🎤", tx("Noa loves to sing", "A Noa le encanta cantar")], ["👨💃", tx("Yonatan loves to dance", "A Yonatan le encanta bailar")]] },
          { lat:"Ani ba-derekh.", en:tx("I'm on my way.", "Voy en camino."), ok:["🏃", tx("I'm on my way", "Voy en camino")], bad:[["🏠", tx("I'm at home", "Estoy en casa")], ["⏰", tx("I'm running late", "Llego tarde")]] },
          { lat:"Ze ha-telefon shela.", en:tx("This is her phone.", "Este es su teléfono (de ella)."), ok:["📱👩", tx("This is her phone", "Es el teléfono de ella")], bad:[["📱👨", tx("This is his phone", "Es el teléfono de él")], ["📱🙋", tx("This is my phone", "Es mi teléfono")]] }] },
        { kind:"build", icon:"💬", title:tx("QUESTIONS FROM ALL SIDES", "PREGUNTAS DE TODOS LADOS"), line:tx("They ask. Answer them.", "Te preguntan. Responde."), items:[
          R('Grandma: "Kama akhim yesh lekha / lakh?" You have two brothers 👦👦.', "Yesh li shney akhim.", "I have two brothers.", ["shtey", "akhayot", "ein"], "👦👦 akhim are he-words → shney."),
          R('Yonatan: "Ata ba / at ba\'a iti makhar?" 👎 No, because you work 💼.', "Lo, ki ani oved / ovedet makhar.", "No, because I'm working tomorrow.", ["aval", "az", "o"], "💼 Because → ki."),
          R('Noa: "Ma shlomkha / shlomekh?" You\'re happy 😄 and hungry 🍕.', "Ani sameakh / smekha ve-ra'ev / ve-re'eva!", "I'm happy and hungry!", ["ayef", "tsame"], "🍕 Hungry → ra'ev / re'eva.")] },
        { kind:"say", icon:"🎤", title:tx("GOOD NIGHT", "BUENAS NOCHES"), line:tx("Say these from memory. Record yourself if you want.", "Dilas de memoria. Grábate si quieres."), items:[
          { en:tx("I love to read and to dance.", "Me encanta leer y bailar."), lat:f ? "Ani ohevet likro ve-lirkod." : "Ani ohev likro ve-lirkod.", emo:"📖💃" },
          { en:tx("Come with me! (to Noa)", "¡Ven conmigo! (a Noa)"), lat:"Boi iti!", emo:"🤝" },
          { en:tx("Talk later! See you tomorrow!", "¡Hablamos! ¡Nos vemos mañana!"), lat:"Nidaber! Lehitraot makhar!", emo:"📞📅" },
          { en:tx("Your turn: tell the table about YOUR family, your way. (Example below.)", "Tu turno: cuéntale a la mesa sobre TU familia, a tu manera. (Ejemplo abajo.)"), lat:"Yesh li akh ve-akhot. Ha-horim sheli garim be-Tel Aviv.", emo:"👨‍👩‍👧‍👦✨" }] }
      ]
    };
  },
  /* Level 2 · Café Life */
  boss4: () => {
    const f = G() === "f";
    const R = (prompt, answer, en, wrong, hint) => ({ stage:2, kind:"build", prompt, answer, en, wrong, hint });
    return {
      name:"RUSH HOUR CAFÉ", start:tx("Start the rush", "Empezar"),
      arena:tx("Rush hour at Yonatan's café. Orders, prices, times and plans, all in Hebrew. Four quick phases:", "Hora pico en el café de Yonatan. Pedidos, precios, horas y planes, todo en hebreo. Cuatro fases rápidas:"),
      phases:[
        { kind:"build", icon:"🧾", title:tx("TAKE THE ORDER", "TOMA EL PEDIDO"), line:tx("Read the ticket. Build the Hebrew.", "Lee el ticket. Arma el hebreo."), items:[
          R("🧾 Noa wants two coffees ☕☕. Say it.", "Hi rotsa shney kafe.", "She wants two coffees.", ["hu", "shtayim", "rotse"], "👩 Noa → hi rotsa. Before a he-word → shney."),
          R("🧾 A man walks in. Ask him what he wants.", "Ma ata rotse?", "What do you want?", ["mi", "at", "rotsa"], "❓ What → ma. To a man → ata rotse."),
          R("🧾 Ask how much the big coffee ☕🐘 is.", "Kama ole ha-kafe ha-gadol?", "How much is the big coffee?", ["ma", "katan", "eifo"], "💰 Price → kama ole. THE big coffee → ha-kafe ha-gadol.")] },
        { kind:"rush", icon:"⚡", title:tx("RUSH!", "¡PRISA!"), line:tx("Customers talk fast. Tap what it means. You have 3 ❤️.", "Los clientes hablan rápido. Toca lo que significa. Tienes 3 ❤️."), items:[
          { lat:"Ze ole shmone shekel.", en:tx("It costs eight shekels.", "Cuesta ocho shekels."), ok:["🏷️ ₪8", tx("It costs 8 shekels", "Cuesta 8 shekels")], bad:[["🏷️ ₪6", tx("It costs 6 shekels", "Cuesta 6 shekels")], ["🏷️ ₪3", tx("It costs 3 shekels", "Cuesta 3 shekels")]] },
          { lat:"Ha-sha'a sheva va-khetsi.", en:tx("It's half past seven.", "Son las siete y media."), ok:["🕢 7:30", tx("It's 7:30", "Son las 7:30")], bad:[["🕖 7:00", tx("It's 7:00", "Son las 7:00")], ["🕣 8:30", tx("It's 8:30", "Son las 8:30")]] },
          { lat:"Ani holekh habayta.", en:tx("I'm going home.", "Me voy a casa."), ok:["➡️🏠", tx("I'm going home", "Me voy a casa")], bad:[["🏠", tx("I'm at home", "Estoy en casa")], ["☕", tx("I want coffee", "Quiero café")]] },
          { lat:"Zot ha-glida shelakh?", en:tx("Is this your ice cream? (to a woman)", "¿Es tu helado? (a una mujer)"), ok:["🍦❓👩", tx("Is this your ice cream? (to a woman)", "¿Es tu helado? (a una mujer)")], bad:[["🍦❓👨", tx("Is this your ice cream? (to a man)", "¿Es tu helado? (a un hombre)")], ["☕❓👩", tx("Is this your coffee? (to a woman)", "¿Es tu café? (a una mujer)")]] },
          { lat:"Hi gara be-Eilat.", en:tx("She lives in Eilat.", "Ella vive en Eilat."), ok:["👩🏖️", tx("She lives in Eilat", "Ella vive en Eilat")], bad:[["👨🏖️", tx("He lives in Eilat", "Él vive en Eilat")], ["👩💼", tx("She works in Eilat", "Ella trabaja en Eilat")]] }] },
        { kind:"build", icon:"💬", title:tx("CHAT WITH YONATAN", "CHARLA CON YONATAN"), line:tx("Yonatan asks. Answer him.", "Yonatan pregunta. Respóndele."), items:[
          R('Yonatan: "Ata ba / at ba\'a?" 👎 No, BECAUSE you work 💼.', "Lo, ki ani oved / ovedet.", "No, because I work.", ["aval", "o", "gam"], "💼 Because → ki."),
          R('Yonatan: "Le-an ata holekh / at holekhet?" You\'re going home 🏠.', "Ani holekh / holekhet habayta.", "I'm going home.", ["ba-bayit", "le-an", "holkhim"], "🏠 Going TO home → habayta."),
          R('Yonatan: "Kama kafe?" You want three ☕☕☕.', "Shalosh kafe, bevakasha.", "Three coffees, please.", ["shesh", "shtey", "sheva"], "🔢 3 → shalosh.")] },
        { kind:"say", icon:"🎤", title:tx("CLOSING TIME", "HORA DE CERRAR"), line:tx("Say 3 sentences from memory. Record yourself if you want.", "Di 3 frases de memoria. Grábate si quieres."), items:[
          { en:tx("Excuse me, what time is it?", "Perdón, ¿qué hora es?"), lat:"Slikha, ma ha-sha'a?", emo:"🙋⌚❓" },
          { en:tx("I live in Tel Aviv.", "Vivo en Tel Aviv."), lat:f ? "Ani gara be-Tel Aviv." : "Ani gar be-Tel Aviv.", emo:"🙋🏙️" },
          { en:tx("First coffee, then home.", "Primero café, después a casa."), lat:"Kodem kafe, az habayta.", emo:"☕➡️🏠" },
          { en:tx("Your turn: order something for YOU, your way. (Example below.)", "Tu turno: pide algo para TI, a tu manera. (Ejemplo abajo.)"), lat:(f ? "Efshar kafe gadol bli sukar, bevakasha." : "Efshar kafe gadol bli sukar, bevakasha."), emo:"🧾✨" }] }
      ]
    };
  }
};
