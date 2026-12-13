# HEBREW HACK v71 — palette draft + character names

Draft only. Nothing was deployed. `hh-v70-final/` and `hh-v70.tgz` were not modified.

## Palette

Green shell `#1E4A3A` (and `--green-deep` `#173A2D`, `--green-soft` `#26543F` / `#2A5E4B`, line/divider shades) is unchanged. Cream text `#F4F1E8` and card `#EFE4CC` are unchanged. `--he` `#9CC9F5` is unchanged.

New / updated tokens (in both `:root` blocks in `index.html`, in `html.theme-invert`, and in `hh-v71.css` which loads last):

| Token | Value | Role |
|---|---|---|
| `--coral` | `#FAACCC` | Action buttons and acting links only |
| `--lime` | `#DDFB49` | Success, XP, streak, win states, progress fill |
| `--oops` | `#F2A65A` | Wrong-answer / error feedback (never red) |
| `--oops-text` | `#8A4A00` | Error typography on cream (AA) |
| `--she` | `#D9B8FF` | Grammar “she” (was `#FFA8D2`) |
| `--ink-on-coral` | `#173A2D` | Text on pink, lime, or orange fills |
| `--coral-text` | `#9A4468` | Rare pink *text* on cream (AA). `#FAACCC` as text on cream fails contrast. |
| `--good` / `--bad` | lime / oops | Replaces `#1E7A4E` and `#B8326A` |

Text on pink, lime or orange is dark green `#173A2D`. White on those fills fails AA and was removed.

### Role moves away from pink

- Wordmark “HACK” in CSS is cream. The home header logo PNG (`icons/logo-header.png`) was recolored in r2: HACK is now cream, matching HEBREW. The original is backed up as `icons/logo-header-v70.png`. The avatar ring uses the new soft pink `#FAACCC`.
- In-lesson progress bars and the review fuse fill may stay lime. Home-map progress rings are cream, never lime. The Level intro card progress fill is dark green.
- Lime fill is only for small status chips: XP, streak, and win-rank pills (e.g. “Sharp memory”). Correct word chips and “Right on the first try!” banners are not lime.
- Wrong-answer hints and error fills are soft orange `#F2A65A` with dark green text.
- User chat bubbles are cream cards, not pink CTAs.
- The current lesson node and “Start” remain pink, because they are the main actions on the map.

### Contrast (WCAG AA, 4.5:1 for body and button text, 3:1 for large)

| Pair | Ratio | Result |
|---|---|---|
| `#173A2D` on `#FAACCC` (button text on pink) | 7.05:1 | AA |
| `#1E4A3A` on `#FAACCC` | 5.65:1 | AA |
| `#FFFFFF` on `#FAACCC` | 1.77:1 | Fail (not used) |
| `#F4F1E8` on `#1E4A3A` (body on green) | 8.87:1 | AA |
| `#9FB7AD` on `#1E4A3A` (small muted labels) | 4.70:1 | AA |
| `#FAACCC` on `#1E4A3A` (pink on green) | 5.65:1 | AA (old `#FF6FA5` was 3.85:1, large-only) |
| `#173A2D` on `#DDFB49` (text on lime) | 10.70:1 | AA |
| `#DDFB49` on `#1E4A3A` (lime on green) | 8.57:1 | AA |
| `#FFFFFF` on `#DDFB49` | 1.17:1 | Fail (not used) |
| `#173A2D` on `#F2A65A` (text on oops) | 6.18:1 | AA |
| `#F2A65A` on `#1E4A3A` (oops on green) | 4.95:1 | AA |
| `#F2A65A` as text on `#F4F1E8` / `#EFE4CC` | 1.79 / 1.60 | Fail — use the fill, or `--oops-text` `#8A4A00` (6.08:1 / 5.44:1) |
| `#DDFB49` as text on cream / board | 1.03 / 1.08 | Fail — lime is a fill, not type on cream |
| `#D9B8FF` on `#1E4A3A` (lilac on green) | 5.85:1 | AA |
| `#3A2460` on `#D9B8FF` (ink on she chip) | 7.65:1 | AA |
| `#9A4468` on cream / board / card | 5.47 / 4.89 / 5.30 | AA (link text if needed) |

### Files touched (palette)

`index.html`, `invert-theme.css`, `hh-v71.css` (new), `hh-v70.css`, `hh-v70.js` (version string), `sw.js` (VERSION `hh-v71`, precache `hh-v71.css`), `b1-v61.css`, `hh-games-l123.css`, `hh-i18n.css`, `hh-v62.css`, `hh-v64.css`, `hh-v65.css`, `hh42-addon.css`.

Hardcoded `#FF6FA5` and `rgba(255,111,165,…)` are gone. `#FFA8D2` is gone (now `#D9B8FF`). Footer and SW version are `hh-v71` (the v70 footer still showed `hh-v69` in the HTML before JS ran; both places now say `hh-v71`).

## Character names (student-visible only)

Eli confirmed the course heroes: Yonatan (יונתן) and Noa (נועה).

In UI strings, speaker labels, captions, prompts and English/Spanish-facing copy:

- Itai / איתי → Yonatan / יונתן
- Maya / מאיה → Noa / נועה, when Maya was the female hero in dialogue
- Dana / Yoni placeholders for those two heroes → Noa / Yonatan

Audio **file names** and **code identifiers** (`id:"yonatan"`, `id:"noa"`, `id:"maya"`, `kind === "dana"`, etc.) were not renamed. Parsers still accept the old names as aliases so leftover prompts do not break.

### Files touched (names)

`index.html`, `b1-v61.js`, `hh-games-l123.js`, `hh-v65.js`, `hh-v70.js`, `hh42-addon.js`.

### Left as distinct extra people

In SNAP and Passport (and `BG_PEOPLE`) the roster already has `id:"noa"` (now labelled Noa) **and** a separate girl `id:"maya"` and, in Passport, a separate `id:"dana"`. Renaming those extras to Noa would put two or three Noas in the same frame. Their on-screen names stay **Maya** and **Dana**. Ben / Dani / Yosi / Eilai were not changed.

### Audio that will need a recut

The on-screen line for `korim-li-yoni-ani-mi-tel-aviv.mp3` is now **“Korim li Yonatan, ani mi-Tel Aviv.”** The clip (filename unchanged) almost certainly still says “Yoni”. That is the one spoken-name mismatch.

Other files with `yoni`, `dana`, `itai` or `maya` in the filename are speaker tags, not spoken content, as far as the captions show (`Toda!`, `Boker tov!`, `Me-eifo at?`, and the p1a / p1b / p2 dialogue lines such as “At rotsa kafe?”). The café series is already filed under Yonatan / Noa. No audio files were renamed or deleted.

## Round 2 (visual fixes)

Eli loved the lime XP / streak chips at the top, but not lime as a marker on words, and called the lime/yellow ring around ANI on the home map “really ugly.”

### Lime policy (tightened)

- Lime fill stays only on small status chips: XP, streak, and win badges (rank pill). In-lesson progress bars may stay lime.
- On the home map, lime is only the small XP and streak chips in the header. No lime on map node rings, no lime glow or halo, and no lime fill on the Level intro progress bar.
- Correct words, answer options, tiles and slots never get a lime fill. They use the normal cream/card chip (`#F6EDD8`) with a 2px `#1E4A3A` border and dark green text.
- “Right on the first try!” and other success banners: no full lime bar. Cream background, dark green text, a thin lime left accent. Boss arenas keep a transparent field with the same accent.

### Home map current lesson

- Removed `stroke: var(--lime)` from `#sHome .hh-ring .fg` (and any other map ring).
- Rings stay cream (`#F4F1E8`) on a muted `#C9D2CB` track.
- The current lesson (the node with the Start bubble) is marked subtly: the existing pink Start pill, plus a 2px `#1E4A3A` outline. The late invert-theme 3px berry ring on that node was overridden. Available (not current) nodes stay dark green and are not outlined.

### Other r2 surfaces

- Header logo: `icons/logo-header.png` HACK recolored to cream `#F4F1E8`. Backup: `icons/logo-header-v70.png`. Avatar ring softened to `#FAACCC`.
- Level 1 intro card (`.hh-unit`): cream `#EFE4CC` surface, dark green text, no big pink panel. Its progress fill is dark green.
- “REVIEW · 2 OF 9”, “DONE” and other `.v39-stage` labels: dark green `#1E4A3A` on cream boards (cream-dim `#9FB7AD` in dark boss arenas). No leftover pink/purple.
- Map “New” tag is a cream chip with a dark green border, not lime (home-map lime is only XP / streak).

### Still true

- Trial lock is off in this build (`TRIAL_LOCK = false`). The r1 lock/pay screenshot was opened with `hh40LockSheet()`.
- The spoken clip `korim-li-yoni-ani-mi-tel-aviv.mp3` still needs a recut (see names section).

## Screenshots

Round 1 shots stay in `/workspace/hh-v71-shots/` (`01-` … `08-`, `compare.png`). Round 2 reshoots of the changed screens are `r2-*.png` in the same folder, including the home map. Packed app: `/workspace/hh-v71.tgz` (same layout as `hh-v70.tgz`). Not deployed.
