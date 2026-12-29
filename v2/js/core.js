"use strict";
/* HEBREW HACK v2 · core: state, text, audio, recorder, shell (onboarding, home, lesson), step router.
   Content lives in data/course.json. Each step type is an engine in E[...] (this file, scene.js, mech.js, l1.js). */

/* ---------------- state ---------------- */
const KEY = "hh_v2";
const S = (() => { try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } })();
S.lang = S.lang || "en"; S.xp = S.xp || 0; S.streak = S.streak || 0; S.done = S.done || {}; S.hard = S.hard || {}; S.lv = S.lv || 1; S.best = S.best || {}; S.rev = S.rev || {};
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
/* Dec 2026: FIRST WORDS was added as step 0 of Pronouns. Shift saved step indices once; a learner who had started the lesson gets the new step as done. */
if (!S.mig1){ const d = S.done.step3; if (d && d.length) S.done.step3 = [0].concat(d.map(i => i + 1)); S.mig1 = 1; save(); }
/* ?open=1 opens every step (for the teacher and testers); ?open=0 turns it off */
(() => { const q = new URLSearchParams(location.search).get("open"); if (q === "1"){ S.open = true; S.teacher = true; if (!S.name){ S.name = "Eilai"; S.g = S.g || "m"; } save(); } else { if (q === "0") S.open = false; if (S.teacher || q === "0"){ S.teacher = false; save(); } } })();   // teacher mode lasts only while ?open=1 is in the link
let C = null;              // course data
const E = {};              // engines by step type
let VIEW = { name:"home" };

/* ---------------- text ---------------- */
const es = () => S.lang === "es";
const tx = (en, esText) => es() ? esText : en;
const T = s => { if (!s) return ""; if (!es()) return s; return (C && C.es[s]) || s; };   // data string → Spanish when we have it
const Lo = o => o ? (es() ? (o.es || o.en) : o.en) : "";
const h = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
/* Latin letters on screen: ts for צ (data still has some tz), never Hebrew script */
const lat = s => String(s == null ? "" : s).replace(/\b([Rr])otz/g, "$1ots").replace(/tz/g, "ts").replace(/Tz/g, "Ts").replace(/TZ/g, "TS").replace(/[\u0590-\u05FF]+/g, "").replace(/\s{2,}/g, " ");
const H = s => h(lat(s));
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const latinName = n => /^[A-Za-zÀ-ÿ'’ .-]+$/.test(n || "") && /[A-Za-z]/.test(n || "");
const nm = () => latinName(S.name) ? S.name : "Eli";
const G = () => S.g === "f" ? "f" : "m";
const ctx = () => ({ g:G(), name:nm() });
function bump(k, n){ k = String(k).toLowerCase(); S.hard[k] = Math.max(0, (S.hard[k] || 0) + n); save(); }
const PRAISE = ["Yofi!", "Sababa!", "Metsuyan!", "Kol ha-kavod!", "Wow!"];
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
const gcls = g => g === "m" ? "he" : g === "f" ? "she" : "uni";

/* first-person forms for a woman (the data often has the man's form only) */
const FEM = { rotse:"rotsa", rotze:"rotza", tsarikh:"tsrikha", tzarikh:"tzrikha", ohev:"ohevet", yakhol:"yekhola", gar:"gara", oved:"ovedet", lomed:"lomedet", ba:"ba'a", holekh:"holekhet", sameakh:"smekha", ayef:"ayefa", omed:"omedet", yoshev:"yoshevet", medaber:"medaberet", ohav:"ohevet" };
function mine(s){   // "Ani rotse / rotsa kafe" → the learner's form; "Ani rotse kafe" → rotsa for a woman
  s = V39.gform(String(s), G());
  if (G() === "f" && /^(ken, |lo, )?ani\b/i.test(s)) s = s.replace(/\b([a-z']+)\b(?!-)/gi, w => { const f = FEM[w.toLowerCase()]; return f ? (w[0] === w[0].toUpperCase() ? cap(f) : f) : w; });
  return s;
}

/* ---------------- audio ---------------- */
const LIVE = "https://yagelkniz.github.io/HEBREW-HACK--MAP/preview/audio/";
/* on GitHub Pages v2 shares the recordings and video of /preview/ (no fourth copy of the audio) */
const ONPAGES = /github\.io$/.test(location.hostname);
const ABASE = ONPAGES ? "../preview/audio/" : "audio/", VBASE = ONPAGES ? "../preview/video/" : "video/";
const AU = new Audio(); AU.preload = "auto";
let chainTok = 0, unlocked = false, RATE = 1;
document.addEventListener("pointerdown", () => {
  if (unlocked) return; unlocked = true; if (!AU.paused) return;
  AU._u = true; AU.muted = true; AU.src = ABASE + "ani.mp3";
  AU.play().then(() => { if (AU._u) AU.pause(); AU.muted = false; AU._u = false; }).catch(() => { AU.muted = false; AU._u = false; });
}, true);
function stopAudio(){ chainTok++; try{ AU.pause(); }catch(e){} }
function play(list, done){
  list = [].concat(list).flatMap(x => String(x || "").split("|")).filter(Boolean); stopAudio(); const tok = chainTok; let i = 0;
  const next = () => {
    if (tok !== chainTok) return;
    if (i >= list.length){ done && done(); return; }
    const f = list[i++]; let moved = false, tried = false, wd = null;
    const go = () => { if (moved || tok !== chainTok) return; moved = true; clearTimeout(wd); setTimeout(next, 140); };
    AU._u = false; AU.muted = false; AU.onended = go;
    AU.onerror = () => { if (tok !== chainTok) return; if (!tried){ tried = true; AU.src = LIVE + f; AU.play().catch(() => {}); } else go(); };
    AU.src = NEWA.has(f) ? "audio2/" + f + "?a=" + AVER : ABASE + f; AU.playbackRate = RATE; wd = setTimeout(go, 12000);
    AU.play().catch(e => { if (e && e.name === "NotAllowedError") go(); });
  };
  next();
}
/* which recording says this line? */
const AVER = "1798515055";   /* bump when audio2 files are re-recorded under the same name */
let CLIPS = {}, FILESET = new Set(), NEWA = new Set();
const ckey = s => lat(String(s)).toLowerCase().replace(/[“”"¿¡.,!?;:…()]/g, "").replace(/['’]/g, "").replace(/\s+/g, " ").trim();
function indexClips(){
  FILESET = new Set(C.files.concat(C.files2 || [])); NEWA = new Set(C.files2 || []);
  const add = (l, c) => { if (l && c && FILESET.has(c)){ const k = ckey(l); if (!CLIPS[k]) CLIPS[k] = c; } };
  Object.values(C.wk).forEach(a => a.forEach(w => { add(w.lat, w.clip); }));
  Object.values(C.gtab).forEach(a => a.forEach(w => add(w.lat, w.clip)));
  Object.values(C.recall.items).forEach(a => a.forEach(w => add(w.lat, w.clip)));
  C.recall.combos.forEach(w => add(w.lat, w.clip));
  Object.values(C.g2).forEach(g => (g.cards || []).forEach(w => add(w.lat, w.clip)));
  ["p1a", "mini", "p2", "words", "ex", "cafe"].forEach(k => (C.h40[k] || []).forEach(w => add(w.tr, w.f)));
  Object.values(C.lists).forEach(a => a.forEach(w => add(w[0], w[4])));
  Object.values(C.say).forEach(a => Array.isArray(a) && a.forEach(w => { if (w.id) add(w.tr, w.id + ".mp3"); }));
}
/* lines with no single recording: play two clips one after the other */
const CHAIN = {};
[["Ein ba'aya! Hine.", "kw-ein-baaya.mp3|hine.mp3"], ["Boker tov! Ma nishma?", "boker-tov-eilai.mp3|kw-ma-nishma_q.mp3"], ["Ma ata rotse lishtot?", "s7_08.mp3|kw-lishtot.mp3"]].forEach(([l, c]) => { CHAIN[ckey(l)] = c; });
/* a character's own recording of a line (Noa / Yonatan): slug + "--noa.mp3", questions first try "-q--noa.mp3" */
function charClip(line, sp){
  if (!line || !sp) return "";
  const b = String(line).toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), w = String(sp).toLowerCase();
  const tries = (/\?\s*$/.test(line) ? [b + "-q--" + w + ".mp3"] : []).concat([b + "--" + w + ".mp3"]);
  return tries.find(f => FILESET.has(f)) || "";
}
function clipOf(line){
  if (!line) return "";
  const k = ckey(line); if (CLIPS[k]) return CLIPS[k]; if (CHAIN[k]) return CHAIN[k];
  const base = k.replace(/\s+/g, "-");
  const vars = [base, base.replace(/kh/g, "ch"), base.replace(/ts/g, "tz"), base.replace(/kh/g, "ch").replace(/ts/g, "tz"), base.replace(/ch/g, "kh")];
  for (const v of vars){ if (FILESET.has(v + ".mp3")) return v + ".mp3"; if (FILESET.has(v + "_q.mp3")) return v + "_q.mp3"; if (FILESET.has("kw-" + v + ".mp3")) return "kw-" + v + ".mp3"; if (FILESET.has("kw-" + v + "_q.mp3")) return "kw-" + v + "_q.mp3"; }
  return "";
}

/* ---------------- sound effects ---------------- */
let AC = null;
function tone(fs, d, type, vol){ try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime;
  fs.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(vol || .07, t + i * d); g.gain.exponentialRampToValueAtTime(.0008, t + i * d + d * 1.8);
    o.connect(g); g.connect(AC.destination); o.start(t + i * d); o.stop(t + i * d + d * 1.9); }); }catch(e){} }
const sfx = { tap(){ tone([700], .04, "sine", .04); }, pop(){ tone([520, 780], .05, "triangle", .05); }, ok(){ tone([660, 880], .09, "triangle"); },
  no(){ tone([240, 190], .12, "sine", .05); }, win(){ tone([523, 659, 784, 1046], .11, "triangle"); }, snap(){ tone([1500, 300], .03, "square", .03); }, tick(){ tone([1200], .02, "square", .02); } };

/* ---------------- microphone ---------------- */
const MIC = { stream:null, failed:false };
async function micOn(){
  if (MIC.stream) return true; if (MIC.failed) return false;
  try{ MIC.stream = await navigator.mediaDevices.getUserMedia({ audio:true }); return !!window.MediaRecorder; }catch(e){ MIC.failed = true; return false; }
}
/* a record button: tap to start, tap to stop (auto stop at 5 s). cb(url) */
function recButton(btn, status, cb){
  let rec = null, chunks = [];
  /* the button says what it does: Record yourself → Stop → Record again */
  const small = btn.classList.contains("sm");
  const label = t => { if (small) btn.textContent = t === "stop" ? "■" : "🎙️"; else btn.innerHTML = t === "stop" ? "■ " + tx("Stop", "Parar") : "🎙️ " + (t === "again" ? tx("Record again", "Grabar otra vez") : tx("Record yourself", "Grábate")); };
  label("first");
  btn.onclick = async () => {
    if (rec && rec.state === "recording"){ rec.stop(); return; }
    if (!(await micOn())){ toast(tx("No microphone here. Say it out loud.", "No hay micrófono aquí. Dilo en voz alta.")); cb && cb(null); return; }
    stopAudio(); chunks = []; try{ rec = new MediaRecorder(MIC.stream); }catch(e){ cb && cb(null); return; }
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => { btn.classList.remove("on"); label("again"); const url = URL.createObjectURL(new Blob(chunks, { type:rec.mimeType || "audio/webm" })); if (status){ status.innerHTML = '<button class="chip mine" type="button">▶ ' + tx("Hear myself", "Escucharme") + '</button>'; status.querySelector(".mine").onclick = () => playUrl(url); } cb && cb(url); };
    rec.start(); btn.classList.add("on"); label("stop"); status && (status.textContent = tx("Recording… say it now", "Grabando… dilo ahora"));
    setTimeout(() => { if (rec && rec.state === "recording") rec.stop(); }, 5000);
  };
}
function playUrl(u){ if (!u) return; stopAudio(); new Audio(u).play().catch(() => {}); }

/* ---------------- ui helpers ---------------- */
function toast(m){ const o = $(".toast"); o && o.remove(); const d = document.createElement("div"); d.className = "toast"; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function sheet(html){ const v = document.createElement("div"); v.className = "veil"; v.innerHTML = '<div class="sheet"><div class="grab"></div>' + html + "</div>";
  v.addEventListener("click", e => { if (e.target === v) v.remove(); }); document.body.appendChild(v); return v; }
function confetti(){ const c = document.createElement("div"); c.className = "confetti"; const cols = ["#FAACCC", "#DDFB49", "#FFC233", "#3ED598", "#1E4A3A", "#FF9F45"];
  for (let i = 0; i < 46; i++){ const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length]; p.style.animationDelay = Math.random() * .5 + "s"; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 2600); }
function flash(){ const f = $("#flash"); f.classList.remove("go"); void f.offsetWidth; f.classList.add("go"); }
function langToggle(){ return '<div class="lang"><button data-lang="en" class="' + (es() ? "" : "on") + '">EN</button><button data-lang="es" class="' + (es() ? "on" : "") + '">ES</button></div>'; }
document.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b){ S.lang = b.dataset.lang; save(); document.documentElement.lang = S.lang; render(); } });
function touchStreak(){ const d = new Date(); const day = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); if (S.last === day) return;
  const y = new Date(Date.now() - 864e5), yd = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate(); S.streak = S.last === yd ? S.streak + 1 : 1; S.last = day; }
const playBtn = (clip, cls) => clip ? '<button class="pb ' + (cls || "") + '" data-clip="' + h(clip) + '" aria-label="Play">▶</button>' : "";
function bindClips(root){ (root || document).querySelectorAll("[data-clip]").forEach(b => b.onclick = e => { e.stopPropagation(); play(b.dataset.clip.split("|")); }); }
const alive = v => () => VIEW === v;

/* ---------------- daily Review: graduated interval recall (Pimsleur) ----------------
   Every item has a box. Box 0 = due tomorrow, then 1, 3, 7, 14, 30 days. Easy moves it up a box, Hard sends it back to box 0. */
const GAPS = [1, 1, 3, 7, 14, 30];
function dayStr(d){ d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function inDays(n){ return dayStr(new Date(Date.now() + n * 864e5)); }
function addRev(it, box){
  if (!it || !it.lat) return; const k = ckey(it.lat); if (!k) return;
  const old = S.rev[k]; box = box || 0;
  if (old && old.b <= box && box > 0) return;   // already scheduled sooner
  S.rev[k] = { lat:it.lat, en:it.en || "", es:it.es || it.en || "", clip:it.clip || clipOf(it.lat), emo:it.emo || "", b:box, due:inDays(GAPS[box]) };
  save();
}
const revDue = () => Object.keys(S.rev).filter(k => S.rev[k].due <= dayStr());
function review(){
  const keys = shuffle(revDue()).slice(0, 12); let k = 0, said = 0;
  const one = () => {
    if (k >= keys.length){ touchStreak(); save(); track("review_done"); sfx.win(); confetti();
      $("#app").innerHTML = '<div class="top"><button class="bk" id="back">⌂ ' + tx("Home", "Inicio") + '</button></div><div class="gbody"><div class="say res"><div class="kicker">' + tx("REVIEW DONE", "REPASO HECHO") + '</div><div class="big">🔁 ' + said + '</div><span class="sub">' + tx("lines said out loud · back tomorrow with new ones", "frases dichas en voz alta · mañana vuelven otras") + '</span></div><button class="cta" id="hm">' + tx("Back to my journey", "Volver a mi recorrido") + '</button></div>';
      $("#back").onclick = $("#hm").onclick = () => go({ name:"home" }); return; }
    const it = S.rev[keys[k]];
    $("#app").innerHTML = '<div class="gh"><button class="bk" id="gbk">⌂ ' + tx("Home", "Inicio") + '</button><div class="bar"><i style="width:' + (k / keys.length * 100) + '%"></i></div><span class="chip lime">⚡ ' + S.xp + '</span></div><div class="gbody"><div class="kicker">🔁 ' + tx("DAILY REVIEW", "REPASO DIARIO") + ' · ' + (k + 1) + ' / ' + keys.length + '</div>' +
      '<div class="say"><div class="emo">' + (it.emo || "🗣️") + '</div><div class="en big2">' + h(es() ? (it.es || it.en) : it.en) + '</div><svg class="ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="rg" cx="22" cy="22" r="19"/></svg><p class="sub">' + tx("Say it in Hebrew, out loud, before the ring closes.", "Dilo en hebreo, en voz alta, antes de que se cierre el círculo.") + '</p><div id="rv"></div></div><button class="cta" id="sh">' + tx("I said it · show me", "Ya lo dije · muéstramelo") + '</button></div>';
    $("#gbk").onclick = () => go({ name:"home" });
    const rg = $("#rg"); rg.style.transition = "stroke-dashoffset 6s linear"; requestAnimationFrame(() => requestAnimationFrame(() => rg.style.strokeDashoffset = "120"));
    $("#sh").onclick = () => { said++; S.xp += 1; $("#rv").innerHTML = '<div class="tr">' + H(it.lat) + '</div>'; it.clip && play(it.clip);
      $("#sh").outerHTML = '<div class="pair"><button class="ghost" id="hd">' + tx("Hard", "Difícil") + '</button><button class="cta" id="ez">' + tx("Easy", "Fácil") + '</button></div>';
      $("#ez").onclick = () => { sfx.ok(); it.b = Math.min(it.b + 1, GAPS.length - 1); it.due = inDays(GAPS[it.b]); save(); k++; one(); };
      $("#hd").onclick = () => { sfx.tap(); it.b = 0; it.due = inDays(1); bump(it.lat, 1); save(); k++; one(); }; };
  };
  one();
}

/* ---------------- course structure ---------------- */
const ORDER = () => C.levels.flatMap(l => l.ids);
const LES = id => C.lessons[id];
const done = id => (S.done[id] = S.done[id] || []);
const isDone = (id, i) => done(id).includes(i);
const parts = id => LES(id).parts;
const pathOf = id => parts(id).map((p, i) => Object.assign({ i }, p)).filter(p => !p.opt && p.type !== "soon");
function nextIdx(id){ const n = pathOf(id).find(p => !isDone(id, p.i)); return n ? n.i : -1; }
function stepOpen(id, i){ const p = parts(id)[i]; return S.open || p.opt || isDone(id, i) || i === nextIdx(id); }
const lessonDone = id => nextIdx(id) === -1;
const countable = id => parts(id).filter(p => p.type !== "soon" && !p.opt).length;
function complete(id, i){ if (!isDone(id, i)){ done(id).push(i); S.xp += parts(id)[i].xp || 0; track("step_done", id, i); if (lessonDone(id)) track("lesson_done", id);
    (C.levels || []).forEach(L => { const k = "L" + L.n; if (L.ids.includes(id) && L.ids.every(lessonDone) && !(S.lvT || {})[k]){ S.lvT = Object.assign({}, S.lvT, { [k]:1 }); track("level_done", k); } }); }
  touchStreak(); save(); }
function levelOf(id){ return C.levels.find(l => l.ids.includes(id)); }
function before(id){ const o = ORDER(); return o.slice(0, o.indexOf(id)); }
const LV_ES = { 1:"Primeras palabras, frases reales", 2:"Vida de café", 3:"Mi gente, mi semana", 4:"Por Israel" };
const LV_PROM_ES = { 1:"Al final del nivel 1 puedes decir quién eres, de dónde eres, qué quieres y qué tienes.", 2:"Al final del nivel 2 puedes hacer preguntas, pedir y pagar en un café, decir dónde vives y trabajas, decir la hora y unir dos ideas.", 3:"Al final del nivel 3 puedes hablar de tu familia, tus sentimientos y tus pasatiempos, comprar en el mercado, hacer planes por teléfono y planear tu semana.", 4:"Al final del nivel 4 puedes comprar ropa, comer fuera, preguntar el camino, tomar el autobús, planear un fin de semana y contar lo que pasó." };
function keyword(id){ const L = LES(id); if (/^boss/.test(id)) return ""; const slot = L.slot ? L.slot : ""; if (C.glyph[slot]) return C.glyph[slot][0];
  const K = { step3:"ani", step4:"rotse", step5:"le'ekhol", step6:"yesh li", step7:"ma?", step8:"tova" }; return K[id] || ""; }

/* ---------------- router ---------------- */
/* ---------------- waitlist: Supabase table public.waitlist (insert-only for the app; the key is the project's public publishable key) ---------------- */
const WAITLIST = { url:"https://aucinqkpdqxgaobjifif.supabase.co/rest/v1/waitlist", key:"sb_publishable_z0nouSCjBxTRfcMfR5ITFQ_nP9WBfgg" };
const FREE_FIRST = 2;   // lessons 1-2 open without an email; all of Level 1 stays free
const okEmail = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e || "") && e.length <= 254;
function joinList(email, source){
  return fetch(WAITLIST.url, { method:"POST", headers:{ apikey:WAITLIST.key, "Content-Type":"application/json", Prefer:"return=minimal" }, body:JSON.stringify({ email, source, lang:S.lang }) })
    .then(r => r.ok || r.status === 409).catch(() => false);
}
function flushList(){ (S.listQ || []).slice().forEach(q => joinList(q.e, q.s).then(ok => { if (ok){ S.listQ = (S.listQ || []).filter(x => !(x.e === q.e && x.s === q.s)); save(); } })); }
function queueList(e, src){ track("email_given", src); S.listQ = (S.listQ || []).filter(x => !(x.e === e && x.s === src)).concat([{ e:e, s:src }]); save(); flushList(); }
/* ---------------- progress events: Supabase public.events (insert-only). Anonymous device id; the email is attached once the learner leaves one.
   Off in teacher mode (?open=1) and on localhost. Read the views funnel / learner_progress / dropoff in the Supabase dashboard. */
const TRACK = { url:"https://aucinqkpdqxgaobjifif.supabase.co/rest/v1/events", key:WAITLIST.key };
function track(event, lesson, step){
  try{
    if (S.teacher || /[?&]open=1/.test(location.search) || /^(localhost|127\.)/.test(location.hostname)) return;
    if (!S.dev){ S.dev = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 40); save(); }
    fetch(TRACK.url, { method:"POST", keepalive:true, headers:{ apikey:TRACK.key, "Content-Type":"application/json", Prefer:"return=minimal" },
      body:JSON.stringify({ device:S.dev, email:S.email || null, event, lesson:lesson ? String(lesson).slice(0, 20) : null, step:Number.isInteger(step) ? step : null, lang:S.lang === "es" ? "es" : "en", gender:S.g === "f" || S.g === "m" ? S.g : null }) }).catch(() => {});
  }catch(e){}
}
/* ---------------- paid access: Levels 2-4. Eilai adds a row to Supabase public.learners (email); the code is generated there and he sends it to the buyer. ---------------- */
const ACCESS = { rpc:"https://aucinqkpdqxgaobjifif.supabase.co/rest/v1/rpc/check_access", checkout:"", full:"$89", launch:"$69", launchUntil:"2027-01-31", taste:"" };
/* launch price until the end of launchUntil (learner's local day), then the full price, automatically */
const onLaunch = () => !!ACCESS.launch && new Date() <= new Date(ACCESS.launchUntil + "T23:59:59");
Object.defineProperty(ACCESS, "price", { get: () => onLaunch() ? ACCESS.launch : ACCESS.full });
const untilTxt = () => { const d = new Date(ACCESS.launchUntil + "T12:00:00"); return d.toLocaleDateString(es() ? "es" : "en", { month:"long", day:"numeric" }); };   // checkout: paste the payment link here when sales open. taste: a Level 2 lesson id left free (e.g. "step7"), "" = off
const TASTE = ACCESS.taste || (/[?&]taste=1/.test(location.search) ? "step7" : "");
const paid = () => !!S.teacher || (S.tags || []).includes("hh-bundle");
const lockedPaid = id => !paid() && id !== TASTE && ORDER().indexOf(id) >= C.levels[0].ids.length;
/* onboarding "Why Hebrew?": one optional tap, used to say on the upgrade screen which level fits */
const MOTIVES = [
  { k:"trip", e:"✈️", en:"A trip to Israel", es:"Un viaje a Israel", up:["For your trip: Level 4 is Out in Israel. You buy clothes, eat out, ask the way and take the bus.", "Para tu viaje: el nivel 4 es Out in Israel. Compras ropa, comes afuera, preguntas el camino y tomas el bus."] },
  { k:"family", e:"👨‍👩‍👧", en:"Family or a partner", es:"Familia o pareja", up:["For your family: Level 3 is My People, My Week. You talk about family and feelings and make plans on the phone.", "Para tu familia: el nivel 3 es My People, My Week. Hablas de la familia y los sentimientos y haces planes por teléfono."] },
  { k:"move", e:"🏠", en:"Moving to Israel", es:"Mudarme a Israel", up:["For your move: Levels 2–4 cover the café, where you live and work, the shuk, the bus and the phone.", "Para tu mudanza: los niveles 2–4 cubren el café, dónde vives y trabajas, el shuk, el bus y el teléfono."] },
  { k:"roots", e:"💛", en:"My roots", es:"Mis raíces", up:["For your roots: Levels 2–4 take you from first words to real talk about your people and your week.", "Para tus raíces: los niveles 2–4 te llevan de las primeras palabras a hablar de verdad sobre tu gente y tu semana."] },
  { k:"fun", e:"🎉", en:"Just for fun", es:"Por diversión", up:null }];
/* upgrade screen: "Can you answer?" Three questions from Levels 2-4. The learner tries out loud, then checks; each answer says where it is taught. */
const UP_TRY = [
  { id:"l2_2", who:["☕", "Yonatan, at his café", "Yonatan, en su café"], q:["Eifo ata gar?", "Eifo at gara?"], qc:["eifo-ata-gar--yonatan.mp3", "eifo-at-gara--yonatan.mp3"], qen:"Where do you live?", qes:"¿Dónde vives?",
    a:["Ani gar be-Tel Aviv.", "Ani gara be-Tel Aviv."], ac:["ani-gar-be-tel-aviv.mp3", "ani-gara-be-tel-aviv.mp3"], aen:"I live in Tel Aviv.", aes:"Vivo en Tel Aviv." },
  { id:"l2_8", who:["🕯️", "Noa, at Friday dinner", "Noa, en la cena del viernes"], q:["Kar lekha?", "Kar lakh?"], qc:["kar-lekha--noa.mp3", "kar-lakh--noa.mp3"], qen:"Are you cold?", qes:"¿Tienes frío?",
    a:["Kham li.", "Kham li."], ac:["kham-li.mp3", "kham-li.mp3"], aen:"I'm hot.", aes:"Tengo calor." },
  { id:"l3_9", who:["🚌", "Yonatan, the day after your trip", "Yonatan, el día después de tu paseo"], q:["Eifo hayita etmol?", "Eifo hayit etmol?"], qc:["eifo-hayita-etmol--yonatan.mp3", "eifo-hayit-etmol--yonatan.mp3"], qen:"Where were you yesterday?", qes:"¿Dónde estuviste ayer?",
    a:["Hayiti ba-shuk.", "Hayiti ba-shuk."], ac:["hayiti-ba-shuk.mp3", "hayiti-ba-shuk.mp3"], aen:"I was at the market.", aes:"Estuve en el mercado." }];

function checkAccess(email, code){
  return fetch(ACCESS.rpc, { method:"POST", headers:{ apikey:WAITLIST.key, "Content-Type":"application/json" }, body:JSON.stringify({ p_email:email, p_code:code }) })
    .then(r => r.ok ? r.json() : undefined).catch(() => undefined);
}
function upgradeScreen(){
  track("upgrade_view");
  const back = VIEW, paidLv = C.levels.slice(1), nL = paidLv.reduce((n, l) => n + l.ids.filter(x => !/^boss/.test(x)).length, 0);
  const l1 = C.levels[0].ids, l1left = l1.filter(x => !lessonDone(x)), l1next = l1left[0];
  const per = Math.ceil(parseFloat(String(ACCESS.price).replace(/[^0-9.]/g, "")) / nL * 10) / 10;
  const LV_PITCH = { 2:["☕", "Order, pay and ask questions.", "Pide, paga y pregunta."], 3:["🕯️", "Family, feelings and plans.", "Familia, sentimientos y planes."], 4:["🚌", "Shop, eat out and get around.", "Compra, come afuera y muévete."] };
  const lvRows = paidLv.map(l => { const pt = LV_PITCH[l.n] || ["", "", ""], ls = l.ids.filter(x => !/^boss/.test(x));
    return '<details class="lvc"><summary><span class="lve">' + pt[0] + '</span><span class="lvt"><i>' + tx("LEVEL ", "NIVEL ") + l.n + '</i><b>' + h(es() ? LV_ES[l.n] : l.title) + '</b><span>' + h(es() ? pt[2] : pt[1]) + '</span></span><span class="lvm">' + ls.length + tx(" lessons", " lecciones") + ' ▾</span></summary>' +
      '<ol>' + ls.map(x => '<li>' + h(T(LES(x).title)) + '</li>').join("") + '<li>⚔️ ' + tx("Boss", "Jefe") + '</li></ol></details>'; }).join("");
  const gi = S.g === "f" ? 1 : 0, lvOf = id => (C.levels.find(l => l.ids.includes(id)) || {}).n;
  const prev = UP_TRY.filter(t => C.lessons[t.id] && FILESET.has(t.qc[gi]) && FILESET.has(t.ac[gi])).map((t, k) => '<div class="tryc"><span class="trywho">' + t.who[0] + ' ' + h(es() ? t.who[2] : t.who[1]) + '</span><button class="tryq" data-clip="' + h(t.qc[gi]) + '"><span class="pb">▶</span><b>' + H(t.q[gi]) + '</b></button>' +
    '<button class="tryshow" data-k="' + k + '">' + tx("I answered. Show me ▾", "Ya respondí. Muéstrame ▾") + '</button>' +
    '<div class="tryans" id="ta' + k + '" hidden><button class="tryq ans" data-clip="' + h(t.ac[gi]) + '"><span class="pb">▶</span><b>' + H(t.a[gi]) + '</b></button>' +
    '<span class="sub" style="text-align:left">' + h(es() ? t.qes : t.qen) + ' → ' + h(es() ? t.aes : t.aen) + '<br>' + tx("You learn this in Level ", "Esto lo aprendes en el nivel ") + lvOf(t.id) + ' · ' + h(T(LES(t.id).title)) + '</span></div></div>').join("");
  const nudge = l1next ? '<div class="card col" style="text-align:left;border-color:var(--ink)"><b>' + tx("First, finish Level 1. It's on us.", "Primero termina el nivel 1. Es sin costo.") + '</b><span class="sub" style="text-align:left">' +
      tx("You have " + l1left.length + " of " + l1.length + " Level 1 lessons left. Levels 2–4 build on them.", "Te quedan " + l1left.length + " de " + l1.length + " lecciones del nivel 1. Los niveles 2–4 se construyen sobre ellos.") + '</span>' +
      '<button class="cta" id="l1go">' + tx("Continue Level 1: ", "Seguir el nivel 1: ") + h(T(LES(l1next).title)) + '</button></div>' : "";
  const buy = ACCESS.checkout ? '<a class="cta" id="buy" href="' + h(ACCESS.checkout) + '" target="_blank" rel="noopener">' + tx("Get Levels 2–4 · ", "Obtén los niveles 2–4 · ") + ACCESS.price + '</a>' :
    '<b>' + tx("Levels 2–4 open soon. Get an email when they do:", "Los niveles 2–4 abren pronto. Recibe un email cuando abran:") + '</b><input class="txt" id="wem" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="you@email.com" value="' + h(S.email || "") + '"><small class="sub emnote">' + tx("I'll use it to send you your progress and reminders. No spam.", "Lo usaré para enviarte tu progreso y recordatorios. Sin spam.") + '</small><button class="cta" id="wjoin">' + tx("Tell me when it opens", "Avísame cuando abra") + '</button>';
  const value = '<div class="card col" id="wbox" style="text-align:left">' + (onLaunch() ? '<span class="tag" style="align-self:flex-start">' + tx("LAUNCH PRICE · until " + untilTxt(), "PRECIO DE LANZAMIENTO · hasta el " + untilTxt()) + '</span>' : '') +
    '<b style="font-size:26px">' + (onLaunch() ? '<s style="opacity:.45;font-size:20px;font-weight:700">' + ACCESS.full + '</s> ' : '') + ACCESS.price + ' <span class="sub" style="font-weight:600">' + tx("one payment · no subscription", "un solo pago · sin suscripción") + '</span></b>' +
    (onLaunch() ? '<span class="sub" style="text-align:left">' + tx("After " + untilTxt() + " the price goes up to " + ACCESS.full + ".", "Después del " + untilTxt() + " el precio sube a " + ACCESS.full + ".") + '</span>' : '') +
    '<span class="sub" style="text-align:left">' + tx(nL + " lessons and 3 bosses: about $" + per.toFixed(2) + " a lesson.", nL + " lecciones y 3 jefes: unos $" + per.toFixed(2) + " por lección.") + '</span>' + buy + '</div>';
  $("#app").innerHTML = '<div class="top"><img class="logo" src="img/logo.png" alt="HEBREW HACK">' + langToggle() + '</div><div class="gbody" style="gap:14px;padding-bottom:96px">' +
    '<div class="greet card" style="margin:6px 0"><img src="img/avatar.webp" alt=""><div><b>' + (l1next ? tx("This lesson is in Levels 2–4", "Esta lección está en los niveles 2–4") : tx("Level 1 done. Keep the Hebrew going!", "Nivel 1 hecho. ¡Sigue con el hebreo!")) + '</b><span>' +
      tx("Same teacher, same voices, same short out-loud lessons. Just more you can say.", "El mismo profe, las mismas voces, las mismas lecciones cortas en voz alta. Solo que dices más.") + '</span></div></div>' +
    nudge +
    (() => { const m = MOTIVES.find(x => x.k === S.why); return m && m.up ? '<div class="card col" style="text-align:left"><b>' + m.e + ' ' + h(es() ? m.up[1] : m.up[0]) + '</b></div>' : ""; })() +
    (prev ? '<div class="col" style="gap:10px"><b style="font-size:20px">' + tx("Noa and Yonatan have questions for you", "Noa y Yonatan tienen preguntas para ti") + '</b><span class="sub" style="text-align:left">' + tx("Tap ▶, answer them out loud, then check.", "Toca ▶, respóndeles en voz alta y luego revisa.") + '</span>' + prev +
      '<div class="card col" id="trynote" style="text-align:left;border-color:var(--ink)" hidden><b>' + tx("Not yet? That's normal. A few lessons ago you couldn't say your name in Hebrew. After Levels 2–4 you'll answer them.", "¿Todavía no? Es normal. Hace unas lecciones no sabías decir tu nombre en hebreo. Después de los niveles 2–4 les vas a responder.") + '</b></div></div>' : "") +
    '<div class="col" style="gap:10px"><b style="font-size:20px">' + tx("What's inside", "Qué incluye") + '</b>' + lvRows + '</div>' +
    value +
    '<details class="card col" style="text-align:left"><summary><b>' + tx("Already bought? Enter your access code", "¿Ya compraste? Escribe tu código de acceso") + '</b></summary><div class="col" style="gap:10px;margin-top:10px"><input class="txt" id="aem" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="' + tx("The email you paid with", "El email con el que pagaste") + '" value="' + h(S.email || "") + '"><input class="txt" id="aco" autocapitalize="characters" autocomplete="off" maxlength="12" placeholder="' + tx("Code from Eilai, e.g. 7F3A9C21", "Código de Eilai, ej. 7F3A9C21") + '"><button class="ghost" id="ago">' + tx("Unlock", "Desbloquear") + '</button></div></details>' +
    '</div><div class="dock"><button class="ghost" id="bk">' + tx("Back to the map", "Volver al mapa") + '</button></div>';
  bindClips($("#app"));
  $$(".tryshow").forEach(b => b.onclick = () => { sfx.tap(); $("#ta" + b.dataset.k).hidden = false; b.remove(); $("#trynote").hidden = false; });
  $("#bk").onclick = () => { S.lv = 1; save(); go({ name:"home" }); };
  const lg = $("#l1go"); lg && (lg.onclick = () => go({ name:"lesson", id:l1next }));
  const wj = $("#wjoin");
  wj && (wj.onclick = () => { const e = $("#wem").value.trim().toLowerCase(); if (!okEmail(e)) return toast(tx("Type a valid email, like dana@gmail.com", "Escribe un email válido, como dana@gmail.com"));
    S.email = S.email || e; S.wl = 1; save(); queueList(e, "upgrade"); sfx.win(); $("#wjoin").outerHTML = '<b>🎉 ' + tx("You're on the list. I'll email you when Levels 2–4 open.", "Estás en la lista. Te escribiré cuando abran los niveles 2–4.") + '</b>'; $("#wem").remove(); });
  $("#ago").onclick = () => { const e = $("#aem").value.trim().toLowerCase(), c = $("#aco").value.trim().toUpperCase();
    if (!okEmail(e) || c.length < 6) return toast(tx("Type your email and the code from Eilai", "Escribe tu email y el código de Eilai"));
    $("#ago").disabled = true;
    checkAccess(e, c).then(tags => { $("#ago").disabled = false;
      if (tags === undefined) return toast(tx("No connection. Try again in a moment.", "Sin conexión. Inténtalo de nuevo en un momento."));
      if (!tags || !tags.includes("hh-bundle")) return toast(tx("That email and code don't match. Check the code Eilai sent you.", "El email y el código no coinciden. Revisa el código que te envió Eilai."));
      S.email = e; S.tags = tags; S.acode = c; save(); sfx.win(); confetti(); toast(tx("Levels 2–4 are open. Enjoy!", "¡Los niveles 2–4 están abiertos! ¡Disfruta!")); go(back); });
  };
}
// A learner who started further in (placement test / "I know some") meets the email screen after finishing 2 lessons, not on entry.
const needEmail = id => !S.email && !S.teacher && ORDER().indexOf(id) >= FREE_FIRST && (!S.open || ORDER().filter(x => lessonDone(x)).length >= 2);
function emailGate(){
  const back = VIEW;
  $("#app").innerHTML = '<div class="top"><img class="logo" src="img/logo.png" alt="HEBREW HACK">' + langToggle() + '</div><div class="gbody" style="gap:16px">' +
    '<div class="greet card" style="margin:6px 0"><img src="img/avatar.webp" alt=""><div><b>' + tx("Two lessons done! 🎉", "¡Dos lecciones hechas! 🎉") + '</b><span>' + tx("You already say hi, your name and where you're from.", "Ya saludas, dices tu nombre y de dónde eres.") + '</span></div></div>' +
    '<div class="card col"><b>' + tx("Level 1 is on us. Leave your email to keep going.", "El nivel 1 es sin costo. Deja tu email para seguir.") + '</b><input class="txt" id="em" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="you@email.com" value="' + h(S.email || "") + '"><small class="sub emnote">' + tx("I'll use it to send you your progress and reminders. No spam.", "Lo usaré para enviarte tu progreso y recordatorios. Sin spam.") + '</small>' +
    (() => { const left = C.levels[0].ids.filter(x => !lessonDone(x) && !/^boss/.test(x)).length; return '<span class="sub" style="text-align:left">' + tx("Next: " + h(T(LES(back.id).title)) + ". Still open for you: " + left + " lessons and Boss 1.", "Sigue: " + h(T(LES(back.id).title)) + ". Todavía abiertas para ti: " + left + " lecciones y el jefe 1.") + '</span>'; })() +
    '<span class="sub" style="text-align:left">' + tx("I'll only write to you about the course. Want it removed? Just tell me. – Eilai", "Solo te escribiré sobre el curso. ¿Quieres que lo borre? Solo dímelo. – Eilai") + '</span></div>' +
    '</div><div class="dock"><button class="cta" id="go">' + tx("Keep learning", "Seguir aprendiendo") + '</button><button class="ghost" id="bk">' + tx("Back to the map", "Volver al mapa") + '</button></div>';
  $("#bk").onclick = () => go({ name:"home" });
  $("#go").onclick = () => { const e = $("#em").value.trim().toLowerCase(); if (!okEmail(e)) return toast(tx("Type a valid email, like dana@gmail.com", "Escribe un email válido, como dana@gmail.com"));
    S.email = e; save(); queueList(e, "after_lesson2"); sfx.win(); go(back); };
}
function go(v){ stopAudio(); VIEW = v; window.scrollTo(0, 0); render(); }
function render(){
  document.documentElement.lang = S.lang;
  if (VIEW.name === "welcome") return welcome();
  if (!S.name || !S.g || !latinName(S.name)){ if (S.skipW && VIEW.name === "home") return home(); return S.welcomed ? onboarding() : welcome(); }
  if (VIEW.name === "home") return home();
  if ((VIEW.name === "lesson" || VIEW.name === "step") && lockedPaid(VIEW.id)) return upgradeScreen();
  if ((VIEW.name === "lesson" || VIEW.name === "step") && needEmail(VIEW.id)) return emailGate();
  if (VIEW.name === "lesson") return lesson(VIEW.id);
  if (VIEW.name === "step") return openStep(VIEW.id, VIEW.i);
  if (VIEW.name === "review") return review();
}
function openStep(id, i){
  const p = parts(id)[i];
  let k = p.type;
  if (k === "game") k = "g" + p.g + (p.g === 22 ? p.mech : p.g === 20 ? (p.rc || "warm") : "");
  const eng = E[k];
  if (!eng){ shell(id, i, '<div class="say"><div class="emo">🛠️</div><p class="q">' + h(p.name) + '</p><p class="sub">' + tx("This game is being rebuilt. Mark it done for now.", "Este juego se está reconstruyendo. Márcalo como hecho por ahora.") + '</p></div><button class="cta" id="dn">' + tx("Done", "Listo") + '</button>'); $("#dn").onclick = () => finishStep(id, i); return; }
  eng(id, i, p);
}

/* ---------------- onboarding ---------------- */
/* ---------------- welcome: how it works, by doing it (before name/gender) ----------------
   4 short cards: hear a word, say it, build a sentence, then a peek at a scene. Skippable. ?welcome=1 shows it again. */
function welcome(){
  // A getting-to-know-you chat with Noa. From the first second the learner speaks; each answer sets up their course (name, ata/at, why, level).
  let g = S.g || "", name = "", why = "", st = 0, done = false;
  const top = '<div class="top"><img class="logo" src="img/logo.png" alt="HEBREW HACK"><div class="row" style="gap:8px;align-items:center"><button class="wskip" id="wskip">' + tx("Skip to the map →", "Ir al mapa →") + '</button>' + langToggle() + '</div></div>';
  const chat = () => $("#wc");
  const scroll = () => { const d = $("#wd"); (d && d.innerHTML ? d : chat().lastElementChild).scrollIntoView({ block:"end", behavior:"smooth" }); };
  const them = (he, en, clip) => { chat().insertAdjacentHTML("beforeend", '<div class="lv-b them' + (clip ? '" data-c="' + clip : "") + '">' + (he ? '<b>' + he + '</b>' : "") + (en ? '<span>' + en + '</span>' : "") + (clip ? '<em>🔊</em>' : "") + '</div>');
    const el = chat().lastElementChild; if (clip){ el.onclick = () => play(clip); play(clip); } };
  const you = (he, en) => { chat().insertAdjacentHTML("beforeend", '<div class="lv-b me"><b>' + he + '</b>' + (en ? '<span>' + en + '</span>' : "") + '</div>'); sfx.tap(); };
  const typing = (ms, fn) => { chat().insertAdjacentHTML("beforeend", '<div class="lv-typing"><i></i><i></i><i></i></div>'); scroll(); setTimeout(() => { if (!chat()) return; const t = $(".lv-typing"); if (t) t.remove(); fn(); setTimeout(scroll, 60); }, ms); };
  const dock = html => { $("#wd").innerHTML = html; };
  const chips = (kicker, opts, cb) => { dock('<div class="card col" style="gap:8px"><small class="kicker">' + kicker + '</small><div class="wchips">' + opts.map((o, j) => '<button class="opt" data-j="' + j + '">' + o + '</button>').join("") + '</div></div>');
    $$("#wd [data-j]").forEach(bt => bt.onclick = () => { dock(""); cb(+bt.dataset.j); }); };
  const finish = skip => {
    if (done) return; done = true;
    S.welcomed = 1; if (name) S.name = name; if (g) S.g = g; if (why) S.why = why; if (st === 1) S.open = true; if (skip) S.skipW = 1; save();
    track("welcome_done"); if (name && g) track("onboard_done"); sfx.win();
    const first = ORDER()[0];
    go(skip ? { name:"home" } : dest ? { name:"step", id:dest, i:0 } : st === 1 || !first ? { name:"home" } : { name:"step", id:first, i:0 });
  };
  // 5b. Placement test (optional): one line from each Level 1 lesson, in lesson order. The first miss is where they start.
  let dest = null;
  const TEST = () => { const f = g === "f";
    return [
      { id:"l1_8", he:f ? "Shalom! Eikh korim lakh?" : "Shalom! Eikh korim lekha?", en:tx("Hi! What's your name?", "¡Hola! ¿Cómo te llamas?"), c:f ? "shalom-eikh-korim-lakh--noa.mp3" : "shalom-eikh-korim-lekha--noa.mp3", say:tx("My name is " + h(name) + ".", "Me llamo " + h(name) + "."),
        ok:"Korim li " + h(name) + ".", no:["Ani mi-Tel Aviv.", "Toda raba."] },
      { id:"step3", he:"Ve-hu? 👉👨🏽", en:tx("And him?", "¿Y él?"), c:"ve-hu--noa.mp3", say:tx("He's Yonatan.", "Él es Yonatan."),
        ok:"Hu Yonatan.", no:["Hi Yonatan.", "Ani Yonatan."] },
      { id:"l1_7", he:"Toda raba!", en:tx("Thank you very much!", "¡Muchas gracias!"), c:"toda-raba--noa.mp3", say:tx("You're welcome.", "De nada."),
        ok:"Bevakasha.", no:["Slikha.", "Lehitraot."] },
      { id:"step4", he:f ? "At ohevet shokolad?" : "Ata ohev shokolad?", en:tx("Do you like chocolate?", "¿Te gusta el chocolate?"), c:f ? "at-ohevet-shokolad-q--noa.mp3" : "ata-ohev-shokolad-q--noa.mp3", say:tx("Yes, I like chocolate.", "Sí, me gusta el chocolate."),
        ok:f ? "Ken, ani ohevet shokolad." : "Ken, ani ohev shokolad.", no:[f ? "Ken, ani ohev shokolad." : "Ken, ani ohevet shokolad.", "Ken, ani shokolad."] },
      { id:"step5", he:f ? "At rotsa le'ekhol?" : "Ata rotse le'ekhol?", en:tx("Do you want to eat?", "¿Quieres comer?"), c:f ? "at-rotsa-leekhol--noa.mp3" : "ata-rotse-leekhol--noa.mp3", say:tx("Yes, I want to eat pizza.", "Sí, quiero comer pizza."),
        ok:f ? "Ken, ani rotsa le'ekhol pitsa." : "Ken, ani rotse le'ekhol pitsa.", no:[f ? "Ken, ani rotsa lishtot pitsa." : "Ken, ani rotse lishtot pitsa.", "Ken, ani le'ekhol pitsa."] },
      { id:"step8", he:f ? "At rotsa pitsa?" : "Ata rotse pitsa?", en:tx("Do you want pizza?", "¿Quieres pizza?"), c:f ? "at-rotsa-pitsa-q--noa.mp3" : "ata-rotse-pitsa-q--noa.mp3", say:tx("Yes, a big pizza! 🍕", "¡Sí, una pizza grande! 🍕"),
        ok:"Ken, pitsa gdola!", no:["Ken, pitsa gadol!", "Ken, pitsa ktana!"] },
      { id:"step6", he:f ? "Yesh lakh kafe?" : "Yesh lekha kafe?", en:tx("Do you have coffee?", "¿Tienes café?"), c:f ? "yesh-lakh-kafe--noa.mp3" : "yesh-lekha-kafe--noa.mp3", say:tx("Yes, I have coffee.", "Sí, tengo café."),
        ok:"Ken, yesh li kafe.", no:[f ? "Ken, yesh lakh kafe." : "Ken, yesh lekha kafe.", "Ken, ani kafe."] }
    ]; };
  const placed = (id, all) => typing(800, () => {
    dest = id; const t = (C.lessons[id] || {}).title || "";
    if (all) them("", tx("🤩 You already know Level 1! Show me in the Level 1 boss: " + t + ".", "🤩 ¡Ya sabes el nivel 1! Demuéstralo en el jefe del nivel 1: " + t + "."), "");
    else them("", tx("Let's start with " + t + ". The lessons before it are open too, if you want a quick review.", "Empecemos con " + t + ". Las lecciones anteriores también están abiertas, si quieres repasar."), "");
    dock('<div class="col" style="gap:8px"><button class="cta pulse" id="wgo">' + tx("Start: ", "Empezar: ") + h(t) + ' ▶</button><button class="ghost" id="wmap">' + tx("See the map instead", "Ver el mapa") + '</button></div>');
    $("#wgo").onclick = () => finish(false); $("#wmap").onclick = () => { dest = null; finish(false); };
  });
  // A taste of everything: all questions are asked, then Noa shows the scorecard. They start at the first lesson they missed.
  const res = [];
  const score = items => typing(1000, () => {
    const n = res.filter(Boolean).length, miss = items.findIndex((_, j) => !res[j]);
    const rows = items.map((it, j) => '<div class="wsc' + (res[j] ? " ok" : "") + '"><i>' + (res[j] ? "✓" : "✗") + '</i>' + h((C.lessons[it.id] || {}).title || "") + '</div>').join("");
    chat().insertAdjacentHTML("beforeend", '<div class="lv-b them wscore"><b>' + n + ' / ' + items.length + '</b><span>' + tx("Your Hebrew so far", "Tu hebreo hasta ahora") + '</span>' + rows + '</div>');
    sfx.win(); setTimeout(() => placed(miss < 0 ? "boss1" : items[miss].id, miss < 0), 500);
  });
  const runTest = (k, items) => {
    if (k >= items.length) return score(items);
    const it = items[k];
    typing(k ? 650 : 900, () => {
      them(it.he, it.en, it.c);
      const opts = shuffle([it.ok].concat(it.no));
      chips(tx("QUESTION ", "PREGUNTA ") + (k + 1) + " / " + items.length + '</small><b class="wcue">' + tx("Say: ", "Di: ") + it.say + '</b><small hidden>', opts.concat(["🤷 " + tx("I don't know yet", "Todavía no lo sé")]), j => {
        const pick = j < opts.length ? opts[j] : null, right = pick === it.ok;
        res[k] = right; you((pick || "🤷") + '<i class="wmark' + (right ? " ok" : "") + '">' + (right ? "✓" : "✗") + '</i>'); right ? sfx.win() : sfx.no();
        runTest(k + 1, items);
      });
    });
  };
  // 5. How much Hebrew? → Lesson 1 now, or the test / the map
  const askLevel = () => typing(800, () => {
    them("", tx("Last one: how much Hebrew do you know?", "La última: ¿cuánto hebreo sabes?"));
    chips(tx("YOUR ANSWER", "TU RESPUESTA"), ["🌱 " + tx("Zero. Start me from the beginning", "Nada. Empiézame desde el principio"), "📚 " + tx("I know some", "Sé algo")], j => {
      st = j; you(j ? tx("I know some", "Sé algo") : tx("Zero!", "¡Nada!"));
      typing(800, () => {
        if (j){ them("", tx("Want a quick test? 7 questions, about a minute. I'll find your level.", "¿Un test rápido? 7 preguntas, un minuto. Te encuentro tu nivel."), "");
          chips(tx("YOUR ANSWER", "TU RESPUESTA"), ["✅ " + tx("Yes, test me", "Sí, ponme a prueba"), "🗺️ " + tx("No, just show me the map", "No, solo muéstrame el mapa")], t => {
            if (t){ you(tx("Just the map", "Solo el mapa")); finish(false); }
            else { you(tx("Test me!", "¡Ponme a prueba!")); runTest(0, TEST()); }
          }); }
        else { them("", tx("Perfect. In one minute you'll introduce yourself in Hebrew. 💪", "Perfecto. En un minuto te presentarás en hebreo. 💪"), "");
          dock('<button class="cta pulse" id="wgo">' + tx("Start Lesson 1 ▶", "Empezar la lección 1 ▶") + '</button>');
          $("#wgo").onclick = () => finish(false); }
      });
    });
  });
  // 4. Why Hebrew? → Noa answers with what's in it for them
  const WHY_R = { trip:["✈️", "By Level 4 you'll shop, eat out and take the bus in Israel.", "En el nivel 4 vas a comprar, comer afuera y tomar el bus en Israel.", "sababa--noa.mp3"],
    family:["💛", "You'll talk with them about family, feelings and plans.", "Vas a hablar con ellos de la familia, los sentimientos y los planes.", "yofi--noa.mp3"],
    move:["🏠", "We'll get you ready for the café, the shuk and the bus.", "Te preparamos para el café, el shuk y el bus.", "sababa--noa.mp3"],
    roots:["💛", "Let's bring your Hebrew home.", "Llevemos tu hebreo a casa.", "yofi--noa.mp3"],
    fun:["🎉", "Then let's have fun with it.", "Entonces vamos a divertirnos.", "sababa--noa.mp3"] };
  const askWhy = () => typing(900, () => {
    them("", tx("Why do you want to learn Hebrew?", "¿Por qué quieres aprender hebreo?"));
    chips(tx("PICK ONE", "ELIGE UNA"), MOTIVES.map(m => m.e + " " + h(es() ? m.es : m.en)), j => {
      const m = MOTIVES[j]; why = m.k; you(m.e + " " + h(es() ? m.es : m.en));
      const r = WHY_R[m.k]; typing(800, () => { them("", r[0] + " " + tx(r[1], r[2]), ""); askLevel(); });
    });
  });
  // 3. ata or at?
  const askG = () => typing(900, () => {
    them("Na'im me'od, " + h(name) + "!", tx("= Nice to meet you!", "= ¡Mucho gusto!"), "naim-meod--noa.mp3");
    typing(1100, () => {
      them("", tx("In Hebrew I say <b>ata</b> to a man and <b>at</b> to a woman. Which one for you?", "En hebreo digo <b>ata</b> a un hombre y <b>at</b> a una mujer. ¿Cuál para ti?"));
      dock('<div class="card col" style="gap:8px"><small class="kicker">' + tx("YOUR ANSWER", "TU RESPUESTA") + '</small><div class="gpick"><button class="he" data-g="m"><b>ata</b>' + tx("I'm a man", "Soy hombre") + '</button><button class="she" data-g="f"><b>at</b>' + tx("I'm a woman", "Soy mujer") + '</button></div></div>');
      $$("#wd [data-g]").forEach(bt => bt.onclick = () => { g = bt.dataset.g; dock(""); you(g === "f" ? "at 👩" : "ata 👨"); askWhy(); });
    });
  });
  // 2. name
  const askName = () => typing(700, () => {
    them("", tx("😊 What's your name?", "😊 ¿Cómo te llamas?"), "");
    dock('<div class="card col" style="gap:8px"><small class="kicker">' + tx("YOUR NAME, IN ENGLISH LETTERS", "TU NOMBRE, EN LETRAS LATINAS") + '</small><div class="row" style="gap:8px"><input class="txt" id="nm" maxlength="18" autocomplete="given-name" placeholder="' + tx("Your first name", "Tu nombre") + '" value="' + h(S.name || "") + '" style="flex:1"><button class="cta" id="wsend" style="width:auto;padding:0 18px">➤</button></div></div>');
    const send = () => { const n = $("#nm").value.trim(); if (!n) return toast(tx("Type your name first", "Primero escribe tu nombre")); if (!latinName(n)) return toast(tx("Type your name in English letters, like Dana", "Escribe tu nombre en letras latinas, como Dana"));
      name = cap(n); dock(""); you(h(name)); askG(); };
    $("#wsend").onclick = send; $("#nm").onkeydown = e => { if (e.key === "Enter") send(); };
  });
  // 1. Shalom — the learner speaks first
  const said = () => { you("Shalom!", tx("Hi!", "¡Hola!")); sfx.win(); dock(""); askName(); };
  const render = () => {
    stopAudio(); window.scrollTo(0, 0);
    $("#app").innerHTML = top + '<div class="gbody" style="gap:12px">' +
      '<div class="lv-head"><span class="av">👩🏻</span><div><b>Noa</b><small>● online</small></div></div>' +
      '<div class="lv-chat" id="wc"></div><div id="wd"></div></div>';
    $$("[data-lang]").forEach(bt => bt.onclick = () => { S.lang = bt.dataset.lang; save(); render(); });
    $("#wskip").onclick = () => finish(true);
    typing(600, () => {
      them("Shalom!", tx("= Hi! (tap to hear it again)", "= ¡Hola! (toca para oírlo otra vez)"), "shalom--noa.mp3");
      dock('<div class="card col" style="gap:10px;align-items:center"><small class="kicker">' + tx("YOUR TURN · say it back, out loud", "TU TURNO · contéstale, en voz alta") + '</small><b class="wbig">Shalom!</b>' +
        '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><button class="ghost" id="wrec"></button><button class="cta" id="wsaid" style="width:auto;padding:12px 18px">✓ ' + tx("I said it", "Lo dije") + '</button></div><div class="sub" id="wst"></div></div>');
      recButton($("#wrec"), $("#wst"), url => { if (url !== null) said(); });
      $("#wsaid").onclick = said;
    });
  };
  render();
}
function onboarding(){
  $("#app").innerHTML = '<div class="top"><img class="logo" src="img/logo.png" alt="HEBREW HACK">' + langToggle() + '</div><div class="gbody" style="gap:16px">' +
    '<div class="greet card" style="margin:6px 0"><img src="img/avatar.webp" alt=""><div><b>Shalom!</b><span>' + tx("I'm Teacher Eilai. A few quick things and we start.", "Soy Teacher Eilai. Unas cosas rápidas y empezamos.") + '</span></div></div>' +
    '<div class="card col"><b>' + tx("What's your name?", "¿Cómo te llamas?") + '</b><input class="txt" id="nm" maxlength="18" autocomplete="given-name" placeholder="' + tx("Your first name, in English letters", "Tu nombre, en letras latinas") + '" value="' + h(S.name || "") + '"></div>' +
    '<div class="card col"><b>' + tx("When people talk to you in Hebrew, they say…", "Cuando te hablan en hebreo, te dicen…") + '</b><div class="gpick"><button class="he ' + (S.g === "m" ? "on" : "") + '" data-g="m"><b>ata</b>' + tx("to a man", "a un hombre") + '</button><button class="she ' + (S.g === "f" ? "on" : "") + '" data-g="f"><b>at</b>' + tx("to a woman", "a una mujer") + '</button></div>' +
    '<span class="sub" style="text-align:left">' + tx("Hebrew changes some words for a man or a woman (rotse / rotsa). We'll talk to you the right way.", "El hebreo cambia algunas palabras para un hombre o una mujer (rotse / rotsa). Te hablaremos de la forma correcta.") + '</span></div>' +
    '<div class="card col"><b>' + tx("Where are you starting?", "¿Desde dónde empiezas?") + '</b><span class="sub" style="text-align:left">' + tx("No wrong answer. We'll set up your map.", "No hay respuesta equivocada. Preparamos tu mapa.") + '</span>' +
    '<div class="col" style="gap:8px"><button class="opt start on" data-st="0"><b>' + tx("Starting from zero", "Empiezo de cero") + '</b><span>' + tx("Never studied Hebrew? Begin with Lesson 1.", "¿Nunca estudiaste hebreo? Empieza por la lección 1.") + '</span></button><button class="opt start" data-st="1"><b>' + tx("I know some Hebrew", "Sé algo de hebreo") + '</b><span>' + tx("A few words or phrases? Every lesson stays open, start where you like.", "¿Unas palabras o frases? Todas las lecciones quedan abiertas, empieza donde quieras.") + '</span></button></div></div>' +
    '<div class="card col"><b>' + tx("Why Hebrew? (optional)", "¿Por qué hebreo? (opcional)") + '</b><div class="chips" style="display:flex;flex-wrap:wrap;gap:8px">' +
      MOTIVES.map(m => '<button class="opt mot' + (S.why === m.k ? " on" : "") + '" data-why="' + m.k + '" style="width:auto;padding:8px 12px"><b>' + m.e + ' ' + h(es() ? m.es : m.en) + '</b></button>').join("") + '</div></div>' +
    '<div class="card col" style="text-align:left"><b>🎙️ ' + tx("Practice out loud (optional)", "Practica en voz alta (opcional)") + '</b><span class="sub" style="text-align:left">' + tx("Record yourself and compare with Teacher Eilai. Nothing is sent anywhere.", "Grábate y compárate con Teacher Eilai. No se envía nada.") + '</span>' +
      '<button class="ghost" id="obmic">' + (S.mic === "ok" ? "✓ " + tx("Microphone ready", "Micrófono listo") : tx("Allow the microphone", "Permitir el micrófono")) + '</button></div>' +
    '</div><div class="dock"><button class="cta" id="go">' + tx("Start", "Empezar") + '</button></div>';
  let g = S.g || "", st = 0;
  $("#obmic").onclick = async () => { const b = $("#obmic"); if (S.mic === "ok") return; b.disabled = true;
    try{ const st0 = await navigator.mediaDevices.getUserMedia({ audio:true }); st0.getTracks().forEach(t => t.stop()); S.mic = "ok"; sfx.win(); b.textContent = "✓ " + tx("Microphone ready", "Micrófono listo"); }
    catch(e){ S.mic = "no"; b.textContent = tx("No problem. You can say everything out loud.", "No pasa nada. Puedes decirlo todo en voz alta."); }
    save(); };
  $$("[data-why]").forEach(b => b.onclick = () => { S.why = S.why === b.dataset.why ? "" : b.dataset.why; sfx.tap(); $$("[data-why]").forEach(x => x.classList.toggle("on", x.dataset.why === S.why)); });
  $$("[data-g]").forEach(b => b.onclick = () => { g = b.dataset.g; sfx.tap(); $$("[data-g]").forEach(x => x.classList.toggle("on", x === b)); });
  $$("[data-st]").forEach(b => b.onclick = () => { st = +b.dataset.st; sfx.tap(); $$("[data-st]").forEach(x => x.classList.toggle("on", x === b)); });
  $("#nm").oninput = e => { S.name = e.target.value.trim() ? cap(e.target.value.trim()) : ""; };
  $("#go").onclick = () => { const n = $("#nm").value.trim(); if (!n) return toast(tx("Type your name first", "Primero escribe tu nombre")); if (!latinName(n)) return toast(tx("Type your name in English letters, like Dana", "Escribe tu nombre en letras latinas, como Dana")); if (!g) return toast(tx("Pick ata or at", "Elige ata o at"));
    S.name = cap(n); S.g = g; if (st === 1) S.open = true; save(); track("onboard_done"); sfx.win(); go(VIEW.name === "step" || VIEW.name === "lesson" ? VIEW : { name:"home" }); };
}

/* ---------------- home ---------------- */
function topbar(){
  return '<div class="top"><img class="logo" src="img/logo.png" alt="HEBREW HACK"><span class="chip lime">🔥 ' + S.streak + '</span><span class="chip lime">⚡ ' + S.xp + '</span><button class="ib" id="set" aria-label="Settings">⚙</button></div><div class="pad rowend">' + langToggle() + '</div>';
}
function curLesson(){ return ORDER().find(id => !lessonDone(id)) || null; }
function stat(id){ return { d:done(id).filter(i => parts(id)[i] && parts(id)[i].type !== "soon" && !parts(id)[i].opt).length, t:countable(id) }; }
/* ---------------- practice reminders (Web Push; server: Supabase push-subscribe / push-ping / push-send, shared with the older app) ---------------- */
const PUSH = { fn:"https://aucinqkpdqxgaobjifif.supabase.co/functions/v1", key:"BPL1PjZQQuR2ViXp-vGyuxhhbY-w4Q-a3nqsbPZfCO_7yMVZPwbBfQh1mrZ_lHVa-yD7fQcgDr6z0GG2duR5cqs", min:2, maxAsks:3, gap:3 * 864e5 };
const pushOK = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = () => { try{ return matchMedia("(display-mode: standalone)").matches || !!navigator.standalone; }catch(e){ return false; } };
const appUrl = () => location.origin + location.pathname.replace(/[^\/]*$/, "");
const b64u = s => { const r = atob((s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const pushPost = (fn, body) => fetch(PUSH.fn + "/" + fn, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(body), keepalive:true });
if ("serviceWorker" in navigator) { try{ navigator.serviceWorker.register("sw.js").catch(() => {}); }catch(e){} }
function pushPing(){ const P = S.push || {}; if (!P.on || !P.endpoint || Date.now() - (P.pingAt || 0) < 6e5) return; P.pingAt = Date.now(); S.push = P; save(); pushPost("push-ping", { endpoint:P.endpoint }).catch(() => {}); }
function pushMode(){
  const P = S.push || {}, n = C.levels.flatMap(l => l.ids).filter(lessonDone).length;
  if (/[?&]pushdemo=ios/.test(location.search)) return "ios"; if (/[?&]pushdemo=on/.test(location.search)) return "on";
  if (P.on || n < PUSH.min || (P.asks || 0) >= PUSH.maxAsks || Date.now() - (P.askedAt || 0) < PUSH.gap) return "";
  if (isIOS() && !standalone()) return "ios";
  if (pushOK() && Notification.permission !== "denied") return "on";
  return "";
}
function pushCard(){
  const m = pushMode(); if (!m) return "";
  return '<div class="card col" id="pushc" style="margin:0 16px 12px;text-align:left;gap:8px"><b>🔔 ' + (m === "ios" ? tx("Reminders: add to Home Screen first", "Recordatorios: primero añade a la pantalla de inicio") : tx("Practice reminders?", "¿Recordatorios de práctica?")) + '</b>' +
    '<span class="sub" style="text-align:left" id="pushm">' + (m === "ios" ? tx("On iPhone: tap Share, then Add to Home Screen, and open HEBREW HACK from there. Then you can turn on reminders.", "En iPhone: toca Compartir, luego Añadir a pantalla de inicio, y abre HEBREW HACK desde ahí. Después podrás activar los recordatorios.")
      : tx("A short nudge when you haven't practiced for a couple of days. Never more than one every two days.", "Un aviso corto cuando llevas un par de días sin practicar. Nunca más de uno cada dos días.")) + '</span>' +
    '<div class="col" style="gap:8px">' + (m === "ios" ? '<button class="ghost" id="pushno">' + tx("Got it", "Entendido") + '</button>' : '<button class="cta" id="pushgo">🔔 ' + tx("Turn on reminders", "Activar recordatorios") + '</button><button class="tryshow" id="pushno" style="align-self:center">' + tx("Not now", "Ahora no") + '</button>') + '</div></div>';
}
function bindPush(){
  const c = $("#pushc"); if (!c) return;
  const no = $("#pushno"), go = $("#pushgo");
  no && (no.onclick = () => { const P = S.push || {}; P.asks = (P.asks || 0) + 1; P.askedAt = Date.now(); S.push = P; save(); c.remove(); });
  go && (go.onclick = async () => {
    const say = t => { $("#pushm").textContent = t; c.querySelectorAll("button").forEach(b => b.remove()); };
    try{
      const perm = await Notification.requestPermission();
      if (perm !== "granted"){ const P = S.push || {}; P.asks = PUSH.maxAsks; S.push = P; save(); return say(tx("Notifications are blocked in your browser settings. You can turn them on there.", "Las notificaciones están bloqueadas en tu navegador. Puedes activarlas allí.")); }
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64u(PUSH.key) }));
      const r = await pushPost("push-subscribe", { subscription:sub.toJSON(), lang:es() ? "es" : "en", gender:S.g || null, app_url:appUrl() });
      if (!r.ok) throw new Error("server " + r.status);
      S.push = { on:true, endpoint:sub.endpoint, pingAt:Date.now() }; save(); sfx.win();
      say(tx("Reminders are on. See you soon!", "Recordatorios activados. ¡Hasta pronto!")); setTimeout(() => c.remove(), 3500);
    }catch(e){ say(tx("Could not turn on reminders. Try again later.", "No se pudieron activar los recordatorios. Inténtalo más tarde.")); }
  });
}
function home(){
  const lv = C.levels[S.lv - 1], cur = curLesson();
  const lvDone = l => l.ids.filter(lessonDone).length;
  const offs = [0, -58, 56, -36, 62, -52, 34, -20, 0];
  let nodes = "";
  lv.ids.forEach((id, k) => {
    const L = LES(id), boss = /^boss/.test(id), st = stat(id), pct = st.t ? Math.round(st.d / st.t * 100) : 0;
    const cls = lessonDone(id) ? "done" : id === cur ? "cur" : "";
    const num = boss ? "★ BOSS " + (C.bossnum[L.n] || C.bossnum[id] || C.levels.indexOf(lv) + 1) : tx("LESSON ", "LECCIÓN ") + (ORDER().filter(x => !/^boss/.test(x)).indexOf(id) + 1);
    const av = boss ? { boss1:"av-boss1", boss4:"av-boss2", boss2:"av-boss3", boss3:"av-boss4" }[id] : "";
    nodes += '<button class="node ' + cls + (boss ? " boss" : "") + '" data-node="' + id + '" style="transform:translateX(' + offs[k % offs.length] + 'px)">' +
      (id === cur ? '<span class="start">' + (st.d ? tx("CONTINUE", "CONTINUAR") : tx("START", "EMPEZAR")) + '</span>' : "") +
      '<span class="disc">' + (boss ? '<img src="img/' + av + '.webp" alt="">' : H(keyword(id))) + (lessonDone(id) ? '<span class="lk">⭐</span>' : lockedPaid(id) ? '<span class="lk">🔒</span>' : "") + '</span>' +
      '<small>' + num + '</small>' + (id === "l1_7" ? '<span class="tag">' + tx("NEW", "NUEVO") + '</span>' : id === TASTE && !paid() ? '<span class="tag">' + tx("FREE TASTE", "PRUEBA GRATIS") + '</span>' : "") + '<b>' + h(T(boss ? L.parts[0].name : L.title)) + '</b><i>' + pct + '% · ' + st.d + '/' + st.t + '</i></button>';
  });
  const nextLv = C.levels[S.lv];
  $("#app").innerHTML = topbar() +
    '<div class="greet card" style="margin:8px 16px 12px"><img src="img/avatar.webp" alt=""><div><b>Shalom' + (latinName(S.name) ? ', ' + h(S.name) : '') + '!</b><span>' + tx("Short lessons, out loud. Tap the glowing lesson.", "Lecciones cortas, en voz alta. Toca la lección que brilla.") + '</span></div></div>' + pushCard() +
    (!S.club && !S.clubNo && ORDER().filter(x => lessonDone(x)).length >= 3 ? '<div style="margin:0 16px 12px" class="col">' + clubCard("home") + '<button class="ghost sm" id="cno">' + tx("Not now", "Ahora no") + '</button></div>' : "") +
    (() => { const n = revDue().length, all = Object.keys(S.rev).length; if (!all) return "";
      return '<button class="revcard' + (n ? " due" : "") + '" id="rev"><span>🔁</span><span><b>' + tx("Daily review", "Repaso diario") + '</b><i>' + (n ? tx("Repeat it to remember it. ", "Repítelo para recordarlo. ") + Math.min(n, 12) + tx(" lines, 2 minutes.", " frases, 2 minutos.") : tx("All done for today. Back tomorrow.", "Todo listo por hoy. Vuelve mañana.")) + '</i></span>' + (n ? '<em class="go">' + tx("Start ▶", "Empezar ▶") + '</em>' : "") + '</button>'; })() +
    '<div class="levels">' + C.levels.map(l => '<button class="lv ' + (l.n === S.lv ? "on" : "") + '" data-lv="' + l.n + '"><small>' + tx("LEVEL ", "NIVEL ") + l.n + '</small><b>' + h(es() ? LV_ES[l.n] : l.title) + '</b><i>' + (l.n > 1 && !paid() ? '🔒 ' : '') + lvDone(l) + ' / ' + l.ids.length + '</i></button>').join("") + '</div>' +
    '<div class="promise"><small>' + tx("LEVEL ", "NIVEL ") + lv.n + '</small><h2>' + h(es() ? LV_ES[lv.n] : lv.title) + '</h2><p>' + h(es() ? LV_PROM_ES[lv.n] : lv.promise) + '</p>' + (lv.n > 1 && !paid() ? '<p style="margin-top:6px"><b>🔒 ' + tx("Levels 2–4: one payment of " + ACCESS.price + ".", "Niveles 2–4: un solo pago de " + ACCESS.price + ".") + '</b>' + (TASTE && lv.ids.includes(TASTE) ? ' ' + tx("Its first lesson is open to try.", "Su primera lección está abierta para probar.") : '') + '</p>' : '') + '<div class="row"><div class="bar"><i style="width:' + (lvDone(lv) / lv.ids.length * 100) + '%"></i></div><b style="font-size:13px">' + lvDone(lv) + ' / ' + lv.ids.length + ' ' + tx("done", "hechas") + '</b></div></div>' +
    '<div class="map">' + nodes + '</div><div class="foot">' + (nextLv ? '<button class="ghost sm" data-lv="' + nextLv.n + '">' + tx("Next: Level ", "Sigue: nivel ") + nextLv.n + ' · ' + h(es() ? LV_ES[nextLv.n] : nextLv.title) + ' ›</button>' : tx("The end of the map. Mazal tov!", "Fin del mapa. ¡Mazal tov!")) + '</div>';
  $$("[data-node]").forEach(b => b.onclick = () => { sfx.pop(); go({ name:"lesson", id:b.dataset.node }); });
  $$("[data-lv]").forEach(b => b.onclick = () => { S.lv = +b.dataset.lv; save(); sfx.tap(); home(); window.scrollTo(0, 0); });
  $("#set").onclick = settings;
  const rv = $("#rev"); rv && (rv.onclick = () => { if (!revDue().length) return toast(tx("Nothing due today. Come back tomorrow.", "Nada pendiente hoy. Vuelve mañana.")); sfx.pop(); go({ name:"review" }); });
  bindPush(); pushPing(); bindClub();
  const cn = $("#cno"); cn && (cn.onclick = () => { S.clubNo = 1; save(); home(); });
}
function settings(){
  const v = sheet('<h2>' + tx("Settings", "Ajustes") + '</h2><div class="col"><b>' + tx("Your name", "Tu nombre") + '</b><input class="txt" id="sn" value="' + h(S.name) + '" maxlength="18">' +
    '<b>' + tx("People talk to you with…", "Te hablan con…") + '</b><div class="gpick"><button class="he ' + (S.g === "m" ? "on" : "") + '" data-sg="m"><b>ata</b>' + tx("to a man", "a un hombre") + '</button><button class="she ' + (S.g === "f" ? "on" : "") + '" data-sg="f"><b>at</b>' + tx("to a woman", "a una mujer") + '</button></div>' +
    '<label class="tog"><input type="checkbox" id="so" ' + (S.open ? "checked" : "") + '> ' + tx("Open every step (no waiting for the step before)", "Abrir todos los pasos (sin esperar el paso anterior)") + '</label>' +
    '<button class="cta" id="ssave">' + tx("Save", "Guardar") + '</button><button class="ghost" id="sreset">' + tx("Reset my progress", "Borrar mi progreso") + '</button></div>');
  let g = S.g;
  v.querySelectorAll("[data-sg]").forEach(b => b.onclick = () => { g = b.dataset.sg; v.querySelectorAll("[data-sg]").forEach(x => x.classList.toggle("on", x === b)); });
  v.querySelector("#ssave").onclick = () => { const n = v.querySelector("#sn").value.trim(); if (n && !latinName(n)) return toast(tx("Type your name in English letters, like Dana", "Escribe tu nombre en letras latinas, como Dana")); if (n) S.name = cap(n); S.g = g; S.open = v.querySelector("#so").checked; save(); v.remove(); render(); };
  v.querySelector("#sreset").onclick = () => { if (v.dataset.c){ ["done", "hard", "best"].forEach(k => S[k] = {}); S.xp = 0; S.streak = 0; save(); v.remove(); go({ name:"home" }); } else { v.dataset.c = 1; v.querySelector("#sreset").textContent = tx("Tap again to reset", "Toca otra vez para borrar"); } };
}

/* ---------------- lesson ---------------- */
const SEC_ES = { "Warm-up":"Calentamiento", Watch:"Mira", Learn:"Aprende", Play:"Juega", Speak:"Habla", Practice:"Práctica", Finish:"Cierre" };
function lesson(id){
  const L = LES(id), nx = nextIdx(id), st = stat(id), boss = /^boss/.test(id);
  const row = (p, i) => {
    const open = stepOpen(id, i), dn = isDone(id, i), soon = p.type === "soon";
    const cls = soon ? "soon" : dn ? "done" : i === nx ? "next" : !open ? "lock" : "";
    const state = soon ? tx("Coming soon", "Muy pronto") : dn ? tx("Done · tap to review", "Hecho · toca para repasar") : i === nx ? tx("Up next", "Sigue") : !open ? "🔒 " + tx("Locked", "Bloqueado") : tx("Tap to open", "Toca para abrir");
    return '<button class="step ' + cls + '" data-step="' + i + '"><span class="ic">' + (dn ? "⭐" : p.icon || "•") + '</span><span class="tx"><b>' + H(T(p.name)) + "" + '</b>' +
      (p.trains ? '<em>' + tx("Trains: ", "Entrena: ") + H(T(p.trains)) + '</em>' : "") + '<span>' + H(T(p.how || p.sub)) + '</span><span class="state">' + state + '</span></span>' + (p.xp ? '<span class="xp">+' + p.xp + '</span>' : "") + '</button>';
  };
  let body = "", last = "";
  parts(id).forEach((p, i) => { if (p.opt || p.type === "soon") return; if (p.sec !== last){ body += '<div class="sec">' + h(es() ? (SEC_ES[p.sec] || p.sec) : p.sec).toUpperCase() + '</div>'; last = p.sec; } body += row(p, i); });
  const extras = parts(id).map((p, i) => p.opt ? row(p, i) : "").join("");
  const nxp = nx >= 0 ? parts(id)[nx] : null;
  const nBonus = parts(id).filter(p => p.opt).length, bonusLeft = parts(id).filter((p, j) => p.opt && !isDone(id, j)).length;
  const doneBanner = !nxp && !boss && nBonus ? '<div class="bonusdone">✅ ' + tx("Lesson complete!", "¡Lección completa!") + ' ' + (bonusLeft ? '🎁 ' + tx(bonusLeft + " bonus game" + (bonusLeft > 1 ? "s are" : " is") + " waiting for you below, on the house.", bonusLeft + (bonusLeft > 1 ? " juegos bonus te esperan" : " juego bonus te espera") + " abajo, de regalo.") : tx("You played every bonus game too. ⭐", "Jugaste también todos los bonus. ⭐")) + '</div>' : "";
  const ctaTxt = !nxp ? tx("Back to my journey", "Volver a mi recorrido") : (done(id).length ? tx("Continue: ", "Continuar: ") + lat(T(nxp.name)) : tx("Start the lesson ▶", "Empezar la lección ▶"));
  const num = boss ? "★ BOSS" : tx("LESSON ", "LECCIÓN ") + (ORDER().filter(x => !/^boss/.test(x)).indexOf(id) + 1);
  $("#app").innerHTML = '<div class="top"><button class="bk" id="back">⌂ ' + tx("Home", "Inicio") + '</button><span style="margin-left:auto"></span>' + langToggle() + '<span class="chip lime">⚡ ' + S.xp + '</span></div>' +
    '<div class="lh"><small>' + num + '</small><h1>' + h(T(boss ? L.parts[0].name : L.title)) + '</h1><p>' + h(T(L.intro)) + '</p>' +
    '<div class="row" style="margin-top:10px"><div class="bar"><i style="width:' + (st.d / st.t * 100) + '%"></i></div><b style="font-size:13px">' + st.d + ' / ' + st.t + '</b>' + (id === "step3" ? '<button class="chip" id="pt">' + tx("Pronouns", "Pronombres") + '</button>' : "") + '</div></div>' +
    (lessonDone(id) && doneBanner ? doneBanner : "") + body + (extras ? '<div class="xtra" id="bonus">🎁 ' + tx("BONUS · ON THE HOUSE", "BONUS · DE REGALO") + '<span>' + tx("Extra games, just for fun. Your lesson counts as complete without them.", "Juegos extra, solo por diversión. Tu lección cuenta como completa sin ellos.") + '</span></div>' + extras : "") +
    (lessonDone(id) && !doneBanner ? '<div class="fb good" style="margin:12px 16px 0">' + tx("Lesson complete. Every step stays open for review.", "Lección completada. Puedes repasar cada paso.") + '</div>' : "") +
    '<div class="dock"><button class="cta" id="cta">' + h(ctaTxt) + '</button></div>';
  $("#back").onclick = () => go({ name:"home" });
  $("#pt") && ($("#pt").onclick = pronounSheet);
  $(".bonusdone") && ($(".bonusdone").onclick = () => { const b = $("#bonus"); b && b.scrollIntoView({ behavior:"smooth", block:"start" }); });
  $$("[data-step]").forEach(b => b.onclick = () => {
    const i = +b.dataset.step, p = parts(id)[i];
    if (p.type === "soon"){ toast(T(p.sub)); return; }
    if (!stepOpen(id, i)){ sfx.no(); const k = pathOf(id).findIndex(q => q.i === nx) + 1; toast(tx("Finish step " + k + " first", "Primero termina el paso " + k)); return; }
    sfx.pop(); go({ name:"step", id, i });
  });
  $("#cta").onclick = () => { if (!nxp) go({ name:"home" }); else { sfx.pop(); go({ name:"step", id, i:nx }); } };
}
function pronounSheet(){
  const rows = C.wk.step3.map(r => '<button data-clip="' + r.clip + '"><span class="w ' + ({ m:"tm", f:"tf" }[pg(r)] || "") + '">' + H(r.lat) + '</span><span class="m"><span class="' + gcls(pg(r)) + '">' + h(es() ? r.es : r.en) + '</span></span><span class="p">▶</span></button>').join("");
  const v = sheet('<h2>' + tx("Pronouns", "Pronombres") + '</h2><div class="legend"><span class="he">' + tx("to / about a man", "a / de un hombre") + '</span><span class="she">' + tx("to / about a woman", "a / de una mujer") + '</span><span class="uni">' + tx("same for everyone", "igual para todos") + '</span></div><div class="wk">' + rows + '</div>');
  bindClips(v);
}
/* gender of a word-key row: m / f / u. "pl" rows: women → f, else m */
function pg(r){ const g = r.g || ""; if (g === "m" || g === "f") return g; if (g === "pl" || g === "pf") return /women|mujeres|\(f\)|she-word/i.test(r.en) ? "f" : "m"; return ""; }

/* ---------------- game shell ---------------- */
function shell(id, i, inner, o){
  o = o || {};
  $("#app").innerHTML = '<div class="gh"><button class="bk" id="gbk">‹ ' + tx("Lesson", "Lección") + '</button><div class="bar"><i id="gp" style="width:' + (o.p || 0) + '%"></i></div>' +
    (id === "step3" ? '<button class="chip" id="gpt">' + tx("Pronouns", "Pronombres") + '</button>' : "") + '<span class="chip lime">⚡ ' + S.xp + '</span></div><div class="gbody' + (o.cls ? " " + o.cls : "") + '" id="gb">' + inner + '</div>';
  $("#gbk").onclick = () => go({ name:"lesson", id });
  $("#gpt") && ($("#gpt").onclick = pronounSheet);
  bindClips($("#gb"));
  addSpeeds($("#gb"));
  return $("#gb");
}
/* 3 speeds under every big ▶ button in the listening games. Saved for next time; tap one and it plays again at that speed. */
const ASPEEDS = [[0.75, "🐢", "Slow", "Lento"], [1, "🐕", "Normal", "Normal"], [1.2, "🐇", "Fast", "Rápido"]];
function addSpeeds(root){
  const pl = root && root.querySelector(".play.big"); if (!pl || root.querySelector(".aspeeds")) return;
  pl.insertAdjacentHTML("afterend", '<div class="aspeeds">' + ASPEEDS.map(([r, e, en, es_]) => '<button class="spd' + (r === RATE ? " on" : "") + '" data-ar="' + r + '" title="' + tx(en, es_) + '" aria-label="' + tx(en, es_) + '">' + e + '</button>').join("") + '</div>');
  root.querySelectorAll("[data-ar]").forEach(b => b.onclick = () => { RATE = +b.dataset.ar; S.rate = RATE; save(); sfx.tap();
    root.querySelectorAll("[data-ar]").forEach(x => x.classList.toggle("on", x === b)); pl.click(); });
}
const setP = p => { const g = $("#gp"); g && (g.style.width = Math.max(0, Math.min(100, p)) + "%"); };
function finishStep(id, i, msg){
  complete(id, i); sfx.win(); confetti();
  const nx = nextIdx(id);
  const nb = parts(id).filter(p => p.opt).length;
  toast((msg || praise()) + (nx >= 0 ? " " + tx("Next: ", "Sigue: ") + lat(T(parts(id)[nx].name)) : nb && !parts(id)[i].opt ? " 🎁 " + tx("Lesson complete! Bonus games are waiting.", "¡Lección completa! Te esperan juegos bonus.") : ""));
  setTimeout(() => go({ name:"lesson", id }), 900);
}
function howto(title, items, btn, cb, extra){
  return { html:'<div class="howto"><div class="kicker">' + tx("HOW TO PLAY", "CÓMO SE JUEGA") + '</div><h2>' + title + '</h2>' + items.map(x => '<div class="li"><span>' + x[0] + '</span><span>' + x[1] + '</span></div>').join("") + (extra || "") + '<button class="cta" id="hgo">' + (btn || tx("Go", "Vamos")) + '</button></div>',
    bind:() => { $("#hgo").onclick = () => { sfx.pop(); cb(); }; } };
}
function intro(id, i, title, items, btn, cb, extra){ const x = howto(title, items, btn, cb, extra); shell(id, i, x.html); x.bind(); }
/* end card: score + say these out loud + done */
function endCard(id, i, o){
  const lines = (o.say || []).slice(0, 4);
  shell(id, i, '<div class="say res"><div class="kicker">' + h(o.kicker || tx("DONE", "LISTO")) + '</div><div class="big">' + h(o.big || "⭐") + '</div>' + (o.sub ? '<span class="sub">' + h(o.sub) + '</span>' : "") +
    (lines.length ? '<b>🎙 ' + tx("Now say these out loud", "Ahora dilas en voz alta") + '</b><div class="lines">' + lines.map(l => '<button ' + (l.clip ? 'data-clip="' + h(l.clip) + '"' : "") + '><span class="pb">▶</span><b>' + H(l.lat) + '</b><span>' + h(l.en || "") + '</span></button>').join("") + '</div>' : "") +
    (o.note ? '<div class="fb info" style="font-size:14px;text-align:left">' + o.note + '</div>' : "") + '</div>' + (o.again ? '<button class="ghost" id="again">' + o.again + '</button>' : "") + '<button class="cta" id="dn">' + tx("Done", "Listo") + '</button>', { p:100 });
  $("#again") && ($("#again").onclick = o.onAgain);
  $("#dn").onclick = () => finishStep(id, i, o.msg);
  if (o.win !== false){ sfx.win(); confetti(); }
}

/* HEBREW HACK Club (WhatsApp community): phone + explicit opt-in → public.club_members (insert-only). CLUB.link = the community invite link (empty until Eilai sends it). */
const CLUB = { url:"https://aucinqkpdqxgaobjifif.supabase.co/rest/v1/club_members", key:WAITLIST.key, link:"" };
function clubCard(src){
  if (S.club) return '<div class="card col club" style="text-align:left"><b>💬 ' + tx("You're in the HEBREW HACK Club.", "Estás en el HEBREW HACK Club.") + '</b>' + (CLUB.link ? '<a class="cta" href="' + h(CLUB.link) + '" target="_blank" rel="noopener">' + tx("Open the Club on WhatsApp ▶", "Abrir el Club en WhatsApp ▶") + '</a>' : '') + '</div>';
  return '<div class="card col club" id="club" data-src="' + h(src) + '" style="text-align:left;gap:10px"><b style="font-size:18px">💬 ' + tx("Join the HEBREW HACK Club", "Únete al HEBREW HACK Club") + '</b>' +
    '<ul class="wlist" style="margin:0"><li>⏰ ' + tx("A nudge on WhatsApp so you keep your streak", "Un recordatorio por WhatsApp para no perder tu racha") + '</li><li>🎥 ' + tx("Live Zoom classes with Teacher Eilai, on us", "Clases en vivo por Zoom con Teacher Eilai, sin costo") + '</li><li>🏷️ ' + tx("Member-only discounts", "Descuentos solo para miembros") + '</li></ul>' +
    '<small class="kicker">' + tx("YOUR WHATSAPP NUMBER, WITH COUNTRY CODE", "TU WHATSAPP, CON CÓDIGO DE PAÍS") + '</small><input class="txt" id="cph" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="' + tx("+1 555 123 4567", "+52 55 1234 5678") + '">' +
    '<label class="clubok"><input type="checkbox" id="cok"> <span>' + tx("Yes, message me on WhatsApp about HEBREW HACK. I can leave anytime.", "Sí, escríbanme por WhatsApp sobre HEBREW HACK. Puedo salir cuando quiera.") + '</span></label>' +
    '<button class="cta" id="cjoin">' + tx("Join the Club", "Unirme al Club") + '</button></div>';
}
function bindClub(){
  const b = $("#cjoin"); if (!b) return;
  b.onclick = () => {
    const ph = $("#cph").value.trim().replace(/\s+/g, " ");
    if (!/^\+[0-9 ()-]{7,20}$/.test(ph)) return toast(tx("Type your number with the country code, like +1 555 123 4567", "Escribe tu número con el código de país, como +52 55 1234 5678"));
    if (!$("#cok").checked) return toast(tx("Tick the box so I can message you", "Marca la casilla para que pueda escribirte"));
    b.disabled = true;
    const body = { device:S.dev || null, name:S.name || null, email:S.email || null, phone:ph, consent:true, lang:S.lang === "es" ? "es" : "en", gender:S.g || null, src:$("#club").dataset.src || null };
    fetch(CLUB.url, { method:"POST", headers:{ apikey:CLUB.key, "Content-Type":"application/json", Prefer:"return=minimal" }, body:JSON.stringify(body) })
      .then(r => { if (!r.ok) throw 0; S.club = 1; save(); track("club_join", body.src); sfx.win();
        $("#club").outerHTML = '<div class="card col club" style="text-align:left"><b>🎉 ' + tx("You're in! ", "¡Estás dentro! ") + (CLUB.link ? tx("Tap to open the Club on WhatsApp.", "Toca para abrir el Club en WhatsApp.") : tx("Teacher Eilai will message you on WhatsApp soon.", "Teacher Eilai te escribirá pronto por WhatsApp.")) + '</b>' +
          (CLUB.link ? '<a class="cta" href="' + h(CLUB.link) + '" target="_blank" rel="noopener">' + tx("Open WhatsApp ▶", "Abrir WhatsApp ▶") + '</a>' : '') + '</div>'; })
      .catch(() => { b.disabled = false; toast(tx("Couldn't save it. Check your internet and try again.", "No se pudo guardar. Revisa tu internet e inténtalo de nuevo.")); });
  };
}

/* Level 1 finish: what you can say now, a short Level 2 preview, and the waitlist button */
E.g27 = (id, i, p) => {
  const lv = C.levels.find(l => l.ids.includes(id)), cans = lv.ids.map(x => C.recall.can[x]).filter(Boolean)
    .map(c => String(es() ? c.es : c.en).replace(/^(Now you can|Ahora puedes)\s*/i, ""));
  const prev = (p.preview || []).map(l => '<button data-clip="' + h(l.clip) + '"><span class="pb">▶</span><b>' + H(l.lat) + '</b><span>' + h(es() ? l.es : l.en) + '</span></button>').join("");
  const joined = !!S.wl;
  shell(id, i, '<div class="say res"><div class="kicker">' + tx("LEVEL 1 COMPLETE", "NIVEL 1 COMPLETO") + '</div><div class="big">🏆</div>' +
    '<h2 class="l1h">' + tx("You speak Hebrew now. Really.", "Ya hablas hebreo. De verdad.") + '</h2>' +
    '<div class="l1stats"><div><b>' + lv.ids.filter(x => !/^boss/.test(x)).length + '</b><span>' + tx("lessons", "lecciones") + '</span></div><div><b>' + lv.ids.reduce((a, x) => a + ((C.recall.items || {})[x] || []).length + (Array.isArray(C.say[x]) ? C.say[x].length : 0), 0) + '</b><span>' + tx("sentences", "frases") + '</span></div><div><b>⚡ ' + S.xp + '</b><span>XP</span></div></div>' +
    '<div class="l1wins">' + [["👋", tx("Introduce yourself", "Presentarte")], ["☕", tx("Order what you want", "Pedir lo que quieres")], ["💬", tx("Hold a real chat", "Tener una charla real")]].map(w => '<div><span>' + w[0] + '</span><b>' + w[1] + '</b></div>').join("") + '</div>' +
    '<details class="l1all"><summary>' + tx("See everything you learned", "Ver todo lo que aprendiste") + '</summary><ul class="cans">' + cans.map(c => '<li>' + h(c) + '</li>').join("") + '</ul></details>' +
    '<b>' + tx("Next, in Level 2: Café Life", "Después, en el nivel 2: Café Life") + '</b><span class="sub">' + tx("You ask the price, pay, and order like a regular:", "Preguntas el precio, pagas y pides como un cliente habitual:") + '</span><div class="lines">' + prev + '</div>' +
    '<div class="card col" id="wl" style="margin-top:10px;text-align:left">' + (ACCESS.checkout && !paid() ? '<b>' + tx("Levels 2–4 are open: one payment of " + ACCESS.price + ".", "Los niveles 2–4 están abiertos: un solo pago de " + ACCESS.price + ".") + '</b><button class="cta" id="see">' + tx("See Levels 2–4", "Ver los niveles 2–4") + '</button>' : joined ? '<b>🎉 ' + tx("You're on the list. I'll email you when Level 2 opens.", "Estás en la lista. Te escribiré cuando abra el nivel 2.") + '</b>' :
      '<b>' + tx("Want Level 2? Get an email when it opens.", "¿Quieres el nivel 2? Recibe un email cuando abra.") + '</b><input class="txt" id="em" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="you@email.com" value="' + h(S.email || "") + '"><small class="sub emnote">' + tx("I'll use it to send you your progress and reminders. No spam.", "Lo usaré para enviarte tu progreso y recordatorios. Sin spam.") + '</small><button class="cta" id="join">' + tx("Tell me when Level 2 opens", "Avísame cuando abra el nivel 2") + '</button>') + '</div>' +
    '</div>' + clubCard("level1_end") + '<button class="ghost" id="dn">' + tx("Back to the map", "Volver al mapa") + '</button>', { p:100 });
  bindClub();
  const j = $("#join");
  j && (j.onclick = () => { const e = $("#em").value.trim().toLowerCase(); if (!okEmail(e)) return toast(tx("Type a valid email, like dana@gmail.com", "Escribe un email válido, como dana@gmail.com"));
    S.email = S.email || e; S.wl = 1; save(); queueList(e, "level1_end"); sfx.win(); $("#wl").innerHTML = '<b>🎉 ' + tx("You're on the list. I'll email you when Level 2 opens.", "Estás en la lista. Te escribiré cuando abra el nivel 2.") + '</b>'; });
  const se = $("#see"); se && (se.onclick = () => { complete(id, i); go({ name:"lesson", id:C.levels[1].ids[0] }); });
  $("#dn").onclick = () => finishStep(id, i);
  sfx.win(); confetti();
};

/* ============================================================ simple steps */
/* video: full screen, 4 speeds (animals), subtitles on/off */
const SPEEDS = [[0.5, "🐌", "Very slow", "Muy lento"], [0.75, "🐢", "Slow", "Lento"], [1, "🐕", "Normal", "Normal"], [1.25, "🐇", "Fast", "Rápido"]];
let vimeoApi = null;
const loadVimeo = () => vimeoApi || (vimeoApi = new Promise((ok, no) => { if (window.Vimeo) return ok(window.Vimeo); const sc = document.createElement("script"); sc.src = "https://player.vimeo.com/api/player.js"; sc.onload = () => ok(window.Vimeo); sc.onerror = () => { vimeoApi = null; no(); }; document.head.appendChild(sc); }));
const vbar = () => '<div class="vbar"><div class="speeds">' + SPEEDS.map(([r, e, en, sp]) => '<button class="spd' + (r === RATE_V ? " on" : "") + '" data-r="' + r + '" title="' + tx(en, sp) + '" aria-label="' + tx(en, sp) + '"><b>' + e + '</b></button>').join("") + '</div><button class="cc" id="cc">💬 <span id="ccl">' + tx("Subtitles", "Subtítulos") + '</span></button></div>';
let RATE_V = 1;
E.video = (id, i, p) => {
  const local = !!p.hh77;
  const url = p.url || "", open = url.replace("player.vimeo.com/video/", "vimeo.com/").replace(/\?.*$/, "");
  const media = local ? '<video class="iframe" src="' + VBASE + 'rotse-yakhol-720p.mp4" controls playsinline preload="metadata"></video>'
                      : '<iframe class="iframe" id="vif" src="' + h(url) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
  shell(id, i, '<p class="q">' + H(T(p.name)) + '</p><p class="sub">' + h(T(p.how || p.sub)) + '</p><div class="vwrap" id="vw">' + media + '<button class="vx" id="vx">✕</button>' + vbar() + '</div><button class="ghost" id="fs">⛶ ' + tx("Full screen", "Pantalla completa") + '</button>' +
    (local ? "" : '<a class="ghost" href="' + h(open) + '" target="_blank" rel="noopener">' + tx("Video not showing? Open it", "¿No ves el video? Ábrelo") + ' ↗</a>') + '<button class="cta" id="dn">' + tx("I watched it", "Ya lo vi") + '</button>');
  bindFull();
  $("#cc").onclick = () => toast(tx("Subtitles for this video are coming soon", "Los subtítulos de este video llegan pronto"));
  const mark = r => $$(".spd").forEach(b => b.classList.toggle("on", +b.dataset.r === r));
  let setRate = r => {}, warned = false;
  if (local){
    const v = $("video"); v.playbackRate = RATE_V; setRate = r => { v.playbackRate = r; };
  } else {
    loadVimeo().then(V => {
      if (!$("#vif")) return;
      const pl = new V.Player($("#vif"));
      setRate = r => pl.setPlaybackRate(r).catch(() => { if (!warned){ warned = true; toast(tx("Speed is not available for this video yet", "La velocidad aún no está disponible para este video")); } });
      if (RATE_V !== 1) pl.on("play", () => setRate(RATE_V));
      pl.getTextTracks().then(tr => {
        if (!tr.length || !$("#cc")) return;
        const pick = tr.find(t => t.language && t.language.startsWith(S.lang)) || tr.find(t => t.language && t.language.startsWith("en")) || tr[0];
        let on = S.cc !== false; const cc = $("#cc");
        const apply = () => { (on ? pl.enableTextTrack(pick.language, pick.kind) : pl.disableTextTrack()).catch(() => {}); $("#ccl").textContent = on ? tx("Subtitles on", "Subtítulos sí") : tx("Subtitles off", "Subtítulos no"); cc.classList.toggle("on", on); };
        cc.onclick = () => { on = !on; S.cc = on; save(); apply(); }; apply();
      }).catch(() => {});
    }).catch(() => {});
  }
  $$(".spd").forEach(b => b.onclick = () => { RATE_V = +b.dataset.r; mark(RATE_V); setRate(RATE_V); sfx.tap && sfx.tap(); });
  const se = $("#see"); se && (se.onclick = () => { complete(id, i); go({ name:"lesson", id:C.levels[1].ids[0] }); });
  $("#dn").onclick = () => finishStep(id, i);
};
/* full screen, turned sideways where the phone allows it; on iPhone a full-window player instead */
function bindFull(){
  const w = $("#vw"), b = $("#fs"), x = $("#vx"); if (!w || !b) return;
  const exit = () => { w.classList.remove("theater"); document.body.classList.remove("noscroll"); try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch(e){} };
  b.onclick = async () => {
    const v = w.querySelector("video");
    if (w.requestFullscreen){
      try { await w.requestFullscreen(); try { await screen.orientation.lock("landscape"); } catch(e){} return; } catch(e){}
    }
    if (v && v.webkitEnterFullscreen){ v.webkitEnterFullscreen(); return; }
    w.classList.add("theater"); document.body.classList.add("noscroll");
    toast(tx("Turn your phone sideways ↻", "Gira el teléfono de lado ↻"));
  };
  x.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); exit(); };
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) exit(); });
}
E.embed = (id, i, p) => {
  shell(id, i, '<p class="q">' + H(T(p.name)) + '</p><p class="sub">' + h(T(p.how || p.sub)) + '</p><iframe class="iframe tall" src="' + h(p.url) + '" allow="autoplay; fullscreen" allowfullscreen></iframe><a class="ghost" href="' + h(p.open || p.url) + '" target="_blank" rel="noopener">' + tx("Open full screen", "Pantalla completa") + ' ↗</a><button class="cta" id="dn">' + tx("I finished this", "Ya lo terminé") + '</button>');
  const se = $("#see"); se && (se.onclick = () => { complete(id, i); go({ name:"lesson", id:C.levels[1].ids[0] }); });
  $("#dn").onclick = () => finishStep(id, i);
};
function wkList(id, p){
  const l = p.list || "";
  if (/^v73:/.test(l)) return C.wk[l.slice(4)] || [];
  if (l === "have") return C.wk.step6; if (l === "qw") return C.wk.step7; if (l === "food") return C.wk.step4;
  if (/food/i.test(p.key || p.name)) return C.lists.food.map(x => ({ lat:x[0], en:x[1], es:T(x[1]), g:"", clip:x[4], emo:x[2] }));
  return C.wk[id] || [];
}
E.food = (id, i, p) => {
  const W = wkList(id, p), heard = new Set();
  const gl = r => { const g = pg(r); if (r.g === "mf"){ const [a, b] = lat(r.lat).split(" / "); return b ? '<span class="tm">' + h(a) + '</span> / <span class="tf">' + h(b) + '</span>' : H(r.lat); } return '<span class="' + ({ m:"tm", f:"tf" }[g] || "") + '">' + H(r.lat) + '</span>'; };
  let lastG = "";   /* optional groups ("grp": [en, es]) put a small heading over each set of words */
  const rows = W.map((r, k) => { const g = r.grp ? (es() ? r.grp[1] : r.grp[0]) : ""; const head = g && g !== lastG ? '<div class="wkg">' + h(g) + '</div>' : ""; lastG = g || lastG; return head + '<button data-k="' + k + '"><span class="w">' + (r.emo ? r.emo + " " : "") + gl(r) + '</span><span class="m"><span class="' + gcls(pg(r)) + '">' + h(es() ? (r.es || T(r.en)) : r.en) + '</span></span><span class="p">▶</span></button>'; }).join("");
  const LT = C.lessons[id] && C.lessons[id].title;
  shell(id, i, '<p class="q">' + H(T(p.name)) + (LT ? ' · ' + h(T(LT)) : '') + '</p><p class="sub">' + h(T(p.how)) + '</p>' + (p.pre ? '<div class="fb info" style="text-align:left">' + (es() ? (p.preEs || p.pre) : p.pre) + '</div>' : "") + '<div class="legend"><span class="he">' + tx("to / about a man", "a / de un hombre") + '</span><span class="she">' + tx("to / about a woman", "a / de una mujer") + '</span><span class="uni">' + tx("same for everyone", "igual para todos") + '</span></div>' +
    '<button class="ghost" id="all">▶ ' + tx("Play all", "Escuchar todo") + '</button>' + '<div class="wk">' + rows + '</div>' + (p.tip ? '<div class="fb info" style="text-align:left">💡 ' + (es() ? (p.tipEs || p.tip) : p.tip) + '</div>' : "") + '<button class="cta" id="dn" disabled>' + tx("I've heard them", "Ya las escuché") + ' (0/' + W.length + ')</button>');
  const need = Math.min(W.length, 6);
  const mark = k => { heard.add(k); $$("[data-k]").forEach(b => b.classList.toggle("on", +b.dataset.k === k)); const d = $("#dn"); if (!d) return; d.textContent = tx("I've heard them", "Ya las escuché") + " (" + heard.size + "/" + W.length + ")"; setP(heard.size / W.length * 100); if (heard.size >= need) d.disabled = false; };
  $$("[data-k]").forEach(b => b.onclick = () => { const k = +b.dataset.k; mark(k); play(W[k].clip); });
  $("#all").onclick = () => { let k = 0; const nx = () => { if (k >= W.length || !$("#all")) return; const kk = k++; mark(kk); play(W[kk].clip, () => setTimeout(nx, 350)); }; nx(); };
  const se = $("#see"); se && (se.onclick = () => { complete(id, i); go({ name:"lesson", id:C.levels[1].ids[0] }); });
  $("#dn").onclick = () => finishStep(id, i);
};
/* subtitles on/off for dialogues: the Hebrew line and the translation, each can be hidden (blurred; tap a line to peek) */
const dlgBar = () => '<div class="dlgbar"><button class="cc' + (S.dTr === false ? "" : " on") + '" id="dtr">🔤 ' + tx("Hebrew text", "Texto en hebreo") + '</button><button class="cc' + (S.dEn === false ? "" : " on") + '" id="den">🌍 ' + tx("Translation", "Traducción") + '</button></div>';
function bindDlg(){
  const app = $("#app"); const apply = () => { app.classList.toggle("no-dtr", S.dTr === false); app.classList.toggle("no-den", S.dEn === false); $("#dtr") && $("#dtr").classList.toggle("on", S.dTr !== false); $("#den") && $("#den").classList.toggle("on", S.dEn !== false); };
  $("#dtr") && ($("#dtr").onclick = () => { S.dTr = S.dTr === false; save(); apply(); });
  $("#den") && ($("#den").onclick = () => { S.dEn = S.dEn === false; save(); apply(); });
  $$(".dlg .dtr, .dlg .en").forEach(e => e.addEventListener("click", () => e.classList.toggle("peek")));
  apply();
}
function dlgBlock(lines, hide){
  return '<div class="dlg">' + lines.map((l, k) => { const sp = l.sp || "Teacher Eilai", P = PEOPLE[sp] || { e:"🧑‍🏫", g:"" };
    return '<div class="msg' + (sp === "You" ? " me" : "") + '"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div class="bub"><small>' + h(sp) + '</small>' + '<span class="dtr">' + H(l.tr) + '</span> <button class="pb sm" data-clip="' + h(l.f || clipOf(l.tr)) + '">▶</button><span class="en' + (hide ? " hid" : "") + '" data-k="' + k + '">' + h(es() ? T(l.en) : l.en) + '</span></div></div>'; }).join("") + '</div>';
}
E.dlg = (id, i, p) => {
  const L = C.h40[p.dlg] || [];
  const hide = false;
  shell(id, i, '<p class="q">' + H(T(p.name)) + '</p><p class="sub">' + h(T(p.note || p.how)) + '</p>' + '<button class="ghost" id="all">▶ ' + tx("Play all", "Escuchar todo") + '</button>' + dlgBar() + dlgBlock(L, hide) + '<button class="cta" id="dn">' + tx("Done", "Listo") + '</button>');
  $$(".en.hid").forEach(e => e.onclick = () => e.classList.remove("hid"));
  bindDlg();
  $("#all").onclick = () => play(L.map(l => l.f));
  const se = $("#see"); se && (se.onclick = () => { complete(id, i); go({ name:"lesson", id:C.levels[1].ids[0] }); });
  $("#dn").onclick = () => finishStep(id, i);
};
E.adj = (id, i, p) => {
  const W = C.h40.words, X = C.h40.ex;
  const EM = { "kham / khama":"🔥", "kar / kara":"🧊", "gadol / gdola":"🐘", "katan / ktana":"🐜", "tov / tova":"👍", gam:"➕", ve:"🔗", "kafe kham, pitsa khama":"☕🔥 🍕🔥", "khalav kar, glida kara":"🥛🧊 🍦🧊", "lekhem gadol, pitsa gdola":"🍞🐘 🍕🐘", "shokolad katan, glida ktana":"🍫🐜 🍦🐜", "kafe tov, pitsa tova":"☕👍 🍕👍", "Ani gam rotse kafe.":"🙋➕☕", "kafe ve te":"☕🔗🍵" };
  const row = (r, k, pre) => '<button data-clip="' + h(r.f) + '"><span class="w">' + (EM[r.tr] ? '<span class="wem">' + EM[r.tr] + '</span> ' : "") + H(r.tr) + '</span><span class="m"><span class="uni">' + h(es() ? T(r.en) : r.en) + '</span></span><span class="p">▶</span></button>';
  shell(id, i, '<p class="q">' + H(T(p.name)) + '</p><p class="sub">' + h(T(p.how)) + '</p><div class="kicker">' + tx("7 NEW WORDS", "7 PALABRAS NUEVAS") + '</div><div class="wk">' + W.map(row).join("") + '</div>' +
    '<div class="kicker">' + tx("EXAMPLES: HE-WORD, SHE-WORD", "EJEMPLOS: MASCULINA, FEMENINA") + '</div><div class="wk">' + X.map(row).join("") + '</div>' +
    '<div class="kicker">' + tx("TWO SHORT DIALOGUES", "DOS DIÁLOGOS CORTOS") + '</div>' + dlgBar() + dlgBlock(C.h40.mini) + dlgBlock(C.h40.cafe) + '<button class="cta" id="dn">' + tx("Done", "Listo") + '</button>');
  bindClips($("#gb")); bindDlg(); $("#dn").onclick = () => finishStep(id, i);
};
const PEOPLE = { Yonatan:{ e:"👨🏽", g:"m" }, Noa:{ e:"👩🏻", g:"f" }, Ben:{ e:"👦🏼", g:"m" }, Maya:{ e:"👧🏽", g:"f" }, Yosi:{ e:"👴🏻", g:"m" }, Dana:{ e:"👩🏻", g:"f" }, Yoni:{ e:"👨🏽", g:"m" }, Dani:{ e:"🧑🏽‍🍳", g:"m" }, "Teacher Eilai":{ e:"🧑‍🏫", g:"" }, You:{ e:"🙋", g:"" } };

/* Reply dialogue: they ask → you answer out loud (record) → model → their reaction */
/* ---------------- live chat: the very first dialogue. Every tap answers back: typing dots, voice, word chips,
   your bubble flies in, Noa reacts, +XP, and at the end you replay the whole chat with your own voice. ---------------- */
function liveReply(id, i, p){
  const R = C.reply[p.set], P = PEOPLE[R.who], N = R.items.length; let k = 0; const log = [];
  const nmz = t => String(t).replace(/\{name\}/g, nm());
  const wclip = w => { const b = String(w).replace(/[!?.,]/g, "").toLowerCase(); return [b + ".mp3", "kw-" + b + ".mp3"].find(f => FILESET.has(f)) || ""; };
  shell(id, i, '<div class="lv-head"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div><b>' + h(R.who) + '</b><small id="lvst">' + tx("online", "en línea") + '</small></div><span class="chip" id="lvn">1 / ' + N + '</span></div>' +
    '<div class="lv-chat" id="lvc"></div><div class="lv-turn" id="lvt"></div>', { cls:"lvbody" });
  const chat = $("#lvc"), turn = $("#lvt");
  const alive = () => document.body.contains(chat);   /* stop every timer once the learner leaves this screen */
  const scroll = () => { chat.lastElementChild && chat.lastElementChild.scrollIntoView({ behavior:"smooth", block:"end" }); };
  const add = html => { chat.insertAdjacentHTML("beforeend", html); bindClips(chat); scroll(); return chat.lastElementChild; };
  const typing = (cb, ms) => { $("#lvst").textContent = tx("typing…", "escribiendo…"); const t = add('<div class="lv-typing"><i></i><i></i><i></i></div>'); setTimeout(() => { if (!alive()) return; t.remove(); $("#lvst").textContent = tx("online", "en línea"); cb(); }, ms || 750); };
  const theirs = (lat, en, clip, big) => { const b = add('<div class="lv-b them' + (big ? " big" : "") + '"' + (clip ? ' data-clip="' + h(clip) + '"' : "") + '><b>' + H(lat) + '</b>' + (en ? '<span>= ' + h(en) + '</span>' : "") + (clip ? '<em>🔊</em>' : "") + '</div>'); clip && play(clip); return b; };
  const pop = (txt, el) => { const r = (el || turn).getBoundingClientRect(); const d = document.createElement("div"); d.className = "lv-pop"; d.textContent = txt; d.style.left = (r.left + r.width / 2) + "px"; d.style.top = (r.top + 10) + "px"; document.body.appendChild(d); setTimeout(() => d.remove(), 900); };
  const one = () => {
    $("#lvn").textContent = Math.min(k + 1, N) + " / " + N; setP(k / N * 100);
    if (k >= N) return finale();
    const it = R.items[k], gi = G() === "f" ? 1 : 0; const q = nmz(it.q[gi] || it.q[0]), qc = (it.qc || [])[gi] || clipOf(q);
    const m = nmz(it.m[gi] || it.m[0]), mc = (it.mc || [])[gi] || clipOf(m);
    if (it.aside) add('<div class="lv-aside">' + h(T(es() ? it.aside[1] : it.aside[0])) + '</div>');
    turn.innerHTML = "";
    typing(() => {
      theirs(q, T(it.qen), qc);
      setTimeout(() => { if (!alive()) return;
        const words = (it.gl || [[m, T(it.men), T(it.men)]]).map(g => [nmz(g[0]), es() ? g[2] : g[1]]);
        /* no word-by-word glosses: show the GOAL first (what to say, in English), the Hebrew stays behind a hint so the learner tries from memory */
        const goal = it.cue ? String(T(it.cue)).replace(/^(Say it|Say|Dilo|Di):\s*/i, "") : "", hide = !it.gl && goal;
        const chips = '<div class="lv-words">' + words.map(w => '<button class="lv-w" data-w="' + h(w[0]) + '"><b>' + H(w[0]) + '</b><span>' + h(w[1]) + '</span></button>').join("") + '</div>';
        turn.innerHTML = '<div class="lv-cue"><small>' + (goal ? tx("YOUR TURN · say this in Hebrew", "TU TURNO · dilo en hebreo") : tx("YOUR TURN · tap a word to hear it", "TU TURNO · toca una palabra para oírla")) + '</small>' +
          (goal ? '<div class="lv-goal">🎯 ' + h(goal) + '</div>' : "") + (hide ? '<button class="ghost lv-hint" id="lvh">💡 ' + tx("Show me the Hebrew", "Muéstrame el hebreo") + '</button><div id="lvhw" hidden>' + chips + '</div>' : chips) +
          '<div class="lv-say">' + tx("Now say it out loud 👇", "Ahora dilo en voz alta 👇") + '</div></div>' +
          '<div class="lv-act"><button class="rec big" id="lvr">🎙️</button><button class="cta" id="lvok">✓ ' + tx("I said it!", "¡Lo dije!") + '</button></div><div class="sub" id="lvs"></div>';
        $("#lvh") && ($("#lvh").onclick = () => { $("#lvhw").hidden = false; $("#lvh").remove(); sfx.tap(); });
        $$(".lv-w").forEach(b => b.onclick = () => { const c = wclip(b.dataset.w); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); sfx.tap(); c ? play(c) : (mc && play(mc)); });
        let mine = null, done = false;
        const answered = () => {
          if (done) return; done = true; S.xp += 2; save(); sfx.ok(); pop("+2 ⚡", $("#lvok")); const xc = $(".gh .chip.lime"); xc && (xc.textContent = "⚡ " + S.xp, xc.classList.add("hop")); confettiAt($("#lvok"));
          const yb = add('<div class="lv-b me"><small>' + tx("You", "Tú") + '</small><b>' + H(m) + '</b>' + (mine ? '<button class="chip mine" data-mine="1">▶ ' + tx("you", "tú") + '</button>' : "") + (mc ? '<button class="chip" data-clip="' + h(mc) + '">▶ ' + tx("model", "modelo") + '</button>' : "") + '</div>');
          yb.querySelector("[data-mine]") && (yb.querySelector("[data-mine]").onclick = () => playUrl(mine));
          log.push({ qc, mine, mc, rc:it.rc });
          turn.innerHTML = '<div class="lv-wait">' + tx("Nice! 👏", "¡Bien! 👏") + '</div>';
          /* an item with no reply ("r":"") goes straight on: the next line is Noa's answer */
          const react = () => it.r === "" ? (yb.insertAdjacentHTML("beforeend", '<span class="lv-heart">❤️</span>'), setTimeout(() => { if (alive()){ k++; one(); } }, 500)) : typing(() => {
            if (it.r && it.r !== "👋"){ theirs(it.r, T(it.ren), it.rc, true); }
            else add('<div class="lv-b them big"><b>👋</b></div>');
            yb.insertAdjacentHTML("beforeend", '<span class="lv-heart">❤️</span>');
            setTimeout(() => { if (alive()){ k++; one(); } }, it.rc ? 1500 : 900);
          }, 650);
          mine ? setTimeout(react, 300) : mc ? play(mc, () => setTimeout(react, 200)) : setTimeout(react, 400);
        };
        recButton($("#lvr"), $("#lvs"), u => { if (u){ mine = u; answered(); } });
        $("#lvok").onclick = answered;
      }, 900);
    });
  };
  const finale = () => {
    setP(100); sfx.win(); confetti();
    turn.innerHTML = '<div class="lv-end"><div class="big">🎉</div><b>' + tx("Your first Hebrew conversation!", "¡Tu primera conversación en hebreo!") + '</b><span class="sub">' + tx("Hear the whole chat again, with your voice.", "Escucha todo el chat otra vez, con tu voz.") + '</span>' +
      '<button class="ghost" id="lvrp">▶ ' + tx("Replay our chat", "Repetir nuestro chat") + '</button><button class="cta" id="lvdn">' + tx("Continue", "Seguir") + '</button></div>';
    $("#lvrp").onclick = () => {
      const seq = []; log.forEach(x => { seq.push(["c", x.qc]); if (x.mine) seq.push(["u", x.mine]); else if (x.mc) seq.push(["c", x.mc]); if (x.rc) seq.push(["c", x.rc]); });
      let j = 0; const nx = () => { if (j >= seq.length) return; const [t, v] = seq[j++]; if (t === "c") play(v, nx); else { stopAudio(); const a = new Audio(v); a.onended = nx; a.onerror = nx; a.play().catch(nx); } }; nx();
    };
    $("#lvdn").onclick = () => finishStep(id, i, tx("Your first Hebrew chat! 🎉", "¡Tu primer chat en hebreo! 🎉"));
  };
  one();
}
function confettiAt(el){ if (!el) return; const r = el.getBoundingClientRect(); const cols = ["#FAACCC", "#DDFB49", "#FFC233", "#3ED598"];
  for (let n = 0; n < 14; n++){ const d = document.createElement("i"); d.className = "lv-spark"; d.style.left = (r.left + r.width / 2) + "px"; d.style.top = (r.top + r.height / 2) + "px"; d.style.background = cols[n % 4];
    const a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 70; d.style.setProperty("--dx", Math.cos(a) * v + "px"); d.style.setProperty("--dy", Math.sin(a) * v - 30 + "px"); document.body.appendChild(d); setTimeout(() => d.remove(), 800); } }
E.reply = (id, i, p) => {
  if (C.reply[p.set] && C.reply[p.set].live !== false) return liveReply(id, i, p);
  const R = C.reply[p.set]; const gi = G() === "f" ? 1 : 0; let k = 0;
  const who = R.who, P = PEOPLE[who];
  const one = () => {
    if (k >= R.items.length) return endCard(id, i, { kicker:tx("REPLY DIALOGUE DONE", "DIÁLOGO HECHO"), big:"💬 " + R.items.length + " / " + R.items.length });
    const it = R.items[k]; const nmz = t => String(t).replace(/\{name\}/g, nm()); const q = nmz(it.q[gi]), qc = (it.qc || [])[gi] || clipOf(q), m = nmz(it.m[gi]), mc = (it.mc || [])[gi] || clipOf(m); it.men = nmz(it.men);
    shell(id, i, '<div class="kicker">' + tx("REPLY DIALOGUE", "DIÁLOGO") + ' · ' + (k + 1) + ' / ' + R.items.length + '</div><div class="chat">' +
      '<div class="msg"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div class="bub"><small>' + who + '</small>' + H(q) + ' ' + playBtn(qc, "sm") + '<span class="en">' + h(T(it.qen)) + '</span></div></div></div>' +
      '<div class="ctx"><span style="font-size:24px">🎯</span><div><small>' + tx("YOUR ANSWER", "TU RESPUESTA") + '</small><b>' + h(T(it.cue)) + '</b></div></div>' +
      '<div class="say" style="padding:14px"><button class="rec" id="rc">🎙️</button><span class="sub" id="rs">' + tx("Optional. Or just say it out loud.", "Opcional. O solo dilo en voz alta.") + '</span><div id="rv"></div></div><button class="cta" id="sh">' + tx("Show the model answer", "Ver la respuesta modelo") + '</button>', { p:k / R.items.length * 100 });
    setTimeout(() => qc && play(qc), 300);
    let mine = null; recButton($("#rc"), $("#rs"), u => { mine = u; });
    $("#sh").onclick = () => {
      $("#rv").innerHTML = '<div class="tr">' + H(m) + '</div><div class="en">' + h(T(it.men)) + '</div><div class="pair">' + (mc ? '<button class="ghost" id="pm">▶ ' + tx("Model", "Modelo") + '</button>' : "") + (mine ? '<button class="ghost" id="py">▶ ' + tx("You", "Tú") + '</button>' : "") + '</div>' +
        '<div class="msg" style="margin-top:8px"><span class="av ' + gcls(P.g) + '">' + P.e + '</span><div class="bub"><small>' + who + '</small>' + H(it.r) + '<span class="en">' + h(T(it.ren)) + '</span></div></div>';
      (mc || it.rc) && play([mc, it.rc].filter(Boolean).join("|")); $("#pm") && ($("#pm").onclick = () => play(mc)); $("#py") && ($("#py").onclick = () => playUrl(mine));
      $("#sh").textContent = tx("Next", "Siguiente"); $("#sh").onclick = () => { k++; one(); };
    };
  };
  intro(id, i, tx("Reply dialogue", "Diálogo de respuesta"), [["💬", h(who) + tx(" asks you a question.", " te hace una pregunta.")], ["🎙️", tx("Answer out loud. Record it if you like.", "Responde en voz alta. Grábate si quieres.")], ["👂", tx("Compare with the model answer, then hear the reaction.", "Compara con la respuesta modelo y escucha la reacción.")]], null, one);
};

/* ============================================================ speaking + recall */
/* items for a lesson: recall data first (it has clips), then the Say It set */
function rcItems(id){
  const r = C.recall.items[id];
  if (r) return r.map(x => ({ k:x.k, lat:x.to === "m" || x.to === "f" ? x.lat : x.lat, en:x.en + (x.to === "m" ? tx(" (to a man)", "") : x.to === "f" ? tx(" (to a woman)", "") : ""), es:x.es + (x.to === "m" ? " (a un hombre)" : x.to === "f" ? " (a una mujer)" : ""), clip:x.clip, to:x.to }));
  return sayItems(id);
}
const MASC = { rotsa:"rotse", rotza:"rotze", tsrikha:"tsarikh", tzricha:"tzarikh", tzrikha:"tzarikh", ohevet:"ohev", yekhola:"yakhol", yechola:"yachol" };
const toMasc = s => String(s).replace(/\b([a-z']+)\b/gi, w => { const m = MASC[w.toLowerCase()]; return m ? (w[0] === w[0].toUpperCase() ? cap(m) : m) : w; });
function sayItems(id){
  const s = C.say[id]; if (!Array.isArray(s)) return (C.wk[id] || []).map(w => ({ k:w.lat, lat:w.lat, en:w.en, es:w.es, clip:w.clip }));
  /* "I" sentences follow the learner: text, English and audio all in the learner's gender (no "(f)" items for a man) */
  return s.map(x => {
    const ani = /^(ken, |lo, )?ani\b/i.test(x.tr);
    const base = ani ? toMasc(x.tr) : x.tr, t = mine(base);
    const en = ani ? String(x.en).replace(/\s*\((m|f)\)/g, "") : x.en;
    const itemF = /\b(rotsa|rotza|tsrikha|tzricha|tzrikha|ohevet|yekhola|yechola)\b/i.test(x.tr);
    let c = clipOf(t);
    if (!c && x.id){
      const own = FILESET.has(x.id + ".mp3") ? x.id + ".mp3" : "";
      if (!ani || (itemF ? "f" : "m") === G()) c = own;
      else { const sws = G() === "f" ? [x.id.replace(/rotze/g, "rotza").replace(/tzarich|tzarikh/g, "tzricha").replace(/ohev(?!et)/g, "ohevet").replace(/yachol|yakhol/g, "yechola"), x.id.replace(/rotze/g, "rotza").replace(/tzarikh/g, "tzrikha").replace(/ohev(?!et)/g, "ohevet").replace(/yakhol/g, "yekhola")]
                                     : [x.id.replace(/rotza/g, "rotze").replace(/tzricha|tzrikha/g, "tzarich").replace(/ohevet/g, "ohev").replace(/yechola|yekhola/g, "yachol"), x.id.replace(/rotza/g, "rotze").replace(/tzrikha/g, "tzarikh").replace(/ohevet/g, "ohev").replace(/yekhola/g, "yakhol")];
             const sw = sws.find(v => v !== x.id && FILESET.has(v + ".mp3")); if (sw) c = sw + ".mp3"; }   /* no recording in the learner's gender: no audio rather than the wrong voice */
    }
    return { k:x.id || x.tr, lat:t, en:en, es:T(en), clip:c, emo:x.emo };
  });
}
/* Warm-up (6 lines from earlier lessons, hard first) and Say it first (this lesson, before the ring closes) */
function rateLoop(id, i, items, o){
  let k = 0;
  const one = () => {
    if (k >= items.length) return finishStep(id, i, o.msg);
    const it = items[k];
    shell(id, i, '<div class="kicker">' + h(o.kicker) + ' · ' + (k + 1) + ' / ' + items.length + '</div><div class="say"><div class="emo">' + (it.emo || "🗣️") + '</div><div class="en big2">' + h(es() ? it.es : it.en) + '</div>' +
      (o.ring ? '<svg class="ring" viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle id="rg" cx="22" cy="22" r="19"/></svg>' : "") +
      '<p class="askline">' + tx("🗣️ <b>How do you say this in Hebrew?</b><br>Say it out loud, then tap <b>Show me</b>.", "🗣️ <b>¿Cómo se dice en hebreo?</b><br>Dilo en voz alta y toca <b>Muéstramelo</b>.") + '</p><div class="row" style="justify-content:center;gap:10px"><button class="rec" id="rc">🎙️</button><span class="sub" id="rs" style="text-align:left">' + tx("Optional, then compare with Eilai", "Opcional, luego compara con Eilai") + '</span></div><div id="rv"></div></div><button class="cta" id="sh">' + tx("Show me", "Muéstramelo") + '</button>', { p:k / items.length * 100 });
    let t = null;
    const reveal = () => { clearTimeout(t); $("#rv").innerHTML = '<div class="tr">' + H(it.lat) + '</div>'; it.clip && play(it.clip);
      $("#sh").outerHTML = '<p class="sub">' + tx("How was it?", "¿Cómo te fue?") + '</p><div class="pair"><button class="ghost" id="hd">' + tx("Hard", "Difícil") + '</button><button class="cta" id="ez">' + tx("Easy", "Fácil") + '</button></div>';
      $("#ez").onclick = () => { sfx.ok(); bump(it.k, -1); k++; one(); }; $("#hd").onclick = () => { sfx.tap(); bump(it.k, 2); addRev(it, 0); k++; one(); }; };
    $("#sh").onclick = reveal;
    if (o.ring){ const rg = $("#rg"); rg.style.transition = "stroke-dashoffset 5s linear"; requestAnimationFrame(() => { rg.style.strokeDashoffset = "120"; }); const v = VIEW; t = setTimeout(() => { if (VIEW === v && $("#sh")) reveal(); }, 5000); }
  };
  intro(id, i, o.title, o.how, null, one);
}
E.g20warm = (id, i, p) => {
  /* every earlier lesson feeds the warm-up (its recall lines, or its Say it lines), then a balanced mix:
     hard ones first (max 3), one from the lesson just before, then one each from different older lessons */
  const prev = before(id).filter(l => !/^boss/.test(l));
  const byL = {};
  prev.forEach(l => { const a = (C.recall.items[l] && C.recall.items[l].length >= 4 ? rcItems(l) : sayItems(l)).filter(x => x.lat); if (a.length) byL[l] = shuffle(a); });
  const combos = shuffle(C.recall.combos.filter(c => c.need.every(n => prev.includes(n))).map(c => ({ k:c.k, lat:c.lat, en:c.en, es:c.es, clip:c.clip })));
  if (combos.length) byL._combo = combos;
  const hardOf = x => S.hard[String(x.k).toLowerCase()] || 0;
  const items = [], used = new Set(), fromL = {};
  const take = (l, x) => { if (!x || used.has(x.k) || items.length >= 6) return; used.add(x.k); items.push(x); fromL[l] = (fromL[l] || 0) + 1; };
  const all = Object.keys(byL).flatMap(l => byL[l].map(x => [l, x]));
  all.filter(([, x]) => hardOf(x) > 0).sort((a, b) => hardOf(b[1]) - hardOf(a[1])).slice(0, 3).forEach(([l, x]) => take(l, x));
  const last = prev[prev.length - 1];
  if (byL[last] && !fromL[last]) take(last, byL[last].find(x => !used.has(x.k)));
  shuffle(Object.keys(byL).filter(l => !fromL[l])).forEach(l => take(l, byL[l].find(x => !used.has(x.k))));
  let guard = 0; while (items.length < 6 && all.length && guard++ < 50){ const [l, x] = all[Math.floor(Math.random() * all.length)]; take(l, x); }
  const nh = items.filter(x => hardOf(x) > 0).length; items.splice(nh, items.length - nh, ...shuffle(items.slice(nh)));
  window.__warm = items.map(x => x.lat);
  rateLoop(id, i, items, { kicker:tx("WARM-UP", "CALENTAMIENTO"), title:tx("Warm-up", "Calentamiento"), msg:tx("Warm-up done.", "Calentamiento listo."),
    how:[["🔁", tx("Six lines from earlier lessons. The ones you found hard come first.", "Seis frases de lecciones anteriores. Las difíciles van primero.")], ["🗣️", tx("See the meaning, say it in Hebrew, then check and rate yourself.", "Mira el significado, dilo en hebreo, luego revisa y califícate.")]] });
};
E.g20say = (id, i, p) => {
  const items = shuffle(rcItems(id)).slice(0, 8);
  rateLoop(id, i, items, { ring:true, kicker:tx("SAY IT FIRST", "DILO PRIMERO"), title:tx("Say it first", "Dilo primero"), msg:praise(),
    how:[["⏳", tx("You see the meaning. Say it in Hebrew before the ring closes.", "Ves el significado. Dilo en hebreo antes de que se cierre el círculo.")], ["👂", tx("Then hear the model and rate yourself.", "Luego escucha el modelo y califícate.")]] });
};
E.g20 = E.g20warm;
/* SAY IT (from a list in the step): see the cue, say it, check, rate — e.g. SAY THE TIME */
E.g26 = (id, i, p) => {
  const items = (p.items || []).map(x => ({ k:x.lat, lat:x.lat, en:x.en, es:x.es || x.en, emo:x.emo, clip:clipOf(x.lat) }));
  rateLoop(id, i, items, { kicker:h(p.name), title:h(p.name), msg:praise(), how:[["👀", h(T(p.how || ""))], ["👂", tx("Then hear the model and rate yourself.", "Luego escucha el modelo y califícate.")]] });
};
/* Now you can… */
E.g21 = (id, i, p) => {
  const can = C.recall.can[id] || { en:"", es:"" };
  const lines = rcItems(id).slice(0, 12);
  shell(id, i, '<div class="say"><div class="emo">🏁</div><div class="kicker">' + tx("NOW YOU CAN…", "AHORA PUEDES…") + '</div><p class="q" style="font-size:19px">' + h(Lo(can)) + '</p><p class="sub">' + tx("Tap a line, hear it, say it once more.", "Toca una línea, escúchala y dila una vez más.") + '</p>' +
    '<div class="lines">' + lines.map(l => '<button ' + (l.clip ? 'data-clip="' + h(l.clip) + '"' : "") + '><span class="pb">▶</span><b>' + H(l.lat) + '</b><span>' + h(es() ? l.es : l.en) + '</span></button>').join("") + '</div></div><button class="cta" id="dn">' + tx("Finish the lesson", "Terminar la lección") + '</button>', { p:90 });
  bindClips($("#gb"));
  $("#dn").onclick = () => {
    complete(id, i); sfx.win(); confetti();
    rcItems(id).forEach(x => addRev(x, 1));   // the lesson's lines come back for review in a day
    const ld = lessonDone(id), o = ORDER(), nextL = o[o.indexOf(id) + 1];
    shell(id, i, '<div class="say res"><div class="kicker">' + (ld ? tx("LESSON COMPLETE", "LECCIÓN COMPLETADA") : tx("NICE WORK", "MUY BIEN")) + '</div><div class="big">⭐</div><p class="q">' + h(T(LES(id).title)) + '</p><span class="chip lime" style="align-self:center">⚡ ' + S.xp + ' XP · 🔥 ' + S.streak + '</span>' +
      (!ld ? '<p class="sub">' + tx("A few steps are still open in this lesson.", "Aún quedan pasos abiertos en esta lección.") + '</p>' : "") + '</div>' +
      (nextL ? '<button class="cta" id="nl">' + tx("Next: ", "Sigue: ") + h(T(/^boss/.test(nextL) ? LES(nextL).parts[0].name : LES(nextL).title)) + '</button>' : "") + '<button class="ghost" id="hm">' + tx("Back to my journey", "Volver a mi recorrido") + '</button>', { p:100 });
    $("#nl") && ($("#nl").onclick = () => { S.lv = levelOf(nextL).n; save(); go({ name:"lesson", id:nextL }); });
    $("#hm").onclick = () => go({ name:"home" });
  };
};
/* Say it: stage 1 hear → say → record & compare; stage 2 from memory */
E.g23 = (id, i, p) => {
  const items = sayItems(id); let useMic = false;
  const stage1 = k => {
    if (k >= items.length) return stage2();
    const it = items[k]; let mineUrl = null;
    shell(id, i, '<div class="kicker">' + tx("SAY IT · 1 / 2 · HEAR IT, SAY IT", "DILO · 1 / 2 · ESCUCHA Y DILO") + ' · ' + (k + 1) + '/' + items.length + '</div><div class="say"><div class="emo">' + (it.emo || "🗣️") + '</div><div class="tr">' + H(it.lat) + '</div><div class="en">' + h(es() ? it.es : it.en) + '</div>' +
      '<button class="play" id="pl">▶</button>' + (useMic ? '<button class="rec" id="rc">🎙️</button><span class="sub" id="rs">' + tx("Then compare with Eilai", "Luego compara con Eilai") + '</span><div class="pair" id="cmp" style="display:none"><button class="ghost" id="pm">▶ ' + tx("Model", "Modelo") + '</button><button class="ghost" id="py">▶ ' + tx("You", "Tú") + '</button></div>' : '<span class="sub">' + tx("Say it out loud, like the model.", "Dilo en voz alta, como el modelo.") + '</span>') +
      '</div><button class="cta" id="nx">' + (useMic ? tx("Next", "Siguiente") : tx("I said it", "Ya lo dije")) + '</button><button class="ghost" id="tomem">🧠 ' + tx("I know these: straight from memory", "Ya las sé: directo de memoria") + '</button>', { p:k / items.length * 50 });
    const hear = () => { if (!$("#pl")) return; $("#pl").classList.add("on"); play(it.clip, () => { const q = $("#pl"); q && q.classList.remove("on"); }); };
    $("#pl").onclick = hear; setTimeout(hear, 250);
    if (useMic){ recButton($("#rc"), $("#rs"), u => { if (!u) return; mineUrl = u; $("#cmp").style.display = "flex"; play(it.clip, () => playUrl(u)); });
      $("#pm").onclick = () => play(it.clip); $("#py").onclick = () => playUrl(mineUrl); }
    $("#nx").onclick = () => { sfx.pop(); stage1(k + 1); };
    $("#tomem") && ($("#tomem").onclick = () => { mode = "memory"; S.sayMode = "memory"; save(); stage2(); });
  };
  const stage2 = () => {
    let q = shuffle(items.map((x, j) => j)); const again = new Set(); let n = 0; const total = q.length;
    const one = () => {
      if (!q.length) return finishStep(id, i, tx("You said it all!", "¡Lo dijiste todo!"));
      const it = items[q[0]];
      shell(id, i, '<div class="kicker">' + (mode === "memory" ? tx("SAY IT · FROM MEMORY", "DILO · DE MEMORIA") : tx("SAY IT · 2 / 2 · FROM MEMORY", "DILO · 2 / 2 · DE MEMORIA")) + " · " + (n + 1) + "/" + total + '</div><div class="say"><div class="emo">' + (it.emo || "🗣️") + '</div><div class="en big2">' + h(es() ? it.es : it.en) + '</div><p class="askline">' + tx("🗣️ <b>How do you say this in Hebrew?</b><br>Say it out loud, then tap <b>Show me</b>.", "🗣️ <b>¿Cómo se dice en hebreo?</b><br>Dilo en voz alta y toca <b>Muéstramelo</b>.") + '</p><div class="row" style="justify-content:center;gap:10px"><button class="rec" id="rc">🎙️</button><span class="sub" id="rs" style="text-align:left">' + tx("Optional, then compare with Eilai", "Opcional, luego compara con Eilai") + '</span></div><div id="rv"></div></div><button class="cta" id="sh">' + tx("Show me", "Muéstramelo") + '</button>', { p:mode === "memory" ? n / total * 100 : 50 + n / total * 50 });
      let mine = null; recButton($("#rc"), $("#rs"), u => { mine = u; });
      $("#sh").onclick = () => { $("#rv").innerHTML = '<div class="tr">' + H(it.lat) + '</div>' + (mine ? '<div class="pair"><button class="ghost" id="pm2" style="flex:1">▶ Eilai</button><button class="ghost" id="py2" style="flex:1">▶ ' + tx("Me", "Yo") + '</button></div>' : ""); play(it.clip); const rr = $("#rc") && $("#rc").parentElement; if (rr && mine) rr.style.display = "none";
        if (mine){ $("#pm2").onclick = () => play(it.clip); $("#py2").onclick = () => playUrl(mine); }
        $("#sh").outerHTML = '<div class="pair"><button class="ghost" id="nt">' + tx("Not yet", "Todavía no") + '</button><button class="cta" id="gt">' + tx("Got it", "Lo tengo") + '</button></div>';
        $("#gt").onclick = () => { sfx.ok(); q.shift(); n++; one(); };
        $("#nt").onclick = () => { sfx.tap(); const x = q.shift(); bump(it.k, 1); addRev(it, 0); if (!again.has(x)){ again.add(x); q.push(x); } else n++; one(); }; };
    };
    one();
  };
  let mode = S.sayMode || "repeat";
  const start = () => mode === "memory" ? stage2() : stage1(0);
  shell(id, i, '<div class="kicker">' + tx("SAY IT", "DILO") + '</div><div class="say"><p class="q">' + tx("How do you want to practice?", "¿Cómo quieres practicar?") + '</p>' +
    '<div class="col" style="gap:8px;width:100%"><button class="opt start smode' + (mode === "repeat" ? " on" : "") + '" data-m="repeat"><b>🦜 ' + tx("Repeat first", "Repite primero") + '</b><span>' + tx("Hear each sentence and say it. Then say them from memory.", "Escucha cada frase y dila. Luego dilas de memoria.") + '</span></button>' +
    '<button class="opt start smode' + (mode === "memory" ? " on" : "") + '" data-m="memory"><b>🧠 ' + tx("Straight from memory", "Directo de memoria") + '</b><span>' + tx("See it in English, say it in Hebrew. Then check.", "Míralo en español, dilo en hebreo. Luego revisa.") + '</span></button></div>' +
    '<div id="micx" class="col" style="gap:8px;width:100%' + (mode === "memory" ? ";display:none" : "") + '"><p class="sub">' + tx("Want to record yourself and compare with Teacher Eilai? Nothing is sent anywhere.", "¿Quieres grabarte y comparar con Teacher Eilai? No se envía nada.") + '</p>' +
    '<button class="cta" id="mic">🎙️ ' + (S.mic === "ok" ? tx("Record with the microphone", "Grabar con el micrófono") : tx("Allow the microphone", "Permitir el micrófono")) + '</button><button class="ghost" id="nomic">' + tx("No microphone: I'll say it out loud", "Sin micrófono: lo diré en voz alta") + '</button></div>' +
    '<button class="cta" id="gom"' + (mode === "memory" ? "" : ' style="display:none"') + '>' + tx("Start", "Empezar") + '</button></div>');
  $$(".smode").forEach(b => b.onclick = () => { mode = b.dataset.m; S.sayMode = mode; save(); sfx.tap(); $$(".smode").forEach(x => x.classList.toggle("on", x === b)); $("#micx").style.display = mode === "memory" ? "none" : ""; $("#gom").style.display = mode === "memory" ? "" : "none"; });
  $("#gom").onclick = start;
  $("#mic").onclick = async () => { useMic = await micOn(); if (!useMic) toast(tx("No microphone here. Say it out loud.", "No hay micrófono aquí. Dilo en voz alta.")); start(); };
  $("#nomic").onclick = () => { useMic = false; start(); };
};
/* Say them out loud: hear, record, play both */
E.g12 = (id, i, p) => {
  const items = sayItems(id); let k = 0, url = null;
  const one = () => {
    if (k >= items.length) return finishStep(id, i, tx("All said out loud!", "¡Todo dicho en voz alta!"));
    const it = items[k]; url = null;
    shell(id, i, '<div class="kicker">' + tx("SAY THEM OUT LOUD", "DILAS EN VOZ ALTA") + ' · ' + (k + 1) + ' / ' + items.length + '</div><div class="say"><div class="emo">' + (it.emo || "🗣️") + '</div><div class="tr">' + H(it.lat) + '</div><div class="en">' + h(es() ? it.es : it.en) + '</div>' +
      '<button class="play" id="pl">▶</button><button class="rec" id="rc">🎙️</button><span class="sub" id="rs">' + tx("Hear it, then record yourself", "Escúchala y grábate") + '</span><div class="pair" id="cmp" style="display:none"><button class="ghost" id="pm">▶ ' + tx("Model", "Modelo") + '</button><button class="ghost" id="py">▶ ' + tx("You", "Tú") + '</button></div></div><button class="cta" id="nx">' + tx("Next", "Siguiente") + '</button>', { p:k / items.length * 100 });
    $("#pl").onclick = () => play(it.clip); setTimeout(() => play(it.clip), 250);
    recButton($("#rc"), $("#rs"), u => { if (!u) return; url = u; $("#cmp").style.display = "flex"; play(it.clip, () => playUrl(u)); });
    $("#pm").onclick = () => play(it.clip); $("#py").onclick = () => playUrl(url);
    $("#nx").onclick = () => { k++; one(); };
  };
  intro(id, i, tx("Say them out loud", "Dilas en voz alta"), [["👂", tx("Hear Teacher Eilai.", "Escucha a Teacher Eilai.")], ["🎙️", tx("Record yourself.", "Grábate.")], ["🔁", tx("Play both and compare. No grade, just your ear.", "Escucha las dos y compara. Sin nota, solo tu oído.")]], null, one);
};

/* ---------------- boot ---------------- */
async function boot(){
  try{ const r = await fetch("data/course.json?v=1798515055"); C = await r.json(); }catch(e){ $("#app").innerHTML = '<p class="pad">Could not load the course. Check your connection and reload.</p>'; hideSplash(); return; }
  setTimeout(flushList, 1500);   // retry emails that did not reach the waitlist
  RATE = S.rate || 1;
  indexClips(); if (window.SB_DATA) C.l1.SB = window.SB_DATA;
  if (/[?&]welcome=1/.test(location.search)) VIEW = { name:"welcome" };
  if (location.hash && /^#(step|l\d|boss)/.test(location.hash)){ const id = location.hash.slice(1); if (C.lessons[id]) VIEW = { name:"lesson", id }; }
  { const d = new Date().toISOString().slice(0, 10); if (S.openDay !== d){ S.openDay = d; save(); track("open"); } }
  render(); hideSplash();
}
/* splash: logo + Eilai winks. Shown at least ~1.4 s the first time in a session, then fades. */
function hideSplash(){
  const sp = $("#splash"); if (!sp) return;
  let seen = false; try{ seen = sessionStorage.getItem("hh_sp") === "1"; sessionStorage.setItem("hh_sp", "1"); }catch(e){}
  const wait = seen ? 0 : Math.max(0, 1400 - performance.now());
  setTimeout(() => { sp.classList.add("out"); setTimeout(() => sp.remove(), 400); }, wait);
}
window.addEventListener("DOMContentLoaded", boot);
