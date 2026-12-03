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
