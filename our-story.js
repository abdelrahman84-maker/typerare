"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const section = document.querySelector("[data-logo-stage]");
  if (!section) return;

  const logoEls = [
    section.querySelector('[data-story-logo="skull"]'),
    section.querySelector('[data-story-logo="pyramid"]'),
    section.querySelector('[data-story-logo="tr"]'),
  ];

  const reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ms each logo stays fully visible before transitioning
  const HOLD     = 220;
  // ms to wait after scroll stops before pausing
  const IDLE_MS  = 180;

  let currentIndex = 0;
  let cycleTimer   = null;
  let scrollTimer  = null;
  let transitioning = false;

  // ── Apply visible state with class-based animation ───────────────────────
  function showLogo(index, animate) {
    const prev = currentIndex;
    currentIndex = ((index % 3) + 3) % 3;

    if (!animate || reducedMotion) {
      logoEls.forEach(function (el, i) {
        if (!el) return;
        el.classList.remove("is-visible", "is-leaving");
        if (i === currentIndex) el.classList.add("is-visible");
      });
      return;
    }

    // Mark outgoing logo as leaving
    const outEl = logoEls[prev];
    if (outEl && prev !== currentIndex) {
      outEl.classList.remove("is-visible");
      outEl.classList.add("is-leaving");
      // Clean up leaving class after transition completes
      setTimeout(function () {
        outEl.classList.remove("is-leaving");
      }, 420);
    }

    // Slight delay so exit starts before entrance — feels more cinematic
    setTimeout(function () {
      const inEl = logoEls[currentIndex];
      if (inEl) {
        inEl.classList.remove("is-leaving");
        inEl.classList.add("is-visible");
      }
      transitioning = false;
    }, 60);
  }

  function nextLogo() {
    if (transitioning) return;
    transitioning = true;
    showLogo(currentIndex + 1, true);
  }

  function startCycle() {
    if (cycleTimer) return;
    cycleTimer = setInterval(nextLogo, HOLD);
  }

  function stopCycle() {
    clearInterval(cycleTimer);
    cycleTimer = null;
  }

  function onScroll() {
    startCycle();
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(stopCycle, IDLE_MS);
  }

  function initialize() {
    // Show skull on load, no animation
    showLogo(0, false);

    if (reducedMotion) {
      showLogo(2, false);
      return;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
  }

  initialize();
});
