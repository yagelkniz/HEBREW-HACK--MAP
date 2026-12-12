# HEBREW HACK v73 — draft1 (local only, NOT deployed)

Base: hh-v72-draft2 (cream logo). sw.js VERSION = hh-v73-draft1.

## New files
- `hh-v73-data.js` — Word key rows (26 lessons, 294 rows) + second-game data. Generated from /workspace/hh-v73-work/data73.py by build73.py.
- `hh-v73.js` — Word key renderer, game 22 engine (6 mechanics), lesson part insertion + progress migration (flag `mv73`), help-icon pilot.
- `hh-v73.css` — Word key gender tags, game 22 screens, help button + bubble, reduced-motion rules.

## Edited files
- `index.html` — loads the 3 files (after hh-recall), adds `g22` to the section list, version label hh-v73.
- `hh-v70.js` — version label.
- `sw.js` — VERSION hh-v73-draft1, the 3 files added to SHELL.
- `hh-i18n.js` — 35 new ES strings (Word key, mechanic texts, ES game names).

## What learners see
1. **Word key** in every lesson that lacked one (step3, step5, l1_7–l1_10, l2_1–l2_10, l3_1–l3_10): 10–13 words, Latin + Hebrew with niqqud + EN/ES, m / f / m/f / pl tag, play button only where a clip exists. Right after Explore, before the first game.
2. **Second game** in l1_8, l1_9, l2_1–l2_10, l3_1–l3_10 (22 lessons) using 6 mechanics: BLINK, PAIRS RUSH, TRUE OR TRAP, SWITCH IT, MEMORY CHAIN, SPRINT. 10–12 rounds, stages, hearts/timers, random order every play, end card with practise list, Play again, Continue.
3. **Help pilot** (only step4, `HELP_PILOT_LESSONS=['step4']`): "i" button under each part name → EN/ES bubble; plays audio/help/<key>.mp3 when it exists (none recorded yet).
4. Saved progress: a student who is past the new spot is moved back to the new Word key/game only if their position is after it and it is not done; completed lessons stay completed.

## Specs
- /workspace/games-spec/v73-wordkeys-games.md
- /workspace/games-spec/v73-missing-audio.md
- /workspace/games-spec/v73-help-scripts.md

# HEBREW HACK v73 — draft3 (local only, NOT deployed)

Base: hh-v73-draft2. sw.js VERSION = hh-v73-draft3.

## Level 2 Word key audio (123 clips)
Source list: /workspace/games-spec/level2-words-to-record.md. Generated with the ElevenLabs REST API (model eleven_v4, mp3_44100_128), 955 credits total (character-cost header). Ledger: /workspace/wordkey-l2/ledger.json.

Voice split (Eli's decision):
- 96 single words / short phrases (no ? . !, fewer than 3 words), including feminine forms such as "ani gara": Eli's cloned voice EJtPqYyz0NNmPHR6NCwl, plain text. 94 generated + 2 approved samples reused (ani gar, shalosh). 353 credits.
- 25 dialogue sentences (? . ! or 3+ words): Yonatan JIxTgeeS5w0UQyBxEnrl, "[natural, friendly, casual] " prefix, plus "[rising] " for questions. 24 generated + 1 approved sample reused (Eifo ata gar?). 556 credits.
- 2 feminine sentence rows marked Noa (ma shlomekh?, at yekhola?): Noa GxzPHaDwMscKsISbhPz4, same sentence tags. 46 credits.

## Files
- `audio/` — 123 new mp3s, named by the build's slug convention (lowercase Latin, apostrophes/punctuation removed, spaces -> "-", questions get `_q`), e.g. `akhat.mp3`, `eifo-ata-gar_q.mp3`, `ma-ha-shaa_q.mp3`.
  - Exception: row "ba-" (בַּ־, prefix) would slug to `ba.mp3`, which is row "ba" (בָּא). The prefix is `audio/ba-prefix.mp3` and is wired explicitly.
- `hh-v73-data.js` — `clip` filled for 104 Level 2 Word key rows (l2_1–l2_10) and 124 Level 2 game-22 cards. A "man / woman" row has one play button; it plays the first (masculine) form, the feminine form clip is used by the game cards.
- `audio/new-clips.json` — refreshed (566 clips).
- `sw.js` — VERSION hh-v73-draft3; the 123 files added to the AUDIO precache list.

## Still without audio in Level 2 Word keys
- l2_6 "ledaber" and "leshalem": not in the 123-row Level 2 list (they belong to the step5 list), so not recorded.

Not deployed. Repo not touched.

- draft3 update: 21 feminine Word key clips (all srcvoice Noa rows) regenerated in Maya UZzDIQRRTW2Id7YBcbgC per Eli (feminine = Maya only), 128 credits. Previous Eli/Noa versions in /workspace/wordkey-l2/eli-fem-backup.


# HEBREW HACK v73 — draft4 (local only, NOT deployed)

Base: hh-v73-draft3 (with the Maya Level 2 feminine Word key clips). sw.js VERSION = hh-v73-draft4.

## Feminine character clips re-recorded in Maya (Eli's rule, 11 Dec 2026: all feminine audio = Maya only)
- 29 clips / 30 files that were in the old Noa voice (TEST FOR ME, GxzPHaDwMscKsISbhPz4) were regenerated in Maya UZzDIQRRTW2Id7YBcbgC, model eleven_v4, same Hebrew-with-niqqud text and the same tags ("[natural, friendly, casual] ", plus "[rising] " for questions). Same filenames, so no wiring changed.
  - 26 lines / 27 files from the Noa/Dana character batch (lo-ani-rotsa-te.mp3 and lo-ani-rotza-te.mp3 share one take).
  - 3 SABABA DAY clips: boker-tov-noa.mp3, hine-noa.mp3, slikha-noa.mp3.
- Credits: 687 (669 for the 29 clips + 18 for one retake of tov-pitsa.mp3). Ledger: /workspace/noa-maya/ledger.json.
- tov-pitsa.mp3: both Maya takes said "Tov! Tov! Pitsa!" (Tov repeated). The repeated second "Tov" was cut out of take 1 with ffmpeg (cut at the silence, short fade), leaving "Tov! Pitsa!" (1.49s). Worth a listen.
- Previous Gxz takes backed up in /workspace/noa-gxz-backup/ (30 files).
- Not changed: the 21 Level 2 feminine Word key clips (already Maya), Eli and Yonatan clips, and the older café-scene (cafe-*-noa-*) and reply-dialogue (*-maya-*) clips, which were not made with the Gxz voice.
- PARTY INTRO is not built, so it has no clips.

Not deployed. Repo not touched.
