/* hh-cream.js — turns the cream theme on only for Level 1 (hh-v80-cream).
   Level 1 = Pronouns/step3..step8, l1_*, boss1. Home map: cream only while the Level 1 tab is shown.
   Onboarding + settings follow the level of the map/lesson the player came from. */
(function () {
  var L1 = /^(step[3-8]|l1_\d+|boss1)$/;
  var lastShared = true; // onboarding at first launch is Level 1 context
  function vis(id) { var e = document.getElementById(id); return !!e && !e.hidden && e.getClientRects().length > 0; }
  function curLevel() {
    try { if (typeof CUR === "string" && CUR) return L1.test(CUR) ? 1 : 2; } catch (e) {}
    return 1;
  }
  function compute() {
    if (vis("sHome")) {
      var m = document.getElementById("hMap");
      var lv = m && m.dataset.level ? m.dataset.level : "1";
      lastShared = lv === "1";
      return lastShared;
    }
    if (vis("sOnb")) return lastShared;
    var on = curLevel() === 1;
    lastShared = on;
    return on;
  }
  var meta = document.querySelector('meta[name="theme-color"]');
  var metaOrig = meta ? meta.getAttribute("content") : null;
  function apply() {
    var on = compute();
    var h = document.documentElement;
    if (h.classList.contains("hh-cream-l1") !== on) h.classList.toggle("hh-cream-l1", on);
    if (meta) meta.setAttribute("content", on ? "#F7F3E7" : metaOrig);
  }
  var queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; apply(); }); }
  function start() {
    apply();
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["hidden", "data-level", "class"], childList: true });
    document.addEventListener("click", function () { setTimeout(apply, 0); setTimeout(apply, 250); }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.addEventListener("load", function () { setTimeout(apply, 300); });
})();
