# v72 draft1: recall phase A (not deployed)
New files: hh-recall.js, hh-recall.css, hh-recall-data.js (generated: /workspace/hh-v72-work/build_data.py), hh-recall-es.js.
Changed:
- index.html: loads the new files; show() hides g20/g21; settings version hh-v72; SW controllerchange now reloads once when idle (otherwise on background).
- sw.js: VERSION hh-v72-draft1; new files in SHELL; navigations/index.html network-first (cache only offline); audio/static cache-first.
- hh-sababa.js: exports window.HH_SBD (listen / matches / playFiles), used by Say it first. Game unchanged.
- hh-v70.js: buildReview() returns the recall queue (pack.recall); review card opens "Say it again" when 3+ Almost/Missed lines; version label hh-v72.
- hh-i18n.js: ES part names (Say it first, Warm-up, Now you can…, Finish).
Spec: /workspace/games-spec/recall-phaseA.md. Screens: /workspace/hh-v72-shots/. Tests: /workspace/hh-v72-work/test.js, test2.js (report test-report.json).
