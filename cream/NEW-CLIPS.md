# New clips needed for v62 (v63 adds 1: see the end) (nothing was recorded or generated; no credits spent)

Teacher Eilai records these. Put them in `audio/`, then run `python3 tools/refresh-clips.py` and bump the `sw.js` VERSION.

## PASSPORT CHECK: "me-" countries (Hebrew rule: guttural or resh first letter -> me-)
The current `pc_mi-<country>.mp3` clips say "mi-" for these five countries, which is the WRONG form. Until the new clips exist the game plays the bare country clip (`pc_<country>.mp3`) instead of the wrong one.

| File to record | Say | Hebrew |
|---|---|---|
| pc_me-angliya.mp3 | me-Angliya | מֵאַנְגְלִיָּה |
| pc_me-argentina.mp3 | me-Argentina | מֵאַרְגֶּנְטִינָה |
| pc_me-artsot-ha-brit.mp3 | me-Artsot ha-Brit | מֵאַרְצוֹת הַבְּרִית |
| pc_me-italya.mp3 | me-Italya | מֵאִיטַלְיָה |
| pc_me-rusya.mp3 | me-Rusya | מֵרוּסְיָה |

Wrong-form clips to retire (do not delete without Eli's OK): pc_mi-angliya, pc_mi-argentina, pc_mi-artsot-ha-brit, pc_mi-italya, pc_mi-rusya.
The other six countries (mi-Israel, mi-Meksiko, mi-Kanada, mi-Tsarfat, mi-Sfarad, mi-Brazil) are correct as they are.

## RUSH HOUR: orders with no clip yet (the game shows the Latin line instead, never English)
1. "Ani rotse glida ktana ve-kafe kham." (I want a small ice cream and a hot coffee) -> `ani-rotze-glida-ktana-ve-kafe-kham.mp3`
2. "Ani lo rotse khalav." (I don't want milk) -> `ani-lo-rotze-chalav.mp3`

All other Rush Hour orders (including the mid-game surprise: "Ani rotse kafe ... lo, ani rotse te bli sukar") already play from existing clips.

## QUESTION WORDS: Word key
All seven clips already exist (s7_01..s7_07: ma, mi, eifo, matai, lama, eikh, kama). Nothing to record.

## Still without a model clip (unchanged from v61)
Reply dialogue "Teacher Eilai" model answers (`mc` clips) for LESSON 3/4 reply rounds show "Model clip coming soon".

## v63 addition
Placeholder Boss 2 RUSH HOUR CAFÉ round 10 listens to "Hayom be-shmone?" (הַיּוֹם בִּשְׁמוֹנֶה?), file `hayom-be-shmone_q.mp3`, Yoni. The full lesson-ordered list (all clips, speakers, existing / missing) is in /workspace/games-spec/recordings-needed.md and .csv.
