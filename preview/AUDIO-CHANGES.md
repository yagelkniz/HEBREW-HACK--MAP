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
