# HEBREW HACK v65 (built from v64; NOT deployed, app/ and preview untouched)

Files: index.html (small edits, below), sw.js (VERSION hh-v65; SHELL + hh-v65.css, hh-v65.js), **new** hh-v65.js, hh-v65.css.
Docs (outside the app): /workspace/games-spec/recordings-v65-ALL.md and .csv (one merged Level 1 recording list, 108 clips).


## Rest of the Level 1 notes (T-16, all approved by Eli) · NOT deployed

1. **SNAP: done.** New prompt line above the cards: "Who is it? Listen and tap 👆". Each round already says the mode ("Who are we talking ABOUT?" / "Who am I talking TO? 💬"). Stage 1 = ABOUT block (4 rounds) then TO block (4 rounds), with the "Part 2: talking TO someone 💬" banner between them; Stage 2 = "Part 3: mixed" (8 rounds), and the mode question stays on screen every round. Pronouns only. No camera text is visible anywhere in SNAP (the old camera markup is still in the file, hidden, not deleted).
2. **PASSPORT: done.** Order unchanged: flag key (all 11 flags + names + ▶) → flag quiz → pronoun stage. Mexico flag has the eagle; all flags distinct. The pronoun is on the person badge. The pronoun stage is now **audio only**: the Hebrew sentence is hidden, a small **"Show text"** button shows it, and it also shows after answering. The options are now **3 English sentences** (the right one, same country + another pronoun, same pronoun + another country), e.g. "She is from Spain" / "I am from Spain" / "I am from Argentina". The pronoun is checked together with the country, so mi-/me- is never a penalty (options are English). The Part 2 banner and the how-to line now say "tap the English sentence". The verbatim mi-/me- note is on the key.
3. **Listening pattern ("Listen. What did you hear?"): skipped.** The only native Level 1 listen-and-pick-the-English-meaning game is BY EAR itself (left unchanged, with its pizza contrast). The other L1 listening/meaning games are Wordwall embeds (can't be restyled), or listen-and-tap-a-picture games (SNAP, PASSPORT flag quiz, CHAT BACK) where English-sentence options would change the drill. Boss 1's listening rounds got the chat-bubble layout (item 5) instead.
4. **BIG / SMALL: done** (PICTURE TRUTH). Size is shown by scale: big = the picture fills the photo (112px), small = tiny picture with lots of space (24px). The adjective pill (🔼 BIG / 🔽 SMALL / 👍 GOOD…) now sits **below** the photo, never on it. No other L1 game has size cards.
5. **Dialogue + options: done** (Boss 1 rounds 1, 3, 4, 6, 9, 11, 12 items with phone lines). The phone lines are chat bubbles with an avatar: left = blue (Yoni), right = pink (Dana) / yellow (Eilai); the speaker 🔊 is inside the bubble. Then a dashed divider, the question right above the options, and the options are emoji answer buttons (🍵 Tea, ☕ Coffee, 🚫 Nothing, 🧾 The bill…).
6. **Boss 1 contrast: done.**
   - Menu board: cream #F6EDD8 with dark #1E4A3A bold text, bigger (16px). Two columns so the tag fits.
   - Sold-out glida: thick red strikethrough, red SOLD OUT tag right next to glida, and the line "Sold out? Answer with ein" under the board.
   - Tip counter: 🪙 emoji → drawn SVG coin.
   - l- hook strip: light card, dark bold text, pink l-, 16px.
   - "Say it in Hebrew" build prompt ("A small coffee, please."): one prompt in a light card, dark bold 22px.
   - Contrast audit (phone) of every L1 game start/play screen and all 12 Boss 1 rounds: no dark-on-dark text left. What still scores low: the dimmed 🔊 "clip coming soon" slots (dim on purpose), the tester button, emoji glyphs, and decorative "/" in the round-10 key.
7. **FIRST CHAT: done (already in place).** Every FIRST CHAT round (1–5) shows the who-badge with avatar (pink "she" / blue "he") for the person you talk to / who talks to you. "Ani mi-Amerika" was already "Ani me-Amerika". A grep for mi- before a / e / h / kh / r (or mi + space) found only "mi-Israel" (correct) and the Passport note.
8. **Say-it model audio: partial.** Checked every L1 game's Say-it step:
   - BY EAR, PICTURE TRUTH, FIRST CHAT, QUICK REPLY, reply dialogues: model button present (existing clip or listed slot).
   - GIFT DROP: 9 of 12 rounds had a model. Round 5 ("Yesh lekha khalav.") now uses the existing "Yesh lekha." (s6_12) + khalav clips.
   - Still no model (no recording exists, not in the recording list): GIFT DROP "Ein lakh kafe.", "Ein lekha pitza." and "Ein lanu mayim." (no ein + lekha / lakh / lanu clip in audio/), and SNAP / PASSPORT, which have no Say-it step.
9. **Magic Four header chips: done (already fixed in v64).** Checked all 14 lesson/boss headers on phone and desktop, Latin and Hebrew: no clipped chip.

## Boss 1 round 7 · offer-response round (redesign)
- Eilai's bubble now carries an **OFFER** tag ("OFFER 🍰 cake"). The separate "Eilai offers cake" card is gone.
- Below it, one **YOU** card: "☕ You want to drink." (blue).
- Instruction line: "Build your answer: say no to the cake (pink), then what you want to do (blue)."
- The 4 full-sentence choices are replaced by a **color-coded build**: tiles Lo, / anakhnu / rotsim / lishtot. + extra tiles Ken, / atem / le'ekhol. Pink tiles = the offer you turn down (Lo, / Ken,), blue tiles = what you want to do (lishtot. / le'ekhol.), neutral = the rest. A placed tile keeps its color in the answer line.
- Check: right = "Right on the first try!"; wrong = the matching old hint (Ken → "Your card: you want to drink, so lishtot." etc.); after 2 misses the answer is shown in the slots. The Challenge-mode typing box is not used in this round any more (build only).

## Boss 1 round 3 · yesh / ein two-tap split (WHO, then HAVE)
- The two "Say it in Hebrew" items (👬🍵 "The two men have tea." → Yesh lahem te.; 👭 "You are talking to two women. They have no sugar." → Ein lakhen sukar.) are no longer 4 full-sentence choices.
- A build line on top: [HAVE?] [WHO?] [te.]. Step chips "1 · WHO?" / "2 · HAVE?".
- Tap 1: WHO? 4 options (lahem / lanu / lakhem / lakhen). Tap 2: HAVE or DON'T HAVE? (yesh / ein). The picked word drops into its place in the line.
- A wrong tap: shake + the old hint for that word (e.g. "Lanu = we. They (men) = lahem."; "The picture shows they HAVE it: yesh."). After 2 misses the answer is filled in ("The answer: Ein lakhen sukar."). Stars as before for the set.
- The first two items of round 3 (Answer Yoni / Answer Dana) are unchanged.

## Audio slots for every clip in recordings-v65-ALL
- hh-v65.js holds the 108 listed clips (filename, Latin text, speaker, where used). Each place that plays one gets a 🔊 button: **dimmed** ("Clip coming soon") until the mp3 is in audio/ and `python3 tools/refresh-clips.py` has been run; then it plays.
- Key Words (word table on the lesson page): the dimmed ▶ of the 29 Level 1 rows becomes a 🔊 slot. Rows with two forms ("toda / toda raba", "ve-ata? / ve-at?", "eikh korim lekha? / lakh?", "me-eifo ata? / at?") play both clips in order.
- FIRST CHAT / QUICK REPLY: the character's bubble gets a 🔊 slot (by character: Yoni's "Slikha!" and Eilai's answer "Slikha!" are different clips); the Say It model answer gets a "🔊 Hear it" slot next to Record.
- Reply dialogues L4 (Yonatan) / L5 (Noa): questions and model answers that had no clip get a slot ("🔊 Teacher Eilai" replaces "Model clip coming soon"); the character's reaction ("Gam ani!", "Tov! …") gets a 🔊 slot in its bubble (reactions had no play button before).
- Boss 1 phone lines: a listed recording plays when it is in audio/. The 5 stitched lines keep their stitched clips until then; a full recording replaces the stitched one.
- Slots that already have an older clip (L4 q1/model 1, L5 "Ata rotse lishtot kafe?" = p2-06, "Ata yakhol lalekhet?" = p2-10) keep the old button.
- Where a look-alike older clip would be picked for "Korim li (your name)." (e.g. "korim li Yoni"), the listed slot is used instead.

## Text fix
- Reply dialogue L5, reaction 5: "Tov! Ani gam!" → "Tov! Gam ani!" (same as reaction 2; one clip: tov-gam-ani.mp3).

## Not changed
- Magic Four Coffee chat, Infinitive chat (pending Eli); pc_me- clips (on hold); Boss 2 placeholder.

## Tests (box, Chrome 390x844 phone + 1280x800 desktop)
Offer build right / wrong twice (answer shown); split item 3 right after one wrong HAVE tap, item 4 two wrong WHO taps (answer shown); all slot buttons dimmed in the build, and playing once all 108 listed files were dropped into a scratch copy (Boss 1 incl. Yoni/Dana "Shalom!" picked by speaker, reply dialogues male + female learner, Key Words, FIRST CHAT / QUICK REPLY). 0 JS errors.

# HEBREW HACK v64 (built from v63; for the PREVIEW only, app/ untouched)

Files: index.html (small edits, below), sw.js (VERSION hh-v64; SHELL + hh-v64.css, hh-v64.js, flags/*.svg), **new** hh-v64.js, hh-v64.css, flags/ (11 SVG flags from the MIT-licensed flag-icons set, LICENSE-flag-icons.txt; no emoji flags).
Docs (outside the app): /workspace/games-spec/simplicity-audit.md, recordings-v64-keywords.md, recordings-needed.md/.csv updated (v63 copies kept as recordings-needed-v63.*).

## SNAP!, minimal (Pronouns)
- No camera, timer or score. Each screen has a big ▶, one prompt line, 3 big picture cards and progress dots. Right = green + "<b>hi</b> = she" (plus the Hebrew when Show in Hebrew is on); wrong = shake (the round goes to "What you missed").
- Each prompt names the mode: "Who are we talking ABOUT?" (hu / hi / hem / hen) or "Who am I talking TO? 💬" (ata / at / atem / aten; the figures face you, with a 💬).
- 16 rounds: Part 1 ABOUT, Part 2 TO, Part 3 mixed and harder. The old camera HOW TO PLAY is replaced, and the end ranks lose the photo words ("Pronoun pro / Good ear / Keep listening").

## PASSPORT CHECK, minimal (Pronouns)
- 1) Flag key: all 11 flags with the country name, English (Hebrew with Show in Hebrew) and ▶ (Eli's pc_ clips), then the mi- / me- note (verbatim), then "I know them, start". 2) 6 rounds: hear the country, tap its flag (1 of 2). 3) 6 rounds: a person badge with the pronoun WRITTEN on it + "Hi mi-Kanada."; you pick only the flag (1 of 3). mi- / me- is never marked wrong.
- Mexico is the full flag with the eagle. All the flags are real SVGs and look clearly different from each other.

## Level 1 fixes
- Meet & Greet: "Ani mi-Amerika" → "Ani me-Amerika" (answer + hint). A grep for mi- before a / e / h / kh / r found no other case. The word table shows "ani mi-… / me-…".
- Who-badges: the named speaker always gets a badge, and so do the people a gendered line talks about. FIRST CHAT round 2 now shows Dana (pink, she). An audit of every round that talks to a person: 0 left without a badge (before: L2.9 r3, r4, r6 and L3.6 r4 had none).
- Key Words: every row of the word table at the top of each lesson has a ▶ (Eli's existing clips; a dimmed ▶ = "Clip coming soon", listed in recordings-v64-keywords.md). Meet & Greet and Thanks get their Hebrew column. The Magic Four verb chart has no ▶ (it is a conjugation chart; its words are on the Key words page).
- Header clipping: the lesson header board (Magic Four verb pills and the word table, and the same in every lesson) was squeezed to 40px. It is a flex child, and the v62 overflow:hidden let it shrink. Fixed for all 34 lesson pages (checked: no clipped element left). The Latin words no longer break in the middle ("anakhn-u").
- Boss 1 CAFÉ SHIFT, Level 1 words only: round 11 "How much does Dana pay? / Shmone shekel" (numbers are Level 2) → "What does Dana ask for?" (Efshar kheshbon, bevakasha? / Hine.). "Nu?" removed. Round 7 → "Atem rotsim le'ekhol uga?" (has a clip). Round 10 "yafe / yafa" → "kar / kara" (glida kara).
- Boss 1 audio: the phone lines play Eli's clips automatically and again on tap. 3 exact clips and 5 stitched from existing clips; the rest show a dimmed 🔊 (see recordings-v64-keywords.md).
- Not changed (pending Eli): the Magic Four Coffee chat and the Infinitives chat. Restoring the pc_me- clips: on hold. Boss 2 RUSH HOUR CAFÉ: still the v63 placeholder.

## Tester hub (hidden)
- `?test=1` (e.g. preview/?test=1) opens "Game tester": every game in the app (79), grouped by level and lesson in map order, with a one-line "drills" description and a Play button that jumps straight into the game (locks are off while the hub is in use). A small "🧪 Tester" button brings the hub back. Nothing links to it.

## Tests (box, Chrome 390x844 phone + 1280x800 desktop)
SNAP 16/16 rounds to RESULTS, Passport 12/12 to RESULTS, every one of the 79 hub Play buttons opens its game, all 34 lesson headers are unclipped, Boss 1 rounds 1-12 render, the who-badge audit passes: 0 JS errors. (The Wordwall embeds would not load inside the box's headless browser. v64 does not touch the embeds; check them on a phone.)

# HEBREW HACK v63 (built from v62; NOT deployed, app/ and preview untouched)

Files changed: index.html, sw.js (VERSION hh-v63). Everything else as v62 (hh-v62.js/css keep their names). Docs (outside the app folder): /workspace/games-spec/4-level-map-v2.md, recordings-needed.md/.csv (v62 versions kept as recordings-needed-v62.*).

## 4-level map, Level 1 reorder (approved by Eli, Dec 1)
| Level | Title | Lessons |
|---|---|---|
| 1 | First Words, Real Sentences | 1 Pronouns, 2 Meet & Greet, 3 Thanks Sorry Sababa, 4 The Magic Four, 5 The TO-Words, 6 Gender & Adjectives, 7 I Have / I Don't Have, then BOSS 1 CAFÉ SHIFT |
| 2 | Café Life | 8 Question Words, 9 Whose Coffee?, 10 Café Phrases (+ CAFÉ ORDER + RUSH HOUR), 11 Numbers & Shekels, 12 Live & Work, 13 Time & Hours, 14 Routine & Movement, 15 Connecting Words, then BOSS 2 RUSH HOUR CAFÉ (placeholder) |
| 3 | My People, My Week | 16 ME-Verbs, 17 My Family, 18 Hot Cold Tired Happy, 19 Hobbies & Fun, 20 His / With Me, 21 At the Shuk, 22 Call Me!, 23 Final Dialogue: Plan the Week, then BOSS 3 THE BIG FRIDAY DINNER |
| 4 | Out in Israel | 24 Clothes & Sizes, 25 Table for Two, 26 Directions, 27 Getting Around, 28 Weekend Plans, 29 The Past, 30 Final Dialogue: Weekend in Israel, then BOSS 4 THE GRAND TOUR |
Lesson ids did not change (saved progress is keyed by id). The map, "LESSON n" / "BOSS n" labels, level tabs (2 x 2), titles and promises are driven by one table (V63_LEVELS in index.html).
Level 1 promise: "By the end of Level 1, you can say who you are, where you're from, what you want and what you have." (no café).

## Content moved (nothing dropped)
- The Magic Four: the adjectives page (Hot, cold, big, small: kham, kar, gadol, katan, tov + word key + examples + mini dialogue) moved to Gender & Adjectives (lesson 6). CAFÉ ORDER and RUSH HOUR moved to Café Phrases (lesson 10, after AT THE COUNTER). Magic Four now has 11 parts (was 14).
- Meet & Greet: round "Ask Dana her age" (Bat kama at?) and the ben / bat kama word row removed (numbers are not taught yet). Syllabus line updated.
- Boss: new internal Boss `boss4` = BOSS 2 RUSH HOUR CAFÉ, a placeholder of 10 rounds copied from existing Boss rounds (round 10 prompt "Makhar" -> "Hayom"). Boss 1, Boss 3 (Friday Dinner) and Boss 4 (Grand Tour) keep their rounds.
- Vocab-order fixes in game text: Meet & Greet r3, r5 distractors; Thanks Sorry Sababa r5 prompt. Remaining flags (Boss 1 uses efshar / ze / zot / shmone; Magic Four dialogues use kham / kar / gam / ve) are listed in 4-level-map-v2.md; dialogue text was not changed.

## Saved progress
Magic Four LESSON_VERSION 8 -> 9 (by part name), Gender & Adjectives and Café Phrases migrated by part name (flag mv63), saved level tab cleared once (mapv63). No reset needed. Tested with a v62-style saved state.

## Other
Trial lessons (TRIAL_OPEN): step3, l1_8. Lock-sheet text says all 4 levels. LEVEL_LIVE has 4 levels. No order lock existed and none was added: Boss 1 is the last node of Level 1 (live after lesson 7 is done, and also before: everything is open in the pilot).
Boss screen: name label, round count ("10 rounds · 3 stages") and rank thresholds now follow the number of rounds.

## Tests (Playwright, phone 390x844 and desktop 1280x800)
All 30 lessons opened and every part rendered in sequence to the "lesson complete" screen; every station card tapped for real on both (302 taps per viewport, 0 blocked, no horizontal overflow); Level 1 map with lessons 1-7 done shows 7 / 8 and the live Boss 1; Boss 1, Boss 2 (placeholder), Boss 3, Boss 4 start and play round 1; CAFÉ ORDER opens and RUSH HOUR plays all 8 customers inside Café Phrases; saved-state migration checked. No page errors (the only console noise is wordwall.net refusing to be framed in the test browser, same as v62).

---

# HEBREW HACK v62 (built from v61; NOT deployed, app/ and preview untouched)

Files: index.html, hh-v62.js (new), hh-v62.css (new), sw.js (VERSION hh-v62, shell list has hh-v62.css/js), audio/new-clips.json (reset to []), NEW-CLIPS.md.

## P1 PASSPORT CHECK me-/mi- rule
Rule from the first Hebrew letter: א ה ח ע ר -> me- (מֵ), everything else -> mi- (מִ, dagesh on the next letter).
| Country | Form | Hebrew |
|---|---|---|
| Israel | mi-Israel | מִיִּשְׂרָאֵל |
| Meksiko | mi-Meksiko | מִמֶּקְסִיקוֹ |
| Kanada | mi-Kanada | מִקָּנָדָה |
| Artsot ha-Brit | me-Artsot ha-Brit | מֵאַרְצוֹת הַבְּרִית |
| Tsarfat | mi-Tsarfat | מִצָּרְפַת |
| Angliya | me-Angliya | מֵאַנְגְלִיָּה |
| Sfarad | mi-Sfarad | מִסְּפָרַד |
| Italya | me-Italya | מֵאִיטַלְיָה |
| Brazil | mi-Brazil | מִבְּרָזִיל |
| Argentina | me-Argentina | מֵאַרְגֶּנְטִינָה |
| Rusya | me-Rusya | מֵרוּסְיָה |
Note: Israel is mi-Israel in correct Hebrew (yod, not a guttural), not me-.
Applied to sentences, answer buttons, review and audio selection. Wrong-form audio: pc_mi-angliya, pc_mi-argentina, pc_mi-artsot-ha-brit, pc_mi-italya, pc_mi-rusya (see NEW-CLIPS.md; until re-recorded the bare country clip plays).
Clip 404: pcCheckFiles now reads audio/new-clips.json instead of HEAD-probing files that do not exist.

## P2 PASSPORT never ends
Re-queue at most once per mistake, at most 6 re-queued rounds in total, end review shows only missed items (max 6).

## P3 Results screen
SNAP, CHAT BACK, Say them out loud (and every game that ended straight into the next part): score, "What you missed" (Latin + English), Play again, Continue. Confetti and XP kept.

## P4 SNAP button
Truly disabled (sand, #3B4A43 text, dashed, not clickable) until camera + people are chosen; then active pink.

## P5 Demos (+ QA item A)
No hand anywhere; the right answer gets a green (#1E7A4E) outline and glow. "Skip demo" is big (44px, cream) from step 1 in every game. Next works at any time (skips waits).
Max 3 guided steps per demo; after step 3 the rest plays itself quickly. The Next button is 190x56 with "step n of 3".
Steps that waited for Next, before -> after: BY EAR 4 -> 3, PICTURE TRUTH 5 -> 3, GIFT DROP 7 -> 3, INTERROGATION (code kept, hidden from lesson) 9 -> 3, RUSH HOUR 8 -> 3, ROOFTOP 5 -> 3, CAFE ORDER 6 -> 3, CHAT BACK 8 -> 3, SNAP 3 -> 3 (one guided practice round). (Claude counted 6/7/9/11 taps; those include the wait-skips.)

## P6 MODEL ANSWER card
Cream #F6EDD8, border #D9CBA8, text #3B4A43. Feedback/answer/model cards re-checked for contrast (results screen big score now #A92C61).

## P7 RUSH HOUR redesign
8 orders, audio-only with Hear again / Slower, Latin fallback when a clip is missing (orders 4 and 6 for now), rising difficulty (1 item, 2 items, adjective, 2 items + adjective, negative, female customer), one surprise at order 5 (customer changes the order). Fixed a bug found in final testing: the v42 Challenge wrapper put the old order generator back after every customer.

## P8 Reply dialogue (NOA ASKS / YONATAN ASKS)
Order is now: I said it -> Compare with Teacher Eilai -> character's reply + Next. Intro text updated.

## P9 Station main button
"Start the lesson" / "Continue where you left off" + small "Next: <part>" / "Play the whole lesson again". Fixed a shadowed-variable bug (`go`) found while testing.

## P10 Question words: Word key
New "Word key" part after "Explore on your own": big Latin word, English, play button (s7_01..07), "Show in Hebrew" toggle with niqud. Saved progress is carried over by part name (STEP7_VERSION 2).

## Item 11 INTERROGATION ROOM
Removed from the Question Words lesson flow (commented in LESSON_STEP7, paste back after "Question words dialogue" to restore). Game code untouched. Progress/XP use the lesson's part count, so completion works (tested: 7 parts). The PLAN39 roadmap data still lists "INTERROGATION ROOM" as the L1.5 game name (generated file, not touched).

## Item 12 WHO badge (gender)
Big badge (avatar + name + she/he; pink #FFA8D2 / blue #9CC9F5, ink #1E4A3A, 56px) in every v39-engine round where the form depends on the person (WHOSE CUP, Meet & Greet, Ask Dana/Yoni, Yoni's phone, ...), and "you" with the learner's gender for "about you" rounds. CHAT BACK shows a big SHE/HE chip by the friend's name. GIFT DROP (stages with "to" and "about", one badge per person, two for pairs) also has it. PICTURE TRUTH is about object gender (gadol/gdola), not a person, so no badge.

## QA item B: station cards that could not be tapped
Cause found: the word table in L8-L10 was wider than its card (nowrap columns), which widened the phone's layout viewport to 623px (all content misplaced). Fixed (wrapping, max-width, z-order of Show in Hebrew vs. cards).
Verified with real Playwright taps: 150 cards in 33 lessons x (Hebrew off/on) x (phone 390x844, desktop 1280x800) = 600 taps, 0 blocked, 0 failed to open, no horizontal overflow.

## Small items
- Passport clip 404: fixed. SNAP demo button: now "Practice one photo".
- L2.5 "repeated ani chip": NOT changed. Two ani chips are needed in rounds with ani twice (e.g. "kshe ani ba habayta ani lomed ivrit"); needs a decision from Eli/Claude on how to show duplicates.
- Boss 2/3 classList-null: could not reproduce in tests; NOT fixed.

## Tests
Headless Chrome, phone 390x844 and desktop. Screenshots (changed screens only): /workspace/theme-compare/v62/
