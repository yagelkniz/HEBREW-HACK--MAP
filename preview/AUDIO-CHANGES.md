# AUDIO-CHANGES for merge into hh-v70

Date: 6 December 2026 (America/Guatemala). Eilai Level 1 missing lines only. No deploy.

## What this is
36 new Eilai clips in the calm style, wired into hh-v69 so a v70 merge can copy the audio files and the small mapping edits below. Character / feminine lines (Yoni, Dana, Yonatan, Noa) were not generated and were not approved.

Default style tag (not spoken): `[warm Israeli teacher, calm, clear and natural]`
Voice: `kniz english` / `EJtPqYyz0NNmPHR6NCwl`, model `eleven_v4`.
No custom tags.

## New files in `audio/` (36)

### Boss 1 / café (MUST)
- `be-seder-ve-at_q.mp3` — Be-seder, ve-at? (also L1.3 Quick Reply model)
- `lo-ein-lanu-glida.mp3` — Lo, ein lanu glida.
- `hen-rotsot-leekhol-pitsa.mp3` — Hen rotsot le'ekhol pitsa.
- `ein-pitsa-aten-rotsot-uga_q.mp3` — Ein pitsa. Aten rotsot uga?
- `efshar-kafe-katan-bevakasha.mp3` — Efshar kafe katan, bevakasha.
- `efshar-pitsa-gdola-bevakasha.mp3` — Efshar pitsa gdola, bevakasha.
- `kama-ze-ole_q.mp3` — Kama ze ole?
- `ma-at-rotsa-lishtot_q.mp3` — Ma at rotsa lishtot?
- `ma-atem-rotsim-lishtot_q.mp3` — Ma atem rotsim lishtot?
- `ma-aten-rotsot-lishtot_q.mp3` — Ma aten rotsot lishtot?
- `zot-ha-glida-shelakh_q.mp3` — Zot ha-glida shelakh?
- `lo-anakhnu-rotsim-lishtot.mp3` — Lo, anakhnu rotsim lishtot.
- `ze-ha-kafe-sheli.mp3` — Ze ha-kafe sheli. / Ze ha-kafe sheli!
- `ha-kafe-ha-gadol.mp3` — ha-kafe ha-gadol
- `ha-kafe-tov.mp3` — ha-kafe tov / ha-kafe tov!
- `ein-lakhen-sukar.mp3` — Ein lakhen sukar.
- `yesh-lahem-te.mp3` — Yesh lahem te.

### L1.6 Picture Truth (MUST)
- `lekhem-tov.mp3` — Lekhem tov.
- `hi-ohevet-kafe-tov.mp3` — Hi ohevet kafe tov.
- `hu-ohev-bayit-gadol.mp3` — Hu ohev bayit gadol.
- `hu-rotze-glida-gdola.mp3` — Hu rotze glida gdola.

### L1.5 Chat Back models, masculine learner (MUST)
- `ani-ohev-leekhol.mp3` — Ani ohev le'ekhol.
- `ani-ohev-lishtot.mp3` — Ani ohev lishtot.
- `ani-rotze-lishon.mp3` — Ani rotze lishon.
- `ani-tzarikh-liknot.mp3` — Ani tzarikh liknot.
- `ani-tzarikh-lilmod.mp3` — Ani tzarikh lilmod.
- `ani-yakhol-ledaber.mp3` — Ani yakhol ledaber.
- `ani-yakhol-lesakhek.mp3` — Ani yakhol lesakhek.
- `ken-anakhnu-tzrikhim-lilmod.mp3` — Ken, anakhnu tzrikhim lilmod.
- `ken-ani-rotze-lishon.mp3` — Ken, ani rotze lishon.
- `ken-hu-yakhol-lalekhet.mp3` — Ken, hu yakhol lalekhet.

### L1.1 Passport Check (NICE)
- `pc_me-italya.mp3`
- `pc_me-angliya.mp3`
- `pc_me-artsot-ha-brit.mp3`
- `pc_me-argentina.mp3`
- `pc_me-rusya.mp3`

`tools/refresh-clips.py` was run: `audio/new-clips.json` lists every file in `audio/` (384 clips). Chat Back / Picture Truth / most say-its resolve through `V39.clipFor` once the file is in that list. Passport `pc_me-` plays through the existing `pcFileFromPlay` path once `new-clips.json` includes the file (no more fallback to `pc_mi-` for these five countries).

## Code mapping changes (merge these, not only the mp3s)

1. **Settings footer** (`index.html`, `#oVer`): `Version hh-v59-fix` → `Version hh-v69`.

2. **`sw.js`**: `const VERSION` stays `"hh-v69"` (comment notes the 36 new clips). The 36 `audio/…` paths were appended to the `AUDIO` precache array.

3. **`B1_FILES`** in `index.html` and `b1-v61.js` — added exact line → filename entries that were not already listed:
   - Ein lakhen sukar. → ein-lakhen-sukar.mp3
   - ha-kafe ha-gadol → ha-kafe-ha-gadol.mp3
   - ha-kafe tov / ha-kafe tov! → ha-kafe-tov.mp3
   - Kama ze ole? → kama-ze-ole_q.mp3
   - Yesh lahem te. → yesh-lahem-te.mp3
   - Ze ha-kafe sheli. / Ze ha-kafe sheli! → ze-ha-kafe-sheli.mp3
   - Zot ha-glida shelakh? → zot-ha-glida-shelakh_q.mp3
   - Be-seder, ve-at? → be-seder-ve-at_q.mp3
   Café lines that already had `B1_FILES` names (`Lo, ein lanu glida.`, the three *lishtot?* questions, `Lo, anakhnu rotsim lishtot.`, both *Efshar…, bevakasha.*, `Hen rotsot le'ekhol pitsa.`, `Ein pitsa. Aten rotsot uga?`) were left as they were; the new files now match those names.

4. **`window.B1_AUDIO`** in `hh-v64.js` — exact (non-stitched) entries for all of the Eilai café / model lines above, so Boss 1 phone / model playback does not fall back to a stitch. Existing stitched lines were not changed.

## QC / trim notes for the merger
- Clips were silence-trimmed and loudness-normalized toward about −17 LUFS (existing app clips are about −16 to −19).
- `ken-anakhnu-tzrikhim-lilmod.mp3`, `ken-ani-rotze-lishon.mp3`, and `ken-hu-yakhol-lalekhet.mp3` each had a doubled “ken” false start; the first “ken” was trimmed off. Post-trim transcripts have a single כן.
- Earlier failed takes of `hu-ohev-bayit-gadol` (doubled אוהב) and `lo-anakhnu-rotsim-lishtot` (doubled לא) were retaken; the app has the clean takes. The new `lo-ein-lanu-glida` take is clean (natural comma after לא, not a false start).
- Whisper often writes לכם for לחם, ועד for ואת, התרוצה for את רוצה, לשון for לישון, and mangles בבקשה / me- country names. Alignments confirmed the intended Hebrew; those were not retaken.
- Old celebratory-style takes (14 files) are **not** in this app package. They were kept, not deleted, at `/workspace/hh-v69-eilai-audio/raw-old-style/`. Failed first takes are in `/workspace/hh-v69-eilai-audio/raw-calm-fails/`.

## Not in this change
- No GitHub / cloud / deploy.
- No character voices.
- Do not overwrite these 36 files with older recordings during the v70 merge unless a later batch replaces them on purpose.

---

# Yonatan (Itai) character batch — 6 Dec 2026, evening, America/Guatemala

Eli approved the Itai voice (`JIxTgeeS5w0UQyBxEnrl`) for Yonatan. No deploy. No Noa/Dana clips. Game CSS/JS (except `sw.js` precache) was not edited; `hh-v65.js` SLOTS already pointed at these filenames.

## Files
28 clips in `audio/` (15 former Yoni rows + 12 Yonatan rows; the Yonatan NICE coffee row is two files). Spoken "Yoni" was recorded as Yonatan. `korim-li-yoni-ani-mi-tel-aviv.mp3` is the Yonatan take (no previous file existed to archive). Old Eilai takes of `ata-rotze-kafe_q.mp3` and `at-rotza-kafe_q.mp3` are in `/workspace/yonatan-old/`.

`at-rotsa-kafe_q.mp3` and `at-rotza-kafe_q.mp3` share the same Yonatan take (same line, two spellings). `Yesh lakhem glida?` now has an exact clip; `HH65.b1Slot` will replace the stitch once `new-clips.json` is loaded.

## Generation
Voice Itai, model `eleven_v4`, style `[natural, friendly, casual]` plus `[rising]` on questions. REST API only. 3 test clips reused. Credits this batch: **629** (including one lekha-vs-lakh fix and 2 lilmod retakes). Cap was 1,500.

`sw.js` VERSION is `hh-v71-yonatan`. `tools/refresh-clips.py` was run (`audio/new-clips.json` now lists 410 clips).

## QC
`tx.py` was run on every clip. Two lilmod lines were retaken once because whisper consistently heard לימוד; the retakes transcribe as ללמוד. Remaining mismatches look like known whisper artifacts (merged גם אני, אמי/אני, כתנה/קטנה, כפי/קפה, מפות for מאיפה את, את→עד). Chat Back prompt files (`atem-tzrikhim-lilmod_q.mp3`, `aten-tzrikhot-lilmod_q.mp3`, `hu-yakhol-lalekhet_q.mp3`) are on disk and in the manifest; that game's hear UI may still be silent.

Ledger: `/workspace/yonatan-test/batch-ledger.json`

---

# Noa (TEST FOR ME) character batch — 6 Dec 2026, evening, America/Guatemala

Eli approved the TEST FOR ME voice (`GxzPHaDwMscKsISbhPz4`, warm calm young Israeli woman) for Noa. Dana's 12 lines are now also in this voice (one female character). No deploy. Game CSS/JS (except `sw.js` precache) was not edited; `hh-v65.js` SLOTS already pointed at these filenames.

## Files
27 files in `audio/` covering 26 lines (12 former Dana rows + 14 Noa rows). `lo-ani-rotsa-te.mp3` and `lo-ani-rotza-te.mp3` share the same take (same line, two spellings). The old Eilai take of `lo-ani-rotza-te.mp3` is in `/workspace/noa-old/`. Stitched Boss 1 lines (`Ani mi-Kanada.`, `Yesh lakh uga?`, `Yesh lekha uga?`) now have exact clips; `HH65.b1Slot` will replace the stitch once `new-clips.json` is loaded.

The existing Maya p2 dialogue clips (`p2-06-maya-ata-rotse-lishtot-kafe.mp3`, `p2-10-maya-ata-yakhol-lalekhet.mp3`) were left in place — they were not in the 26-row list. Feminine-learner versions of those questions were recorded under the new filenames.

## Generation
Voice TEST FOR ME, model `eleven_v4`, style `[natural, friendly, casual]` plus `[rising]` on questions. REST API only. The short voice-test question (`at-rotsa-leekhol_q.mp3`) was reused (0 credits). Credits this batch: **690** (594 for the 26 lines including the reuse, plus retakes of `tov-gam-ani.mp3` and `tov-pitsa.mp3`). Hard cap was 700; budget was about 550.

`tov-gam-ani.mp3` take 3 is the official clip (1.80s, one "Tov! Gam ani!"; takes 1 and 4 repeated Gam ani, take 2 also repeated Tov). `tov-pitsa.mp3` take 3 is the official clip only as the least-bad of three: all three takes ran long (~3.0–3.5s) with extra speech bursts that look like a repeated "Pitsa"; there was no budget left for a fourth take. Worth a listen.

`sw.js` VERSION is `hh-v71-noa`. `tools/refresh-clips.py` was run (`audio/new-clips.json` now lists 436 clips).

## QC
`tx.py` was run on every clip. Real issues retaken: the two `Tov!` reaction lines (see above). Remaining mismatches look like known whisper artifacts (merged גם אני / גמוני / גמני, מה נשמע → מנישמה, הנה קפה → הנכה, אני מי → אנימי, לישון → לשון — the same לשון reading appears on the already-approved Yonatan lishon clip — מאיפה אתה → מהי פועטה, עוגה → הוגה, רוצה תה → רוצת). `ata-rotse-leekhol_q.mp3` and `at-rotsa-lishtot-kafe_q.mp3` were empty or garbled on the first whisper pass and clean on a second pass.

Ledger: `/workspace/noa-test/batch-ledger.json`
