  /* ========================================================================
     Boss 1 — CAFÉ SHIFT v6.1
     12 rounds, tip jar /24, audio placeholders (no TTS, no new clips).
     ======================================================================== */
  const B1_FACE = { Noa:"👧", Yonatan:"👦", Dana:"👧", Yoni:"👦", Eilai:"👨‍🍳", "Table 2":"👭", "Two women":"👭" };
  const B1_MENU = [
    { id:"kafe", ico:"☕" }, { id:"te", ico:"🍵" }, { id:"pitsa", ico:"🍕" },
    { id:"uga", ico:"🍰" }, { id:"shokolad", ico:"🍫" }, { id:"glida", ico:"🍦" }
  ];
  function b1Ch(){ return hhDiffOn("boss1"); }
  function ST(){ return B1.st || { done:true, tries:0, _dead:true }; }
  function b1Norm(s){ return String(s || "").toLowerCase().replace(/[.,!?;:…'"’]/g, "").replace(/\s+/g, " ").trim(); }
  function b1Match(got, correct, accept){ const g = b1Norm(got); return [correct].concat(accept || []).some(x => b1Norm(x) === g); }

  /* Canonical drop-in filenames (student kh/ts spelling). Not played in this preview. */
  const B1_FILES = {

    "At rotsa kafe?": "at-rotsa-kafe_q.mp3",
    "Lo, ani rotsa te.": "lo-ani-rotsa-te.mp3",
    "Yesh lakhem glida?": "yesh-lakhem-glida_q.mp3",
    "Lo, ein lanu glida.": "lo-ein-lanu-glida.mp3",
    "Ani lo rotse lishon. Ani tsarikh lilmod.": "ani-lo-rotse-lishon-ani-tsarikh-lilmod.mp3",
    "Ma atem rotsim lishtot?": "ma-atem-rotsim-lishtot_q.mp3",
    "Ma at rotsa lishtot?": "ma-at-rotsa-lishtot_q.mp3",
    "Ma aten rotsot lishtot?": "ma-aten-rotsot-lishtot_q.mp3",
    "Yesh lo kafe. Ein la te.": "yesh-lo-kafe-ein-la-te.mp3",
    "Atem rotsim le'ekhol?": "atem-rotsim-leekhol_q.mp3",
    "Lo, anakhnu rotsim lishtot.": "lo-anakhnu-rotsim-lishtot.mp3",
    "Efshar kafe katan, bevakasha.": "efshar-kafe-katan-bevakasha.mp3",
    "Efshar pitsa gdola, bevakasha.": "efshar-pitsa-gdola-bevakasha.mp3",
    "Me-eifo at?": "me-eifo-at_q.mp3",
    "Ani mi-Kanada.": "ani-mi-kanada.mp3",
    "Ani mi-Kanada. Ani gara be-Tel Aviv.": "ani-mi-kanada-ani-gara-be-tel-aviv.mp3",
    "Efshar kheshbon, bevakasha?": "efshar-kheshbon-bevakasha_q.mp3",
    "Shmone shekel.": "shmone-shekel.mp3",
    "Anakhnu rotsot le'ekhol pitsa.": "anakhnu-rotsot-leekhol-pitsa.mp3",
    "Nu?": "nu_q.mp3",
    "Hen rotsot le'ekhol pitsa.": "hen-rotsot-leekhol-pitsa.mp3",
    "Ein lanu pitsa. Yesh lanu uga.": "ein-lanu-pitsa-yesh-lanu-uga.mp3",
    "Ein pitsa. Aten rotsot uga?": "ein-pitsa-aten-rotsot-uga_q.mp3",
    "Ze kafe katan.": "ze-kafe-katan.mp3",
    "Zot glida ktana.": "zot-glida-ktana.mp3",
    "Ein lakhen sukar.": "ein-lakhen-sukar.mp3",
    "ha-kafe ha-gadol": "ha-kafe-ha-gadol.mp3",
    "ha-kafe tov": "ha-kafe-tov.mp3",
    "ha-kafe tov!": "ha-kafe-tov.mp3",
    "Kama ze ole?": "kama-ze-ole_q.mp3",
    "Yesh lahem te.": "yesh-lahem-te.mp3",
    "Ze ha-kafe sheli.": "ze-ha-kafe-sheli.mp3",
    "Ze ha-kafe sheli!": "ze-ha-kafe-sheli.mp3",
    "Zot ha-glida shelakh?": "zot-ha-glida-shelakh_q.mp3",
    "Be-seder, ve-at?": "be-seder-ve-at_q.mp3",
  };
  window.B1_FILES = B1_FILES;
  window.B1_PLACEHOLDER_LINES = [
    "At rotsa kafe?", "Lo, ani rotsa te.",
    "Yesh lakhem glida?", "Lo, ein lanu glida.",
    "Ani lo rotse lishon. Ani tsarikh lilmod.",
    "Ma at rotsa lishtot?", "Ma atem rotsim lishtot?", "Ma aten rotsot lishtot?",
    "Yesh lo kafe. Ein la te.",
    "Atem rotsim le'ekhol?", "Lo, anakhnu rotsim lishtot.",
    "Efshar kafe katan, bevakasha.", "Efshar pitsa gdola, bevakasha.",
    "Me-eifo at?", "Ani mi-Kanada.",
    "Ze kafe katan.", "Zot glida ktana.",
    "Efshar kheshbon, bevakasha?", "Shmone shekel.",
    "Anakhnu rotsot le'ekhol pitsa.", "Nu?",
    "Hen rotsot le'ekhol pitsa.",
    "Ein lanu pitsa. Yesh lanu uga.",
    "Ein pitsa. Aten rotsot uga?"
  ];

  function b1MenuEl(sold){
    const box = v39El("div", "b1-menu");
    box.setAttribute("aria-label", "Menu board");
    const h = document.createElement("h4"); h.textContent = "Café Eilai"; box.append(h);
    const ul = document.createElement("ul");
    B1_MENU.forEach(it => {
      const li = document.createElement("li");
      if (sold && sold[it.id]) li.className = "sold";
      li.innerHTML = "<span>" + it.ico + "</span><span>" + it.id + "</span>" + (sold && sold[it.id] ? '<span class="b1-sold">SOLD OUT</span>' : "");
      ul.append(li);
    });
    box.append(ul);
    return box;
  }
  function b1SetSold(sold){ ST().sold = Object.assign({}, sold); const host = $("g17intro").parentNode; }
  function b1PaintMenu(){
    let slot = $("b1menu");
    if (!slot){
      slot = document.createElement("div"); slot.id = "b1menu";
      const stage = $("g17stage"); if (stage) stage.after(slot);
    }
    slot.innerHTML = ""; slot.append(b1MenuEl(ST().sold || { glida:true }));
  }
  function b1Ph(who, line){
    const el = v39El("div", "b1-ph");
    const ic = v39El("span", "b1-ph-ic", "🔊"); ic.setAttribute("aria-hidden", "true");
    const body = document.createElement("div");
    if (who) body.append(v39El("small", "", who));
    body.append(v39El("div", "b1-ph-line", line));
    el.append(ic, body);
    return el;
  }
  function b1Persons(list){
    const row = v39El("div", "b1-flip");
    (list || []).forEach(n => {
      const c = v39El("div", "b1-person in");
      c.innerHTML = "<b>" + (B1_FACE[n] || "🙂") + "</b><small>" + n + "</small>";
      row.append(c);
    });
    return row;
  }
  function b1Hint(host, cls, text){
    let h = host.querySelector(".v39-hint"); if (!h){ h = v39El("div", "msg v39-hint"); host.append(h); }
    h.className = "msg v39-hint" + (cls ? " " + cls : ""); h.textContent = text || "";
  }
  function b1Think(fn){
    const wait = (B1.testFast || (ST() && ST().fast)) ? 40 : 2000;
    clearTimeout(ST() && ST()._think);
    if (!wait) return fn();
    ST()._think = setTimeout(fn, wait);
  }
  function b1ClearThink(){ if (ST() && ST()._think){ clearTimeout(ST()._think); ST()._think = null; } }

  const B1 = { st:null, testFast:false };
  window.B1 = B1;

  function b1PaintHud(){
    const s = B1.st; if (!s) return;
    const n = (s.rounds && s.rounds.length) || 12;
    const i = s.i || 0;
    $("g17stars").textContent = "🪙 " + (s.stars || 0) + " / 24" + (s.bonus ? (" · +" + s.bonus + " bonus") : "");
    $("g17bar").style.width = (Math.min(i, n) / n * 100) + "%";
    $("g17count").textContent = s.phase === "round" ? (i + 1) + " / " + n : "";
    if ($("g17hp")) $("g17hp").style.display = "none";
    if ($("g17track")) $("g17track").style.display = "none";
  }

  function b1Start(){
    if (typeof hh41CloseHow === "function") hh41CloseHow();
    show("g17");
    const sec = $("g17"); sec.dataset.boss = "1"; sec.className = "v39-sec v39-boss v39-b1";
    $("g17name").textContent = "★ BOSS 1 · CAFÉ SHIFT";
    $("g17stage").textContent = "Your shift at Café Eilai";
    $("g17bar").style.width = "0%"; $("g17count").textContent = "";
    ["g17round","g17end","g17banner"].forEach(id => $(id).hidden = true);
    ["g17doneRow","g17bannerRow"].forEach(id => $(id).hidden = true);
    const prac = $("g17pracRow"); if (prac) prac.hidden = true;
    $("g17startRow").hidden = false;
    $("g17start").textContent = "Start the shift";
    const box = $("g17intro"); box.hidden = false; box.innerHTML = "";
    box.append(v39El("div", "v39-gicon", "☕"));
    box.append(v39El("p", "v39-theme", "Your shift at Café Eilai. Take the orders, pass them to Eilai."));
    if (typeof hh41Card === "function") box.append(hh41Card("boss"));
    box.append(hhDiffBar("boss1"));
    B1.st = { phase:"intro", i:0, stars:0, bonus:0, said:0, scores:[], review:false, officialStars:0, officialRank:"", sold:{ glida:true }, rounds:new Array(12) };
    b1PaintMenu();
    if (typeof hh41HowBtn === "function") hh41HowBtn("g17", false);
    b1PaintHud();
  }

  function b1Rounds(){
    return [
      { n:1, type:"listen", prompt:"What does Noa want?",
        lines:[{ who:"Yonatan", text:"At rotsa kafe?" }, { who:"Noa", text:"Lo, ani rotsa te." }],
        options:["Tea","Coffee","Nothing"], correct:"Tea",
        fb:{ Coffee:"She said lo, then: te.", Nothing:"Lo… ani rotsa te. She still wants something." } },
      { n:2, type:"texts", prompt:"Who texted this?",
        items:[
          { text:"Ani tsrikha lishon!", correct:"Noa", miss:"tsrikha ends in -a: a she." },
          { text:"Ani lo yakhol lishtot khalav.", correct:"Yonatan", miss:"yakhol, not yekhola: a he." },
          { text:"Ani ohev le'ekhol pitsa gdola!", correct:"Yonatan", miss:"Gdola is about the pizza. Ohev is about Yonatan." }
        ] },
      { n:3, type:"talk", prompt:"Answer Yonatan", speak:true,
        lines:[{ who:"Yonatan", text:"Yesh lakhem glida?" }],
        correct:"Lo, ein lanu glida.", accept:["Ein lanu glida.","Lo, ein lanu."],
        distractors:["Lo, ein lakhem glida.","Ken, yesh lanu glida.","Lo, ein li glida."],
        fb:{ "Lo, ein lakhem glida.":"He asked about you all. You answer for us: lanu.",
             "Ken, yesh lanu glida.":"Look at the board: glida is sold out.",
             "Lo, ein li glida.":"You speak for the café: lanu." } },
      { n:4, type:"listen", prompt:"What does Yonatan need to do?",
        lines:[{ who:"Yonatan", text:"Ani lo rotse lishon. Ani tsarikh lilmod." }],
        options:["Study","Sleep","Eat","Go"], correct:"Study",
        fb:{ Sleep:"Lo rotse lishon = he doesn't want to sleep.", Eat:"Le'ekhol = to eat. He said lilmod = to study.", Go:"Lalekhet = to go. He said lilmod." },
        after:"Ani lo rotse lishon. Ani tsarikh lilmod. = I don't want to sleep. I need to study." },
      { n:5, type:"corners", prompt:"Ask them what they want to drink",
        flips:[
          { who:["Noa"], correct:"Ma at rotsa lishtot?",
            wrong:["Ma ata rotse lishtot?","Ma at rotsa le'ekhol?"],
            fb:{ "Ma ata rotse lishtot?":"Noa is a she: at rotsa.", "Ma at rotsa le'ekhol?":"To drink: lishtot." } },
          { who:["Noa","Yonatan"], correct:"Ma atem rotsim lishtot?",
            wrong:["Ma hem rotsim lishtot?","Ma atem rotsim le'ekhol?"],
            fb:{ "Ma hem rotsim lishtot?":"You're talking to them: atem.", "Ma atem rotsim le'ekhol?":"To drink: lishtot." } },
          { who:["Two women"], correct:"Ma aten rotsot lishtot?",
            wrong:["Ma atem rotsim lishtot?","Ma aten rotsot le'ekhol?"],
            fb:{ "Ma atem rotsim lishtot?":"Two women: aten rotsot.", "Ma aten rotsot le'ekhol?":"To drink: lishtot." } }
        ] },
      { n:6, type:"listen", prompt:"Who is still waiting?", hook:true,
        lines:[{ who:"Eilai", text:"Yesh lo kafe. Ein la te." }],
        options:["Noa","Yonatan","Both"], correct:"Noa",
        faces:true,
        fb:{ Yonatan:"Lo here is the l-hook: to him. Yesh lo = he has.", Both:"Yesh lo: he has his coffee. Ein la: she doesn't have her tea." },
        after:"He has coffee. She doesn't have tea." },
      { n:7, type:"talk", prompt:"Answer Eilai", speak:true, chip:"🥤",
        lines:[{ who:"Eilai", text:"Atem rotsim le'ekhol?" }],
        correct:"Lo, anakhnu rotsim lishtot.", accept:["Lo, lishtot.","Anakhnu rotsim lishtot."],
        distractors:["Ken, anakhnu rotsim le'ekhol.","Lo, atem rotsim lishtot.","Lo, anakhnu rotsim le'ekhol."],
        fb:{ "Ken, anakhnu rotsim le'ekhol.":"Look at the chip: 🥤 = to drink.",
             "Lo, atem rotsim lishtot.":"He asked you all. You answer: anakhnu.",
             "Lo, anakhnu rotsim le'ekhol.":"Lo… then the new action: lishtot." } },
      { n:8, type:"build", prompt:"Say it in Hebrew",
        easy:{ line:"A small coffee, please.",
          tokens:["Efshar","kafe","katan","bevakasha"], extra:["ktana","gadol"],
          correct:"Efshar kafe katan bevakasha",
          accept:["Efshar bevakasha kafe katan","Kafe katan bevakasha"],
          fbTile:{ ktana:"Kafe is a he-word: katan." } },
        ch:{ line:"A big pizza, please.",
          tokens:["Efshar","pitsa","gdola","bevakasha"], extra:["gadol","katan"],
          correct:"Efshar pitsa gdola bevakasha",
          accept:["Efshar bevakasha pitsa gdola"],
          fbTile:{ gadol:"Pitsa is a she-word: gdola." } } },
      { n:9, type:"listen", prompt:"Where is Noa from?",
        lines:[{ who:"Yonatan", text:"Me-eifo at?" }, { who:"Noa", text:"Ani mi-Kanada." }],
        options:["Canada","Israel","Mexico"], correct:"Canada",
        fb:{ Israel:"Mi-Kanada = from Canada.", Mexico:"Mi- = from. Then: Kanada." } },
      { n:10, type:"ripple", prompt:"Fix the sentence",
        start:"Ze kafe katan.", after:"Ze glida katan.",
        words:["Ze","glida","katan"], change:["Ze","katan"],
        forms:{ Ze:["zot","ze"], katan:["ktana","gdola","katan"] },
        correct:"Zot glida ktana.",
        fb:{ onlyKatan:"Ze also follows the noun: zot.",
             glida:"Glida is the new word. Fix the words around it.",
             gdola:"Same size, just the she-form: ktana." } },
      { n:11, type:"listen", prompt:"How much does Noa pay?",
        lines:[{ who:"Noa", text:"Efshar kheshbon, bevakasha?" }, { who:"Eilai", text:"Shmone shekel." }],
        options:["₪8","₪3","₪7","₪10"], correct:"₪8",
        fb:{ "₪3":"Shalosh = 3. Shmone = 8.", "₪7":"Sheva = 7. Shmone = 8.", "₪10":"Eser = 10. Shmone = 8." } },
      { n:12, type:"finale", prompt1:"Tell Eilai the order", prompt2:"Tell table 2",
        lines1:[{ who:"Table 2", text:"Anakhnu rotsot le'ekhol pitsa." }, { who:"Eilai", text:"Nu?" }],
        tokens:["Hen","rotsot","le'ekhol","pitsa"], extra:["hem","anakhnu","rotsim","lishtot"], extraCh:["aten","lishon"],
        correct1:"Hen rotsot le'ekhol pitsa",
        accept1:["Hen rotsot pitsa.","Table 2 rotsot le'ekhol pitsa."],
        fb1:{ anakhnu:"You're not them. Tell Eilai about them: hen.",
              hem:"Two women: hen rotsot.", rotsim:"Two women: hen rotsot.",
              lishtot:"Pitsa is to eat: le'ekhol." },
        lines2:[{ who:"Eilai", text:"Ein lanu pitsa. Yesh lanu uga." }],
        sold2:{ glida:true, pitsa:true },
        correct2:"Ein pitsa. Aten rotsot uga?",
        accept2:["Ein lanu pitsa. Aten rotsot uga?","Aten rotsot le'ekhol uga?"],
        distractors2:["Ein uga. Aten rotsot pitsa?","Ein pitsa. Hen rotsot uga?","Ein pitsa. Atem rotsim uga?"],
        fb2:{ "Ein uga. Aten rotsot pitsa?":"Listen again: ein pitsa, yesh uga.",
              "Ein pitsa. Hen rotsot uga?":"You're talking to them now: aten.",
              "Ein pitsa. Atem rotsim uga?":"Two women: aten rotsot." } }
    ];
  }

  function b1Begin(){
    const s = B1.st; if (!s || s.phase !== "intro") return;
    s.rounds = b1Rounds();
    s.i = 0; s.stars = 0; s.bonus = 0; s.scores = []; s.sold = { glida:true }; s.review = false; s.phase = "round";
    $("g17intro").hidden = true; $("g17startRow").hidden = true;
    b1PaintMenu();
    b1Round();
  }

  function b1Round(){
    const s = ST(); if (!s) return;
    if (s.i >= s.rounds.length) return b1End();
    const r = s.rounds[s.i];
    s.phase = "round"; s.cur = r; s.done = false; s.tries = 0; s.sub = 0; s.subOk = 0; s.errors = 0;
    $("g17banner").hidden = true; $("g17bannerRow").hidden = true;
    $("g17round").hidden = false;
    $("g17stage").textContent = "CAFÉ EILAI · ROUND " + (s.i + 1) + " / " + s.rounds.length;
    if (typeof hh41HowBtn === "function") hh41HowBtn("g17", true);
    b1PaintHud(); b1PaintMenu();
    b1Play(r);
  }

  function b1Play(r){
    const host = $("g17round");
    host.innerHTML = ""; host.className = "v39-round v39-e-boss hh42-b1";
    host.append(v39El("div", "b1-ask", r.prompt));
    if (r.type === "listen") b1PlayListen(host, r);
    else if (r.type === "talk") b1PlayTalk(host, r);
    else if (r.type === "texts") b1PlayTexts(host, r);
    else if (r.type === "corners") b1PlayCorners(host, r);
    else if (r.type === "build") b1PlayBuild(host, r);
    else if (r.type === "ripple") b1PlayRipple(host, r);
    else if (r.type === "finale") b1PlayFinale(host, r);
    pop(host);
  }

  function b1Opts(host, r, list, onPick){
    const box = v39El("div", "v39-opts is-list"); box.dataset.role = "opts";
    shuffle(list.slice()).forEach(t => {
      const b = document.createElement("button"); b.type = "button"; b.className = "v39-opt"; b.textContent = t; b.dataset.w = t;
      b.addEventListener("click", () => onPick(t, b));
      box.append(b);
    });
    host.append(box);
    return box;
  }
  function b1ShowOpts(host, r, list, onPick){
    const existing = host.querySelector('[data-role="opts"]'); if (existing) existing.remove();
    const box = b1Opts(host, r, list, onPick);
    if (r.type === "talk" || r.type === "listen") box.style.visibility = "hidden";
    if (r.type === "talk" || r.type === "listen") b1Think(() => { if (!ST().done) box.style.visibility = "visible"; });
    else box.style.visibility = "visible";
    return box;
  }

  function b1PlayListen(host, r){
    if (r.faces && r.options){
      const map = { Noa:["Noa"], Yonatan:["Yonatan"], Both:["Noa","Yonatan"] };
      /* avatars come with the options */
    }
    (r.lines || []).forEach(L => host.append(b1Ph(L.who, L.text)));
    if (r.hook){
      const h = v39El("div", "b1-hook");
      h.innerHTML = "<b>l-</b> hook · lo = to him · la = to her";
      host.append(h);
    }
    const opts = r.faces
      ? r.options.map(t => t)
      : r.options;
    b1ShowOpts(host, r, opts, (t, b) => {
      if (ST().done) return;
      if (t === r.correct) b1Right(host, r, b, ST().tries === 0 ? 2 : 1);
      else {
        ST().tries++;
        b1Hint(host, "bad", (r.fb && r.fb[t]) || "Not yet.");
        sfx("bad");
        if (b) { b.classList.add("shake"); }
        if (ST().tries >= 2){ b1Hint(host, "bad", ((r.fb && r.fb[t]) || "") + (r.after ? " " + r.after : "")); b1Reveal(host, r); }
      }
    });
  }

  function b1PlayTalk(host, r){
    (r.lines || []).forEach(L => host.append(b1Ph(L.who, L.text)));
    if (r.chip) host.append(v39El("div", "b1-chip", r.chip));
    const pick = (t, b) => {
      if (ST().done) return;
      if (b1Match(t, r.correct, r.accept)) return b1Right(host, r, b, ST().tries === 0 ? 2 : 1);
      ST().tries++; sfx("bad");
      b1Hint(host, "bad", (r.fb && r.fb[t]) || "Not yet.");
      if (ST().tries >= 2) b1Reveal(host, r, r.correct);
    };
    if (b1Ch() && r.speak){
      b1TypeIn(host, r, (got) => pick(got, null), () => {
        b1ShowOpts(host, r, [r.correct].concat(r.distractors || []), pick);
      });
    } else {
      b1ShowOpts(host, r, [r.correct].concat(r.distractors || []), pick);
    }
  }

  function b1TypeIn(host, r, onOk, onGiveUp){
    const typ = v39El("div", "hh42-type");
    typ.innerHTML = '<label class="hh42-type-lab">Type your answer</label><input class="hh42-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr" placeholder="Type in Latin letters"><div class="row"><button class="btn hh42-type-go" type="button">Check</button></div>';
    const go = () => {
      if (ST().done) return;
      const got = typ.querySelector("input").value;
      if (b1Match(got, r.correct, r.accept) || (r.correct2 && b1Match(got, r.correct2, r.accept2))){ typ.hidden = true; onOk(got); return; }
      ST().tries++; sfx("bad");
      b1Hint(host, "bad", ST().tries >= 2 ? "Here are the options." : "Not yet. Try again.");
      if (ST().tries >= 2){ typ.hidden = true; ST().tries = 0; if (onGiveUp) onGiveUp(); }
    };
    typ.querySelector(".hh42-type-go").addEventListener("click", go);
    typ.querySelector("input").addEventListener("keydown", e => { if (e.key === "Enter"){ e.preventDefault(); go(); } });
    host.append(typ);
    if (B1.testFast) typ.querySelector("input").setAttribute("data-test", "1");
  }

  function b1PlayTexts(host, r){
    const s = ST(); s.sub = 0; s.subOk = 0;
    function showItem(){
      const it = r.items[s.sub];
      host.innerHTML = "";
      host.append(v39El("div", "b1-ask", r.prompt));
      const card = v39El("div", "b1-text");
      card.innerHTML = "<small>A text, no name</small><p>" + it.text + "</p>";
      host.append(card);
      b1Opts(host, r, ["Noa","Yonatan"], (t, b) => {
        if (s._lock) return;
        const ok = t === it.correct;
        if (ok){ s.subOk++; b.classList.add("ok"); sfx("good"); b1Hint(host, "good", "Yes."); }
        else { sfx("bad"); b1Hint(host, "bad", it.miss); }
        s._lock = true;
        host.querySelectorAll(".v39-opt").forEach(x => x.disabled = true);
        const next = v39El("button", "btn hh42-next", s.sub < r.items.length - 1 ? "Next text" : "Next"); next.type = "button";
        next.addEventListener("click", () => {
          s._lock = false; s.sub++;
          if (s.sub >= r.items.length){
            const star = s.subOk === 3 ? 2 : s.subOk === 2 ? 1 : 0;
            b1Finish(host, r, star);
          } else showItem();
        });
        const row = v39El("div", "row"); row.append(next); host.append(row);
      });
    }
    showItem();
  }

  function b1PlayCorners(host, r){
    const s = ST(); s.sub = 0; s.subOk = 0;
    function showFlip(){
      const fl = r.flips[s.sub];
      host.innerHTML = "";
      host.append(v39El("div", "b1-ask", r.prompt));
      host.append(b1Persons(fl.who));
      const pick = (t, b) => {
        if (s._lock) return;
        const ok = b1Match(t, fl.correct, []);
        if (ok){ s.subOk++; if (b) b.classList.add("ok"); sfx("good"); b1Hint(host, "good", "Yes."); }
        else { sfx("bad"); b1Hint(host, "bad", (fl.fb && fl.fb[t]) || "Not yet."); }
        s._lock = true;
        host.querySelectorAll(".v39-opt, .hh42-input, .hh42-type-go").forEach(x => x.disabled = true);
        const nxt = v39El("button", "btn hh42-next", s.sub < r.flips.length - 1 ? "Next" : "Next"); nxt.type = "button";
        nxt.addEventListener("click", () => {
          s._lock = false; s.sub++;
          if (s.sub >= r.flips.length){ b1Finish(host, r, s.subOk === 3 ? 2 : s.subOk === 2 ? 1 : 0); }
          else showFlip();
        });
        const row = v39El("div", "row"); row.append(nxt); host.append(row);
      };
      if (b1Ch()){
        const typ = v39El("div", "hh42-type");
        typ.innerHTML = '<label class="hh42-type-lab">Type your question</label><input class="hh42-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr"><div class="hh42-timer"><b></b></div><div class="row"><button class="btn hh42-type-go" type="button">Check</button></div>';
        const bar = typ.querySelector(".hh42-timer b");
        const t0 = performance.now(), total = B1.testFast ? 20000 : 4000;
        const iv = setInterval(() => {
          if (s._lock){ clearInterval(iv); return; }
          const left = Math.max(0, 1 - (performance.now() - t0) / total);
          bar.style.width = (left * 100) + "%";
          if (left <= 0){ clearInterval(iv); typ.hidden = true; b1Hint(host, "bad", "Time's up."); b1Opts(host, r, [fl.correct].concat(fl.wrong), pick); }
        }, 80);
        typ.querySelector(".hh42-type-go").addEventListener("click", () => {
          const got = typ.querySelector("input").value;
          if (b1Match(got, fl.correct, [])){ typ.hidden = true; clearInterval(iv); pick(fl.correct, null); }
          else { s.tries++; sfx("bad"); b1Hint(host, "bad", "Not yet."); if (s.tries >= 2){ typ.hidden = true; clearInterval(iv); s.tries = 0; b1Opts(host, r, [fl.correct].concat(fl.wrong), pick); } }
        });
        host.append(typ);
      } else {
        b1Opts(host, r, [fl.correct].concat(fl.wrong), pick);
      }
    }
    showFlip();
  }

  function b1PlayBuild(host, r){
    const cfg = b1Ch() ? r.ch : r.easy;
    host.querySelector(".b1-ask").textContent = r.prompt;
    host.append(v39El("p", "hint", cfg.line));
    const sl = v39El("div", "v39-slots");
    const op = v39El("div", "v39-opts is-chips");
    const tiles = shuffle(cfg.tokens.concat(cfg.extra || []));
    ST().picked = [];
    tiles.forEach((t, k) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "v39-chip"; b.textContent = t; b.dataset.w = t;
      b.addEventListener("click", () => {
        if (ST().done || b.disabled || ST()._ways) return;
        if (cfg.fbTile && cfg.fbTile[t] && !cfg.tokens.includes(t)){ sfx("bad"); b1Hint(host, "bad", cfg.fbTile[t]); ST().tries++; return; }
        ST().picked.push({ w:t, b }); b.disabled = true; b.classList.add("used"); sfx("tap"); paint();
      });
      op.append(b);
    });
    const row = v39El("div", "row v39-checkrow");
    const check = document.createElement("button"); check.type = "button"; check.className = "btn v39-check"; check.textContent = "Check"; check.disabled = true;
    function paint(){
      const n = cfg.tokens.length, picked = ST().picked || [];
      sl.innerHTML = "";
      for (let i = 0; i < n; i++){
        const slot = document.createElement("button"); slot.type = "button"; slot.className = "v39-slot" + (picked[i] ? " full" : "");
        slot.textContent = picked[i] ? picked[i].w : "";
        slot.addEventListener("click", () => {
          if (ST().done || ST()._ways || !picked[i]) return;
          const c = picked[i]; picked.splice(i, 1); c.b.disabled = false; c.b.classList.remove("used"); sfx("tap"); paint();
        });
        sl.append(slot);
      }
      /* also allow shorter accepted lines */
      check.disabled = picked.length < 3 || ST().done;
    }
    check.addEventListener("click", () => {
      const got = (ST().picked || []).map(x => x.w).join(" ");
      if (ST()._ways){
        if (b1Match(got, cfg.correct, cfg.accept) && b1Norm(got) !== b1Norm(ST()._firstGot)){
          ST().bonus = (ST().bonus || 0) + 1; b1Hint(host, "good", "Another way — +1 bonus tip!");
          b1Finish(host, r, ST()._star, true); return;
        }
        b1Hint(host, "bad", "Try a different order."); return;
      }
      if (b1Match(got, cfg.correct, cfg.accept)){
        const star = ST().tries === 0 ? 2 : 1;
        ST()._firstGot = got; ST()._star = star; ST()._ways = true;
        sfx("good");
        b1Hint(host, "good", star === 2 ? "Right on the first try!" : "That's it!");
        const ways = v39El("div", "b1-ways");
        ways.innerHTML = "<p>Another way?</p>";
        const skip = v39El("button", "btn ghost", "Skip"); skip.type = "button";
        skip.addEventListener("click", () => b1Finish(host, r, star, true));
        ways.append(skip);
        host.append(ways);
        /* reset tiles for a second build */
        ST().picked.forEach(c => { c.b.disabled = false; c.b.classList.remove("used"); });
        ST().picked = []; paint();
        return;
      }
      ST().tries++; sfx("bad");
      b1Hint(host, "bad", "Not yet.");
      if (ST().tries >= 2){ b1Hint(host, "bad", "The answer: " + cfg.correct); b1Reveal(host, r, cfg.correct); }
      else {
        ST().picked.forEach(c => { c.b.disabled = false; c.b.classList.remove("used"); });
        ST().picked = []; paint();
      }
    });
    row.append(check);
    host.append(sl, op, row);
    ST()._check = check; paint();
  }

  function b1PlayRipple(host, r){
    const s = ST();
    host.append(b1Ph("Eilai", r.start));
    const sent = v39El("div", "b1-ripple");
    const state = { phase:"show", picked:new Set(), forms:{} };
    function render(words, flipWord){
      sent.innerHTML = "";
      words.forEach(w => {
        const b = document.createElement("button"); b.type = "button"; b.className = "b1-rw" + (w === flipWord ? " flip" : "");
        b.textContent = w; b.dataset.w = w;
        b.addEventListener("click", () => onTap(w, b));
        sent.append(b);
      });
    }
    function onTap(w, b){
      if (state.phase !== "fix" || s.done) return;
      if (w === "glida"){ s.errors++; sfx("bad"); b1Hint(host, "bad", r.fb.glida); return; }
      if (!r.change.includes(w)){ s.errors++; sfx("bad"); b1Hint(host, "bad", "That word stays."); return; }
      if (state.picked.has(w)){ state.picked.delete(w); b.classList.remove("on"); }
      else { state.picked.add(w); b.classList.add("on"); sfx("tap"); }
      if (state.picked.size === r.change.length) showForms();
    }
    function showForms(){
      if (state.phase !== "fix") return;
      /* if only katan somehow... both must be selected; handled by size check */
      const box = v39El("div", "v39-opts is-grid"); box.dataset.role = "forms";
      r.change.forEach(w => {
        const lab = v39El("div", "hint", "Pick the form for “" + w + "”");
        box.append(lab);
        (r.forms[w] || []).forEach(f => {
          const b = document.createElement("button"); b.type = "button"; b.className = "v39-opt"; b.textContent = f; b.dataset.for = w; b.dataset.w = f;
          b.addEventListener("click", () => {
            if (s.done) return;
            if (f === "gdola"){ s.errors++; sfx("bad"); b1Hint(host, "bad", r.fb.gdola); return; }
            state.forms[w] = f;
            box.querySelectorAll('.v39-opt[data-for="' + w + '"]').forEach(x => x.classList.toggle("ok", x === b));
            if (r.change.every(k => state.forms[k])){
              const got = (state.forms.Ze || "Ze") + " glida " + (state.forms.katan || "katan");
              /* capitalize first letter for match */
              const star = s.errors === 0 ? 2 : s.errors === 1 ? 1 : 0;
              if (b1Match(got, r.correct, [])) b1Right(host, r, b, star);
              else { s.errors++; b1Hint(host, "bad", "The answer: " + r.correct); b1Reveal(host, r, r.correct); }
            }
          });
          box.append(b);
        });
      });
      host.append(box);
      const fixBtn = host.querySelector('[data-role="fixgo"]'); if (fixBtn) fixBtn.hidden = true;
    }
    host.append(sent);
    render(["Ze","kafe","katan"]);
    const goFix = () => {
      state.phase = "fix";
      render(["Ze","glida","katan"], "glida");
      b1Hint(host, "", "Tap the words that must change.");
      const go = v39El("button", "btn ghost"); go.type = "button"; go.dataset.role = "fixgo"; go.textContent = "I picked the words";
      go.addEventListener("click", () => {
        if (state.picked.has("katan") && !state.picked.has("Ze")){ s.errors++; b1Hint(host, "bad", r.fb.onlyKatan); }
        if (state.picked.size) showForms();
      });
      host.append(go);
    };
    if (B1.testFast) goFix(); else setTimeout(goFix, 900);
  }

  function b1PlayFinale(host, r){
    const s = ST(); s.sub = 0; s.turnOk = [false, false];
    function turn1(){
      host.innerHTML = "";
      host.append(v39El("div", "b1-ask", r.prompt1));
      r.lines1.forEach(L => host.append(b1Ph(L.who, L.text)));
      const sl = v39El("div", "v39-slots"); const op = v39El("div", "v39-opts is-chips");
      const extra = (r.extra || []).concat(b1Ch() ? (r.extraCh || []) : []);
      const tiles = shuffle(r.tokens.concat(extra));
      s.picked = [];
      tiles.forEach(t => {
        const b = document.createElement("button"); b.type = "button"; b.className = "v39-chip"; b.textContent = t; b.dataset.w = t;
        b.addEventListener("click", () => {
          if (s._lock || b.disabled) return;
          s.picked.push({ w:t, b }); b.disabled = true; b.classList.add("used"); sfx("tap"); paint();
        });
        op.append(b);
      });
      function paint(){
        sl.innerHTML = "";
        for (let i = 0; i < r.tokens.length; i++){
          const slot = document.createElement("button"); slot.type = "button"; slot.className = "v39-slot" + (s.picked[i] ? " full" : "");
          slot.textContent = s.picked[i] ? s.picked[i].w : "";
          slot.addEventListener("click", () => {
            if (s._lock || !s.picked[i]) return;
            const c = s.picked[i]; s.picked.splice(i, 1); c.b.disabled = false; c.b.classList.remove("used"); paint();
          });
          sl.append(slot);
        }
        ck.disabled = s.picked.length !== r.tokens.length;
      }
      const ck = document.createElement("button"); ck.type = "button"; ck.className = "btn"; ck.textContent = "Check";
      ck.addEventListener("click", () => {
        const got = s.picked.map(x => x.w).join(" ");
        if (b1Match(got, r.correct1, r.accept1)){ s.turnOk[0] = true; sfx("good"); b1Hint(host, "good", "Yes."); s._lock = true; goNext(); }
        else {
          sfx("bad");
          const bad = s.picked.map(x => x.w).find(w => r.fb1[w]);
          b1Hint(host, "bad", (bad && r.fb1[bad]) || "Not yet.");
          s.tries++;
          if (s.tries >= 2){ b1Hint(host, "bad", "The answer: " + r.correct1); s._lock = true; goNext(); }
          else { s.picked.forEach(c => { c.b.disabled = false; c.b.classList.remove("used"); }); s.picked = []; paint(); }
        }
      });
      function goNext(){
        const nxt = v39El("button", "btn hh42-next", "Next"); nxt.type = "button";
        nxt.addEventListener("click", turn2);
        const row = v39El("div", "row"); row.append(nxt); host.append(row);
      }
      const row = v39El("div", "row"); row.append(ck); host.append(sl, op, row);
      paint();
    }
    function turn2(){
      s.tries = 0; s._lock = false;
      host.innerHTML = "";
      host.append(v39El("div", "b1-ask", r.prompt2));
      s.sold = Object.assign({}, r.sold2); b1PaintMenu();
      r.lines2.forEach(L => host.append(b1Ph(L.who, L.text)));
      const pick = (t, b) => {
        if (s._lock) return;
        if (b1Match(t, r.correct2, r.accept2)){ s.turnOk[1] = true; if (b) b.classList.add("ok"); sfx("good"); b1Hint(host, "good", "Yes."); }
        else { sfx("bad"); b1Hint(host, "bad", (r.fb2 && r.fb2[t]) || "Not yet."); s.tries++; if (s.tries < 2) return; }
        s._lock = true;
        const nOk = s.turnOk.filter(Boolean).length;
        const star = nOk === 2 ? 2 : nOk === 1 ? 1 : 0;
        b1Finish(host, r, star);
      };
      if (b1Ch()){
        b1TypeIn(host, { correct:r.correct2, accept:r.accept2 }, (got) => pick(got, null), () => {
          b1ShowOpts(host, r, [r.correct2].concat(r.distractors2), pick);
        });
      } else {
        b1ShowOpts(host, r, [r.correct2].concat(r.distractors2), pick);
      }
    }
    turn1();
  }

  function b1Right(host, r, b, star){
    if (ST().done) return;
    ST().done = true; b1ClearThink(); sfx("good");
    if (b) b.classList.add("ok");
    host.querySelectorAll(".v39-opt, .v39-chip, .b1-rw, .hh42-input").forEach(x => x.disabled = true);
    b1Hint(host, "good", (star === 2 ? "Right on the first try!" : "That's it!") + (r.after ? " " + r.after : ""));
    b1Finish(host, r, star);
  }
  function b1Reveal(host, r, answer){
    if (ST().done) return;
    ST().done = true; b1ClearThink();
    host.querySelectorAll(".v39-opt, .v39-chip, .v39-check, .b1-rw, .hh42-input").forEach(x => x.disabled = true);
    if (answer) b1Hint(host, "bad", (host.querySelector(".v39-hint") && host.querySelector(".v39-hint").textContent) || ("The answer: " + answer));
    if (r.after){ const p = v39El("div", "b1-after", r.after); host.append(p); }
    b1Finish(host, r, 0);
  }
  function b1Finish(host, r, star, already){
    const s = ST();
    if (!already){ /* already painted for two-ways mid-state */ }
    if (s._finished) { /* allow two-ways to call again to attach Next */ }
    if (!s._finished){
      s.stars += star;
      s.scores[r.n] = star;
      $("g17stars").textContent = "🪙 " + s.stars + " / 24" + (s.bonus ? (" · +" + s.bonus + " bonus") : "");
      toast((star ? "🪙".repeat(star) + " " : "") + "Order in!");
      b1PaintHud();
      s._finished = true;
    }
    if (!host.querySelector(".hh42-next")){
      const row = v39El("div", "row");
      const n = v39El("button", "btn hh42-next", "Next"); n.type = "button";
      n.addEventListener("click", b1Next); row.append(n); host.append(row);
    }
  }
  function b1Next(){
    const s = ST(); if (!s || s.phase === "end") return;
    s._finished = false; s._lock = false; s.i++; b1Round();
  }

  $("g17start").addEventListener("click", e => {
    if (!B1.st || B1.st.phase !== "intro") return;
    e.stopImmediatePropagation(); sfx("tap"); b1Begin();
  }, true);
  $("g17go").addEventListener("click", e => {
    if (!B1.st || B1.st.phase !== "banner") return;
    e.stopImmediatePropagation();
  }, true);
  $("g17done").addEventListener("click", e => {
    if (!B1.st || B1.st.phase !== "end") return;
    e.stopImmediatePropagation();
    const s = B1.st;
    const stars = s.officialStars || s.stars;
    finish("Shift over!", stars + " / 24 tips", (s.officialRank || s.rank) + ".", "");
  }, true);

  function b1Rank(stars){
    if (stars >= 21) return "Employee of the Month";
    if (stars >= 15) return "Solid Shift";
    return "First Day";
  }
  function b1End(){
    const s = ST(); s.phase = "end"; b1ClearThink();
    $("g17round").hidden = true; $("g17bar").style.width = "100%"; $("g17count").textContent = "";
    s.i = s.rounds.length; b1PaintHud();
    s.rank = b1Rank(s.stars);
    if (!s.review){
      s.officialStars = s.stars; s.officialRank = s.rank; s.officialBonus = s.bonus;
      let best = 0, bestRank = "";
      try{ const o = JSON.parse(localStorage.getItem("hhBoss1v61Best") || "null"); if (o){ best = o.stars || 0; bestRank = o.rank || ""; } }catch(e){}
      if (s.stars > best){ best = s.stars; bestRank = s.rank; try{ localStorage.setItem("hhBoss1v61Best", JSON.stringify({ stars:best, rank:bestRank })); }catch(e){} }
      hhDiffMarkDone("boss1", !b1Ch());
      try{ A.boss1 = 1; if (typeof saveA === "function") saveA(); }catch(e){}
    }
    $("g17stage").textContent = "SHIFT OVER";
    const end = $("g17end"); end.hidden = false; end.innerHTML = "";
    const showStars = s.review ? s.officialStars : s.stars;
    const showRank = s.review ? s.officialRank : s.rank;
    const showBonus = s.review ? s.officialBonus : s.bonus;
    const card = v39El("div", "hh-sn-end");
    card.innerHTML = '<div class="tag">CAFÉ SHIFT</div><div class="en">🪙 ' + showStars + " / 24</div>" +
      (showBonus ? '<p class="hint">Bonus tips: +' + showBonus + "</p>" : "") +
      (b1Ch() ? '<span class="hh42-chtag">Challenge</span>' : "") +
      '<div class="hh-end-rank">' + showRank + "</div>" +
      '<p class="hint">Any rank opens Level 2.</p>' +
      '<p class="hint">Best: ' + (function(){ try{ const o = JSON.parse(localStorage.getItem("hhBoss1v61Best") || "null"); return o ? (o.stars + " · " + o.rank) : (showStars + " · " + showRank); }catch(e){ return String(showStars); } })() + "</p>";
    end.append(card);
    $("g17doneRow").hidden = false;
    $("g17done").textContent = "Continue";
    const misses = (s.review ? [] : s.rounds.filter(r => (s.scores[r.n] || 0) <= 1));
    let row = $("g17pracRow");
    if (!row){
      row = document.createElement("div"); row.className = "row"; row.id = "g17pracRow";
      $("g17doneRow").before(row);
      const b = document.createElement("button"); b.className = "btn ghost"; b.id = "g17prac"; b.type = "button"; b.textContent = "Practice my misses";
      b.addEventListener("click", () => {
        if (!B1.st || B1.st.phase !== "end") return;
        const miss = B1.st.rounds.filter(rr => (B1.st.scores[rr.n] || 0) <= 1);
        if (!miss.length) return;
        B1.st.rounds = miss; B1.st.i = 0; B1.st.phase = "round"; B1.st.review = true; B1.st.stars = 0; B1.st.sold = { glida:true };
        $("g17end").hidden = true; $("g17doneRow").hidden = true; row.hidden = true; b1Round();
      });
      row.append(b);
    }
    row.hidden = !misses.length;
    if (typeof hh41HowBtn === "function") hh41HowBtn("g17", false);
    sfx("win");
  }

  /* hooks already declared below when this block is spliced in place of the old engine */
