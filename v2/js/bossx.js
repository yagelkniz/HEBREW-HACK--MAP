"use strict";
/* Generic boss in the Boss 1 style: phases from data (build · rush · say), boss HP, streak, 3 hearts in the Rush,
   phase banners, misses go to Review. Used by Bosses 2–4. Content in BOSSX[id](). */
E.bossx = (id, i, p, D) => {
  const myView = VIEW; const alive = () => VIEW === myView;
  const PH = D.phases; const TOTAL = PH.reduce((a, f) => a + f.items.length, 0);
  let hp = TOTAL, stars = 0, max = 0, streak = 0, best = 0, hearts = 3; const missed = [];
  const head = (phase, k, n) => '<div class="arena mini b1"><div class="row"><img class="bossav sm" src="img/' + BOSS_AV[id] + '.webp" alt=""><div style="flex:1">' +
    '<div class="kicker light" style="text-align:left">' + phase + ' · ' + k + ' / ' + n + '</div>' +
    '<div class="hp"><span>' + (BOSS_ICON[id] || "★") + '</span><div class="bar boss"><i style="width:' + (hp / TOTAL * 100) + '%"></i></div><b>' + (D.clock ? '<span class="bclock">🕗 ' + clockAt() + '</span>' : hp) + '</b></div></div>' +
    '<div class="b1side"><b class="light">⭐ ' + stars + '</b>' + (streak >= 2 ? '<span class="streak">🔥 ×' + streak + '</span>' : "") + '</div></div></div>';
  /* story clock (optional): D.clock = [from, to]; it moves with your progress */
  const mins = t => { const [a, b] = t.split(":").map(Number); return a * 60 + b; };
  const clockAt = () => { const [a, b] = D.clock.map(mins), m = Math.round(a + (b - a) * (TOTAL - hp) / TOTAL); return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  const hit = s => { stars += s; max += 2; hp = Math.max(0, hp - 1); if (s === 2){ streak++; best = Math.max(best, streak); } else streak = 0; };
  const miss1 = item => { streak = 0; if (item) missed.push(item); };
  const prog = () => ({ p:(TOTAL - hp) / TOTAL * 100 });
  const banner = (f, n, go) => {
    shell(id, i, '<div class="arena b1ph"><img class="bossav" src="img/' + BOSS_AV[id] + '.webp" alt=""><div class="b1ico">' + f.icon + '</div><div class="kicker light">' + tx("PHASE ", "FASE ") + n + ' · ' + f.title + '</div>' + (f.time ? '<div class="bstime">🕗 ' + f.time + '</div>' : "") + (f.scene ? '<div class="bscene">' + f.scene + '</div>' : "") + '<p class="sub light">' + f.line + '</p><button class="cta" id="go">' + tx("Go", "Vamos") + ' ➤</button></div>');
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
    const it = f.items[k], clip = it.clip || charClip(it.lat, /Noa/.test(it.who || "") ? "Noa" : /Yonatan/.test(it.who || "") ? "Yonatan" : "") || clipOf(it.lat), opts = shuffle([it.ok].concat(it.bad)); const SEC = clip ? 12 : 10; let done = false, tm = null;
    shell(id, i, head(f.title, k + 1, f.items.length) + '<div class="stage boss"><div class="row" style="justify-content:space-between"><span class="hearts">' + "❤️".repeat(hearts) + "🤍".repeat(3 - hearts) + '</span><span class="sub">⏱ ' + SEC + 's</span></div>' +
      '<div class="timer"><i id="tm"></i></div>' + (it.who ? '<div class="rwho">' + it.who + '</div>' : "") +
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
    const RK = D.ranks || B.ranks, ratio = max ? stars / max : 0, rank = ratio >= .8 ? RK[0] : ratio >= .5 ? RK[1] : RK[2];
    S.best[id] = Math.max(S.best[id] || 0, stars); save();
    if (ratio >= .6){ sfx.win(); confetti(); }
    endCard(id, i, { kicker:"🏆 " + tx("BOSS DEFEATED", "BOSS DERROTADO"), big:"⭐ " + stars + " / " + max,
      sub:rank + " · 🔥 " + tx("best streak ", "mejor racha ") + best + (missed.length ? " · " + missed.length + tx(" lines added to your Review", " frases a tu repaso") : ""), msg:"🏆 " + rank, note:D.outro || "" });
  };
  intro(id, i, "★ " + D.name, [[BOSS_ICON[id] || "★", D.arena]].concat(PH.map(f => [f.icon, '<b>' + f.title + '</b>: ' + f.line])), D.start, () => runPhase(0),
    '<img class="bossav big" src="img/' + BOSS_AV[id] + '.webp" alt="">');
};

/* ---------- content ---------- */
const BOSSX = {

  /* Level 4 · Out in Israel: one day trip to Tel Aviv, then you tell Yonatan about it (past tense). 08:00 → 21:00 */
  boss3: () => {
    const f = G() === "f";
    const R = (prompt, answer, en, wrong, hint) => ({ stage:2, kind:"build", prompt, answer, en, wrong, hint });
    return {
      name:"THE GRAND TOUR", start:tx("Start the day", "Empezar el día"), clock:["08:00", "21:00"],
      arena:tx("Saturday, 08:00. A day trip to Tel Aviv: the train, a shop, lunch. Tonight Yonatan will want to hear all about it. One day, four quick phases:", "Sábado, 08:00. Un día en Tel Aviv: el tren, una tienda, el almuerzo. Esta noche Yonatan querrá saberlo todo. Un día, cuatro fases rápidas:"),
      ranks:[tx("Local legend 🗺️", "Leyenda local 🗺️"), tx("Real traveler", "Viajero de verdad"), tx("Still a tourist (that's fine!)", "Todavía turista (¡está bien!)")],
      outro:tx("🌙 21:00. Train, shirt, lunch, a call with Yonatan: a whole day in Hebrew.", "🌙 21:00. Tren, camisa, almuerzo, una llamada con Yonatan: un día entero en hebreo."),
      phases:[
        { kind:"build", icon:"🚉", time:"08:00", title:tx("THE STATION", "LA ESTACIÓN"),
          scene:tx("You're at the ticket window. The clerk is waiting.", "Estás en la ventanilla. El empleado te espera."),
          line:tx("Get your ticket. Build the Hebrew.", "Consigue tu boleto. Arma el hebreo."), items:[
          R("🎫 Ask for a ticket to Tel Aviv.", "Efshar kartis le-Tel Aviv?", "Can I have a ticket to Tel Aviv?", ["monit", "be-", "eifo"], "🎫 Ticket → kartis. TO Tel Aviv → le-Tel Aviv."),
          R('Clerk: "Otobus o rakevet?" You want the train 🚆.', "Rakevet, bevakasha.", "The train, please.", ["otobus", "o", "monit"], "🚆 Train → rakevet."),
          R("⏱ Ask how long it takes.", "Kama zman ze lokeakh?", "How long does it take?", ["ole", "matai", "eifo"], "⏱ How long → kama zman ze lokeakh.")] },
        { kind:"rush", icon:"⚡", time:"09:00", title:tx("ON THE MOVE", "EN MOVIMIENTO"),
          scene:tx("Announcements, a busy street, a shop, a restaurant. Hebrew from every side.", "Anuncios, una calle llena, una tienda, un restaurante. Hebreo por todos lados."),
          line:tx("Listen. Tap what it means. You have 3 ❤️.", "Escucha. Toca lo que significa. Tienes 3 ❤️."), items:[
          { who:tx("📢 Station announcement", "📢 Anuncio de la estación"), lat:"Ha-rakevet be-shmone.", en:tx("The train is at eight.", "El tren sale a las ocho."), ok:["🚆🕗", tx("The train is at eight", "El tren sale a las ocho")], bad:[["🚌🕗", tx("The bus is at eight", "El autobús sale a las ocho")], ["🚆🕖", tx("The train is at seven", "El tren sale a las siete")]] },
          { who:tx("🚆 The clerk", "🚆 El empleado"), lat:"Esrim dakot.", en:tx("Twenty minutes.", "Veinte minutos."), ok:["⏱ 20", tx("Twenty minutes", "Veinte minutos")], bad:[["⏱ 10", tx("Ten minutes", "Diez minutos")], ["⏱ 15", tx("Fifteen minutes", "Quince minutos")]] },
          { who:tx("🚶 A woman, to a man on the street", "🚶 Una mujer, a un hombre en la calle"), lat:"Tipne smola ve-az yashar.", en:tx("Turn left, and then straight on.", "Gira a la izquierda y luego sigue derecho."), ok:["⬅️⬆️", tx("Turn left, then straight on", "Izquierda, luego derecho")], bad:[["➡️⬆️", tx("Turn right, then straight on", "Derecha, luego derecho")], ["⬅️", tx("Turn left", "Gira a la izquierda")]] },
          { who:tx("👕 The shop assistant", "👕 La vendedora"), lat:"Ze ole eser shekel.", en:tx("It costs ten shekels.", "Cuesta diez shekels."), ok:["🏷️ ₪10", tx("It costs 10 shekels", "Cuesta 10 shekels")], bad:[["🏷️ ₪3", tx("It costs 3 shekels", "Cuesta 3 shekels")], ["🏷️ ₪20", tx("It costs 20 shekels", "Cuesta 20 shekels")]] },
          { who:tx("🍽️ The waitress", "🍽️ La mesera"), lat:"Hine ha-tafrit.", en:tx("Here's the menu.", "Aquí está el menú."), ok:["📋", tx("Here's the menu", "Aquí está el menú")], bad:[["🧾", tx("Here's the bill", "Aquí está la cuenta")], ["☕", tx("Here's the coffee", "Aquí está el café")]] }] },
        { kind:"build", icon:"👕", time:"13:00", title:tx("SHOP & LUNCH", "TIENDA Y ALMUERZO"),
          scene:tx("A shop on Dizengoff, then lunch. People ask you things. Listen first, the words are hidden.", "Una tienda en Dizengoff y luego el almuerzo. Te preguntan cosas. Primero escucha: las palabras están ocultas."),
          line:tx("Listen, then answer.", "Escucha y luego responde."), items:[
          R('🔊 Shop assistant: "Ma ata rotse / at rotsa limdod?" You want to try a shirt 👕.', "Ani rotse / rotsa limdod khultsa.", "I want to try on a shirt.", ["simla", "mikhnasayim", "kova"], "👕 Shirt → khultsa."),
          R("👕🐘 The shirt is too big on you. Ask: is there a smaller size?", "Yesh mida yoter ktana?", "Is there a smaller size?", ["gdola", "ein", "katan"], "🐜 Smaller → yoter ktana. Mida is a she-word → ktana."),
          R('🔊 Waitress: "Ma ata mazmin / at mazmina?" You\'re vegetarian 🥗.', "Ani tsimkhoni / tsimkhonit, ani mazmin / mazmina salat.", "I'm vegetarian, I'm ordering a salad.", ["kafe", "meltsar", "od"], "🥗 Vegetarian → tsimkhoni / tsimkhonit.")] },
        { kind:"say", icon:"📞", time:"21:00", title:tx("THE CALL", "LA LLAMADA"),
          scene:tx("Back home, your phone rings. Yonatan: “Eikh haya?” Tell him about your day.", "Ya en casa, suena tu teléfono. Yonatan: “Eikh haya?” Cuéntale tu día."),
          line:tx("Now it's the past: say it from memory. Record yourself if you want.", "Ahora en pasado: dilo de memoria. Grábate si quieres."), items:[
          { en:tx("I was in Tel Aviv! It was fun!", "¡Estuve en Tel Aviv! ¡Fue divertido!"), lat:"Hayiti be-Tel Aviv! Haya kef!", emo:"🏙️🎉" },
          { en:tx("I went by train and bought a shirt.", "Fui en tren y compré una camisa."), lat:"Nasati ba-rakevet ve-kaniti khultsa.", emo:"🚆👕" },
          { en:tx("I ate a salad and drank coffee.", "Comí una ensalada y tomé café."), lat:"Akhalti salat ve-shatiti kafe.", emo:"🥗☕" },
          { en:tx("Your turn: tell Yonatan what YOU did yesterday, your way. (Example below.)", "Tu turno: cuéntale a Yonatan qué hiciste TÚ ayer, a tu manera. (Ejemplo abajo.)"), lat:"Etmol hayiti ba-bayit ve-akhalti pitsa.", emo:"📅✨" }] }
      ]
    };
  },

  /* Level 3 · My People, My Week: one Friday, from Noa's call to good night at her family's table. 17:00 → 22:30 */
  boss2: () => {
    const f = G() === "f";
    const R = (prompt, answer, en, wrong, hint) => ({ stage:2, kind:"build", prompt, answer, en, wrong, hint });
    return {
      name:"THE BIG FRIDAY DINNER", start:tx("Answer the phone", "Contestar el teléfono"), clock:["17:00", "22:30"],
      arena:tx("Friday, 17:00. Your phone rings: it's Noa. Tonight, dinner with her whole family. One evening, four quick phases:", "Viernes, 17:00. Suena tu teléfono: es Noa. Esta noche, cena con toda su familia. Una noche, cuatro fases rápidas:"),
      ranks:[tx("Guest of honor 🍽️", "Invitado de honor 🍽️"), tx("Part of the family", "Ya eres de la familia"), tx("Still the new guest (that's fine!)", "Todavía el invitado nuevo (¡está bien!)")],
      outro:tx("🌙 22:30. Noa's grandma packs you leftovers. Next Friday, same table?", "🌙 22:30. La abuela de Noa te da comida para llevar. ¿El próximo viernes, la misma mesa?"),
      phases:[
        { kind:"build", icon:"📞", time:"17:00", title:tx("THE CALL", "LA LLAMADA"),
          scene:tx("Your phone buzzes. Noa: “Halo?”", "Tu teléfono vibra. Noa: “Halo?”"),
          line:tx("Noa asks. Build your answer.", "Noa pregunta. Arma tu respuesta."), items:[
          R('Noa: "Halo? Ata panuy / At pnuya hayom?" 👍 Yes! Ask her where you meet 📍.', "Ken! Eifo nipagesh?", "Yes! Where shall we meet?", ["matai", "mi", "le-an"], "📍 Where → eifo."),
          R('Noa: "Ba-bayit sheli, be-sheva." 👍 Great! See you at seven 🕖.', "Sababa! Lehitraot be-sheva!", "Great! See you at seven!", ["be-shmone", "makhar", "nidaber"], "🕖 At seven → be-sheva."),
          R('Noa: "Ve-Yonatan?" 🤝 He is coming with you.', "Yonatan ba iti!", "Yonatan is coming with me!", ["itkha", "ito", "ba'a"], "🤝 With ME → iti.")] },
        { kind:"rush", icon:"⚡", time:"18:00", title:tx("THE SHUK", "EL SHUK"),
          scene:tx("On the way you stop at the shuk to buy something for the table. Sellers shout from every side.", "De camino paras en el shuk a comprar algo para la mesa. Los vendedores gritan por todos lados."),
          line:tx("Listen. Tap what it means. You have 3 ❤️.", "Escucha. Toca lo que significa. Tienes 3 ❤️."), items:[
          { who:tx("🍅 A seller", "🍅 Un vendedor"), lat:"Ha-agvaniyot eser shekel.", en:tx("The tomatoes are ten shekels.", "Los tomates cuestan diez shekels."), ok:["🍅 ₪10", tx("The tomatoes are 10 shekels", "Los tomates, 10 shekels")], bad:[["🍅 ₪3", tx("The tomatoes are 3 shekels", "Los tomates, 3 shekels")], ["🍊 ₪10", tx("The oranges are 10 shekels", "Las naranjas, 10 shekels")]] },
          { who:tx("🍊 Another seller", "🍊 Otro vendedor"), lat:"Ha-tapuzim zolim!", en:tx("The oranges are cheap!", "¡Las naranjas están baratas!"), ok:["🍊😮", tx("The oranges are cheap!", "¡Las naranjas están baratas!")], bad:[["🍊😬", tx("The oranges are expensive!", "¡Las naranjas están caras!")], ["🍅😮", tx("The tomatoes are cheap!", "¡Los tomates están baratos!")]] },
          { who:tx("🍅 The seller", "🍅 El vendedor"), lat:"Kama kilo?", en:tx("How many kilos?", "¿Cuántos kilos?"), ok:["⚖️❓", tx("How many kilos?", "¿Cuántos kilos?")], bad:[["💰❓", tx("How much is it?", "¿Cuánto cuesta?")], ["📍❓", tx("Where?", "¿Dónde?")]] },
          { who:tx("📱 Yonatan, voice message", "📱 Yonatan, mensaje de voz"), lat:"Ani ba-derekh.", en:tx("I'm on my way.", "Voy en camino."), ok:["🏃", tx("I'm on my way", "Voy en camino")], bad:[["🏠", tx("I'm at home", "Estoy en casa")], ["⏰", tx("I'm running late", "Llego tarde")]] },
          { who:tx("🥵 Yonatan, arriving", "🥵 Yonatan, al llegar"), lat:"Kham li!", en:tx("I'm hot!", "¡Tengo calor!"), ok:["🥵", tx("I'm hot!", "¡Tengo calor!")], bad:[["🥶", tx("I'm cold!", "¡Tengo frío!")], ["😴", tx("I'm tired!", "¡Estoy cansado!")]] }] },
        { kind:"build", icon:"🍽️", time:"19:00", title:tx("AT THE TABLE", "EN LA MESA"),
          scene:tx("Noa's whole family is at the table, and the questions start. Listen first, the words are hidden.", "Toda la familia de Noa está en la mesa y empiezan las preguntas. Primero escucha: las palabras están ocultas."),
          line:tx("They ask. Answer them.", "Te preguntan. Responde."), items:[
          R('🔊 Noa\'s grandma: "Kama akhim yesh lekha / lakh?" You have one brother 👦 and two sisters 👧👧.', "Yesh li akh ve-shtey akhayot.", "I have a brother and two sisters.", ["shney", "akhim", "ein"], "👧👧 akhayot are she-words → shtey."),
          R('🔊 Noa\'s dad, at the stove 🍝: "Ata ra\'ev / At re\'eva?" 👍 Yes, hungry and thirsty!', "Ken, ani ra'ev / re'eva ve-tsame / ve-tsme'a!", "Yes, I'm hungry and thirsty!", ["ayef", "sameakh", "o"], "🥤 Thirsty → tsame / tsme'a."),
          R('🔊 Yonatan holds up a phone 📱: "Ze ha-telefon shelkha / shelakh?" 👎 No, it\'s Noa\'s 👩.', "Lo, ze ha-telefon shela.", "No, it's her phone.", ["shelo", "sheli", "zot"], "👩 Hers → shela.")] },
        { kind:"say", icon:"🎤", time:"22:00", title:tx("GOOD NIGHT", "BUENAS NOCHES"),
          scene:tx("The table is full of plates and laughter. Time to say good night.", "La mesa está llena de platos y risas. Hora de despedirse."),
          line:tx("Say these from memory. Record yourself if you want.", "Dilas de memoria. Grábate si quieres."), items:[
          { en:tx("I love to read and to dance.", "Me encanta leer y bailar."), lat:f ? "Ani ohevet likro ve-lirkod." : "Ani ohev likro ve-lirkod.", emo:"📖💃" },
          { en:tx("Let's meet tomorrow? (to Yonatan)", "¿Nos vemos mañana? (a Yonatan)"), lat:"Bo nipagesh makhar?", emo:"🤝📅" },
          { en:tx("Talk tomorrow! Bye!", "¡Hablamos mañana! ¡Adiós!"), lat:"Nidaber makhar! Lehitraot!", emo:"📞👋" },
          { en:tx("Your turn: tell the table about YOUR family, your way. (Example below.)", "Tu turno: cuéntale a la mesa sobre TU familia, a tu manera. (Ejemplo abajo.)"), lat:"Yesh li akh ve-akhot. Ha-horim sheli garim be-Tel Aviv.", emo:"👨‍👩‍👧‍👦✨" }] }
      ]
    };
  },
  /* Level 2 · Café Life: one morning, one story. 07:20 → 08:00, your Hebrew class starts at eight. */
  boss4: () => {
    const f = G() === "f";
    const R = (prompt, answer, en, wrong, hint) => ({ stage:2, kind:"build", prompt, answer, en, wrong, hint });
    return {
      name:"RUSH HOUR CAFÉ", start:tx("Start the morning", "Empezar la mañana"), clock:["07:20", "08:00"],
      arena:tx("07:20. Your Hebrew class starts at 8:00, and first you need a coffee. Yonatan's café is packed. One morning, four quick phases:", "07:20. Tu clase de hebreo empieza a las 8:00 y antes necesitas un café. El café de Yonatan está lleno. Una mañana, cuatro fases rápidas:"),
      ranks:[tx("Right on time ⏰", "Justo a tiempo ⏰"), tx("Just made it", "Llegaste por poco"), tx("A bit late (it happens!)", "Un poco tarde (¡pasa!)")],
      outro:tx("🕗 07:59. You sit down in class, coffee in hand. Same time tomorrow?", "🕗 07:59. Te sientas en clase con tu café en la mano. ¿Mañana a la misma hora?"),
      phases:[
        { kind:"build", icon:"🧾", time:"07:20", title:tx("AT THE COUNTER", "EN EL MOSTRADOR"),
          scene:tx("It's your turn. Yonatan looks up: “Boker tov!”", "Te toca. Yonatan levanta la vista: “¡Boker tov!”"),
          line:tx("Yonatan asks. Build your answer.", "Yonatan pregunta. Arma tu respuesta."), items:[
          R('Yonatan: "Boker tov! Ma ata rotse / at rotsa?" You want a coffee with milk ☕🥛.', "Kafe im khalav, bevakasha.", "A coffee with milk, please.", ["bli", "o", "te"], "🥛 With → im."),
          R('Yonatan: "Kafe gadol o katan?" You want a big one 🐘.', "Kafe gadol, bevakasha.", "A big coffee, please.", ["katan", "gdola", "o"], "🐘 Big → gadol. Kafe is a he-word → gadol."),
          R("🧾 Now ask Yonatan how much it is 💰.", "Kama ze ole?", "How much is it?", ["ma", "eifo", "matai"], "💰 How much → kama ze ole.")] },
        { kind:"rush", icon:"⚡", time:"07:30", title:tx("THE RUSH", "LA PRISA"),
          scene:tx("The café gets loud. Everyone talks at once, and your phone buzzes.", "El café se llena de ruido. Todos hablan a la vez y tu teléfono vibra."),
          line:tx("Listen. Tap what it means. You have 3 ❤️.", "Escucha. Toca lo que significa. Tienes 3 ❤️."), items:[
          { who:"☕ Yonatan", lat:"Ze ole shmone shekel.", en:tx("It costs eight shekels.", "Cuesta ocho shekels."), ok:["🏷️ ₪8", tx("It costs 8 shekels", "Cuesta 8 shekels")], bad:[["🏷️ ₪6", tx("It costs 6 shekels", "Cuesta 6 shekels")], ["🏷️ ₪3", tx("It costs 3 shekels", "Cuesta 3 shekels")]] },
          { who:tx("📱 Noa, voice message", "📱 Noa, mensaje de voz"), lat:"Ani ba'a be-shmone.", en:tx("I'm coming at eight.", "Llego a las ocho."), ok:["📱🕗", tx("I'm coming at eight", "Llego a las ocho")], bad:[["📱🕖", tx("I'm coming at seven", "Llego a las siete")], ["📱🏠", tx("I'm going home", "Me voy a casa")]] },
          { who:"☕ Yonatan", lat:"Ha-sha'a sheva va-khetsi.", en:tx("It's half past seven.", "Son las siete y media."), ok:["🕢 7:30", tx("It's 7:30", "Son las 7:30")], bad:[["🕖 7:00", tx("It's 7:00", "Son las 7:00")], ["🕣 8:30", tx("It's 8:30", "Son las 8:30")]] },
          { who:tx("☕ Yonatan, to a man in the queue", "☕ Yonatan, a un hombre de la fila"), lat:"Ze ha-kafe shelkha?", en:tx("Is this your coffee? (to a man)", "¿Es tu café? (a un hombre)"), ok:["☕❓👨", tx("Is this your coffee? (to a man)", "¿Es tu café? (a un hombre)")], bad:[["☕❓👩", tx("Is this your coffee? (to a woman)", "¿Es tu café? (a una mujer)")], ["☕👍", tx("The coffee is good", "El café está bueno")]] },
          { who:tx("👨 The man takes a cup", "👨 El hombre toma una taza"), lat:"Ze ha-kafe sheli!", en:tx("That's my coffee!", "¡Ese es mi café!"), ok:["🙋☕", tx("That's my coffee!", "¡Ese es mi café!")], bad:[["👉☕", tx("That's your coffee!", "¡Ese es tu café!")], ["🙋🍦", tx("That's my ice cream!", "¡Ese es mi helado!")]] }] },
        { kind:"build", icon:"☕", time:"07:45", title:tx("THE MIX-UP", "LA CONFUSIÓN"),
          scene:tx("The man walks off with a coffee with milk. Wait… that's YOUR coffee!", "El hombre se va con un café con leche. Un momento… ¡ese es TU café!"),
          line:tx("Speak up, then answer Yonatan. Listen first, the words are hidden.", "Habla, y luego responde a Yonatan. Primero escucha: las palabras están ocultas."), items:[
          R("☕ The man took YOUR coffee. Ask Yonatan: excuse me, where is my coffee?", "Slikha, eifo ha-kafe sheli?", "Excuse me, where is my coffee?", ["ma", "shelkha", "le-an"], "📍 Where → eifo. MY → sheli."),
          R('🔊 Yonatan: "Ata lomed / at lomedet ivrit?" He makes you a new coffee. 👍 Yes, at eight 🕗.', "Ken! Ani lomed / lomedet ivrit be-shmone.", "Yes! I study Hebrew at eight.", ["be-sheva", "oved", "ba-bayit"], "🕗 At eight → be-shmone."),
          R('🔊 Yonatan: "Ve-makhar? Ata ba / at ba\'a?" 👍 Yes, because the coffee is good ☕👍.', "Ken, ki ha-kafe tov!", "Yes, because the coffee is good!", ["aval", "o", "az"], "💡 Because → ki.")] },
        { kind:"say", icon:"🎤", time:"07:55", title:tx("OUT THE DOOR", "A LA PUERTA"),
          scene:tx("Coffee in hand, five minutes to class. On the way, say the morning again from memory.", "Café en mano, cinco minutos para la clase. Por el camino, repite la mañana de memoria."),
          line:tx("Say these from memory. Record yourself if you want.", "Dilas de memoria. Grábate si quieres."), items:[
          { en:tx("A coffee with milk, please.", "Un café con leche, por favor."), lat:"Kafe im khalav, bevakasha.", emo:"☕🥛" },
          { en:tx("Excuse me, that's my coffee!", "¡Perdón, ese es mi café!"), lat:"Slikha, ze ha-kafe sheli!", emo:"🙋☕" },
          { en:tx("First coffee, then Hebrew!", "¡Primero café, después hebreo!"), lat:"Kodem kafe, az ivrit!", emo:"☕➡️📚" },
          { en:tx("Your turn: tell Yonatan where you live and when you study Hebrew, your way. (Example below.)", "Tu turno: cuéntale a Yonatan dónde vives y cuándo estudias hebreo, a tu manera. (Ejemplo abajo.)"), lat:f ? "Ani gara be-Tel Aviv ve-lomedet ivrit be-shmone." : "Ani gar be-Tel Aviv ve-lomed ivrit be-shmone.", emo:"🏙️🕗✨" }] }
      ]
    };
  }
};
