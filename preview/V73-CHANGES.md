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
