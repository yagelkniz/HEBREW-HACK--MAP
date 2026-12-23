"use strict";
/* Level 1 special games: BY EAR (8), CHAT BACK (11), GIFT DROP (13), PICTURE TRUTH (15), SABABA DAY (19), CAFÉ ORDER (5), RUSH HOUR (7).
   Rounds and recordings from v87; screens rebuilt in the colorful "big picture + big buttons" style. */

/* audio file names use ch/tz; the screen shows kh/ts */
const DISP = { chalav:"khalav", chazak:"khazak", chalash:"khalash", leechol:"le'ekhol", tzarich:"tsarikh", tzricha:"tsrikha", rotze:"rotse", rotza:"rotsa", pitza:"pitsa", yachol:"yakhol", yechola:"yekhola", anachnu:"anakhnu", rotzim:"rotsim", rotzot:"rotsot", tzrichim:"tsrikhim", tzrichot:"tsrikhot" };
const disp = t => DISP[t] || lat(t);
const sent = (tokens, q) => { const s = tokens.map(disp).join(" "); return cap(s) + (q ? "?" : "."); };
const fileOf = (tokens, q) => { const f = tokens.join("-") + (q ? "_q" : "") + ".mp3"; return FILESET.has(f) ? f : ""; };
const scoreHead = (icon, name, right) => '<div class="ghead"><span>' + icon + " " + name + '</span>' + (right || "") + '</div>';
const sayCard = (line, en, clip) => '<div class="saycard"><div class="kicker">🗣️ ' + tx("NOW SAY IT OUT LOUD", "AHORA DILO EN VOZ ALTA") + '</div><div class="tr">' + H(line) + '</div>' + (en ? '<div class="en">' + h(en) + '</div>' : "") + '<div class="pair">' + (clip ? '<button class="ghost" data-clip="' + h(clip) + '">▶ ' + tx("Hear it", "Escuchar") + '</button>' : "") + '<button class="cta" id="sd">' + tx("I said it", "Ya lo dije") + '</button></div></div>';

/* ---------------- BY EAR: hear a sentence, tap what it means ---------------- */
E.g8 = (id, i, p) => {
  const SETS = C.l1.EAR_SETS, ORD = C.l1.EAR_ORDER, F = C.l1.EAR_FORMS;
  const make = toks => toks.map(t => t[0] === "@" ? F[t.slice(1)][G()] : t);
  /* distractors = minimal pairs: they differ from the target in ONE thing (who, the verb, lo, or the thing), so the ear has to decide */
  const LEM = { rotze:"want", rotza:"want", "@want":"want", tzarich:"need", tzricha:"need", "@need":"need", ohev:"love", ohevet:"love", "@love":"love", yachol:"can", yechola:"can", "@can":"can" };
  const feat = x => { const t = x[0]; const v = t.find(w => LEM[w]); return { s:t[0], v:LEM[v] || "", n:t.includes("lo"), o:t.filter(w => w !== t[0] && w !== "lo" && !LEM[w]).join(" ") }; };
  const dist = (a, b) => { const A = feat(a), B = feat(b); return (A.s !== B.s) + (A.v !== B.v) + (A.n !== B.n) + (A.o !== B.o); };
  const ALL = Object.values(SETS).flat();
  const rounds = ORD.map(k => { const set = SETS[k]; const it = set[Math.floor(Math.random() * set.length)];
    const cands = shuffle(ALL.filter(x => x !== it && x[1] !== it[1])).sort((a, b) => dist(a, it) - dist(b, it));
    const seen = new Set([it[1]]); const near = []; cands.forEach(x => { if (near.length < 3 && !seen.has(x[1])){ seen.add(x[1]); near.push(x); } });
    return { it, opts:shuffle([it].concat(near)) }; });
  let k = 0, score = 0;
  const one = () => {
    if (k >= rounds.length) return endCard(id, i, { kicker:"BY EAR", big:"👂 " + score + " / " + rounds.length, say:rounds.slice(-3).map(r => { const t = make(r.it[0]); return { lat:sent(t, r.it[3]), en:r.it[1], clip:fileOf(t, r.it[3]) }; }) });
    const r = rounds[k], toks = make(r.it[0]), clip = fileOf(toks, r.it[3]); let tries = 0;
    shell(id, i, scoreHead("👂", "BY EAR", '<b>' + (k + 1) + ' / ' + rounds.length + '</b><span>⭐ ' + score + '</span>') + '<div class="stage quickpick"><button class="play big" id="pl">▶</button><p class="sub">' + tx("Tap the sentence you heard, then say it out loud", "Toca la frase que oíste y dila en voz alta") + '</p><div class="opts4">' +
      r.opts.map((x, j) => '<button class="o4 ' + OPT_COLORS[j] + '" data-o="' + j + '"><span style="font-size:26px;display:block">' + x[2] + '</span>' + h(es() ? T(x[1]) : x[1]) + '</button>').join("") + '</div><div id="fbx"></div></div>', { p:k / rounds.length * 100 });
    const hear = () => { if (!$("#pl")) return; $("#pl").classList.add("on"); play(clip, () => { const q = $("#pl"); q && q.classList.remove("on"); }); };
    $("#pl").onclick = hear; setTimeout(hear, 300);
    $$("[data-o]").forEach(b => b.onclick = () => { const x = r.opts[+b.dataset.o];
      if (x === r.it){ if (!tries) score++; sfx.ok(); b.classList.add("ok"); $$(".o4").forEach(o => o.disabled = true); $("#fbx").innerHTML = sayCard(sent(toks, r.it[3]), r.it[1], clip); bindClips($("#fbx")); $("#sd").onclick = () => { k++; one(); }; }
      else { tries++; sfx.no(); b.classList.add("bad"); if (tries === 1) addRev({ lat:sent(toks, r.it[3]), en:r.it[1], es:T(r.it[1]), clip:clip }, 0); hear(); } });
  };
  intro(id, i, "👂 BY EAR", [["🎧", tx("Listen to I, he, she and you with want, can, need and love.", "Escucha yo, él, ella y tú con querer, poder, necesitar y amar.")], ["👆", tx("Tap the sentence you heard. Look for the trap: the small words.", "Toca la frase que oíste. Ojo con la trampa: las palabras pequeñas.")], ["🎙", tx("Then say it out loud.", "Luego dila en voz alta.")]], null, one);
};

/* ---------------- CHAT BACK: build your answer with a TO-word ---------------- */
E.g11 = (id, i, p) => {
  /* CHAT BACK v2: a friend asks a yes/no question; YOUR card (👍/👎 + verb + activity) dictates the answer.
     The answer can't be copied: you switch the person (ata → ani, Noa → hi, atem → anakhnu),
     and on 👎 the verb or the activity comes from your card, not from the question. Easy → hard. */
  const V = C.l1.CB_VERB, ACT = C.l1.CB_ACT;
  const VE = { rotze:"💭", yakhol:"💪", tzarikh:"❗", ohev:"❤️" };
  const VEN = { rotze:["want","wants"], yakhol:["can","can"], tzarikh:["need","needs"], ohev:["love","loves"] };
  const VES = { rotze:["quiero","quiere","queremos"], yakhol:["puedo","puede","podemos"], tzarikh:["necesito","necesita","necesitamos"], ohev:["me encanta","le encanta","nos encanta"] };
  const IEN = { lishon:"sleep", "le'ekhol":"eat", lishtot:"drink", lilmod:"study", liknot:"buy", ledaber:"talk", lalekhet:"go" };
  const IES = { lishon:"dormir", "le'ekhol":"comer", lishtot:"beber", lilmod:"estudiar", liknot:"comprar", ledaber:"hablar", lalekhet:"ir" };
  const INF = Object.keys(IEN);
  const vf = (v, f) => lat(V[v][f]);
  const me = G(), oth = me === "f" ? "m" : "f";
  const R = [
    { st:1, who:"Noa", about:"you", qv:"rotze", qi:"lishtot", yes:1 },
    { st:1, who:"Dani", about:"you", qv:"yakhol", qi:"ledaber", yes:1 },
    { st:1, who:"Maya", about:"you", qv:"ohev", qi:"le'ekhol", yes:1 },
    { st:2, who:"Yonatan", about:"you", qv:"rotze", qi:"lalekhet", yes:0, ai:"lishon" },
    { st:2, who:"Noa", about:"you", qv:"rotze", qi:"le'ekhol", yes:0, av:"tzarikh", ai:"lilmod" },
    { st:3, who:"Dani", about:"Noa", qv:"rotze", qi:"lishtot", yes:1 },
    { st:3, who:"Maya", about:"Yonatan", qv:"yakhol", qi:"lalekhet", yes:0, av:"tzarikh", ai:"lilmod" },
    { st:3, who:"Noa", about:"group", qv:"tzarikh", qi:"liknot", yes:0, av:"rotze", ai:"lishon" },
    { st:4, who:"Dani", about:"you", emoji:1, qv:"yakhol", qi:"lalekhet", yes:1 },
    { st:4, who:"Maya", about:"you", emoji:1, qv:"rotze", qi:"lishtot", yes:1 }
  ];
  const buddy = me === "f" ? "Noa" : "Yonatan";
  const subj = r => r.about === "you" ? ["ani", me, 0] : r.about === "group" ? ["anakhnu", me === "f" ? "fp" : "mp", 2] : [PEOPLE[r.about].g === "f" ? "hi" : "hu", PEOPLE[r.about].g, 1];
  const line = (w, part) => { if (!w.length) return ""; const t = (w[0] === "ken" || w[0] === "lo") && w.length > 1 ? cap(w[0]) + ", " + w.slice(1).join(" ") : cap(w.join(" ")); return part && w.length < 4 ? t : t + "."; };
  let k = 0, score = 0;
  const one = () => {
    if (k >= R.length) return endCard(id, i, { kicker:"CHAT BACK", big:"💬 " + score + " / " + R.length });
    const r = R[k], P = PEOPLE[r.who], av = r.av || r.qv, ai = r.ai || r.qi;
    const [pr, form, pi] = subj(r);
    let q;
    if (r.emoji) q = VE[r.qv] + " " + ACT[r.qi] + " ?";
    else if (r.about === "you") q = (me === "f" ? "At " + vf(r.qv, "f") : "Ata " + vf(r.qv, "m")) + " " + r.qi + "?";
    else if (r.about === "group") q = (me === "f" ? "Aten " + vf(r.qv, "fp") : "Atem " + vf(r.qv, "mp")) + " " + r.qi + "?";
    else q = r.about + " " + vf(r.qv, PEOPLE[r.about].g) + " " + r.qi + "?";
    const ans = [r.yes ? "ken" : "lo", pr, vf(av, form), ai];
    const sub = pi === 0 ? tx("I", "yo") : pi === 2 ? tx("we", "nosotros") : (pr === "hi" ? tx("she", "ella") : tx("he", "él"));
    const en = es() ? (r.yes ? "Sí, " : "No, ") + (pi === 1 ? sub + " " : "") + VES[av][pi] + " " + IES[ai] + "."
                    : (r.yes ? "Yes, " : "No, ") + sub + " " + VEN[av][pi === 1 ? 1 : 0] + (av === "yakhol" ? " " : " to ") + IEN[ai] + ".";
    // rows: easy rounds show fewer forms
    let forms = r.st === 1 ? shuffle([vf(av, me), vf(av, oth)]) : ["m", "f", "mp", "fp"].map(f => vf(av, f));
    if (r.st > 1){ const right = vf(av, form); const others = shuffle(forms.filter(f => f !== right)); if (av !== r.qv) others[0] = vf(r.qv, form); forms = shuffle([right].concat(others.slice(0, 3))); }
    const base = [...new Set([ai, r.qi])]; const infs = shuffle(base.concat(shuffle(INF.filter(x => !base.includes(x))).slice(0, 3 - base.length)));
    const prons = r.st === 1 ? ["ani", "ata", "at"].filter((x, j, a) => a.indexOf(x) === j) : ["ani", "hu", "hi", "anakhnu"];
    const rows = [["ken", "lo"], prons, forms, infs];
    const card = '<div class="mycard"><small>' + tx("Your answer", "Tu respuesta") + '</small><div class="mc">' + (r.yes ? "👍" : "👎") +
      (pi === 1 ? '<span class="av ' + gcls(PEOPLE[r.about].g) + '">' + PEOPLE[r.about].e + '</span>' : pi === 2 ? '<span>🙋' + PEOPLE[buddy].e + '</span>' : '<span>' + (me === "f" ? "🙋‍♀️" : "🙋‍♂️") + '</span>') +
      '<span>' + VE[av] + '</span><span>' + ACT[ai] + '</span></div><div class="mce">' + h(en) + '</div></div>';
    /* advanced rounds: say it first, then the words come as ONE mixed pool (no rows to eliminate from) */
    const poolMode = r.st >= 3, sayFirst = r.st >= 2;
    const POOL = poolMode ? shuffle([...new Set(rows.flat())]) : null;
    let pick = poolMode ? [] : rows.map(() => null), tries = 0, said = !sayFirst;
    const full = () => poolMode ? pick.length === ans.length : pick.every(Boolean);
    const chipsHtml = () => poolMode
      ? '<div class="tiles">' + POOL.map(w => '<button class="tile' + (pick.includes(w) ? " in" : "") + '" data-p="' + h(w) + '">' + H(w) + (ACT[w] ? " " + ACT[w] : "") + '</button>').join("") + '</div>'
      : rows.map((row, ri) => '<div class="tiles">' + row.map(w => '<button class="tile' + (pick[ri] === w ? " in" : "") + '" data-r="' + ri + '" data-w="' + h(w) + '">' + H(w) + (ri === 3 && ACT[w] ? " " + ACT[w] : "") + '</button>').join("") + '</div>').join("");
    const draw = fb => {
      shell(id, i, scoreHead("💬", "CHAT BACK", '<b>' + (k + 1) + ' / ' + R.length + '</b><span>⭐ ' + score + '</span>') +
        (k === 3 || k === 5 || k === 8 ? '<span class="banner">' + (k === 3 ? tx("Harder: 👎 means a different answer", "Más difícil: 👎 es otra respuesta") : k === 5 ? tx("Now about other people. The words are mixed: put them in order.", "Ahora sobre otras personas. Las palabras están mezcladas: ordénalas.") : tx("Last: emoji-only texts", "Al final: mensajes solo con emoji")) + '</span>' : "") +
        '<div class="stage chatback"><div class="chat"><div class="msg"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div class="bub"><small>' + r.who + '</small>' + (r.emoji ? '<span style="font-size:34px">' + h(q) + '</span><span class="en">' + tx("Emoji only! Read it, then answer.", "¡Solo emoji! Léelo y responde.") + '</span>' : H(q)) +
        (r.about === "group" ? '<span class="en">' + tx("to you and " + buddy, "a ti y a " + buddy) + '</span>' : "") + '</div></div>' + card +
        (said && pick.some(Boolean) ? '<div class="msg me"><div class="bub">' + H(line(pick.filter(Boolean), true)) + '</div></div>' : "") + '</div>' +
        (said ? chipsHtml() + '<div id="fbx">' + (fb || "") + '</div><button class="cta" id="snd" ' + (full() ? "" : "disabled") + '>' + tx("Send", "Enviar") + ' ➤</button>'
              : '<div class="sayfirst"><div class="kicker">🗣️ ' + tx("SAY YOUR ANSWER FIRST", "DI TU RESPUESTA PRIMERO") + '</div><p class="sub">' + tx("Read your card and say the whole answer out loud. Then build it.", "Lee tu tarjeta y di la respuesta completa en voz alta. Luego ármala.") + '</p><button class="cta" id="sdf">' + tx("I said it: show the words", "Ya la dije: mostrar las palabras") + '</button></div>') +
        '</div>', { p:k / R.length * 100 });
      if (!said){ $("#sdf").onclick = () => { sfx.pop(); said = true; draw(); }; return; }
      $$("[data-r]").forEach(b => b.onclick = () => { sfx.tap(); pick[+b.dataset.r] = b.dataset.w; const c = clipOf(b.dataset.w); if (+b.dataset.r === 3 && c) play(c); draw(); });
      $$("[data-p]").forEach(b => b.onclick = () => { sfx.tap(); const w = b.dataset.p; if (pick.includes(w)) pick = pick.filter(x => x !== w); else if (pick.length < ans.length){ pick.push(w); const c = ACT[w] && clipOf(w); c && play(c); } draw(); });
      $("#snd").onclick = () => {
        if (pick.join(" ") === ans.join(" ")){
          if (!tries) score++; sfx.ok();
          $("#fbx").innerHTML = '<div class="msg"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div class="bub" style="font-size:28px">' + (r.yes ? "👍😊" : "👌") + '</div></div>' + sayCard(line(ans), en, "");
          $("#snd").remove(); $("#sd").onclick = () => { k++; one(); };
        } else {
          tries++; sfx.no(); if (tries === 1) addRev({ lat:line(ans), en:en, es:en, clip:"" }, 0);
          const w = ans.findIndex((x, j) => pick[j] !== x);
          const why = [tx("Yes or no? Look at 👍 / 👎 in your card.", "¿Sí o no? Mira 👍 / 👎 en tu tarjeta."),
                       tx("Who is it about? You → ani · " + buddy + " and you → anakhnu · a woman → hi · a man → hu.", "¿De quién se trata? Tú → ani · " + buddy + " y tú → anakhnu · una mujer → hi · un hombre → hu."),
                       tx("The verb comes from your card (💭 want · 💪 can · ❗ need · ❤️ love), and the ending from who: a man, a woman, or a group.", "El verbo sale de tu tarjeta (💭 querer · 💪 poder · ❗ necesitar · ❤️ encantar), y la terminación de quién: hombre, mujer o grupo."),
                       tx("Which TO-word? Look at the picture in your card, not the question.", "¿Qué palabra PARA? Mira el dibujo de tu tarjeta, no la pregunta.")][w];
          draw('<div class="fb oops">' + h(why) + '</div>');
          if (poolMode){ pick = pick.slice(0, Math.max(0, w)); draw('<div class="fb oops">' + h(why) + '</div>'); if (tries >= 2) $$("[data-p]").forEach(b => { if (b.dataset.p === ans[pick.length]) b.classList.add("glow"); }); }
          else if (tries >= 2) $$("[data-r]").forEach(b => { if (pick[+b.dataset.r] !== ans[+b.dataset.r] && b.dataset.w === ans[+b.dataset.r]) b.classList.add("glow"); });
        }
      };
    };
    draw();
  };
  intro(id, i, "💬 CHAT BACK", [
    ["📱", tx("A friend texts you a question.", "Un amigo te manda una pregunta.")],
    ["🃏", tx("Your card tells you what to answer: 👍 or 👎, the verb, the activity.", "Tu tarjeta te dice qué responder: 👍 o 👎, el verbo, la actividad.")],
    ["😀", tx("💭 want · 💪 can · ❗ need · ❤️ love", "💭 querer · 💪 poder · ❗ necesitar · ❤️ encantar")],
    ["🔁", tx("Don't copy the question: they ask ata, you answer ani.", "No copies la pregunta: te dicen ata, respondes ani.")],
    ["➤", tx("Send it, then say it out loud.", "Envíalo y dilo en voz alta.")]], null, one);
};

/* ---------------- GIFT DROP: yesh / ein + who has it ---------------- */
E.g13 = (id, i, p) => {
  const GD = C.l1.GD2, TH = C.l1.GD2_THING, NC = C.l1.GD2_NOUNCLIP;
  const PPL = { noa:"Noa", dani:"Dani", yosi:"Yosi", maya:"Maya", yonatan:"Yonatan" };
  const formOf = r => { const ppl = r.who.map(w => PEOPLE[PPL[w]]); if (r.view === "me") return "li"; if (r.view === "us") return "lanu";
    const allF = ppl.every(x => x.g === "f");
    if (r.view === "to") return ppl.length > 1 ? (allF ? "lakhen" : "lakhem") : ppl[0].g === "f" ? "lakh" : "lekha"; return ppl.length > 1 ? (allF ? "lahen" : "lahem") : ppl[0].g === "f" ? "la" : "lo"; };
  const thingIcon = t => /^</.test(TH[t][0]) ? "🧂" : TH[t][0];
  let k = 0, score = 0;
  const one = () => {
    if (k >= GD.rounds.length) return endCard(id, i, { kicker:"GIFT DROP", big:"🎁 " + score + " / " + GD.rounds.length, sub:tx("gifts delivered on the first try", "regalos entregados al primer intento") });
    const r = GD.rounds[k], stg = k < 4 ? 1 : k < 8 ? 2 : 3, f = formOf(r);
    if (!r.chips) r.chips = shuffle([r.t].concat(shuffle(Object.keys(TH).filter(x => x !== r.t)).slice(0, 3)));   /* the thing is always part of the answer */
    const ans = [r.no ? "ein" : "yesh", f, r.t];
    const rows = [["yesh", "ein"], C.l1.GD2_FORMS, r.chips];
    const ppl = r.who.map(w => PPL[w]);
    const viewTxt = { me:tx("You", "Tú"), us:tx("You + ", "Tú + ") + ppl.join(" + "), to:tx("Talking TO ", "Hablándole A ") + ppl.join(" + "), about:tx("Talking ABOUT ", "Hablando DE ") + ppl.join(" + ") }[r.view];
    const thEn = TH[r.t][1], thEs = { coffee:"café", tea:"té", water:"agua", milk:"leche", bread:"pan", pizza:"pizza", cake:"pastel", sugar:"azúcar" }[thEn];
    const many = ppl.length > 1, fem1 = !many && ppl[0] && PEOPLE[ppl[0]].g === "f";
    const holderEn = { me:"I", us:"We", to:"You", about:many ? "They" : fem1 ? "She" : "He" }[r.view];
    const holderEs = { me:"Yo", us:"Nosotros", to:"Tú", about:many ? "Ellos" : fem1 ? "Ella" : "Él" }[r.view];
    const hasEn = r.no ? (r.view === "about" && !many ? " doesn't have " : " don't have ") : (r.view === "about" && !many ? " has " : " have ");
    const task = es() ? holderEs + (r.no ? " no tengo/tiene " : " tengo/tiene ") + thEs + "." : holderEn + hasEn + thEn + ".";
    const forW = many ? tx("The gift is for them", "El regalo es para ellos") : fem1 ? tx("The gift is for her", "El regalo es para ella") : tx("The gift is for him", "El regalo es para él");
    const whoIs = { me:tx("The gift is for you", "El regalo es para ti"), us:tx("The gift is for you and ", "El regalo es para ti y ") + ppl.join(" + "), to:tx("You're talking to ", "Le hablas a ") + ppl.join(" + ") + ". " + forW, about:tx("You're talking about ", "Hablas de ") + ppl.join(" + ") + ". " + forW }[r.view] + (r.no ? tx(", but the box is empty.", ", pero la caja está vacía.") : ".");
    const viewIc = { me:"🤳", us:"🤳", to:"📱", about:"📷" }[r.view];
    const clip = r.clip.map(c => NC[c] || (c + ".mp3")).filter(c => FILESET.has(c));
    let pick = rows.map(() => null), tries = 0;
    const timer = GD.fast[stg - 1], deadline = Date.now() + (timer || 0) * 1000;
    const draw = fb => {
      shell(id, i, scoreHead("🎁", "GIFT DROP", '<b>' + tx("Stage ", "Etapa ") + stg + '</b><b>' + (k + 1) + ' / ' + GD.rounds.length + '</b><span>⭐ ' + score + '</span>') + '<div class="stage buildgame"><div class="scene2"><div class="whos">' + (r.view === "to" || r.view === "about" ? '<span class="who uni">' + viewIc + ' ' + h(viewTxt) + '</span>' : "") +
        ppl.map(n => '<span class="who ' + gcls(PEOPLE[n].g) + '">' + PEOPLE[n].e + ' ' + n + '</span>').join("") + (r.view === "me" || r.view === "us" ? '<span class="who ' + gcls(G()) + '">🙋 ' + tx("You", "Tú") + '</span>' : "") + '</div>' +
        '<div class="giftbox' + (r.no ? " empty" : "") + '"><span>' + (r.no ? "📭" : "🎁") + '</span><span class="thing">' + (r.no ? '<s>' + thingIcon(r.t) + '</s>' : thingIcon(r.t)) + '</span></div></div>' +
                '<p class="gdtask"><b>' + (stg === 1 ? tx("Say it in Hebrew: ", "Dilo en hebreo: ") + '“' + h(task) + '”' : h(whoIs)) + '</b><span>' + tx("Build: yesh / ein + who has it + the thing", "Arma: yesh / ein + quién lo tiene + la cosa") + '</span></p>' +
        (timer && !fb ? '<div class="timer"><i id="tm"></i></div>' : "") +
        '<div class="slot">' + pick.map(x => x ? '<span class="tile in">' + H(x) + '</span>' : '<span class="tile ghosted">…</span>').join("") + '</div>' +
        rows.map((row, ri) => '<div class="tiles">' + row.map(w => '<button class="tile' + (pick[ri] === w ? " in" : "") + '" data-r="' + ri + '" data-w="' + h(w) + '">' + H(w) + (ri === 2 ? " " + thingIcon(w) : "") + '</button>').join("") + '</div>').join("") +
        '<div id="fbx">' + (fb || "") + '</div><button class="cta" id="drop" ' + (pick.every(Boolean) ? "" : "disabled") + '>' + tx("Drop the gift 🎁", "Soltar el regalo 🎁") + '</button></div>', { p:k / GD.rounds.length * 100 });
      $$("[data-r]").forEach(b => b.onclick = () => { sfx.tap(); pick[+b.dataset.r] = b.dataset.w; draw(); });
      if (timer && $("#tm")){ const bar = $("#tm"); const left = Math.max(0, (deadline - Date.now()) / 1000); bar.style.transition = "none"; bar.style.width = (left / timer * 100) + "%"; void bar.offsetWidth; bar.style.transition = "width " + left + "s linear"; bar.style.width = "0%"; }
      $("#drop").onclick = () => { if (pick.join(" ") === ans.join(" ")){ if (!tries) score++; sfx.win(); $("#drop").remove();
          $("#fbx").innerHTML = sayCard(cap(ans.join(" ")) + ".", es() ? "" : task, clip.join("|")); bindClips($("#fbx")); clip.length && play(clip); $("#sd").onclick = () => { k++; one(); }; }
        else { tries++; sfx.no(); if (tries === 1) addRev({ lat:cap(ans.join(" ")) + ".", en:task, es:task, clip:clip.join("|") }, 0); const w = ans.findIndex((x, j) => pick[j] !== x);
          const why = [r.no ? tx("Empty box: ein.", "Caja vacía: ein.") : tx("The gift is there: yesh.", "El regalo está: yesh."), tx("Who has it? ", "¿Quién lo tiene? ") + h(viewTxt) + " → " + f, tx("Which thing is it?", "¿Qué cosa es?")][w];
          pick = rows.map(() => null); draw('<div class="fb oops">' + why + '</div>'); } };
    };
    draw();
  };
  intro(id, i, "🎁 GIFT DROP", [["👀", tx("Look at the scene: who has the gift, and is it there or empty?", "Mira la escena: ¿quién tiene el regalo, y está o está vacía?")], ["🧩", tx("Build: yesh / ein + who (li, lekha, lakh, lo, la, lanu, lakhem, lahem) + the thing.", "Arma: yesh / ein + quién (li, lekha, lakh, lo, la, lanu, lakhem, lahem) + la cosa.")], ["🎁", tx("Drop the gift, then say it.", "Suelta el regalo y dilo.")]], null, one);
};

/* ---------------- PICTURE TRUTH: make the caption true ---------------- */
E.g15 = (id, i, p) => {
  const R = C.l1.PT2_ROUNDS, N = C.l1.PT2_NOUN, A = C.l1.PT2_ADJ, CL = C.l1.PT2_CLIP;
  const VF = { rotze:["rotse", "rotsa"], ohev:["ohev", "ohevet"] }, VI = { rotze:"💭", ohev:"❤️" };
  const PPL = { noa:"Noa", dani:"Dani", yosi:"Yosi", maya:"Maya", yonatan:"Yonatan" };
  let k = 0, score = 0;
  const one = () => {
    if (k >= R.length) return endCard(id, i, { kicker:"PICTURE TRUTH", big:"📸 " + score + " / " + R.length });
    const PL = C.l1.PT2_PL || {};
    const r = R[k], n = N[r.n], plural = n[1].length === 2, fem = n[1][0] === "f", adj = plural ? PL[r.a][fem ? 1 : 0] : A[r.a][fem ? 1 : 0];
    const colors = k < 4;   /* gender colors only at the start: later you decide without them */
    const who = r.who ? PPL[r.who] : null, wg = who ? PEOPLE[who].g : null;
    const ans = (who ? [wg === "f" ? "hi" : "hu", VF[r.v][wg === "f" ? 1 : 0]] : []).concat([r.n, adj]);
    const rows = [];
    if (who){ rows.push(["hu", "hi"]); rows.push(VF[r.v]); }
    rows.push(r.things ? r.things : null);
    rows.push(shuffle(plural ? [A[r.a][0], A[r.a][1], PL[r.a][0], PL[r.a][1]].concat(r.m.filter(m => m !== r.a).flatMap(m => PL[m] || [])).slice(0, 6) : r.m.flatMap(m => [A[m][0], A[m][1]])));
    const R2 = rows.filter(Boolean); let pick = R2.map(() => null), tries = 0;
    const want = ans.length === R2.length ? ans : ans.filter((x, j) => !(j === (who ? 2 : 0) && !r.things));
    const size = r.a === "big" ? 120 : r.a === "small" ? 40 : 80;
    const badge = { good:"👍", pretty:"✨", new:"🆕" }[r.a] || "";
    const draw = fb => {
      const cap0 = (r.things ? "" : H(r.n) + " ");
      shell(id, i, scoreHead("📸", "PICTURE TRUTH", '<b>' + (k + 1) + ' / ' + R.length + '</b><span>⭐ ' + score + '</span>') + '<div class="stage quickpick"><div class="photo">' + (who ? '<span class="who ' + gcls(wg) + '">' + PEOPLE[who].e + ' ' + who + ' ' + VI[r.v] + '</span>' : "") + '<span style="font-size:' + size + 'px;line-height:1">' + n[0] + '</span>' + (badge ? '<span class="badge">' + badge + '</span>' : "") + '</div>' +
        '<p class="q" style="font-size:17px;margin:4px 0 0">' + (who ? (r.v === "ohev" ? tx("Write what " + who + " loves: who + verb + the thing + how it is.", "Escribe qué le encanta a " + who + ": quién + verbo + la cosa + cómo es.") : tx("Write what " + who + " wants: who + verb + the thing + how it is.", "Escribe qué quiere " + who + ": quién + verbo + la cosa + cómo es.")) : plural ? tx("A group! Write a caption that matches the picture.", "¡Un grupo! Escribe un pie de foto que coincida.") : tx("Write a caption that matches the picture: how is it?", "Escribe un pie de foto que coincida con la imagen: ¿cómo es?")) + '</p>' +
        (who ? '<p class="sub" style="margin:0">' + tx("The verb follows the person (" + who + " → " + (wg === "f" ? "hi " + VF[r.v][1] : "hu " + VF[r.v][0]) + "). The adjective follows the thing.", "El verbo sigue a la persona (" + who + "). El adjetivo sigue a la cosa.") + '</p>' : "") +
        '<div class="ptleg">' + r.m.map(m => '<span>' + ({ big:"🔼 " + tx("big picture", "imagen grande"), small:"🔽 " + tx("small picture", "imagen pequeña"), good:"👍 " + tx("good", "bueno"), pretty:"✨ " + tx("pretty", "bonito"), new:"🆕 " + tx("new", "nuevo") })[m] + '</span>').join("") + '</div>' +
        (colors ? '<p class="sub" style="margin:0"><span class="tm">' + tx("blue = he-word", "azul = masculina") + '</span> → gadol, tov · <span class="tf">' + tx("pink = she-word", "rosa = femenina") + '</span> → gdola, tova</p>' : plural ? '<p class="sub" style="margin:0">' + tx("A group: -im (he-words, or mixed) · -ot (she-words)", "Un grupo: -im (masculino o mixto) · -ot (femenino)") + '</p>' : "") +
        '<div class="slot"><span class="kicker" style="width:100%">' + tx("CAPTION", "PIE DE FOTO") + '</span>' + (r.things ? "" : '<span class="tile in ' + (colors ? (fem ? "fem" : "masc") : "") + '">' + H(r.n) + '</span>') + pick.map(x => x ? '<span class="tile in">' + H(x) + '</span>' : '<span class="tile ghosted">…</span>').join("") + '</div>' +
        R2.map((row, ri) => '<div class="tiles">' + row.map(w => '<button class="tile' + (pick[ri] === w ? " in" : "") + '" data-r="' + ri + '" data-w="' + h(w) + '">' + H(w) + (N[w] ? " " + N[w][0] : "") + '</button>').join("") + '</div>').join("") +
        '<div id="fbx">' + (fb || "") + '</div><button class="cta" id="ck" ' + (pick.every(Boolean) ? "" : "disabled") + '>' + tx("Make it true", "Hazlo verdad") + '</button></div>', { p:k / R.length * 100 });
      $$("[data-r]").forEach(b => b.onclick = () => { sfx.tap(); pick[+b.dataset.r] = b.dataset.w; draw(); });
      $("#ck").onclick = () => { const got = pick.join(" "), need = (who ? ans.join(" ") : (r.things ? r.n + " " + adj : adj));
        if (got === need){ if (!tries) score++; sfx.ok(); const line = cap(ans.join(" ")) + "."; const key = Object.keys(CL).find(x => ckey(x) === ckey(line)); const clip = key ? CL[key] + ".mp3" : clipOf(line);
          $("#ck").remove(); $("#fbx").innerHTML = sayCard(line, (who ? who + (r.v === "ohev" ? " loves " : " wants ") + (r.a === "big" || r.a === "small" ? "a " : "") + r.a + " " + n[2] : (plural ? cap(r.a) + " " + n[2] : "A " + r.a + " " + n[2])) + (plural ? "" : fem ? tx(" (she-word)", " (femenina)") : tx(" (he-word)", " (masculina)")), clip); bindClips($("#fbx")); clip && play(clip); $("#sd").onclick = () => { k++; one(); }; }
        else { tries++; sfx.no(); pick = R2.map(() => null); if (tries === 1) addRev({ lat:cap(ans.join(" ")) + ".", en:n[2] + ", " + r.a, es:n[2] + ", " + r.a, clip:clipOf(cap(ans.join(" ")) + ".") }, 0);
          draw('<div class="fb oops">' + (plural ? tx(n[2] + " is a group" + (fem ? " of she-words → " : " (he-words, or mixed) → ") + adj + ".", n[2] + " es un grupo → " + adj + ".") : fem ? tx(n[2] + " is a she-word → " + adj + ".", n[2] + " es palabra femenina → " + adj + ".") : tx(n[2] + " is a he-word → " + adj + ".", n[2] + " es palabra masculina → " + adj + ".")) + (who ? " " + who + (wg === "f" ? " → hi " + VF[r.v][1] : " → hu " + VF[r.v][0]) : "") + '</div>'); } };
    };
    draw();
  };
  intro(id, i, "📸 PICTURE TRUTH", [["🖼️", tx("Look at the photo: what is it, big or small, good, pretty or new?", "Mira la foto: ¿qué es, grande o pequeño, bueno, bonito o nuevo?")], ["🔵🩷", tx("He-word or she-word? The describing word must match: gadol / gdola.", "¿Palabra masculina o femenina? El adjetivo debe coincidir: gadol / gdola.")], ["🧩", tx("Build a caption that is true, then say it.", "Arma un pie de foto verdadero y dilo.")]], null, one);
};

/* ---------------- SABABA DAY: one day with Noa and Yonatan, by ear ---------------- */
E.g19 = (id, i, p) => {
  const SB = C.l1.SB; const CAST = { y:"Yonatan", n:"Noa" };
  const rounds = SB.build(); let k = 0, score = 0;
  const one = () => {
    if (k >= rounds.length) return endCard(id, i, { kicker:"SABABA DAY", big:"😎 " + score + " / " + rounds.length });
    const r = rounds[k], who = CAST[r.who], P = PEOPLE[who], line = r.kind === "hear" ? SB.LINES[r.line] : null;
    const lineClip = line ? (line[r.who] || line.y || line.n) : "";
    const opts = shuffle([r.answer].concat(r.wrong)).map(x => SB.R[x]);
    const txt = key => (SB.TX[S.lang] || SB.TX.en)[key] ? (SB.TX[S.lang] || SB.TX.en)[key].replace("{who}", who) : "";
    let tries = 0, tm = null; const v = VIEW;
    shell(id, i, scoreHead("😎", "SABABA DAY", '<b>' + tx("Stage ", "Etapa ") + r.stage + '</b><b>' + (k + 1) + ' / ' + rounds.length + '</b><span>⭐ ' + score + '</span>') + '<div class="stage chatback"><div class="scene2"><div class="whos"><span class="who ' + gcls(P.g) + '">' + P.e + ' ' + who + '</span></div>' +
      (line ? '<div class="msg"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div class="bub"><small>' + who + '</small><span id="ln"><span class="hidden-line">🔊 • • •</span></span> ' + playBtn(lineClip, "sm") + '</div></div>' : '<div class="pic">' + r.icon + '</div><div class="prompt">' + h(txt(r.cap)) + '</div>') + '</div>' +
      (r.timed ? '<div class="timer"><i id="tm"></i></div>' : "") + '<div class="opts4">' + opts.map((o, j) => '<button class="o4 ' + OPT_COLORS[j] + '" data-o="' + j + '">' + H(o.lat) + '</button>').join("") + '</div><div id="fbx"></div></div>', { p:k / rounds.length * 100 });
    bindClips($("#gb")); lineClip && setTimeout(() => play(lineClip), 300);
    const win = b => { clearTimeout(tm); if (!tries) score++; sfx.ok(); b && b.classList.add("ok"); $$(".o4").forEach(o => o.disabled = true); const ln = $("#ln"); ln && (ln.textContent = lat(line.lat));
      const a = SB.R[r.answer]; $("#fbx").innerHTML = '<div class="fb good">' + H(a.lat) + ' = ' + h(txt(r.mean)) + '</div>' + (r.say ? sayCard(a.lat, "", a.model.join("|")) : '<button class="cta" id="sd">' + tx("Next", "Siguiente") + '</button>');
      bindClips($("#fbx")); play(a.model); $("#sd").onclick = () => { k++; one(); }; };
    $$("[data-o]").forEach(b => b.onclick = () => { const o = opts[+b.dataset.o]; if (o === SB.R[r.answer]) win(b); else { tries++; sfx.no(); b.classList.add("bad"); $("#fbx").innerHTML = '<div class="fb oops">' + h(txt(r.hint)) + '</div>'; } });
    if (r.timed){ const bar = $("#tm"); bar.style.transition = "width 9s linear"; requestAnimationFrame(() => requestAnimationFrame(() => bar.style.width = "0%")); tm = setTimeout(() => { if (VIEW === v && !$(".o4.ok")){ tries++; $("#fbx").innerHTML = '<div class="fb oops">' + tx("Time's up. ", "Se acabó el tiempo. ") + h(txt(r.hint)) + '</div>'; } }, 9000); }
  };
  intro(id, i, "😎 SABABA DAY", [["🌅", tx("Noa and Yonatan talk to you through one day.", "Noa y Yonatan te hablan durante un día.")], ["🔀", tx("<b>One word, two jobs.</b> bevakasha = please, and you're welcome. slikha = sorry, and excuse me. The moment decides.", "<b>Una palabra, dos usos.</b> bevakasha = por favor, y de nada. slikha = perdón, y permiso. El momento decide.")], ["🔊", tx("Listen (the words are hidden), then pick what you say back.", "Escucha (las palabras están ocultas) y elige qué respondes.")], ["⏱️", tx("Last stage: quick pass-bys with a clock.", "Última etapa: encuentros rápidos con reloj.")]], null, one);
};

/* ---------------- CAFÉ ORDER: Yonatan asks, you choose and build ---------------- */
E.g5 = (id, i, p) => {
  const O = C.l1.ORDER, TK = C.l1.TOKENS, ME = { m:0, f:1 };
  const res = t => TK[t] ? TK[t][G()] : t;
  let step = O.start, n = 0, score = 0;
  const one = () => {
    if (step === "end") return endCard(id, i, { kicker:"CAFÉ ORDER", big:"☕ " + score + " / " + n, sub:tx("Your order is ready!", "¡Tu pedido está listo!") });
    const st = O.steps[step], q = st.q.map(res), qc = fileOf(q, true);
    shell(id, i, scoreHead("☕", "CAFÉ ORDER", '<span>⭐ ' + score + '</span>') + '<div class="stage chatback"><div class="chat"><div class="msg"><span class="av he">' + PEOPLE.Yonatan.e + '</span><div class="bub"><small>Yonatan</small>' + H(sent(q, true)) + ' ' + playBtn(qc, "sm") + '<span class="en">' + h(T(st.en)) + '</span></div></div></div><p class="sub">' + tx("What do you want?", "¿Qué quieres?") + '</p><div class="opts4">' +
      st.opts.map((o, j) => '<button class="o4 ' + OPT_COLORS[j] + '" data-o="' + j + '"><span style="font-size:30px;display:block">' + o.icon + '</span>' + h(T(o.label)) + '</button>').join("") + '</div></div>', { p:n * 18 });
    bindClips($("#gb")); qc && setTimeout(() => play(qc), 300);
    $$("[data-o]").forEach(b => b.onclick = () => build(st, st.opts[+b.dataset.o]));
  };
  const build = (st, o) => {
    const a = o.a.map(res), chips = shuffle(Array.from(new Set(a.concat(o.a.includes("ken") ? ["lo"] : ["ken"], [res("WANT") === a[2] ? (G() === "f" ? "rotse" : "rotsa") : "", "im", "bli"].filter(Boolean)))));
    let picked = [], tries = 0, said = false; n++;
    const clip = fileOf(o.a.map(res));
    /* natural answers are accepted: with or without ken / lo at the start */
    const okAns = [a.join(" "), a.slice(1).join(" ")];
    const draw = fb => {
      if (!said){
        shell(id, i, scoreHead("☕", "CAFÉ ORDER", '<span>⭐ ' + score + '</span>') + '<div class="stage chatback"><div class="ctx"><span style="font-size:30px">' + o.icon + '</span><div><small>' + tx("YOUR ORDER", "TU PEDIDO") + '</small><b>' + h(T(o.en)) + '</b></div></div>' +
          '<div class="sayfirst"><div class="kicker">🗣️ ' + tx("SAY IT FIRST", "DILO PRIMERO") + '</div><p class="sub">' + tx("Say your order in Hebrew, out loud. Then build it.", "Di tu pedido en hebreo, en voz alta. Luego ármalo.") + '</p><button class="cta" id="sdf">' + tx("I said it: build it", "Ya lo dije: armarlo") + '</button></div></div>');
        $("#sdf").onclick = () => { sfx.pop(); said = true; draw(); }; return;
      }
      shell(id, i, scoreHead("☕", "CAFÉ ORDER", '<span>⭐ ' + score + '</span>') + '<div class="stage chatback"><div class="ctx"><span style="font-size:30px">' + o.icon + '</span><div><small>' + tx("SAY IT IN HEBREW", "DILO EN HEBREO") + '</small><b>' + h(T(o.en)) + '</b></div></div>' +
        '<div class="slot">' + picked.map((x, j) => '<button class="tile in" data-x="' + j + '">' + H(disp(x)) + '</button>').join("") + '</div><div class="tiles">' + chips.map(c => '<button class="tile' + (picked.includes(c) && picked.filter(x => x === c).length >= a.filter(x => x === c).length ? " used" : "") + '" data-c="' + h(c) + '">' + H(disp(c)) + '</button>').join("") + '</div>' +
        '<div id="fbx">' + (fb || "") + '</div><button class="cta" id="ck" ' + (picked.length ? "" : "disabled") + '>' + tx("Order", "Pedir") + '</button></div>');
      $$("[data-c]").forEach(b => b.onclick = () => { sfx.tap(); picked.push(b.dataset.c); draw(); });
      $$("[data-x]").forEach(b => b.onclick = () => { picked.splice(+b.dataset.x, 1); draw(); });
      $("#ck").onclick = () => { if (okAns.includes(picked.join(" "))){ if (!tries) score++; sfx.ok(); $("#ck").remove(); $("#fbx").innerHTML = sayCard(sent(a), T(o.en), clip); bindClips($("#fbx")); clip && play(clip); $("#sd").onclick = () => { step = o.next; one(); }; }
        else { tries++; sfx.no(); if (tries === 1) addRev({ lat:sent(a), en:T(o.en), es:T(o.en), clip:clip }, 0); picked = []; draw('<div class="fb oops">' + tx("Start with ken or lo, then ani + the verb for you (", "Empieza con ken o lo, luego ani + el verbo para ti (") + h(lat(res("WANT"))) + ")." + '</div>'); } };
    };
    draw();
  };
  intro(id, i, "☕ CAFÉ ORDER", [["👨🏽", tx("Yonatan takes your order, one question at a time.", "Yonatan toma tu pedido, pregunta por pregunta.")], ["👆", tx("Choose what you want.", "Elige lo que quieres.")], ["🧩", tx("Build the answer in Hebrew, then say it.", "Arma la respuesta en hebreo y dila.")]], null, one);
};

/* ---------------- RUSH HOUR: build the order before the clock ---------------- */
E.g7 = (id, i, p) => {
  const RS = C.l1.RUSH, ITEMS = C.l1.RUSH_ITEMS, CL = shuffle(C.l1.RUSH3).slice(0, RS.customers);
  const PRO = { hu:"👨", hi:"👩", anachnu:"👫", hem:"👬", hen:"👭" }, VIC = { rotze:"💭", rotza:"💭", rotzim:"💭", rotzot:"💭", tzarich:"❗", tzricha:"❗", tzrichim:"❗", tzrichot:"❗" };
  let k = 0, lives = RS.lives, score = 0;
  const WHO_EN = { hu:["He","s"], hi:["She","s"], anachnu:["We",""], hem:["They",""], hen:["They",""] };
  const orderEn = t => { const n = t.includes("lo"), w = WHO_EN[t[0]] || ["", ""], vb = t[n ? 2 : 1], verb = /^tz/.test(vb) ? "need" : "want";
    return w[0] + (n ? (w[1] ? " doesn't " : " don't ") + verb : " " + verb + w[1]) + " " + ITEMS[t[t.length - 1]][0] + "."; };
  const one = () => {
    if (k >= CL.length || lives <= 0) return endCard(id, i, { kicker:"RUSH HOUR", big:"⏱ " + score + " / " + CL.length, say:CL.slice(0, 3).map(c => ({ lat:sent(c.split("-")), clip:c + ".mp3" })) });
    const toks = CL[k].split("-"), neg = toks.includes("lo"), it = toks[toks.length - 1], pr = toks[0], vb = toks[neg ? 2 : 1];
    const secs = Math.max(RS.fastest, RS.seconds - k * .7); const v = VIEW;
    const pool = shuffle(Array.from(new Set(toks.concat([pr === "hu" ? "hi" : "hu", Object.keys(ITEMS).filter(x => x !== it)[Math.floor(Math.random() * 6)], neg ? "" : "lo"].filter(Boolean)))));
    let picked = [], over = false, slipped = false;
    shell(id, i, scoreHead("⏱", "RUSH HOUR", '<span>' + "❤️".repeat(lives) + '</span><b>' + (k + 1) + ' / ' + CL.length + '</b><span>⭐ ' + score + '</span>') + '<div class="stage sprint"><div class="order"><span>' + PRO[pr] + '</span><span>' + (neg ? "🚫" : "") + (VIC[vb] || "💭") + '</span><span>' + ITEMS[it][1] + '</span></div>' +
      (k < 3 ? '<p class="q" style="font-size:16px;margin:2px 0">“' + h(orderEn(toks)) + '”</p>' : "") +
      '<p class="sub" style="margin:0">' + tx("Build the order: who + (lo) + want / need + what", "Arma el pedido: quién + (lo) + quiere / necesita + qué") + ' · 💭 ' + tx("want", "quiere") + ' · ❗ ' + tx("need", "necesita") + ' · 🚫 lo</p>' +
      '<div class="timer"><i id="tm"></i></div><div class="slot" id="sl"></div><div class="tiles">' +
      pool.map((c, j) => '<button class="tile" data-c="' + j + '">' + H(disp(c)) + '</button>').join("") + '</div><div id="fbx"></div></div>', { p:k / CL.length * 100 });
    const bar = $("#tm"); bar.style.transition = "width " + secs + "s linear"; requestAnimationFrame(() => requestAnimationFrame(() => bar.style.width = "0%"));
    const lose = msg => { if (over) return; over = true; lives--; sfx.no(); $("#fbx").innerHTML = '<div class="fb oops">' + msg + " " + H(sent(toks)) + '</div>'; play(CL[k] + ".mp3"); setTimeout(() => { if (VIEW === v){ k++; one(); } }, 2200); };
    const t = setTimeout(() => { if (VIEW === v) lose(tx("Too slow!", "¡Muy lento!")); }, secs * 1000);
    $$("[data-c]").forEach(b => b.onclick = () => { if (over) return; const c = pool[+b.dataset.c]; sfx.tap();
      if (c === toks[picked.length]){ picked.push(c); b.classList.add("used"); $("#sl").innerHTML = picked.map(x => '<span class="tile in">' + H(disp(x)) + '</span>').join("");
        if (picked.length === toks.length){ over = true; clearTimeout(t); score++; sfx.ok(); play(CL[k] + ".mp3"); $("#fbx").innerHTML = '<div class="fb good">☕ ' + praise() + '</div>'; setTimeout(() => { if (VIEW === v){ k++; one(); } }, 1200); } }
      else if (!slipped){ slipped = true; sfx.no(); b.classList.add("bad"); setTimeout(() => b.classList.remove("bad"), 500); $("#fbx").innerHTML = '<div class="fb oops">' + tx("Not that word. Look at the order again.", "Esa palabra no. Mira el pedido otra vez.") + '</div>'; }
      else { clearTimeout(t); addRev({ lat:sent(toks), en:orderEn(toks), es:orderEn(toks), clip:CL[k] + ".mp3" }, 0); lose(tx("Wrong word.", "Palabra equivocada.")); } });
  };
  intro(id, i, "⏱ RUSH HOUR", [["🧾", tx("A customer shows the order: who, want or need, what.", "Un cliente muestra el pedido: quién, quiere o necesita, qué.")], ["🧩", tx("Tap the words in order before the clock runs out.", "Toca las palabras en orden antes de que se acabe el tiempo.")], ["❤️", tx("Three lives. The clock gets faster.", "Tres vidas. El reloj va más rápido.")]], null, one);
};
