"use strict";

/**
 * Global navigation transition.
 * - Fades IN overlay on navigation click
 * - Fades OUT on page load
 * - Respects prefers-reduced-motion
 */
(function () {
  const reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let navigating = false;

  function ensureOverlay() {
    let el = document.getElementById("page-transition");
    if (el) return el;
    el = document.createElement("div");
    el.id = "page-transition";
    el.className = "page-transition";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    return el;
  }

  function fadeOutOnLoad() {
    const el = ensureOverlay();
    // Let CSS apply before removing
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.remove("is-active");
      });
    });
  }

  function shouldHandleLink(a) {
    if (!a) return false;
    if (a.hasAttribute("download")) return false;
    if (a.getAttribute("target") && a.getAttribute("target") !== "_self")
      return false;

    const href = a.getAttribute("href") || "";
    if (!href) return false;
    if (href.startsWith("#")) return false;
    if (href.startsWith("mailto:") || href.startsWith("tel:")) return false;

    // Same-origin only
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      return false;
    }
    if (url.origin !== window.location.origin) return false;
    return true;
  }

  function navigateWithTransition(url) {
    if (reduced) {
      window.location.href = url;
      return;
    }
    if (navigating) return;
    navigating = true;
    const el = ensureOverlay();
    
    // Start transition immediately
    el.classList.add("is-active");

    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      window.location.href = url;
    };

    // Navigate exactly when fade finishes (fallback timeout)
    el.addEventListener(
      "transitionend",
      (ev) => {
        if (ev.target === el && ev.propertyName === "opacity") go();
      },
      { once: true },
    );
    setTimeout(go, 400);
  }

  // Export helper so other scripts can use it
  window.TypeRareNavigate = {
    go: navigateWithTransition,
  };

  // Intercept anchor navigations
  document.addEventListener("click", function (e) {
    const a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!shouldHandleLink(a)) return;

    // Allow browser defaults for modified clicks
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.button && e.button !== 0) return;

    e.preventDefault();
    navigateWithTransition(a.href);
  });

  // If JS triggers hashless navigation via window.location changes,
  // use window.TypeRareNavigate.go(...) in those places.

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fadeOutOnLoad);
  } else {
    fadeOutOnLoad();
  }

  // Handle bfcache restores (back/forward) without leaving overlay stuck
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      try {
        const el = ensureOverlay();
        el.classList.remove("is-active");
        navigating = false;
      } catch (err) {}
    }
  });
})();

