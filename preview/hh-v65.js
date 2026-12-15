/* HEBREW HACK v65: audio slots for every clip in recordings-v65-ALL (Level 1).
   Each listed filename is a slot. When the mp3 is dropped into audio/ (and tools/refresh-clips.py is run, which rewrites
   audio/new-clips.json), the slot plays it. Until then the button shows a dimmed 🔊 ("Clip coming soon").
   Slots already covered by an older clip use that clip (alt). Loaded last; nothing else is changed. */
(function(){
  "use strict";
  /* [filename, Latin text, speaker, places, existing clip with another name] */
  var SLOTS = [["kw-shalom.mp3", "shalom", "Eilai", ["kw"], ""], ["kw-eikh-korim-lekha_q.mp3", "eikh korim lekha?", "Eilai", ["kw"], ""], ["kw-eikh-korim-lakh_q.mp3", "Eikh korim lakh?", "Eilai", ["kw", "say"], ""], ["kw-korim-li.mp3", "korim li…", "Eilai", ["kw"], ""], ["kw-me-eifo-ata_q.mp3", "Me-eifo ata?", "Eilai", ["kw", "say"], ""], ["kw-me-eifo-at_q.mp3", "me-eifo at?", "Eilai", ["kw"], ""], ["kw-ani-mi.mp3", "ani mi-… / me-…", "Eilai", ["kw"], ""], ["kw-naim-meod.mp3", "na'im me'od", "Eilai", ["kw"], ""], ["kw-ve-ata_q.mp3", "ve-ata?", "Eilai", ["kw"], ""], ["kw-ve-at_q.mp3", "ve-at?", "Eilai", ["kw"], ""], ["kw-toda.mp3", "toda", "Eilai", ["kw"], ""], ["kw-toda-raba.mp3", "toda raba", "Eilai", ["kw"], ""], ["kw-bevakasha.mp3", "bevakasha", "Eilai", ["kw"], ""], ["kw-slikha.mp3", "slikha", "Eilai", ["kw"], ""], ["kw-sababa.mp3", "sababa", "Eilai", ["kw"], ""], ["kw-be-seder.mp3", "be-seder", "Eilai", ["kw"], ""], ["kw-ein-baaya.mp3", "ein ba'aya", "Eilai", ["kw"], ""], ["kw-yofi.mp3", "yofi", "Eilai", ["kw"], ""], ["kw-ma-nishma_q.mp3", "ma nishma?", "Eilai", ["kw"], ""], ["kw-boker-tov.mp3", "boker tov", "Eilai", ["kw"], ""], ["kw-hine.mp3", "hine", "Eilai", ["kw"], ""], ["kw-lehitraot.mp3", "lehitraot", "Eilai", ["kw"], ""], ["kw-lilmod.mp3", "lilmod", "Eilai", ["kw"], ""], ["kw-laazor.mp3", "laazor", "Eilai", ["kw"], ""], ["kw-liknot.mp3", "liknot", "Eilai", ["kw"], ""], ["kw-lalekhet.mp3", "lalekhet", "Eilai", ["kw"], ""], ["kw-lavo.mp3", "lavo", "Eilai", ["kw"], ""], ["kw-lirot.mp3", "lirot", "Eilai", ["kw"], ""], ["kw-lishmoa.mp3", "lishmoa", "Eilai", ["kw"], ""], ["eikh-korim-lekha_q.mp3", "Eikh korim lekha?", "Yonatan", ["b1", "bub"], ""], ["eikh-korim-lakh_q.mp3", "Eikh korim lakh?", "Yonatan", ["b1", "bub"], ""], ["korim-li.mp3", "Korim li (your name).", "Eilai", ["say"], ""], ["me-eifo-ata_q.mp3", "Me-eifo ata?", "Noa", ["bub"], ""], ["me-eifo-at_q-dana.mp3", "Me-eifo at?", "Noa", ["bub"], ""], ["ani-me-amerika.mp3", "Ani me-Amerika.", "Eilai", ["say"], ""], ["korim-li-yoni-ani-mi-tel-aviv.mp3", "Korim li Yonatan, ani mi-Tel Aviv.", "Yonatan", ["bub"], ""], ["naim-meod-korim-li.mp3", "Na'im me'od! Korim li (your name).", "Eilai", ["say"], ""], ["toda-dana.mp3", "Toda!", "Noa", ["bub"], ""], ["bevakasha.mp3", "Bevakasha!", "Eilai", ["say"], ""], ["boker-tov-yoni.mp3", "Boker tov!", "Yonatan", ["bub"], ""], ["boker-tov-noa.mp3", "Boker tov!", "Noa", ["bub"], ""], ["boker-tov-eilai.mp3", "Boker tov!", "Eilai", ["say"], ""], ["ma-nishma_q.mp3", "Ma nishma?", "Noa", ["b1", "bub"], ""], ["be-seder-ve-at_q.mp3", "Be-seder, ve-at?", "Eilai", ["say"], ""], ["slikha-eilai.mp3", "Slikha!", "Eilai", ["say"], ""], ["slikha-yoni.mp3", "Slikha!", "Yonatan", ["bub"], ""], ["ein-baaya-lehitraot.mp3", "Ein ba'aya, lehitraot!", "Eilai", ["say"], ""], ["hine-noa.mp3", "Hine!", "Noa", ["bub"], ""], ["yofi-toda-raba.mp3", "Yofi, toda raba!", "Eilai", ["say"], ""], ["ata-rotze-kafe_q.mp3", "Ata rotse kafe?", "Yonatan", ["rq"], "ata-rotze-kafe_q.mp3"], ["at-rotza-kafe_q.mp3", "At rotsa kafe?", "Yonatan", ["rq"], "at-rotza-kafe_q.mp3"], ["ken-ani-rotze-kafe.mp3", "Ken, ani rotse kafe.", "Eilai", ["model"], "ken-ani-rotze-kafe.mp3"], ["ken-ani-rotza-kafe.mp3", "Ken, ani rotsa kafe.", "Eilai", ["model"], "ken-ani-rotza-kafe.mp3"], ["gam-ani-yonatan.mp3", "Gam ani!", "Yonatan", ["react"], ""], ["kafe-kham_q.mp3", "Kafe kham?", "Yonatan", ["rq"], ""], ["lo-kafe-kar.mp3", "Lo, kafe kar.", "Eilai", ["model"], ""], ["tov-kafe-kar.mp3", "Tov! Kafe kar!", "Yonatan", ["react"], ""], ["ata-tsarikh-khalav_q.mp3", "Ata tsarikh khalav?", "Yonatan", ["rq"], ""], ["at-tsrikha-khalav_q.mp3", "At tsrikha khalav?", "Yonatan", ["rq"], ""], ["lo-ani-lo-tsarikh-khalav.mp3", "Lo, ani lo tsarikh khalav.", "Eilai", ["model"], ""], ["lo-ani-lo-tsrikha-khalav.mp3", "Lo, ani lo tsrikha khalav.", "Eilai", ["model"], ""], ["tov-lo-khalav.mp3", "Tov! Lo khalav.", "Yonatan", ["react"], ""], ["ata-ohev-shokolad_q.mp3", "Ata ohev shokolad?", "Yonatan", ["rq"], ""], ["at-ohevet-shokolad_q.mp3", "At ohevet shokolad?", "Yonatan", ["rq"], ""], ["ken-ani-ohev-shokolad.mp3", "Ken, ani ohev shokolad.", "Eilai", ["model"], ""], ["ken-ani-ohevet-shokolad.mp3", "Ken, ani ohevet shokolad.", "Eilai", ["model"], ""], ["ata-rotse-glida_q.mp3", "Ata rotse glida?", "Yonatan", ["rq"], ""], ["at-rotsa-glida_q.mp3", "At rotsa glida?", "Yonatan", ["rq"], ""], ["ken-glida-ktana.mp3", "Ken, glida ktana.", "Eilai", ["model"], ""], ["tov-glida-ktana.mp3", "Tov! Glida ktana!", "Yonatan", ["react"], ""], ["ata-rotse-leekhol_q.mp3", "Ata rotse le'ekhol?", "Noa", ["rq"], ""], ["at-rotsa-leekhol_q.mp3", "At rotsa le'ekhol?", "Noa", ["rq"], ""], ["ken-ani-rotse-leekhol-pitsa.mp3", "Ken, ani rotse le'ekhol pitsa.", "Eilai", ["model"], ""], ["ken-ani-rotsa-leekhol-pitsa.mp3", "Ken, ani rotsa le'ekhol pitsa.", "Eilai", ["model"], ""], ["tov-pitsa.mp3", "Tov! Pitsa!", "Noa", ["react"], ""], ["ata-rotse-lishtot-kafe_q.mp3", "Ata rotse lishtot kafe?", "Noa", ["rq"], "p2-06-maya-ata-rotse-lishtot-kafe.mp3"], ["ata-yakhol-lalekhet_q.mp3", "Ata yakhol lalekhet?", "Noa", ["rq"], "p2-10-maya-ata-yakhol-lalekhet.mp3"], ["at-rotsa-lishtot-kafe_q.mp3", "At rotsa lishtot kafe?", "Noa", ["rq"], ""], ["lo-ani-rotse-lishtot-te.mp3", "Lo, ani rotse lishtot te.", "Eilai", ["model"], ""], ["lo-ani-rotsa-lishtot-te.mp3", "Lo, ani rotsa lishtot te.", "Eilai", ["model"], ""], ["tov-gam-ani.mp3", "Tov! Gam ani!", "Noa", ["react"], ""], ["at-yekhola-lalekhet_q.mp3", "At yekhola lalekhet?", "Noa", ["rq"], ""], ["lo-ani-tsarikh-lishon.mp3", "Lo, ani tsarikh lishon.", "Eilai", ["model"], ""], ["lo-ani-tsrikha-lishon.mp3", "Lo, ani tsrikha lishon.", "Eilai", ["model"], ""], ["ani-lo-rotsa-lishon.mp3", "Ani lo rotsa lishon!", "Noa", ["react"], ""], ["ata-ohev-ledaber_q.mp3", "Ata ohev ledaber?", "Noa", ["rq"], ""], ["at-ohevet-ledaber_q.mp3", "At ohevet ledaber?", "Noa", ["rq"], ""], ["ken-ani-ohev-ledaber.mp3", "Ken, ani ohev ledaber.", "Eilai", ["model"], ""], ["ken-ani-ohevet-ledaber.mp3", "Ken, ani ohevet ledaber.", "Eilai", ["model"], ""], ["gam-ani-noa.mp3", "Gam ani!", "Noa", ["react"], ""], ["yonatan-rotse-lishon-veata_q.mp3", "Yonatan rotse lishon. Ve'ata?", "Noa", ["rq"], ""], ["yonatan-rotse-lishon-veat_q.mp3", "Yonatan rotse lishon. Ve'at?", "Noa", ["rq"], ""], ["lo-ani-rotse-ledaber.mp3", "Lo, ani rotse ledaber.", "Eilai", ["model"], ""], ["lo-ani-rotsa-ledaber.mp3", "Lo, ani rotsa ledaber.", "Eilai", ["model"], ""], ["ani-lo-rotse-lishon-ani-tsarikh-lilmod.mp3", "Ani lo rotse lishon. Ani tsarikh lilmod.", "Yonatan", ["b1"], ""], ["shalom-yoni.mp3", "Shalom!", "Yonatan", ["b1"], ""], ["shalom-dana.mp3", "Shalom!", "Noa", ["b1"], ""], ["korim-li-yoni.mp3", "Korim li Yonatan.", "Yonatan", ["b1"], ""], ["me-eifo-at_q-yoni.mp3", "Me-eifo at?", "Yonatan", ["b1"], ""], ["toda-yoni.mp3", "Toda!", "Yonatan", ["b1"], ""], ["efshar-kheshbon-bevakasha_q.mp3", "Efshar kheshbon, bevakasha?", "Noa", ["b1"], ""], ["hine.mp3", "Hine.", "Eilai", ["b1"], ""], ["anakhnu-rotsot-leekhol-pitsa.mp3", "Anakhnu rotsot le'ekhol pitsa.", "Noa", ["b1"], ""], ["ein-lanu-pitsa-yesh-lanu-uga.mp3", "Ein lanu pitsa. Yesh lanu uga.", "Eilai", ["b1"], ""], ["ani-mi-kanada.mp3", "Ani mi-Kanada.", "Noa", ["b1"], ""], ["yesh-lakhem-glida_q.mp3", "Yesh lakhem glida?", "Yonatan", ["b1"], ""], ["yesh-lo-kafe-ein-la-te.mp3", "Yesh lo kafe. Ein la te.", "Eilai", ["b1"], ""], ["yesh-lekha-uga_q.mp3", "Yesh lekha uga?", "Noa", ["b1"], ""], ["yesh-lakh-uga_q.mp3", "Yesh lakh uga?", "Noa", ["b1"], ""]];
  function norm(t){ return String(t || "").toLowerCase().replace(/\(your name\)/g, "\u2026").replace(/[.,!?;:…"’]/g, "").replace(/\s+/g, " ").trim().replace(/…$/, "").trim(); }
  function files(){ return (typeof HH_AUDIO_FILES !== "undefined") ? HH_AUDIO_FILES : []; }
  var NEW = null;   /* null = audio/new-clips.json not read yet: fall back to the app's own list */
  function has(f){ if (!f) return false; if (NEW) return NEW.indexOf(f) >= 0; return files().indexOf(f) >= 0; }
  function resolve(slot){
    if (has(slot[0])) return slot[0];
    if (slot[4] && has(slot[4])) return slot[4];
    return "";
  }
  function find(text, places, speaker){
    var n = norm(text);
    var cands = SLOTS.filter(function(s){ var ns = norm(s[1]);
      var same = ns === n || (/^korim li/.test(ns) && n.indexOf(ns) === 0);   /* "Korim li (your name)." shows as "Korim li <name>." */
      return same && places.some(function(p){ return s[3].indexOf(p) >= 0; }); });
    if (speaker){ var sp = cands.filter(function(s){ return s[2] === speaker; }); if (sp.length) cands = sp; }
    return cands[0] || null;
  }
  /* one button for one or more slots (a Key Words row like "toda / toda raba" plays both, in order) */
  function slotBtn(slot, cls, label){
    var list = Array.isArray(slot[0]) ? slot : [slot];
    var b = document.createElement("button"); b.type = "button";
    b.className = "v65-slot" + (cls ? " " + cls : "");
    b.textContent = "🔊"; b.dataset.slot = list.map(function(x){ return x[0]; }).join(",");
    function avail(){ return list.map(resolve).filter(Boolean); }
    function dim(){ var f = avail(); b.classList.toggle("is-dim", !f.length);
      b.setAttribute("aria-label", (f.length ? "Play: " : "Clip coming soon: ") + (label || list[0][1]));
      if (f.length) b.removeAttribute("title"); else b.title = "Clip coming soon: " + b.dataset.slot; }
    b._v65dim = dim; dim();
    b.addEventListener("click", function(e){
      e.stopPropagation(); e.preventDefault();
      var f = avail();
      if (f.length){ if (window.HH64 && HH64.playSeq) HH64.playSeq(f, b); else if (typeof bgPlay === "function") bgPlay(f); }
      else { try{ toast("Clip coming soon"); }catch(x){} }
    });
    return b;
  }
  function refreshDims(root){
    [].slice.call((root || document).querySelectorAll(".v65-slot")).forEach(function(b){ if (b._v65dim) b._v65dim(); });
  }

  /* ---------- Key Words rows (word table at the top of each lesson) ---------- */
  function kw(){
    var tb = document.getElementById("cjTable"); if (!tb) return;
    [].slice.call(tb.rows).forEach(function(r){
      var cell = r.querySelector(".v64-rowplay"); if (!cell) return;
      var b = cell.querySelector("button"); if (!b || !b.classList.contains("v64-noclip") || b._v65) return;
      var trs = r.querySelectorAll(".hh-cj-tr"); if (!trs.length) return;
      var parts = trs[0].textContent.split("/");
      var slot = [], whole = find(trs[0].textContent, ["kw"]);
      if (whole) slot.push(whole);
      else for (var i = 0; i < parts.length; i++){
        var one = find(parts[i], ["kw"]);
        /* "eikh korim lekha? / lakh?": the second form is the first one with its last word swapped */
        if (!one && i > 0){ var w = parts[0].trim().split(/\s+/); w.pop(); one = find(w.join(" ") + " " + parts[i].trim(), ["kw"]); }
        if (one) slot.push(one);
      }
      if (!slot.length) return;
      b._v65 = 1;
      var nb = slotBtn(slot, "hh40-play v65-kw", parts.join(" / "));
      b.replaceWith(nb);
    });
  }

  /* ---------- FIRST CHAT / QUICK REPLY (v39 engine) ---------- */
  function gameId(){
    try{ var st = window.v39State && v39State(); return st; }catch(e){ return null; }
  }
  function v39(){
    var st = gameId(); if (!st) return;
    var gid = "";
    try{ gid = (typeof L !== "undefined" && L && LESSON[L.pos] && LESSON[L.pos].game) || ""; }catch(e){}
    if (gid !== "L1.7" && gid !== "L1.8") return;
    /* the character's bubble */
    [].slice.call(document.querySelectorAll(".v39-msg:not(.me) .v39-bub")).forEach(function(bub){
      if (bub.querySelector(".v65-slot, .v39-audio.has")) return;
      var line = bub.querySelector(".v39-line"); if (!line) return;
      var who = ((bub.querySelector(".v39-who") || {}).textContent || "").trim();
      var slot = find(line.textContent, ["bub"], who);
      if (!slot) return;
      var soon = bub.querySelector(".v39-audio.soon"); if (soon) soon.remove();
      bub.append(slotBtn(slot, "", line.textContent));
    });
    /* Say It: the model answer (Eilai) */
    var say = document.querySelector(".v39-say");
    if (say && !say.hidden && st.say){
      var btns = say.querySelector(".v39-say-btns"), clipB = say.querySelector(".v39-clip");
      if (btns && clipB){
        var slot = find(st.say, ["say"]);
        var oldS = btns.querySelector(".v65-slot");
        if (!clipB.hidden){          /* the app found a clip for this answer */
          if (slot && !resolve(slot)){
            /* only a look-alike older clip (e.g. "korim li Yoni." for "Korim li (your name)."): use the listed slot instead */
            clipB.hidden = true;
          } else { if (oldS) oldS.remove(); return; }
        }
        if (oldS && (!slot || oldS.dataset.slot !== slot[0])) { oldS.remove(); oldS = null; }
        if (slot && !oldS){ var nb = slotBtn(slot, "pill", st.say); nb.textContent = "🔊 Hear it"; btns.insertBefore(nb, clipB.nextSibling); }
      }
    }
  }

  /* ---------- Reply dialogues (Lesson 4 Yonatan, Lesson 5 Noa) ---------- */
  function reply(){
    [].slice.call(document.querySelectorAll(".hh40-box .hh40-chat")).forEach(function(c){
      if (c.querySelector(".hh40-play, .v65-slot")) return;
      var lat = c.querySelector(".hh40-lat"); if (!lat) return;
      var box = c.closest(".hh40-box"), head = ((box && box.querySelector("h3")) || {}).textContent || "";
      var who = /Noa/.test(head) ? "Noa" : /Yonatan/.test(head) ? "Yonatan" : "";
      if (!who) return;
      var slot = find(lat.textContent, ["rq", "react"], who);
      if (!slot) return;
      c.querySelector(".hh40-bub").append(slotBtn(slot, "", lat.textContent));
    });
    [].slice.call(document.querySelectorAll(".hh40-model")).forEach(function(m){
      var row = m.querySelector(".hh40-tools"); if (!row || row.querySelector(".v65-slot")) return;
      var soon = [].slice.call(row.querySelectorAll(".hh40-soonnote")).filter(function(x){ return /Model clip coming soon/.test(x.textContent); })[0];
      if (!soon) return;
      var lat = (m.querySelector(".hh40-lat") || {}).textContent || "";
      var slot = find(lat, ["model"]); if (!slot) return;
      var nb = slotBtn(slot, "hh40-pill solid", lat); nb.textContent = "🔊 Teacher Eilai";
      soon.replaceWith(nb);
    });
  }

  var t = 0;
  function all(){ try{ kw(); }catch(e){} try{ v39(); }catch(e){} try{ reply(); }catch(e){} try{ b1(); }catch(e){} refreshDims(); }
  function schedule(){ if (t) return; t = setTimeout(function(){ t = 0; all(); }, 80); }   /* v80: throttle, not debounce (a busy page never went quiet) */
  function hook(){
    new MutationObserver(schedule).observe(document.body, { childList:true, subtree:true });
    all();
    try{ fetch("audio/new-clips.json", { cache:"no-store" }).then(function(r){ return r.ok ? r.json() : []; }).then(function(list){
      NEW = Array.isArray(list) ? list : []; all(); }).catch(function(){}); }catch(e){}
  }
  function b1Slot(who, line){
    if (who === "Table 2") who = "Noa";
    var slot = find(line, ["b1"], who); if (!slot) return "";
    var stitched = (window.B1_AUDIO_STITCHED || []).indexOf(line) >= 0;
    var exact = (window.B1_AUDIO || {})[line] && !stitched;
    if (exact) return "";
    return resolve(slot);
  }
  window.HH65 = { slots: SLOTS, find: find, resolve: resolve, refresh: all, b1Slot: b1Slot };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();
})();
