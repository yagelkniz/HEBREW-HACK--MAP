#!/usr/bin/env node
/* Build-time check for the CAFE MISSION (hh-v85).  Usage (from the app folder):
     node tools/check-mission.js            check only; exit code 1 on any problem
     node tools/check-mission.js --write    also write ../mission-magic-four.md, ../clips.csv and audio/mission/clips.json (which clips exist)
   Checks: 1) every Latin AND Hebrew word of every partner line, model answer, accepted-answer group, hint and example is on the closed-world word list;
           2) Latin and Hebrew lines say the same words (word by word);  3) no infinitive / no word outside Lessons 1-4;
           4) the word list matches the lesson data (word keys of step3, l1_8, l1_7 and the app text for step4);
           5) banned copy words and checkmark symbols are absent from the game files. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
const OUT = path.resolve(ROOT, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const win = {}; vm.runInNewContext(read("hh-mission-data.js"), { window: win });
const M = win.HH_MISSION;
const problems = [];
const bad = (m) => problems.push(m);
const NIQ = /[\u0591-\u05C7]/g;
const heTok = s => String(s).replace(NIQ, "").split(/[^\u05D0-\u05EA]+/).filter(Boolean);
const FIN = { "ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ" };
const latTok = s => String(s).toLowerCase().split(/[^a-z'\-\u2026]+/).map(t => t.replace(/^-+|-+$/g, "")).filter(Boolean);

/* ----- word list ----- */
const LAT = {}; const HEB = new Set();
const ALT = {}; M.words.forEach(w => { LAT[w[0]] = w[1]; HEB.add(w[1]); (w[4] || []).forEach(a => { HEB.add(a); ALT[a] = w[1]; }); });
const INFINITIVES = ["lishtot","le'ekhol","leekhol","lalekhet","ledaber","lishon","lilmod","liknot","lirot","lishmoa","la'azor","laazor","leshalem","lehazmin","lavo","lesakhek","lirkod","lashir"];
INFINITIVES.forEach(w => { if (LAT[w]) bad("infinitive on the word list: " + w); });
Object.keys(LAT).forEach(w => { if (/^l[ei]/.test(w) && w !== "lehitraot" && w !== "lekhem" && w !== "lekha" && w !== "li") bad("word list: check this word is not an infinitive: " + w); });

function checkLat(where, text){
  latTok(text).forEach(t => {
    if (t.endsWith("\u2026")){ const p = t.slice(0, -1); if (!Object.keys(LAT).some(w => w.replace(/[^a-z']/g, "").startsWith(p.replace(/[^a-z']/g, "")))) bad(where + ": syllable '" + t + "' starts no known word"); return; }
    if (!(t in LAT)) bad(where + ": '" + t + "' is not on the word list (" + text + ")");
  });
}
function checkHe(where, text){
  heTok(text).forEach(t => { if (!HEB.has(t)) bad(where + ": Hebrew word '" + t + "' is not on the word list"); });
}
let nLines = 0;
Object.keys(M.lines).forEach(id => {
  const L = M.lines[id];
  ["m", "f"].forEach(g => {
    nLines++;
    const w = id + "/" + g, lt = latTok(L[g].lat), ht = heTok(L[g].he);
    checkLat(w, L[g].lat); checkHe(w, L[g].he);
    if (lt.length !== ht.length) bad(w + ": Latin has " + lt.length + " words, Hebrew has " + ht.length);
    else lt.forEach((t, i) => { if (LAT[t] && LAT[t] !== ht[i] && ALT[ht[i]] !== LAT[t]) bad(w + ": '" + t + "' should be " + LAT[t] + " but the Hebrew line has " + ht[i]); });
  });
});
const turns = M.turns.concat([M.turn7b]);
turns.forEach(t => {
  if (!M.lines[t.ask] || !M.lines[t.model] || !M.lines[t.react]) bad(t.id + ": a line id does not exist");
  Object.values(t.reactBranch || {}).forEach(r => { if (!M.lines[r]) bad(t.id + ": missing line " + r); });
  t.accept.forEach(alt => alt.forEach(group => group.forEach(h => checkHe(t.id + " accept", h))));
  (t.gender || []).forEach(g => { checkHe(t.id + " gender", g.m.he + " " + g.f.he); checkLat(t.id + " gender", g.m.lat + " " + g.f.lat); });
  if (t.hint){ checkLat(t.id + " hint m", t.hint.m); checkLat(t.id + " hint f", t.hint.f); }
});
Object.keys(M.examples).forEach(k => M.examples[k].forEach(e => checkLat("example " + k, e)));
const nTurns = M.turns.length;
if (nTurns < 5 || nTurns > 7) bad("a mission should have 5-7 learner turns, it has " + nTurns);

/* ----- the list vs the lesson data ----- */
const data73 = {}; vm.runInNewContext(read("hh-v73-data.js"), { window: data73 });
const wk = data73.HH73_DATA.wk;
const appText = read("index.html").toLowerCase() + read("hh-recall-data.js").toLowerCase();
const wkText = {}; ["step3", "l1_8", "l1_7"].forEach(l => { wkText[l] = JSON.stringify(wk[l]).toLowerCase(); });
const SPELL = { "me'od": "me'od", "ba'aya": "ba'aya", "na'im": "na'im" };
M.words.forEach(([lat, he, src]) => {
  const key = (SPELL[lat] || lat).replace(/'/g, "'");
  if (wkText[src]){ if (!wkText[src].includes(key.replace(/-/g, "")) && !wkText[src].includes(key)) bad("word list: '" + lat + "' is not in the " + src + " word key"); }
  else if (src === "step4"){ const k2 = lat; if (!appText.includes(k2) && !appText.includes(k2.replace("kh", "ch")) && !appText.includes(k2.replace("ts", "tz"))) bad("word list: '" + lat + "' is not in the app text"); }
  else bad("unknown source for " + lat);
});

/* ----- banned copy ----- */
const BANNED = /\b(fluent|fluency|guarantee|guaranteed|free|transliteration|yalla|kniz|gratis|fluidez|garant[i\u00ED]a|transliteraci[o\u00F3]n)\b/i;
["hh-mission-data.js", "hh-mission.js", "hh-mission.css"].forEach(f => {
  if (!fs.existsSync(path.join(ROOT, f))) return;
  read(f).split("\n").forEach((ln, i) => { const m = BANNED.exec(ln); if (m) bad(f + ":" + (i + 1) + ": banned word '" + m[1] + "'"); if (/[\u2713\u2714\u2611\u2705]/.test(ln)) bad(f + ":" + (i + 1) + ": checkmark symbol"); });
});

/* ----- clips ----- */
const clips = [];
["m", "f"].forEach(g => {
  const P = M.partner[g];
  Object.keys(M.lines).forEach(id => { const L = M.lines[id]; clips.push({ file: P.pre + "-" + id + ".mp3", speaker: P.name, he: L[g].he, lat: L[g].lat, id, kind: L.kind }); });
});
const total = clips.reduce((n, c) => n + [...c.he].length, 0);
const perSpk = {}; clips.forEach(c => { perSpk[c.speaker] = (perSpk[c.speaker] || 0) + [...c.he].length; });

if (process.argv.includes("--write")){
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = ["filename,speaker,hebrew_niqqud,latin,characters"].concat(clips.map(c => [c.file, c.speaker, q(c.he), q(c.lat), [...c.he].length].join(",")));
  rows.push(["TOTAL", "", q(clips.length + " clips"), q("Yonatan " + perSpk.Yonatan + " + Noa " + perSpk.Noa), total].join(","));
  fs.writeFileSync(path.join(OUT, "clips.csv"), rows.join("\n") + "\n");
  const dir = path.join(ROOT, "audio", "mission"); fs.mkdirSync(dir, { recursive: true });
  const have = fs.readdirSync(dir).filter(f => /\.mp3$/.test(f)).map(f => "mission/" + f).sort();
  fs.writeFileSync(path.join(dir, "clips.json"), JSON.stringify({ have }) + "\n");
  fs.writeFileSync(path.join(OUT, "mission-magic-four.md"), doc());
}

function doc(){
  const L = id => M.lines[id];
  const row = (id, g) => L(id)[g].lat + "  ·  " + L(id)[g].he;
  const both = id => { const a = L(id).m, b = L(id).f; return a.lat === b.lat ? "**" + a.lat + "**  \n" + a.he : "**" + a.lat + "** (to a man) / **" + b.lat + "** (to a woman)  \n" + a.he + " / " + b.he; };
  const lines = [];
  lines.push("# CAFE MISSION: Level 1, Lesson 4 (Magic Four), pilot script", "",
    "Generated from hh-mission-data.js. Edit the data file, run node tools/check-mission.js --write, and this page and clips.csv refresh.", "",
    "## In 3 lines",
    "1. You walk into Café Sababa. **Yonatan** (man learner) or **Noa** (woman learner) is behind the counter. You order a coffee, with one small twist: he brings the wrong drink.",
    "2. 7 turns, about 90 seconds. Turns 1-2: you repeat (the sentence is on screen). Turns 3-4: you answer from an English prompt. Turns 5-7: real replies, you choose.",
    "3. No AI at runtime. Every line the partner says is written here and plays from a recorded clip. Until the clips exist the screen shows captions only.", "",
    "## Rules of the closed world",
    "- Only words taught in Level 1 lessons 1-4 (pronouns, Meet & Greet, Thanks / Sorry / Sababa, Magic Four). " + M.words.length + " words, listed at the bottom. A build check fails if any script word is missing from that list.",
    "- No infinitives (lishtot, lalekhet...): those are Lesson 5. \"Can\" (yakhol/yekhola) is taught in this lesson but needs an infinitive in a café, so it is on the list and not used in the script.",
    "- Gender: the learner's gender in the app picks the partner and every form. rotse / rotsa are written the same in Hebrew script, so the game never grades them. It does grade ohev / ohevet and tsarikh / tsrikha, and flags a wrong pronoun (ata, hu, hi... instead of ani).",
    "- Support ladder: A = repeat (sentence on screen), B = answer from English, C = a real reply. Hint 1 = the English words, hint 2 = the first syllables, hint 3 = the full sentence + the model plays, and you repeat it. \"Say it with me\" plays the model any time.",
    "- At most one correction per turn, as a recast: the partner says the correct sentence and moves on. No accent score.", "",
    "## The turns", "");
  const all = M.turns.concat([M.turn7b]);
  const stage = { A: "A · repeat", B: "B · from English", C: "C · your own reply" };
  all.forEach(t => {
    lines.push("### " + (t.id === "t7b" ? "Turn 7 (if you did not want cake)" : t.id === "t7" ? "Turn 7 (if you did want cake)" : "Turn " + t.id.slice(1)) + "  [" + stage[t.stage] + "]", "",
      "- **Partner:** " + both(t.ask).replace(/\n/g, " "),
      "- **English:** " + L(t.ask).en,
      "- **On screen:** " + t.prompt[0],
      "- **Model answer (the recast, and \"Say it with me\"):** " + both(t.model).replace(/\n/g, " ") + " (" + L(t.model).en + ")",
      "- **Accepted (examples):** " + M.examples[t.id].join("  |  "));
    if (t.hint) lines.push("- **Hints:** 1) " + t.hint.en[0] + "  2) " + t.hint.m + "  3) the model sentence");
    const gw = (t.gender || []).map(g => g.m.lat + " (man) / " + g.f.lat + " (woman)");
    if (gw.length) lines.push("- **Gender graded:** " + gw.join(", ") + (t.pron ? "; wrong pronoun flagged" : ""));
    else if (t.pron) lines.push("- **Wrong pronoun flagged** (not ani)");
    const rb = t.reactBranch ? Object.keys(t.reactBranch).map(k => "if " + ({ ve: "you asked ve-ata/ve-at back", no: "you said no (lo)" }[k] || k) + ": " + L(t.reactBranch[k]).m.lat).join("; ") : "";
    lines.push("- **Partner reacts:** " + L(t.react).m.lat + (rb ? "  (" + rb + ")" : ""), "");
  });
  lines.push("## Branches and what goes wrong", "",
    "- **Turn 6 branches turn 7:** a yes (or anything else) goes to the cake size (turn 7); a no (lo) goes to the sugar question (turn 7, sugar).",
    "- **Wrong answer:** 1st miss: " + L("huh").m.lat + " (partner asks again, hint 1 offered). 2nd miss: the partner says the model sentence (the one recast) and moves on.",
    "- **Silence:** a short note, \"Tap the mic and say it\". After two silences the next hint opens by itself.",
    "- **English:** the game notes it was English, no miss is counted, and hint 1 opens. The mic uses he-IL, so English is only noticed when the browser returns Latin letters.",
    "- **Right words, wrong gender or pronoun:** accepted, then one recast with the wrong word and the right word shown as chips (blue #9CC9F5 for a man's form, pink #FFA8D2 for a woman's form, grey for a pronoun).",
    "- **No speech recognition on the device:** record-and-compare. You record yourself, play your voice and the model, then tap \"I said it\" (turn 6: you tell the game yes or no).", "",
    "## End feedback", "",
    "Two things done well and one thing to fix, built from what was actually said: the turns done without a hint, the twist, your own reply in turn 6, a correct ohev/ohevet or tsarikh/tsrikha, otherwise the number of turns said out loud. The \"one to fix\" is saved in localStorage (" + M.fixKey + ") so a later warm-up can use it (see the hook note in hh-mission.js).", "",
    "## Clips to record", "",
    clips.length + " clips, " + total + " characters of Hebrew with niqqud (Yonatan " + perSpk.Yonatan + ", Noa " + perSpk.Noa + "). Voices: Yonatan " + M.partner.m.voiceId + ", Noa = Maya " + M.partner.f.voiceId + ". Details in clips.csv. Put the mp3 files in audio/mission/ and run node tools/check-mission.js --write.", "",
    "## Word list (" + M.words.length + " words)", "");
  const by = {}; M.words.forEach(w => { (by[w[2]] = by[w[2]] || []).push(w[0]); });
  Object.keys(by).forEach(k => lines.push("- **" + k + ":** " + by[k].join(", ")));
  return lines.join("\n") + "\n";
}

console.log("lines checked: " + nLines + " · turns: " + nTurns + " (+1 branch) · words on list: " + M.words.length + " · clips: " + clips.length + " · characters: " + total);
if (problems.length){ console.log("FAIL: " + problems.length + " problem(s)"); problems.forEach(p => console.log(" - " + p)); process.exit(1); }
console.log("OK: every script word is on the word list.");
