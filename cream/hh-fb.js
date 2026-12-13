/* feedback-fix (Eli): build / reply screens show WHO you are talking to, right above the prompt.
   Addressee chip: feminine #FFA8D2, masculine #9CC9F5, group #E4E2DC. Only when the addressee's gender matters
   (the answer uses a to-you form: ata/at, lekha/lakh, shelkha/shelakh, bo/boi, itkha/itakh, ...).
   Reads the round from window.v39State(); never changes game logic. */
(function(){
  "use strict";
  var PEOPLE = { Noa:["f","👧🏻"], Maya:["f","👧🏽"], Dana:["f","👧🏻"], Yonatan:["m","👦🏻"], Yoni:["m","👦🏽"], Ben:["m","👦🏼"] };
  var TO_YOU = /(^|[^a-z'])(ata|at|lekha|lakh|shelkha|shelakh|otkha|otakh|itkha|itakh|elekha|elayikh|bo|boi|shlomkha|shlomekh|mamlitz|mamlitza|tipne|tifni|ra'ita|ra'it|nasata|nasat|hayita|hayit|atem|aten|lakhem|lakhen)([^a-z']|$)/i;
  var T = { en:{ to:"Talking to", m:"a man", f:"a woman", g:"a group", she:"she", he:"he", mf:"m/f" },
            es:{ to:"Le hablas a", m:"un hombre", f:"una mujer", g:"un grupo", she:"ella", he:"él", mf:"m/f" } };
  function lang(){ try{ return (window.HH_I18N && HH_I18N.lang && HH_I18N.lang() === "es") ? "es" : "en"; }catch(e){ return "en"; } }
  function learnerG(){ try{ return (typeof A !== "undefined" && A && A.gender === "f") ? "f" : "m"; }catch(e){ return "m"; } }
  function names(s){ var out = []; Object.keys(PEOPLE).forEach(function(n){ if (new RegExp("\\b" + n + "\\b").test(s || "")) out.push(n); }); return out; }

  function addressee(v){
    var ans = String(v.say || "") + " " + String(v.correct || "") + " " + (v.tokens || []).join(" ");
    if (!TO_YOU.test(ans)) return null;
    var sc = v.scene || {};
    if (sc.line){                                   // someone talks to you: you answer them
      if (/ \/ /.test(sc.line)) return null;        // "lekha / lakh": about you, not about them
      var sp = sc.sp || names(sc.who)[0];
      if (sp && PEOPLE[sp]) return [{ name:sp, g:PEOPLE[sp][0], face:PEOPLE[sp][1] }];
      return null;
    }
    var p = String(sc.text || "") + " " + String(sc.rest || "");
    var youAsk = /\b(ask|asks|tell|tells|suggest|meet|talking to|say to|text)\b/i.test(p);
    var ns = names(p);
    if (!youAsk || !ns.length) return null;
    return ns.map(function(n){ return { name:n, g:PEOPLE[n][0], face:PEOPLE[n][1] }; });
  }

  function chip(list){
    var L = T[lang()], wrap = document.createElement("div"); wrap.className = "hhfb-to";
    var kind = list.length > 1 ? "g" : list[0].g;
    var c = document.createElement("span"); c.className = "hhfb-tochip " + kind;
    var av = document.createElement("span"); av.className = "av"; av.setAttribute("aria-hidden", "true");
    av.textContent = list.length > 1 ? "👫" : list[0].face;
    var tx = document.createElement("span");
    var nm = list.map(function(x){ return x.name; }).join(" + ");
    tx.textContent = L.to + " " + nm + " (" + (kind === "g" ? L.g : kind === "f" ? L.f : L.m) + ")";
    var tag = document.createElement("small"); tag.textContent = kind === "g" ? L.mf : kind === "f" ? L.she : L.he;
    c.append(av, tx, tag); wrap.append(c);
    wrap.setAttribute("role", "note");
    return wrap;
  }

  var busy = false;
  function refresh(){
    if (busy) return; busy = true;
    try{
      document.querySelectorAll("#g16 .v39-round, #g17 .v39-round").forEach(function(host){
        var ask = host.querySelector(".v39-ask"); if (!ask) return;
        var v = null; try{ v = window.v39State && window.v39State(); }catch(e){}
        var old = host.querySelector(".hhfb-to");
        var want = null;
        if (v && (v.mode === "build" || v.mode === "frame") && host.offsetParent !== null) { try{ want = addressee(v); }catch(e){ want = null; } }
        var sig = want ? lang() + "|" + want.map(function(x){ return x.name; }).join("+") : "";
        if (old && old.getAttribute("data-sig") === sig) return;
        if (old) old.remove();
        if (!want) return;
        var c = chip(want); c.setAttribute("data-sig", sig);
        ask.parentNode.insertBefore(c, ask);
      });
    } finally { busy = false; }
  }
  var pending = false;
  function schedule(){ if (pending) return; pending = true; setTimeout(function(){ pending = false; refresh(); }, 30); }
  new MutationObserver(schedule).observe(document.body, { childList:true, subtree:true, characterData:true });
  schedule();
  window.HHFB = { addressee:addressee };
})();
