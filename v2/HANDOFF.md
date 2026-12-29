# HEBREW HACK v2: handoff for another AI builder

Read this whole file before you change anything. Last update: Dec 21, 2026 (by Claude).

## What this is
A speaking-first Hebrew course for English (and Spanish) speakers. Hebrew is shown only in Latin letters, never in Hebrew script. It has 4 levels, 30 lessons and 4 Bosses. Level 1 (7 lessons + Boss 1) will be free, and Levels 2–4 will be paid (payment not built yet).

- Live (everything unlocked for testing): https://yagelkniz.github.io/HEBREW-HACK--MAP/v2/?open=1
- Jump to a lesson: add `#step3`, `#l1_8`, `#l1_7`, `#step4`, `#step5`, `#step8`, `#step6`, `#boss1`, `#step7`, `#l1_9`, `#l1_10`, …
- Code: this folder (`v2/`) in https://github.com/yagelkniz/HEBREW-HACK--MAP (branch `main`, GitHub Pages)

## Ground rules
1. **Only `v2/`.** Never edit `/app/`, `/preview/`, `/pilot-b/` or the landing pages. Students use those. Audio and video are read from `../preview/audio/` and `../preview/video/` on Pages, so never move or rename those files.
2. **One builder at a time.** When you're done, write what you changed at the bottom of this file under "Change log", with the date.
3. **Bump the cache version after every change.** In `index.html`, every `js/*.js?v=NUMBER` gets a new number, and so does `data/course.json?v=NUMBER` in `js/core.js`. Otherwise phones keep the old version.
4. **Before you push, test** at 390px wide, as a man AND as a woman (Settings ⚙️ → ata / at). Every step of every lesson must open without console errors.

## Copy rules (all text the learner sees)
- Hebrew only in Latin letters. Spelling: **ts** (never tz), **kh** for ח/כ, **z** only for ז. Audio file names may still contain tz/ch: that is fine, they are not shown.
- Never write: KNIZ, fluency, fluent, guarantee, free, transliteration, yalla, checkmark symbols. In Spanish never: gratis, fluidez, garantía, transliteración.
- Mobile-first (390px). Minimal outside the games, colorful inside them. Keep the logo, the cream background (#F7F3E7) and the dark green (#1E4A3A). Blue = he-word / man, pink = she-word / woman.

## Pedagogy rules (agreed with Eilai)
- **Closed world:** every Hebrew word in a game, including the wrong options, must be taught in this lesson or an earlier one (word key, video, or an earlier game).
- **No copying:** the right answer must not be a copy of the question (turn ata → ani, lekha → li; 👎 cards change the activity). Natural echoes like Boker tov → Boker tov are fine.
- **Easy → hard** inside each game. Mixing everything belongs in the Boss and the daily Review.
- **Speaking first:** say it out loud before the choices appear. Every lesson ends with spoken practice without choices (a `reply` step).
- **Gender:** the learner's gender (S.g = "m" / "f") changes ata/at, rotse/rotsa, and the audio. Never play a man's recording for a woman's line. No audio is better than the wrong voice.
- **Feedback** explains the rule. Mistakes go to the daily Review (`addRev(item, 0)`).
- **Voices:** Teacher Eilai = word key, Say it, and model answers (how to say it). Noa / Yonatan = characters who talk TO the learner. They never say the learner's lines.

## Architecture
- `index.html`: the shell and all CSS.
- Script order: `js/v39.js` (round logic), `js/core.js`, `js/scene.js`, `js/mech.js`, `js/l1.js`, `js/sababa-data.js`, `js/l1b.js`, `js/boss1.js`.
- `data/course.json`: ALL content. Main keys:
  - `lessons[id].parts`: the steps of a lesson. `type`: video / food (word key) / game / embed / reply / dlg / adj. `g` = game engine number.
  - `wk[id]`: word keys (`lat`, `en`, `es`, `g`, `clip`, `emo`).
  - `say[id]`: Say it sentences.
  - `plan.games[slot].rounds`: scene games (engine `g16`, pick → build → listen).
  - `plan.bosses`: Bosses 2–4 (engine `g17`). Boss 1 is its own engine, `js/boss1.js`.
  - `g2[id]`: the G2 mini-games (trap / pairs / sprint / blink / chain / flip, in `js/mech.js`).
  - `reply[id]`: the spoken dialogues without choices (`q`/`m` are [man, woman] pairs, `qc`/`mc` are the clips).
  - `l1.*`: data for the custom Level 1 games (SNAP g24, Say who g25, CHAT BACK g11, GIFT DROP g13, PICTURE TRUTH g15, SABABA DAY g19, CAFÉ ORDER g5, RUSH HOUR g7, BY EAR g8, PASSPORT g18).
  - `es`: Spanish strings.
- **Engines:** `E[...]` in the js files. The router is `openStep()` in `core.js`.
- **Audio:** `clipOf(text)` finds a file by the text ("Ani rotse kafe." → `ani-rotse-kafe.mp3`, it also tries tz/ch variants and `_q`). A new recording only needs the right file name in `../preview/audio/`. Two clips in a row: write `"a.mp3|b.mp3"`, or add the line to `CHAIN` in `core.js`.
- **State:** localStorage key `hh_v2`. `?open=1` opens every step (teacher view).

## Done so far (Dec 20–21)
- Full pedagogical review of Lessons 1–10 (closed world, no copying, easy → hard, spoken finales, gender audio, misses to Review).
- Boss 1 rebuilt: 5 phases (Who's who, Take the order, Rush, Chat with Noa, Closing time).
- Video player: full screen, 4 speeds (🐌🐢🐕🐇), subtitles on/off through the Vimeo API (the Vimeo videos already have captions).
- Say it: the learner chooses "Repeat first" or "Straight from memory", with recording and compare.
- Decisions: me-Artsot ha-Brit (not me-Amerika). Level 1 + Boss 1 free. Gender video part 2 removed.

## Open work (in this order)
1. **Lessons 11–30:** the same review as Lessons 1–10, five lessons at a time. Don't touch a lesson you were not asked about.
2. **Bosses 2–4:** rebuild in the style of `js/boss1.js`, after Eilai approves Boss 1.
3. **Missing recordings:** about 77 lines, listed in the chat with Claude. Eilai is recording them. When the files arrive, only copy them into `preview/audio/` with the exact file names.
4. **Payment + lock:** Level 1 free. Supabase auth + a provider (Lemon Squeezy or Paddle, not decided). Paid content must really be locked, not only hidden in the UI.
5. **Make v2 the main app:** only with Eilai's explicit OK.

## Change log
- 2026-12-21 · Claude · handoff written. Last commit before handoff: see `git log`.

## 2026-12-25 · Level 2 QA pass (external brief, verified)
- L8: WHO/WHAT/WHERE r9 cue ("You want tea"); Talk with Noa ice-cream line no longer asks a price; akhshav + makhar added to the word key (with audio).
- L9: whose-coffee round 7 states the claim; "your" says to a man / to a woman.
- L10: AT THE COUNTER r5 asks "Ha-kafe tov?".
- L11: number tip reworded as a tiny nuance.
- L12: untaught distractors out (garim/garot, le-an, Haifa/Yerushalayim); "Eifo hu lomed?" fix (new Noa clip); MEMORY CHAIN → SWITCH IT (flip mech, g2.l2_2.flip; chain data kept).
- L13: CLOCK RUSH full hours → half hours → ha-sha'a sheva vs be-sheva (11 rounds), ekhad out; BLINK → SAY THE TIME (new E.g26, items in the part).
- L14: ba'im/eifo distractors out; female learner + Noa → "Le-an aten holkhot? / Anakhnu holkhot" (game + dialogue, new Yonatan clip).
- L15: r3 cue matches answer; gam / kshe- hints; im tip (with / if); GLUE SPRINT → CLOSE THE GAP (scene slot plan.games["L2.5b"], kind pick).
- Boss of Level 2 (bossx.js is the source of truth; plan.bosses entry is legacy): Closing time adds one free order.
- New audio in v2/audio2 (listed in course.json files2). Pronunciation rule for ElevenLabs: write קפה, פיצה, שוקולד, אחיות, הביתה, גרה, אוניברסיטה, סבבה WITHOUT niqud.

## 2026-12-25 · Level 3 pass (lessons 16–23 + Boss 3)
- All 8 scene games: 10 rounds each, prompts rewritten as tasks (who you talk to, what to say), staged pick → build → listen.
- Fixes: ra'ev / re'eva + tsame / tsme'a spelling (was raev / raeva / tzame); untaught distractors out (lesakhek, lenasot); wk adds ba'im (l3_6) and yekarim / yekarot (l3_1).
- New spoken finales (reply sets) for l2_6, l2_8, l2_9, l3_6, l3_1, l3_7, l2_10.
- l2_10: new listening dialogue "Plan the week" (h40.p310, core, before WEEK PLAN).
- Boss 3 THE BIG FRIDAY DINNER now runs on bossx.js (BOSSX.boss2): family, table talk rush, questions, say from memory + one free turn.
- v39.js: new round kind "choose" = listen-and-understand with whole options (fixed L2.2/L2.4/L2.5/L3.1/L3.4/L3.5 rounds that showed English words as chips).
- gform tip: in "/" pairs with a prefix, write the prefix on both sides ("ve-tsame / ve-tsme'a").
- 195 new clips in audio2 (Eilai, Dalit, Maya=Noa, Itai=Yonatan); reaction clips (rc) wired in all reply sets where a clip exists.
- Known gap: ~720 Level 2–3 strings have no Spanish yet (fall back to English).

## 2026-12-25 · Level 4 pass (lessons 24–30 + Boss 4) + Spanish
- All 7 scene games: 10 rounds, task prompts, pick → build → listen; listen-and-understand rounds use kind "choose".
- New spoken finales (reply sets) for l3_2, l3_3, l3_4, l3_5, l3_8, l3_9, l3_10.
- l3_10: new listening dialogue "Back from Eilat" (h40.p410).
- Boss THE GRAND TOUR on bossx.js (BOSSX.boss3).
- wk adds: 12–19 numbers (l3_5), past endings akhalti/akhalta/akhalt/akhla (l3_9), Eikh nasata?/nasat? (l3_10).
- Fixes: Tel Aviv distractor chips ("be-Tel"), say l3_4 had an English route.
- ~150 new clips in audio2.
- Spanish: Levels 2–4 strings in C.es; scene.js now shows the Spanish prompt/hint when es() (prompt key = r.prompt, hint key = r.hint).

## Dec 25, 2026 · pedagogy pass (owner-approved)
- Lesson 3 (l1_7): rescue phrases in the word key (Ani lo mevin / mevina, Efshar le'at, bevakasha?, Od pa'am, bevakasha, Eikh omrim … be-ivrit?) + 3 QUICK REPLY rounds (n7–9; goodbye moved to n10) + Say set + "Now you can".
- At the Shuk (l3_1): core produce melafefon, tapu'akh, banana added (word key, 2 plural rounds, 3 rounds re-themed). Optional step "SHUK EXTRA" (g22 pairs, deck g2.l3_1x): batsal, gezer, agas, tutim, avati'akh, mango. mech.js: g2(id, p) reads p.deck.
- Word key engine: optional p.pre / p.preEs card above the list. Used for the lesson 16 bridge card (oved/lomed/gar vs me- verbs) and the His · With Me endings table (li / sheli / iti; im → it-).
- His · With Me (l3_6): khaver / khavera, Ze khaver sheli, Zot khavera sheli + round 11; tip: with ha- = boyfriend / girlfriend.
- Lesson 18 (l2_8): asuk/asuka, meshu'amam/meshu'amemet (bored, not mesha'amem = boring), ko'es/ko'eset; 2 rounds; BLINK cards.
- Recall: "Korim li Yoni" → "Korim li Yonatan" (keys unchanged). Style guide updated in the project: EIFO / EIKH / EIN, Noa & Yonatan.
- 36 new clips (ElevenLabs, gen7). Review page: review/new-dec25.html.
- Level 1 Spanish: 213 missing strings added (step cards, Say sets, No-choices replies, FIRST CHAT and QUICK REPLY rounds).
- Step icons unified by step type (76 changed): 🔁 warm-up · 🎬 watch · 📋 word key · 🎮 every game · 🧩 Wordwall · 🎧 dialogue · 🎙 Say it · 🗣️ speaking · 🏁 finish · 🏆 boss.

## Dec 25, 2026 (evening) · Level 1 stage 1 (language fixes)
- TO-Words dialogue h40.p2: "Ani gam!" → "Gam ani!" (re-recorded), "Ve-ata?", "ve-le'ekhol", "Can you go?".
- step4 reply: "Tov, bli khalav." (re-recorded). step5 reply: lishmoa/lirot item → "Ata rotse / At rotsa lilmod ivrit? → Ken, ani rotse / rotsa lilmod ivrit!".
- Say step5: "Ani tsarikh liknot lekhem." (id ani-tsarikh-liknot-lekhem; f form recorded). l1_7: ken / lo and Gam ani! in the word key; Eikh omrim … in Say it.
- (to a man / to a woman) added to 2nd-person English lines in l1_8, l1_7 and step6.
- Progress counter (core.js countable / stat) counts required steps only; bonus steps no longer inflate "0 / 9".
- Source spelling cleaned course-wide (tz → ts, ch → kh in visible text: Say, rounds, bosses, replies, dialogues, word keys, Spanish). Internal keys and audio file names unchanged; clipOf resolution checked before/after (0 regressions). Old Spanish keys still used by l1 engines kept.
- Decisions (Eilai): all of Level 1 stays free; email after lesson 2; end-of-Level-1 button → waitlist until payment is ready. Analytics: PostHog (Dec spec).

## Dec 25, 2026 (night) · Level 1 stage 2 (first minute + easy-to-hard order)
- Pronouns (step3): new step 0 "FIRST WORDS" (reply set reply.step3_hi, Noa, 4 turns: Shalom! Ani … · Hu Yonatan · At Noa · Shalom, Noa!). core.js runs a one-time migration (S.mig1): saved step3 indices shift +1, and a learner who had started the lesson gets the new step as done.
- Magic Four word key: rotse → ohev → tsarikh → yakhol (new line, existing clip) → 3rd person / plural. BY EAR order (l1.EAR_ORDER): I want → I love → I need → I can → you → he → she → he.
- TO-Words word key: core 7 first (lishon, le'ekhol, lishtot, ledaber, lalekhet, liknot, lilmod), then lavo, lirot, lishmoa, la'azor, leshalem, lehazmin (CHAT BACK uses only the core 7).
- Yesh li: "Ein lakhen sukar." removed from the word key; lakhen / lahen marked bonus; GIFT DROP rounds 7 and 12 no longer need lakhen / lahen, and they are out of its chips (l1.GD2_FORMS).
- tov added to the Thanks, Sorry, Sababa word key.
- 8 new clips (gen10). Review page: review/new-dec25.html (W1–W8).

## Dec 25, 2026 (night) · Level 1 stage 3 (end of Level 1 + emails)
- Supabase project "HEBREW HACK" (aucinqkpdqxgaobjifif): new table public.waitlist (email, source after_lesson2 | level1_end, lang, created_at), RLS on, insert-only policy for anon, unique (lower(email), source). Read it in the Supabase dashboard.
- core.js: WAITLIST config (project URL + public publishable key), joinList / queueList / flushList (emails that fail are kept in S.listQ and retried on next load).
- Email gate: lessons after the first two (ORDER index ≥ 2) ask for an email once (S.email). ?open=1 sets S.teacher and skips the gate. Level 1 stays free.
- boss1: new steps FINAL CHAT (reply.boss1_final, Yonatan, 6 turns, no chips) and LEVEL 1 COMPLETE (new engine E.g27: what you can say now from recall.can, 3 Level 2 lines with audio, waitlist button). Appended after COUNTER RUSH, so saved progress is unchanged.
- 20 new clips (gen11). Review page: review/new-dec25.html (F1–F20).

## Dec 25, 2026 (night) · fixes from the ChatGPT + Grok review (each claim checked in the app first)
- FINAL CHAT cues are situations (emoji), not English sentences to translate.
- Meet & Greet reply: the learner says their OWN country (cue lists Kanada / Meksiko / Israel / Artsot ha-Brit).
- Boss 1: round 2 → "Ani rotse / rotsa lishtot kafe." (TO-word), round 9 → "Ken, ani yakhol / yekhola ledaber ivrit." (question clips ata-yakhol-ledaber-ivrit_q / at-yekhola-…_q copied from the Yonatan takes).
- BY EAR: "I love weak coffee" (khalash is not taught in Level 1) → "Ani ohev / ohevet lishtot te." CB_INF: lenasot removed (unused, untaught).
- Say it (TO-Words): "Ani ohev lishtot." → "Ani ohev lishtot te." (alone it can sound like drinking alcohol); rotse + TO-word lines first.
- Yesh li word key: li / lekha / lakh = "to me / to you / to him…".
- Not applied (wrong after checking): "At Noa is not a sentence" (it is: "You're Noa"), "Artzot" (house style is ts), "ledaber is untaught in Magic Four" (it is in its word key), "kafe kham is unnatural", "Sababa, lehitraot is forced" (both natural).

## Dec 25, 2026 (night) · paid access for Levels 2–4 (owner decision: Levels 2–4 together, $89, locked until access is granted)
- Supabase: table public.learners (email unique lowercase, code generated by default, tags default {hh-bundle}, note), RLS on with NO public policies; function public.check_access(email, code) returns tags (security definer, execute for anon). waitlist.source now also allows 'upgrade'.
- To give a buyer access: Supabase → Table editor → learners → Insert row → email (lowercase) → Save → copy the generated code and send it to the buyer.
- App (core.js): ACCESS config (rpc URL, checkout link empty until sales open, price $89). lockedPaid(id): every lesson after Level 1 is locked unless S.teacher (?open=1) or S.tags has hh-bundle. Locked lessons show 🔒 on the map and open the upgrade screen: what Levels 2–4 contain, waitlist email (until ACCESS.checkout is set, then a buy button), and "Already bought? Enter your access code" (email + code → check_access → S.tags).
- Chosen over email-link sign-in for launch: no auth emails to send (Supabase's built-in mail is limited to a few per hour), nothing for the buyer to set up.

## 2026-12-26 night · gap fills (Levels 1–4)
- Word-key clips fixed: step7 makhar, l1_10 sukar, l2_6 hem mesakhakim. 10 Spanish Say strings added.
- Numbers: L2.3 Time gets 11/12 (word key + 2 rounds). L3.1 Shuk gets tens + me'a (word key + 2 price rounds).
- et ha-: L1.9 Whose Coffee word key + tip card + 1 round ("Ani rotse et ha-kafe ha-gadol"); L1.10 Café Phrases word key + 1 round ("Efshar et ha-kheshbon").
- Days of the week: L3.7 Call Me! word key (2 day lines, Be-eize yom?, be-yom shlishi) + tip card (week starts Sunday) + 2 rounds.
- L3.9 renamed "Yesterday" (es "Ayer"); conjugation-table line removed from word key; learner says first-person chunks.
- Audio gen13: 15 clips (Eilai/Dalit/Yonatan/Noa), ~217 credits. Backup: /home/claude/course-backup-pre-night1.json

## 2026-12-26 night · upgrade screen + map
- Upgrade screen rewritten: if Level 1 isn't finished, a "First, finish Level 1. It's free." card with a button to the next Level 1 lesson; 3 audio previews (Levels 2/3/4); price card "$89 one payment · no subscription · about $3.90 a lesson"; access code folded into a <details>.
- Map: 🔒 on Level 2–4 tabs and a price line under the level promise when not paid.
- FREE TASTE switch: ACCESS.taste = "step7" leaves Question Words free (badge on the map). Off by default; preview with ?taste=1. Eilai decides.
- Onboarding: optional "Why Hebrew?" chips (trip / family / move / roots / fun) → S.why. The upgrade screen shows one line on which level fits that goal. Intro text now "A few quick things".
- Email gate: adds 'Next: <lesson>. Still free: N lessons and Boss 1.'
- Describe it (Gender & Adjectives): picture-code legend 🐘 big, 🐜 small, 👍 good.
- Level 1 finish: once ACCESS.checkout is set, shows 'See Levels 2–4' (goes to the upgrade screen with the buy link) instead of the waitlist.

## 2026-12-26 night · fixes from the ChatGPT + Grok review of Levels 2–4 (verified first)
- linsoa = to travel (by car, bus, train), not "to drive": all EN/ES strings in Weekend Plans and its dialogue/recall.
- Whose Coffee? et tip: "when you want, buy or eat a specific 'the' thing" (the old "after any verb" rule was wrong: gar ba-bayit).
- Numbers & Shekels tip: everyday shalosh shekel vs standard shlosha shkalim (old text called the other forms "formal").
- How Do You Feel?: word key now teaches Kham li / Kar li / Kar lekha? Kar lakh? (used in Boss 3 rounds 4 and 11); me'od before or after the feeling.
- ME-Verbs tip: group forms drop a vowel (mevashlim, meshalmot, mesakhakot), menase → menasa.
- Yesterday: past-endings line restored in the word key (WHO DID IT? switches person) + endings tip card. Call Me!: "learn these as whole phrases" note.
- Not done (needs Eilai): "Ve-ha-otobus shelkha? Kama?" → "Eize kav?" (new recording, gender); "Slikha, meltsar!" style; Shuk cognitive load; past-tense jump in WHO DID IT?; boss storylines.
- Getting Around reply: the bus question now has a woman form (Ve-ha-otobus shelakh? Kama?), new Yonatan clip. The 'Eize kav?' rewrite is still Eilai's call.
- Teacher mode (?open=1) no longer sticks: opening the plain link turns it off, so Eilai sees the learner view (Levels 2–4 locked).
- Upgrade screen: 'Things you'll say next' replaced by 'Can you answer these?' (Eilai's idea): 3 questions from Levels 2–4 by gender, learner tries out loud, reveals the answer + the lesson that teaches it, then 'Not yet? That's normal. After Levels 2–4 you will.'
- Upgrade screen design: 'What's inside' = 3 bold level cards (emoji, LEVEL n, title, one-line pitch, tap for the lesson list); try-it questions restyled as clean rows with a small 'Show the answer' pill.
- Price: launch $69 until 2027-01-31 (ACCESS.launch / launchUntil), then $89 automatically (ACCESS.full). Upgrade card shows 'LAUNCH PRICE · until January 31', $89 struck, 'After January 31 the price goes up to $89'.
- Upgrade questions framed as moments (ChatGPT + Grok): '☕ Yonatan, at his café' / '🕯️ Noa, at Friday dinner' / '🚌 Yonatan, the day after your trip', in their own voices (4 new clips: eifo-ata-gar--yonatan, eifo-at-gara--yonatan, kar-lekha--noa, kar-lakh--noa). Heading 'Noa and Yonatan have questions for you'.
- Onboarding: optional '🎙️ Practice out loud' card asks for the microphone on tap (stream closed right away, S.mic ok/no). Say it then shows 'Record with the microphone'.
- Practice reminders (Web Push) in v2: card on the map after 2 finished lessons ('Practice reminders?' → Turn on / Not now, max 3 asks, 3 days apart; iPhone outside the Home Screen app gets 'add to Home Screen first'). Uses the existing server from Dec 11 (Supabase push-subscribe / push-ping / push-send + cron push_send_daily, VAPID key in vault). New v2/sw.js handles push + click only (no caching). ?pushdemo=on|ios forces the card.
- Supabase cleanup: removed the duplicate push tables/job I created by mistake (push_subs, push_conf, hh-daily-nudge). The unused edge function daily-nudge stays deployed but answers 401 (no config).

## 2026-12-27 · pedagogy close-out (Eilai: "go, record what you need")
- Getting Around reply: bus question is now "Ve-ata? / Ve-at? Eize otobus?" (eize is taught in Call Me!, earlier). New Yonatan clips m/f.
- Table for Two SWITCH IT: no more calling the waiter by title ("Slikha, meltsar!", "Meltsarit, efshar tafrit?", "Meltsar, ma ata mamlits?"). Now: "Ha-meltsar tsimkhoni → Ha-meltsarit tsimkhonit", "Ata tsimkhoni? Ani lo → At…", "Slikha, ma ata mamlits? → Slikha, ma at mamlitsa?". meltsar/meltsarit stay in the word key.
- Yesterday WHO DID IT?: rounds reordered (I/he/she → you → long sentences) and the how-to says so.
- SHUK SHOUT: checked, already staged 1 plurals → 2 cheap/expensive → 3 ordering and prices. No change.
- All 33 SWITCH IT / WHO DID IT? / WHO'S DOING IT? / COME WITH ME answers that played no audio now have clips (gen14, Eilai; Dalit for her own lines). Every G2 answer in Levels 2–4 now plays a model.
- Visual pass (306 screens at 390 px, contact sheets in /home/claude/vis): no overflow or broken layouts. Lesson pages no longer show the grey "Video lesson coming soon" cards (21 lessons); a lesson's video card appears again as soon as the part type changes from soon to video. Boss 3 intro capitalized.

## Dec 27 · Boss 2 (RUSH HOUR CAFÉ, id boss4) rewritten as one story
- Story: 07:20, your Hebrew class starts at 8:00, first a coffee. Counter (order, size, price) → the rush (price, Noa's voice note, the time, Yonatan asks a man "your coffee?", the man takes it) → the mix-up (where's MY coffee, 🔊 hidden-line answers to Yonatan) → out the door (say from memory + your own version). 15 items, closed-world Level 1–2 words only.
- Engine (bossx.js, opt-in so Bosses 3–4 are unchanged): D.clock [from,to] shows a story clock in the HUD that moves with progress; phase f.time + f.scene shown on the phase banner; rush item `who` label; D.ranks overrides plan ranks; D.outro shown on the end card.
- Audio gen15: 17 clips (Yonatan 6, Noa 1, Eilai 8, Dalit 2), ~266 credits. Files in audio2, registered in files2.
- Tests: t56 boss4 m/f pass; boss2/boss3 still pass; t3 all steps; t84 missing audio 0 / Spanish 0; tb2.py every Boss 2 line has audio + Spanish (m/f, en/es).

## Dec 27 · Bosses 3 and 4 rewritten as stories (same engine options as Boss 2)
- Boss 3 (THE BIG FRIDAY DINNER, id boss2), 17:00 → 22:30: Noa's call (free today? where/when, Yonatan comes with me) → the shuk on the way (prices, cheap, how many kilos, Yonatan's voice note, "Kham li!") → at the table, 🔊 hidden lines (grandma: siblings, Noa's dad: hungry/thirsty, whose phone → shela) → good night from memory + your family.
- Boss 4 (THE GRAND TOUR, id boss3), 08:00 → 21:00: the station (ticket to Tel Aviv, train, how long) → on the move (announcement, 20 minutes, directions, a price, the menu) → shop & lunch, 🔊 (try a shirt, smaller size, vegetarian order) → the call home: tell Yonatan about the day in the past tense + your own.
- New voices for side characters: Erez (shuk seller), Orly (grandma), David (Noa's dad), Nadav (station), Liron (shop assistant / waitress).
- Audio gen16: 27 clips, ~330 credits.
- Tests: t56 boss2/boss3/boss4 m/f pass; tb2.py all three bosses: every line has audio + Spanish (m/f, en/es); t3 all steps; t84 0/0.

## Dec 28 · Splash, welcome, live first chat, voice fix
- Splash (index.html #splash + hideSplash() in core.js): Eilai avatar winks (img/splash-open.webp, img/splash-wink.webp), "Shalom!" bubble, HEBREW HACK wordmark. Shown ≥1.4 s once per session, then fades.
- Welcome "how it works" (welcome() in core.js), before name/gender, once (S.welcomed). 4 cards learned by doing: hear Shalom, say it (record or "I said it"), build "Toda raba", see a 3-line café chat. Skip on every card. ?welcome=1 shows it again.
- First dialogue (step3 FIRST WORDS, reply set step3_hi has live:true) now runs in liveReply(): typing dots, Noa's voice, word chips with glosses (tap = hear), mic or "I said it", your bubble flies in, +2 XP pop and sparks, Noa reacts, auto-advance, final "Replay our chat" with the learner's own recordings. Timers stop when the learner leaves (alive()).
- Voice fix: every reply-dialogue line now plays in the character's own voice. 33 new clips in gen17 (Noa 24, Yonatan 9); 49 qc/rc links fixed. Check: remaining mismatches 0.
- L1.7 rounds 2, 5, 6: prompts now say what happens ("She hands you your coffee. Hine = here you go").


## Dec 28 (later) · Voices, live chat everywhere, clearer screens
- Re-recorded with fixed spelling: 10 food words (Eilai), every "te" line (spelled טֶה so it isn't read "tekh"), all hour clips (ha-sha'a …).
- Every reply dialogue now uses the live chat (turn-taking: they ask → YOUR TURN → your bubble → they react). Sets without word glosses show the goal in English + "💡 Show me the Hebrew". Fixed: the live chat always used the male form.
- Cues rewritten for step8 (Describe it) and boss1_final; "Kafe gadol!" echo → "Yofi!".
- Speed buttons 🐢 🐕 🐇 under every big ▶ in listening games (saved in S.rate).
- Word keys can be grouped ("grp":[en,es]); grouped: l1_10, l2_3, l2_4. Word key title shows the lesson name.
- l2_3: new time words (akhshav, makhar, ha-shavua, be-od sha'a, be-od shvu'ayim, ba-boker, ba-erev) + 5 Say-it sentences (m/f clips).
- All Wordwall embeds are opt (Bonus). Level 1 finish screen: short (stats + 3 wins, full list folded). Review card: "Hear it twice, keep it forever" + Start ▶.
- 4 new listening chats (type dlg, bonus/opt, appended so progress indexes don't shift): lc8 step8 "Big or small?", lc6 step6 "Picnic check", lc24 l2_4 "Coffee at nine?", lc29 l2_9 "Swim or a movie?". Clips audio2/lcNN-XX--noa|yonatan.mp3. Closed-world vocab, each a small story.
- Character voices: charClip(line, sp) in core.js; scene.js lineClip and bossx rush prefer slug(+"-q" for questions)+"--noa|--yonatan.mp3". Level 1 game/boss lines recorded (17). Levels 2–4: 65 lines still generic (list in /home/claude/need_char.json).
- Female model voice = Noa ("tf-*.mp3", set in mc[1]) for Yonatan chats (step4, boss1_final) + L1.9 game line. Noa-partner chats keep the old female clips (Dalit) on purpose.
- Progress events: Supabase public.events (insert-only for anon). track(event, lesson, step) in core.js: open (once a day), welcome_done, onboard_done, step_done, lesson_done, level_done, email_given, upgrade_view, review_done. Device id S.dev; email attached once given. Off with ?open=1 and on localhost. Views: funnel, learner_progress, dropoff (dashboard only).
- No "free" in learner text: "on us" / "sin costo". Review card: "Repeat it to remember it."

## Welcome = getting-to-know-you chat with Noa (Dec 28)
- welcome() is a chat with Noa: she says "Shalom!" (shalom--noa.mp3), the learner says it back (record or "I said it"), then she asks, one bubble at a time: name → ata/at → why Hebrew (MOTIVES, sets S.why, used on the upgrade screen) → how much Hebrew.
- Noa reacts to each answer in Hebrew with her own clips (Yofi / Sababa / Ein ba'aya) and one line on what's in it for them.
- "Zero" → "Start Lesson 1 ▶" goes straight into Lesson 1 part 1. "Some" → map with everything open (S.open).
- "Skip to the map →" is a lime pill in the top bar the whole time. It sets S.skipW: the map opens without a name; the first lesson they open asks the old onboarding questions, then goes back to that lesson. Home says "Shalom!" with no name.
- "I know some" → Noa offers a taste test (7 questions, ~1 min) or "just the map". The test (welcome(), TEST()) is one question per Level 1 lesson in order, all asked, then a scorecard bubble (n/7, ✓/✗ per lesson). Start = first missed lesson. Questions: Ve-hu? → Hu Yonatan (→ step3), Eikh korim lekha/lakh (→ l1_8), Toda raba → Bevakasha (→ l1_7), At ohevet / Ata ohev shokolad (→ step4, new Noa clips *-shokolad-q--noa.mp3), rotse le'ekhol (→ step5), 📸 🍕🐘 Pitsa gdola (→ step8), Yesh lekha/lakh kafe (→ step6). 3 answers + "I don't know yet". All right → boss1. Everything is open (S.open).
- needEmail: for S.open learners the email screen comes after 2 finished lessons, not on entering lesson 3+.

## HEBREW HACK Club (Dec 28)
- clubCard(src) + bindClub(): WhatsApp number (must start with +country code) + an opt-in checkbox → POST public.club_members (insert-only for anon; RLS consent = true; read it in the Supabase dashboard). Event "club_join" added to public.events.
- Shown on the Level 1 finish (src level1_end) and on home after 3 finished lessons (src home, "Not now" sets S.clubNo). S.club = joined.
- CLUB.link (js/core.js) is empty: paste the WhatsApp community invite link there and the card shows "Open WhatsApp ▶" after joining. Until then: "Teacher Eilai will message you on WhatsApp soon."
- Dec 28 fix: every test question has a "Say: …" cue (like the lessons). Pizza question is now Noa "Ata rotse / At rotsa pitsa?" (new clips *-pitsa-q--noa.mp3) → "Ken, pitsa gdola!" (no emoji riddle). The learner's answer bubble gets a small ✓/✗; no "✓" bubble.
- No Yofi / Sababa / Ein ba'aya in the intro chat any more (sounded repetitive). Noa's Hebrew there: "Shalom!" and, after the name, "Na'im me'od!" (naim-meod--noa.mp3). Everything else is one short English line.

## Lesson order: Meet & Greet is Lesson 1, Pronouns is Lesson 2 (Dec 28)
- levels[0].ids = l1_8, step3, l1_7, … (ids unchanged, so progress is kept). Placement test order follows (korim li first, then Ve-hu).
- l1_8 part 0 was "Warm-up" (nothing earlier to warm up from as Lesson 1): replaced in place by the first live chat, set l1_8_hi (same index, so done-indexes don't shift):
  🎬 Now in Hebrew! → Noa "Shalom! Ani Noa. Ve-ata?/Ve-at?" (shalom-ani-noa--noa.mp3|ve-ata-q--noa.mp3 / ve-at-q--noa.mp3) → you "Shalom! Ani {name}." → Noa "Na'im me'od!" → you "Na'im me'od!" → 😊.
- liveReply: an item with "r":"" (empty string) has no reaction bubble; the next item is the answer. (Missing r still shows 👋.)
- Live chat: the 🎯 goal (cue) now shows in every turn, also in sets with gl chips (first-lesson chats).
- Pending (needs Eilai's OK): rewrite step3_hi (Pronouns first chat). The "Ve-ani? → At Noa" turn has no real logic.
- Dec 29: test made harder. Noa speaks Hebrew only (no translation, no "Say:" cue; kicker "ANSWER NOA"), wrong answers are near-misses:
  Me-eifo ata/at → Ani mi-Kanada (✗ Korim li Kanada / Ani Kanada) · Ve-hi? 👉👩🏻 Maya → Hi Maya (✗ Hu / At) · Toda raba → Bevakasha · ohev/ohevet (✗ other gender, ✗ ata/at ohev) · rotse le'ekhol (✗ ani le'ekhol, ✗ lishtot) · Ata rotse kafe katan? → Ken, kafe katan (✗ ktana, ✗ katan kafe) · Yesh lekha/lakh kafe? → Ken, yesh li (✗ yesh lekha/lakh, ✗ ein li).
  New Noa clips: ve-hi-q--noa, ata-rotse-kafe-katan-q--noa, at-rotsa-kafe-katan-q--noa.
- 7/7 no longer starts the boss: Noa says every lesson is open, pick where to start or try the boss when ready → "See my map ▶".
