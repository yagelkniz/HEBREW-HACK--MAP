"use strict";
const V39 = (() => {
  const PUNCT = /[.,!?;:…]+$/;
  const norm = w => String(w).toLowerCase().replace(/^[“"(]+|[”")]+$/g, "").replace(/[.,!?;:…]+$/g, "").replace(/^[¿¡]/, "").trim();
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  /* "A / B": A = the man's form, B = the woman's. Two words when the right side starts with "at" after "ata" ("ata rotze / at rotza"). */
  function gform(text, g){
    if (!text || text.indexOf(" / ") < 0) return text;
    const seg = text.split(" / ");
    let out = seg[0].split(" ");
    for (let i = 1; i < seg.length; i++){
      const right = seg[i].split(" ");
      const k = (right.length > 1 && /^at$/i.test(right[0]) && /^ata$/i.test(out[out.length - 2] || "")) ? 2 : 1;
      const leftK = out.slice(out.length - k), rightK = right.slice(0, k), rest = right.slice(k);
      let keep = g === "f" ? rightK.slice() : leftK.slice();
      const dropped = g === "f" ? leftK : rightK;
      // carry punctuation that sat on the dropped side ("lekha / lakh?" -> "lekha?")
      const pL = (dropped[dropped.length - 1].match(PUNCT) || [""])[0], pK = (keep[keep.length - 1].match(PUNCT) || [""])[0];
      if (g !== "f" && pL && !pK) keep[keep.length - 1] += pL;
      if (g === "f" && /^[A-Z]/.test(leftK[0]) && !/^[A-Z]/.test(keep[0])) keep[0] = cap(keep[0]);
      out = out.slice(0, out.length - k).concat(keep, rest);
    }
    return out.join(" ");
  }
  const other = g => g === "f" ? "m" : "f";
  function fill(text, ctx){ if (ctx.name && !V39_NAMES.includes(ctx.name)) V39_NAMES.push(ctx.name); return gform(String(text), ctx.g).replace(/\{name\}/g, ctx.name || "(your name)"); }
  /* words of a sentence; "Tel Aviv" stays one chip */
  function words(s){
    const t = String(s).replace(/(\S*)Tel Aviv/g, (m, p) => p + "Tel\u00a0Aviv").split(/\s+/).filter(Boolean);
    return t.map(w => w.replace(/\u00a0/g, " "));
  }
  const toks = s => words(s).map(norm).filter(Boolean);
  function lev(a, b){ const m = a.length, n = b.length, d = Array.from({ length:m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[m][n]; }
  function sim(a, b){ a = norm(a); b = norm(b); if (!a || !b) return 0; let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
    return p * 2 + (1 - lev(a, b) / Math.max(a.length, b.length)) * 4; }
  const sentenceLike = w => /[.?!]$/.test(w.trim()) || (/^[A-Z]/.test(w.trim()) && w.trim().split(/\s+/).length > 1);
  const hasLatin = s => /[a-z]/i.test(String(s).replace(/\([^)]*\)/g, ""));
  const quoted = s => { const m = String(s).match(/"([^"]+)"/); return m ? m[1] : ""; };
  /* the scene: who speaks (Dana / Yoni / a voice), their line, the rest (emoji, context); listen = 🔊 rounds */
  function scene(prompt, ctx){
    let p = String(prompt).trim(), listen = false;
    if (p.startsWith("🔊")){ listen = true; p = p.replace(/^🔊\s*/, ""); }
    const m = p.match(/^([^":]{1,40}?):\s*"([^"]+)"\s*(.*)$/);
    if (m){ const who = m[1].trim(), sp = /\bDana\b/.test(who) ? "Noa" : /\bYoni\b/.test(who) ? "Yonatan" : "";
      return { listen, who, sp, line:fill(m[2], ctx), rest:fill(m[3], ctx).trim(), text:"" }; }
    return { listen, who:"", sp:"", line:"", rest:"", text:fill(p, ctx) };
  }
  /* hint: "[icon] [what]: [reason] → [fix]." Two parts joined by " / " when the 2nd one starts with its own "[icon] Word:" */
  function hintParts(h){ return String(h).split(/ \/ (?=\S+ [A-Z][a-z]+:)/).map(s => s.trim()); }
  function pickHint(parts, focus){
    const f = (focus || []).map(norm).filter(Boolean);
    for (const p of parts){ const t = " " + p.toLowerCase().replace(/[.,!?→:]/g, " ") + " "; if (f.some(w => t.includes(" " + w + " "))) return p; }
    return parts[0];
  }
  /* fixed order: each extra chip sits next to the chip it is most like (its "twin"), never reshuffled between rounds */
  function twinOrder(base, extra, flip){
    const out = base.map(t => [t]);
    extra.forEach(x => { let best = 0, bs = -1; base.forEach((t, k) => { const s = sim(t, x); if (s > bs){ bs = s; best = k; } }); out[best].push(x); });
    return out.map(g => flip && g.length > 1 ? [g[1], g[0]].concat(g.slice(2)) : g).flat();
  }
  /* one round, ready to play: mode "pick" (options) | "frame" (sentence with a blank + word chips) | "build" (tap the words in order) */
  function prep(r, ctx, engine){
    const g = ctx.g, ans = fill(r.answer, ctx), nm = t => String(t || "").replace(/\{name\}/g, ctx.name || "(your name)"), en = nm(r.en), sc = scene(r.prompt, ctx);
    let wrong = r.wrong.filter(w => !/^\(.*\)$/.test(w.trim()));
    const otherForm = /other gender/i.test(r.wrong.join(" "));
    wrong = wrong.filter(w => !/other gender/i.test(w)).map(w => fill(w, ctx));
    const A = toks(ans), noLatin = !hasLatin(r.answer), paren = /\(([^)]+)\)/.exec(r.answer);
    // the line said out loud at the end of the round
    let say = ans, sayEn = en;
    if (noLatin || (paren && !/\{name\}/.test(r.answer))) say = sc.line && hasLatin(sc.line) ? sc.line : (paren ? cap(paren[1]) + "." : ans);
    const o = { n:r.n, stage:r.stage, kind:r.kind || "", answer:ans, en, scene:sc, hint:nm(r.hint), hints:hintParts(nm(r.hint)), say, sayEn, listen:sc.listen || r.listen === "answer", listenAns:r.listen === "answer", v81:!!r.v81listen,
      needsAudio:true, timed:false };
    if (otherForm){ const alt = toks(fill(r.answer, { g:other(g), name:ctx.name })); alt.forEach(t => { if (!A.includes(t)) wrong.push(t); }); }
    if (o.kind === "choose"){   // listen-and-understand: whole options as written; the line heard is what you say after
      if (sc.line && hasLatin(sc.line)) o.say = sc.line;
      o.mode = "pick"; o.correct = ans; o.options = twinOrder([ans], wrong.filter(x => x !== ans), r.n % 2 === 0); return o;
    }
    const single = A.length <= 1 || noLatin || !!paren;
    const allSent = wrong.length && wrong.every(sentenceLike);
    const wantPick = single || allSent || r.stage === 1 || o.kind === "pick";
    if (wantPick){
      if (single || allSent){
        const lead = /^[A-Z]/.test(ans.replace(/^[^A-Za-z]+/, "")), pn = (ans.match(PUNCT) || [""])[0];
        const show = w => { let t = String(w).replace(/\s*\([^)]*\)\s*$/, "").trim(); if (lead && !sentenceLike(t)){ t = cap(t); if (pn && !PUNCT.test(t)) t += pn; } return t; };
        o.mode = "pick"; o.correct = show(ans); o.options = twinOrder([o.correct], wrong.map(show).filter(x => x !== o.correct), r.n % 2 === 0); return o;
      }
      // partial chips: one blank in the answer. Where? The word(s) the hint's fix names ("→ ze"), else the place most like the chips
      const W = words(ans), WN = W.map(norm), fix = toks(gform(String(o.hints[0]).split("→").slice(1).join(" ").replace(/\([^)]*\)/g, " ").replace(/\//g, " "), g));
      let s0 = -1, k0 = 0, glue = "";
      const hit = WN.map(t => fix.includes(t));
      if (hit.some(Boolean)){ s0 = hit.indexOf(true); k0 = 1; while (s0 + k0 < W.length && hit[s0 + k0]) k0++; }
      else { const pre = fix.find(f => /-$/.test(f) && WN.some(t => t.startsWith(f) && t !== f)); if (pre){ s0 = WN.findIndex(t => t.startsWith(pre)); k0 = 1; glue = WN[s0].slice(pre.length); } }
      if (s0 < 0){
        const wins = wrong.map(w => { const k = Math.max(1, words(w).length); let best = 0, bs = -1;
          for (let s = 0; s + k <= W.length; s++){ const v = sim(W.slice(s, s + k).join(" "), w); if (v > bs){ bs = v; best = s; } } return [best, k]; });
        if (wins.every(x => x[0] === wins[0][0] && x[1] === wins[0][1])){ s0 = wins[0][0]; k0 = wins[0][1]; }
        else {   // traps in different places: whole-sentence options, each chip swapped in where it belongs
          const opts = wrong.map((w, k) => { const [s, n] = wins[k], W2 = W.slice(), pn = (W2[s + n - 1].match(PUNCT) || [""])[0];
            W2.splice(s, n, (s === 0 ? cap(w) : w) + pn); return W2.join(" "); });
          o.mode = "pick"; o.correct = ans; o.options = twinOrder([ans], opts.filter(x => x !== ans), r.n % 2 === 0); return o;
        }
      }
      if (s0 === 0 && k0 >= W.length && !glue){   // the blank is the whole answer: plain options
        const pn = (ans.match(PUNCT) || [""])[0], show = w => { let t = cap(String(w).trim()); if (pn && !PUNCT.test(t)) t += pn; return t; };
        o.mode = "pick"; o.correct = ans; o.options = twinOrder([ans], wrong.map(show).filter(x => x !== ans), r.n % 2 === 0); return o;
      }
      const seg = W.slice(s0, s0 + k0), punct = (seg[seg.length - 1].match(PUNCT) || [""])[0];
      let cw = seg.join(" ").replace(PUNCT, "");
      if (glue){ cw = cw.slice(0, cw.length - glue.length); }
      o.mode = "frame"; o.before = W.slice(0, s0).join(" "); o.after = (glue ? glue + punct : "") + (W.slice(s0 + k0).length ? (glue ? " " : "") + W.slice(s0 + k0).join(" ") : "");
      o.glue = !!glue; o.punct = glue ? "" : punct; o.lead = s0 === 0;
      o.correct = lowerChip(cw); o.options = twinOrder([o.correct], wrong.map(w => lowerChip(w)).filter(w => norm(w) !== norm(o.correct)), r.n % 2 === 0);
      return o;
    }
    // build: the answer's words + traps (a multi-word trap adds only its new words)
    const extra = [];
    const have = A.slice();
    wrong.forEach(w => { const wt = toks(w); if (wt.length > 1 && !/tel aviv/.test(norm(w))){ wt.forEach(t => { if (!have.includes(t) && !extra.includes(t)) extra.push(t); }); }
      else { const t = norm(w); if (t && !have.includes(t) && !extra.includes(t)) extra.push(t); } });
    let base = A.slice().sort((a, b) => a.localeCompare(b));
    if (base.join(" ") === A.join(" ")) base.reverse();
    if (base.join(" ") === A.join(" ") && base.length > 1) base = base.slice(1).concat(base[0]);
    o.mode = "build"; o.tokens = A; o.correct = ans;
    const label = {}; words(ans).forEach(w => { const n = norm(w); if (n) label[n] = properCase(w.replace(/^[“"(]+|[”")]+$/g, "").replace(PUNCT, "")); });
    o.chips = twinOrder(base, extra, r.n % 2 === 0).map(t => label[t] || lowerChip(t));
    o.display = words(ans);   // with capitals and punctuation, for the slots once right
    return o;
  }
  const PROPER = /^(dana|yoni|tel aviv|eilat|amerika|haifa|yerushalayim|\(your name\))$/;
  function lowerChip(w){ const t = String(w).trim().replace(PUNCT, ""); return t.split(" ").map((x, i, a) => properCase(x, a)).join(" "); }
  /* chip label: lower case, except names (Dana, Yoni, Tel Aviv, Eilat... also after a prefix: be-Eilat) and the learner's name */
  function properCase(x){ const n = x.toLowerCase(), parts = n.split("-"), last = parts[parts.length - 1];
    if (PROPER.test(last) || /^(tel|aviv)$/.test(last) || (x.charAt(0) === x.charAt(0).toUpperCase() && /[A-Z]/.test(x.charAt(0)) && V39_NAMES.includes(x.replace(PUNCT, "")))) { parts[parts.length - 1] = x.split("-").pop().replace(PUNCT, ""); parts[parts.length - 1] = parts[parts.length - 1].charAt(0).toUpperCase() + parts[parts.length - 1].slice(1); return parts.join("-"); }
    return n; }
  const V39_NAMES = [];
  /* build check: index of the first wrong slot, or -1 */
  function firstWrong(r, picked){ for (let i = 0; i < r.tokens.length; i++){ if (norm(picked[i] || "") !== r.tokens[i]) return i; } return picked.length > r.tokens.length ? r.tokens.length : -1; }
  /* the recording of exactly that line, if one exists (file names: lower case, dashes, ch for kh) */
  function clipFor(line, files){
    if (!files || !line) return "";
    const base = String(line).toLowerCase().replace(/[.,!?;:"“”]/g, "").replace(/'/g, "").trim().replace(/\s+/g, "-");
    for (const v of [base, base.replace(/kh/g, "ch"), base.replace(/kh/g, "ch").replace(/tz/g, "tz")]){ if (files.includes(v + ".mp3")) return v + ".mp3"; if (/\?$/.test(line) && files.includes(v + "_q.mp3")) return v + "_q.mp3"; }
    return "";
  }
  return { gform, fill, words, toks, norm, sim, scene, hintParts, pickHint, twinOrder, prep, firstWrong, clipFor, sentenceLike, cap };
})();
if (typeof module !== "undefined") module.exports = V39;
window.V39 = V39;
