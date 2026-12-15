/* hh-l2g-l21.js — L2.1 PRICE TAG, the Boss-1-style prototype: Yonatan's stall in the shuk. Twist: catch the overcharge.
   Rounds: 1 read&pick · 2 build (ask it) · 3 hear&pick · 4 catch it by ear (twist) · 5 build&say · 6 hear&say finale (you run the stall; Noa asks you). */
(function(){
  "use strict";
  if (!window.HHL2G) return;
  var CL = {
    "Ze ole shmone shekel.|Yonatan":"ze-ole-shmone-shekel.mp3", "Ze ole eser shekel.|Yonatan":"ze-ole-eser-shekel.mp3",
    "Shalosh shekel.|Yonatan":"shalosh-shekel.mp3", "Sheva shekel.|Yonatan":"sheva-shekel.mp3",
    "Shney kilo tapuzim, bevakasha.|Yonatan":"shney-kilo-tapuzim-bevakasha.mp3",
    "Kama ze ole?|Eli":"kama-ze-ole_q.mp3",
    "Kama ze ole?|Maya":"kama-ze-ole_q-maya.mp3",           /* NEW (not recorded yet): Noa's question in her own voice */
    "Toda raba!|Yonatan":"toda-raba-yonatan.mp3", "Ha-ba ba-tor!|Yonatan":"b1n-ha-ba-ba-tor.mp3" };
  var TXT = {
    en:{ sign:"SHUK HA-CARMEL", stall:"STALL 12", sub:"Friday morning · Tel Aviv", card:"YONATAN · fruit stall", noa:"NOA · customer",
      goal:"Buy oranges at Yonatan's stall and don't get overcharged. Lose all 3 hearts and he closes up.",
      ph1:"AT THE STALL", ph2:"RUSH HOUR", ph2sub:"Watch the prices", next:"\"Next customer!\"",
      c1:"Read the price tag. Tap how you say it.", c2:"Ask him the price: build the question.", c3:"Listen. Tap the price tag you heard.",
      c4:"Look at the tag. Is that the price he says?", c4b:"Tell him the real price.", c5:"Two kilos of oranges, please: build it, then say it.", c5s:"Now say it.",
      c6:"Yonatan stepped out. Noa asks YOU the price. Look at the tag and answer.",
      same:"Same as the tag", diff:"Not the tag price",
      w1:"shalosh = 3. shesh (6) and shmone (8) sound close, so check the tag.", w2:"Start with Kama (how much). Then ze, then ole.", w3:"Listen for the number: eser = 10.",
      w4:"The tag says 7 (sheva). He said shmone (8).", w5:"Two kilos is shney kilo, not shtayim kilo.",
      win:"The stall is yours!", loseT:"Yonatan closed the stall." },
    es:{ sign:"SHUK HA-CARMEL", stall:"PUESTO 12", sub:"Viernes por la mañana · Tel Aviv", card:"YONATAN · puesto de fruta", noa:"NOA · clienta",
      goal:"Compra naranjas en el puesto de Yonatan sin que te cobre de más. Si pierdes los 3 corazones, cierra el puesto.",
      ph1:"EN EL PUESTO", ph2:"HORA PICO", ph2sub:"Ojo con los precios", next:"\"¡El siguiente!\"",
      c1:"Lee la etiqueta del precio. Toca cómo se dice.", c2:"Pregúntale el precio: arma la pregunta.", c3:"Escucha. Toca la etiqueta que oíste.",
      c4:"Mira la etiqueta. ¿Es ese el precio que dice?", c4b:"Dile el precio real.", c5:"Dos kilos de naranjas, por favor: arma la frase y dila.", c5s:"Ahora dila.",
      c6:"Yonatan salió un momento. Noa te pregunta el precio a TI. Mira la etiqueta y responde.",
      same:"Igual que la etiqueta", diff:"No es el de la etiqueta",
      w1:"shalosh = 3. shesh (6) y shmone (8) suenan parecido: mira la etiqueta.", w2:"Empieza con Kama (cuánto). Luego ze y luego ole.", w3:"Escucha el número: eser = 10.",
      w4:"La etiqueta dice 7 (sheva). Él dijo shmone (8).", w5:"Dos kilos es shney kilo, no shtayim kilo.",
      win:"¡El puesto es tuyo!", loseT:"Yonatan cerró el puesto." } };
  function rounds(m){
    var Y = "Yonatan";
    return [
      { type:"pick", ph:1, cue:"c1", tag:"₪3", opts:["Shalosh shekel.", "Shesh shekel.", "Shmone shekel."], ans:"Shalosh shekel.", why:"w1", model:[CL["Shalosh shekel.|Yonatan"]] },
      { type:"build", ph:1, cue:"c2", goalIc:"🍋 ₪ ❓", build:["Kama", "ze", "ole"], tiles:["ole", "zot", "Kama", "ma", "ze", "eifo"], ans:"Kama ze ole?", he:"כַּמָּה זֶה עוֹלֶה?", why:"w2", model:[CL["Kama ze ole?|Eli"]] },
      { type:"hearpick", ph:1, cue:"c3", sp:Y, line:"Ze ole eser shekel.", en:"", tagOpts:["₪2", "₪5", "₪8", "₪10"], tagAns:"₪10", why:"w3" },
      { type:"catch", ph:2, cue:"c4", sp:Y, line:"Ze ole shmone shekel.", tag:"₪7", optSame:"same", optDiff:"diff", why:"w4",
        say:{ cue:"c4b", ans:"Sheva shekel.", model:[CL["Sheva shekel.|Yonatan"]] } },
      { type:"build", ph:2, cue:"c5", goalIc:"🍊🍊 2 kg", build:["Shney", "kilo", "tapuzim", "bevakasha"], tiles:["tapuzim", "shtayim", "bevakasha", "kilo", "ze", "Shney"],
        ans:"Shney kilo tapuzim, bevakasha.", he:"שְׁנֵי קִילוֹ תַּפּוּזִים, בְּבַקָּשָׁה.", why:"w5", model:[CL["Shney kilo tapuzim, bevakasha.|Yonatan"]],
        say:{ cue:"c5s", ans:"Shney kilo tapuzim, bevakasha.", he:"שְׁנֵי קִילוֹ תַּפּוּזִים, בְּבַקָּשָׁה.", model:[CL["Shney kilo tapuzim, bevakasha.|Yonatan"]] } },
      { type:"hearsay", ph:2, cue:"c6", who:"Maya", sp:"Maya", line:"Kama ze ole?", he:"כַּמָּה זֶה עוֹלֶה?", en:"How much is it?", tag:"₪8",
        say:{ cue:"c6", ans:"Ze ole shmone shekel.", model:[CL["Ze ole shmone shekel.|Yonatan"]] } } ];
  }
  HHL2G.register("L2.1", { name:"Price Tag · Shuk Ha-Carmel", avatar:"icons/av-l21.webp", theme:"shuk", props:"🍋🍊🍅🍇🥬", clips:CL, tx:TXT, rounds:rounds });
})();
