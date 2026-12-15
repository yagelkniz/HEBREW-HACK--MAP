/* HEBREW HACK v85: CAFE MISSION (Level 1, Lesson 4 "Magic Four", pilot). The data: closed-world word list, partner lines, turns.
   No AI at runtime: every partner line is pre-written and played from a clip (audio/mission/<speaker>-<id>.mp3). Until the clips are recorded the
   game shows captions only. The build check (tools/check-mission.js) fails if any word below is not on the word list.
   Single source of truth: mission-magic-four.md and clips.csv are generated from this file (tools/check-mission.js --write). */
(function(){
  "use strict";
  /* ---------- 1) closed world: the words taught in Level 1 lessons 1-4 (step3, l1_8, l1_7, step4). lat -> Hebrew letters, no niqqud. ---------- */
  var W = [
    /* step3 (Pronouns) */
    ["ani","אני","step3","I"],["ata","אתה","step3","you (to a man)"],["at","את","step3","you (to a woman)"],["hu","הוא","step3","he"],["hi","היא","step3","she"],
    ["anakhnu","אנחנו","step3","we"],["atem","אתם","step3","you (group)"],["aten","אתן","step3","you (women)"],["hem","הם","step3","they"],["hen","הן","step3","they (women)"],
    /* l1_8 (Meet & Greet) */
    ["shalom","שלום","l1_8","hello"],["eikh","איך","l1_8","how"],["korim","קוראים","l1_8","(they) call"],["lekha","לך","l1_8","to you (m)"],["lakh","לך","l1_8","to you (f)"],["li","לי","l1_8","to me"],
    ["me-eifo","מאיפה","l1_8","from where"],["na'im","נעים","l1_8","nice"],["me'od","מאוד","l1_8","very"],["ve-ata","ואתה","l1_8","and you (m)"],["ve-at","ואת","l1_8","and you (f)"],
    /* l1_7 (Thanks, Sorry, Sababa) */
    ["toda","תודה","l1_7","thanks"],["raba","רבה","l1_7","a lot"],["bevakasha","בבקשה","l1_7","please; you're welcome"],["slikha","סליחה","l1_7","sorry; excuse me"],["sababa","סבבה","l1_7","cool"],
    ["be-seder","בסדר","l1_7","OK, fine"],["ein","אין","l1_7","there is no"],["ba'aya","בעיה","l1_7","problem"],["yofi","יופי","l1_7","great"],["ma","מה","l1_7","what"],["nishma","נשמע","l1_7","(it) sounds, is heard"],
    ["boker","בוקר","l1_7","morning",["בקר"]],["tov","טוב","l1_7","good"],["hine","הנה","l1_7","here you go"],["lehitraot","להתראות","l1_7","see you"],
    /* step4 (The Magic Four: want, can, need, love + the café words) */
    ["rotse","רוצה","step4","wants (m)"],["rotsa","רוצה","step4","wants (f)"],["yakhol","יכול","step4","can (m)"],["yekhola","יכולה","step4","can (f)"],
    ["tsarikh","צריך","step4","needs (m)"],["tsrikha","צריכה","step4","needs (f)"],["ohev","אוהב","step4","loves (m)"],["ohevet","אוהבת","step4","loves (f)"],
    ["kafe","קפה","step4","coffee"],["te","תה","step4","tea"],["khalav","חלב","step4","milk"],["uga","עוגה","step4","cake"],["sukar","סוכר","step4","sugar",["סכר"]],["mayim","מים","step4","water"],
    ["glida","גלידה","step4","ice cream"],["pitsa","פיצה","step4","pizza"],["lekhem","לחם","step4","bread"],["shokolad","שוקולד","step4","chocolate"],["okhel","אוכל","step4","food"],
    ["khazak","חזק","step4","strong"],["khalash","חלש","step4","weak"],["kham","חם","step4","hot"],["kar","קר","step4","cold"],["gadol","גדול","step4","big (m)"],["gdola","גדולה","step4","big (f)"],
    ["katan","קטן","step4","small (m)"],["ktana","קטנה","step4","small (f)"],["gam","גם","step4","also"],["ken","כן","step4","yes"],["lo","לא","step4","no, not"],["im","עם","step4","with"]
  ];
  var LEX = {}; W.forEach(function(w){ LEX[w[0]] = w[1]; });

  /* ---------- 2) the partner: a male learner gets Yonatan, a female learner gets Noa (A.gender). Clips: audio/mission/<yonatan|noa>-<id>.mp3 ---------- */
  var PARTNER = { m:{ id:"y", name:"Yonatan", g:"m", face:"👦", pre:"yonatan", voice:"Yonatan", voiceId:"JIxTgeeS5w0UQyBxEnrl" },
                  f:{ id:"n", name:"Noa",     g:"f", face:"👧", pre:"noa",     voice:"Noa (voice: Maya)", voiceId:"UZzDIQRRTW2Id7YBcbgC" } };

  /* line(id, kind, [lat, he] for a male learner, [lat, he] for a female learner or null = same, English, Spanish) */
  var LINES = {};
  function line(id, kind, m, f, en, es){ LINES[id] = { id:id, kind:kind, m:{ lat:m[0], he:m[1] }, f:{ lat:(f||m)[0], he:(f||m)[1] }, en:en, es:es }; }
  /* what the partner asks and says */
  line("ask-greet",  "ask",   ["Boker tov! Ma nishma?","בֹּקֶר טוֹב! מָה נִשְׁמָע?"], null, "Good morning! What's up?", "¡Buenos días! ¿Qué onda?");
  line("ask-coffee", "ask",   ["Ata rotse kafe?","אַתָּה רוֹצֶה קָפֶה?"], ["At rotsa kafe?","אַתְּ רוֹצָה קָפֶה?"], "Do you want coffee?", "¿Quieres café?");
  line("ask-strong", "ask",   ["Kafe khazak?","קָפֶה חָזָק?"], null, "Strong coffee?", "¿Café fuerte?");
  line("ask-milk",   "ask",   ["Ata tsarikh khalav?","אַתָּה צָרִיךְ חָלָב?"], ["At tsrikha khalav?","אַתְּ צְרִיכָה חָלָב?"], "Do you need milk?", "¿Necesitas leche?");
  line("ask-twist",  "ask",   ["Hine, te!","הִנֵּה, תֵּה!"], null, "Here you go, tea!", "¡Aquí tienes, té!");
  line("ask-uga",    "ask",   ["Ata ohev uga?","אַתָּה אוֹהֵב עוּגָה?"], ["At ohevet uga?","אַתְּ אוֹהֶבֶת עוּגָה?"], "Do you love cake?", "¿Te encanta el pastel?");
  line("ask-size",   "ask",   ["Uga gdola?","עוּגָה גְּדוֹלָה?"], null, "A big cake?", "¿Un pastel grande?");
  line("ask-sugar",  "ask",   ["Ata tsarikh sukar?","אַתָּה צָרִיךְ סֻכָּר?"], ["At tsrikha sukar?","אַתְּ צְרִיכָה סֻכָּר?"], "Do you need sugar?", "¿Necesitas azúcar?");
  /* short reactions (said after your answer, then the next question) */
  line("r-yofi",     "react", ["Yofi!","יוֹפִי!"], null, "Great!", "¡Genial!");
  line("r-beseder-toda","react",["Be-seder, toda!","בְּסֵדֶר, תּוֹדָה!"], null, "Fine, thanks!", "¡Bien, gracias!");
  line("r-sababa",   "react", ["Sababa!","סַבַּבָּה!"], null, "Cool!", "¡Sababa!");
  line("r-tov",      "react", ["Tov!","טוֹב!"], null, "Good!", "¡Bien!");
  line("r-twist-fix","react", ["Slikha! Hine, kafe.","סְלִיחָה! הִנֵּה, קָפֶה."], null, "Sorry! Here is the coffee.", "¡Perdón! Aquí está el café.");
  line("r-beseder",  "react", ["Be-seder.","בְּסֵדֶר."], null, "OK.", "Está bien.");
  line("r-end",      "react", ["Sababa! Toda, lehitraot!","סַבַּבָּה! תּוֹדָה, לְהִתְרָאוֹת!"], null, "Cool! Thanks, see you!", "¡Sababa! ¡Gracias, nos vemos!");
  line("huh",        "react", ["Slikha?","סְלִיחָה?"], null, "Sorry? (say it again)", "¿Perdón? (dilo otra vez)");
  /* the model answers: said by the partner as the recast, and by "Say it with me" */
  line("m-greet",    "model", ["Sababa, toda.","סַבַּבָּה, תּוֹדָה."], null, "Great, thanks.", "Genial, gracias.");
  line("m-coffee",   "model", ["Ken, ani rotse kafe.","כֵּן, אֲנִי רוֹצֶה קָפֶה."], ["Ken, ani rotsa kafe.","כֵּן, אֲנִי רוֹצָה קָפֶה."], "Yes, I want coffee.", "Sí, quiero café.");
  line("m-weak",     "model", ["Lo, kafe khalash.","לֹא, קָפֶה חָלָשׁ."], null, "No, weak coffee.", "No, café suave.");
  line("m-nomilk",   "model", ["Lo, ani lo tsarikh khalav.","לֹא, אֲנִי לֹא צָרִיךְ חָלָב."], ["Lo, ani lo tsrikha khalav.","לֹא, אֲנִי לֹא צְרִיכָה חָלָב."], "No, I don't need milk.", "No, no necesito leche.");
  line("m-twist",    "model", ["Lo, ani rotse kafe.","לֹא, אֲנִי רוֹצֶה קָפֶה."], ["Lo, ani rotsa kafe.","לֹא, אֲנִי רוֹצָה קָפֶה."], "No, I want coffee.", "No, quiero café.");
  line("m-cake",     "model", ["Ken, ani ohev uga.","כֵּן, אֲנִי אוֹהֵב עוּגָה."], ["Ken, ani ohevet uga.","כֵּן, אֲנִי אוֹהֶבֶת עוּגָה."], "Yes, I love cake.", "Sí, me encanta el pastel.");
  line("m-size",     "model", ["Ken, uga gdola.","כֵּן, עוּגָה גְּדוֹלָה."], null, "Yes, a big cake.", "Sí, un pastel grande.");
  line("m-sugar",    "model", ["Ken, ani tsarikh sukar.","כֵּן, אֲנִי צָרִיךְ סֻכָּר."], ["Ken, ani tsrikha sukar.","כֵּן, אֲנִי צְרִיכָה סֻכָּר."], "Yes, I need sugar.", "Sí, necesito azúcar.");

  /* ---------- 3) the turns. stage A = repeat (the sentence is on screen), B = answer from an English prompt, C = a real reply (you choose).
     accept = a list of alternatives; each alternative is a list of groups; every group needs ONE of its words (all groups must be met).
     gender = words graded by learner gender (ohev/ohevet, tsarikh/tsrikha). rotse/rotsa are written the same in Hebrew script, so they are never graded.
     pron = the turn expects "ani" (a wrong pronoun is flagged). hint = [English words, first syllables for a man, for a woman]. ---------- */
  var G_TSAR = { m:{ lat:"tsarikh", he:"צריך" }, f:{ lat:"tsrikha", he:"צריכה" } };
  var G_OHEV = { m:{ lat:"ohev", he:"אוהב" }, f:{ lat:"ohevet", he:"אוהבת" } };
  var TURNS = [
    { id:"t1", stage:"A", icon:"👋", ask:"ask-greet", model:"m-greet", react:"r-yofi", reactBranch:{ ve:"r-beseder-toda" },
      prompt:["Say it after him.","Dilo después de él."], goal:["Answer his greeting.","Contesta su saludo."],
      accept:[[["סבבה","בסדר","יופי","תודה","בוקר","נשמע","ואתה","ואת"]]], pron:false, gender:[] },
    { id:"t2", stage:"A", icon:"☕", ask:"ask-coffee", model:"m-coffee", react:"r-sababa",
      prompt:["Say it after him.","Dilo después de él."], goal:["Order your coffee.","Pide tu café."],
      accept:[[["קפה"]], [["כן"],["רוצה"]]], pron:true, gender:[] },
    { id:"t3", stage:"B", icon:"💪", ask:"ask-strong", model:"m-weak", react:"r-tov",
      prompt:["Say: No, weak coffee.","Di: No, café suave."], goal:["Say: No, weak coffee.","Di: No, café suave."],
      accept:[[["חלש"]]], pron:false, gender:[G_OHEV],
      hint:{ en:["weak · coffee","suave · café"], m:"Lo, ka… kha…", f:"Lo, ka… kha…", enFull:null } },
    { id:"t4", stage:"B", icon:"🥛", ask:"ask-milk", model:"m-nomilk", react:"r-sababa",
      prompt:["Say: No, I don't need milk.","Di: No, no necesito leche."], goal:["Say: No, I don't need milk.","Di: No, no necesito leche."],
      accept:[[["לא"],["חלב"]], [["לא"],["צריך","צריכה"]]], pron:true, gender:[G_TSAR],
      hint:{ en:["no · need · milk","no · necesito · leche"], m:"Lo, ani lo tsa… kha…", f:"Lo, ani lo tsri… kha…" } },
    { id:"t5", stage:"C", icon:"🍵", ask:"ask-twist", model:"m-twist", react:"r-twist-fix",
      prompt:["Wrong drink! Tell him what you want.","¡Bebida equivocada! Dile qué quieres."], goal:["Wrong drink! Tell him what you want.","¡Bebida equivocada! Dile qué quieres."],
      accept:[[["קפה"]], [["לא"],["תה"],["רוצה"]]], pron:true, gender:[],
      hint:{ en:["no · I want · coffee","no · quiero · café"], m:"Lo, ani ro… ka…", f:"Lo, ani ro… ka…" } },
    { id:"t6", stage:"C", icon:"🍰", ask:"ask-uga", model:"m-cake", react:"r-yofi", reactBranch:{ no:"r-beseder" },
      prompt:["He asks if you love cake. Answer your way.","Te pregunta si te encanta el pastel. Contesta a tu manera."], goal:["He asks if you love cake. Answer your way.","Te pregunta si te encanta el pastel. Contesta a tu manera."],
      accept:[[["כן","לא","אוהב","אוהבת","רוצה","עוגה","תודה"]]], pron:true, gender:[G_OHEV],
      hint:{ en:["yes · I love · cake","sí · me encanta · pastel"], m:"Ken, ani o… u…", f:"Ken, ani o… u…" } },
    { id:"t7", stage:"C", icon:"🍰", ask:"ask-size", model:"m-size", react:"r-end",
      prompt:["He asks about the size. Your choice.","Te pregunta el tamaño. Tú eliges."], goal:["He asks about the size. Your choice.","Te pregunta el tamaño. Tú eliges."],
      accept:[[["גדולה","קטנה"]], [["כן","לא"],["עוגה"]]], pron:false, gender:[],
      hint:{ en:["big · cake","grande · pastel"], m:"Uga gd…", f:"Uga gd…" } }
  ];
  /* turn 7 when you did NOT want cake (turn 6 answered "no") */
  var TURN7B = { id:"t7b", stage:"C", icon:"🍬", ask:"ask-sugar", model:"m-sugar", react:"r-end",
      prompt:["He asks about sugar. Your choice.","Te pregunta por el azúcar. Tú eliges."], goal:["He asks about sugar. Your choice.","Te pregunta por el azúcar. Tú eliges."],
      accept:[[["כן","לא","צריך","צריכה","סוכר","תודה"]]], pron:true, gender:[G_TSAR],
      hint:{ en:["yes · I need · sugar","sí · necesito · azúcar"], m:"Ken, ani tsa… su…", f:"Ken, ani tsri… su…" } };

  /* sample accepted answers (for the script doc and for tests; the real check is the groups above). {M}/{F} = man / woman form */
  var EXAMPLES = {
    t1:["Sababa, toda.","Be-seder, toda. Ve-ata?","Yofi, toda.","Toda!"],
    t2:["Ken, ani rotse/rotsa kafe.","Ani rotse/rotsa kafe.","Ken, kafe.","Kafe, bevakasha."],
    t3:["Lo, kafe khalash.","Kafe khalash.","Ani rotse/rotsa kafe khalash.","Ani ohev/ohevet kafe khalash."],
    t4:["Lo, ani lo tsarikh/tsrikha khalav.","Lo, khalav.","Ani lo tsarikh/tsrikha."],
    t5:["Lo, ani rotse/rotsa kafe.","Ani rotse/rotsa kafe.","Kafe, toda.","Lo, ani lo rotse/rotsa te."],
    t6:["Ken, ani ohev/ohevet uga.","Ken!","Lo, toda.","Ani rotse/rotsa uga."],
    t7:["Ken, uga gdola.","Uga ktana.","Lo, uga ktana, toda."],
    t7b:["Ken, ani tsarikh/tsrikha sukar.","Lo, toda.","Ken, sukar."]
  };

  window.HH_MISSION = { examples:EXAMPLES, id:"cafe-mission-step4", lesson:"step4", words:W, lex:LEX, partner:PARTNER, lines:LINES, turns:TURNS, turn7b:TURN7B,
    clipDir:"mission/", fixKey:"hh_mission_fix" };
})();
