"use strict";

/* =====================================
   LOADING SCREEN
===================================== */

(function () {
  function hideLoader() {
    const loader = document.getElementById("site-loader");
    const content = document.getElementById("site-content");
    if (!loader) return;
    loader.classList.add("is-hidden");
    if (content) content.style.opacity = "1";
    setTimeout(function () { loader.style.display = "none"; }, 700);
  }

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader);
    // Fallback: force hide after 4s no matter what
    setTimeout(hideLoader, 4000);
  }
})();

/* =====================================
   HOME PAGE MERCH SLIDER
===================================== */

function initHomeMerch() {
  const homeMerchGrid = document.getElementById("home-merch-grid");
  if (!homeMerchGrid) return;

  const items = window.TypeRareAuth
    ? TypeRareAuth.getGeneralMerch().slice(0, 5)
    : [
        {
          id: "cairo-tower-tee-01",
          name: "Cairo Tower Tee",
          price: 480,
          image: "cairo tower tee 1.png",
          hoverImage: "cairo-tower.png",
          objectPosition: "center bottom",
          sizes: ["S", "M", "L", "XL"],
        },
        {
          id: "wrld-tee-01",
          name: "Egypt World Cup",
          price: 480,
          image: "wrld tee.png",
          hoverImage: "wrld tee details.png",
          sizes: ["S", "M", "L", "XL"],
        },
        {
          id: "cap-01",
          name: "Rare Cap",
          price: 280,
          image: "RARE CAP.png",
          sizes: ["One Size"],
        },
        {
          id: "typerare-polo-01",
          name: "TypeRare Polo",
          price: 520,
          image: "black tr polo.jpg",
          hoverImage: "tr embr.png",
          sizes: ["S", "M", "L", "XL"],
        },
      ];

  const buildCard =
    window.TypeRareMerchCards &&
    typeof TypeRareMerchCards.buildProductCardHTML === "function"
      ? function (p) {
          return TypeRareMerchCards.buildProductCardHTML(p, { compact: true });
        }
      : function (p) {
          return legacyHomeCardHTML(p);
        };

  const cardMarkup = items.map(buildCard).join("");
  homeMerchGrid.innerHTML =
    '<div class="home-merch-track" aria-live="off">' +
    cardMarkup +
    cardMarkup +
    "</div>";

  if (
    window.TypeRareMerchCards &&
    typeof TypeRareMerchCards.attachColorImageSwap === "function"
  ) {
    TypeRareMerchCards.attachColorImageSwap(homeMerchGrid);
  }

  // JS-driven infinite scroll — reliable on all mobile browsers
  const track = homeMerchGrid.querySelector(".home-merch-track");
  if (track) {
    let x = 0;
    let halfWidth = 0;
    const speed = 0.6;

    function measureHalf() {
      halfWidth = track.scrollWidth / 2;
    }

    // Measure after fonts/images settle
    measureHalf();
    window.addEventListener("load", measureHalf);
    setTimeout(measureHalf, 500);

    function tick() {
      x -= speed;
      if (halfWidth > 0 && Math.abs(x) >= halfWidth) x = 0;
      track.style.transform = "translate3d(" + x + "px,0,0)";
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
}

function legacyHomeCardHTML(p) {
  const url = "product.html?id=" + encodeURIComponent(p.id);
  const _el = document.createElement("div");
  function esc(s) { _el.textContent = s; return _el.innerHTML; }
  function escA(s) {
    return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }
  return (
    '<article class="product-card product-card--premium" data-product-id="' + escA(p.id) + '">' +
    '<div class="product-card-inner">' +
    '<a class="product-card-media-link" href="' + escA(url) + '">' +
    '<div class="product-image-container' + (p.hoverImage ? " has-hover" : "") + '">' +
    '<img src="' + escA(p.image || "tr eye.png") + '" alt="' + escA(p.name) + '" class="product-image main-image" loading="lazy"' +
    (p.objectPosition ? ' style="object-position:' + escA(p.objectPosition) + '"' : "") + '>' +
    (p.hoverImage ? '<img src="' + escA(p.hoverImage) + '" alt="" class="product-image hover-image" loading="lazy">' : "") +
    "</div></a>" +
    '<div class="product-info-top">' +
    '<a class="product-card-title-link" href="' + escA(url) + '"><h3 class="product-name">' + esc(p.name) + "</h3></a>" +
    '<p class="product-price"><span class="product-price-label">EGP</span> ' + String(p.price) + "</p>" +
    "</div></div></div></article>"
  );
}

/* =====================================
   INITIALIZATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {
  initHomeMerch();
  initMobileProductHover();
  initScrollReveal();
});

/* =====================================
   SCROLL REVEAL ANIMATION
===================================== */

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("active");
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* =====================================
   MOBILE PRODUCT HOVER (TAP TO VIEW)
===================================== */

function initMobileProductHover() {
  document.addEventListener(
    "touchstart",
    function (e) {
      const card = e.target.closest(".product-card");
      if (!card) {
        document.querySelectorAll(".product-card.touch-active").forEach((c) => {
          c.classList.remove("touch-active");
        });
        return;
      }
      const hasHover = card.querySelector(".product-image-container.has-hover");
      if (hasHover) {
        if (e.target.closest("button") || e.target.closest("select")) return;
        document.querySelectorAll(".product-card.touch-active").forEach((c) => {
          if (c !== card) c.classList.remove("touch-active");
        });
        card.classList.toggle("touch-active");
      }
    },
    { passive: true }
  );
}

/* =====================================
   HOME LOGO MORPH ANIMATION
===================================== */

(function () {
  const HOLD    = 220;
  const IDLE_MS = 180;

  function initHomeLogo(stage) {
    const logoEls = [
      stage.querySelector('[data-home-logo="skull"]'),
      stage.querySelector('[data-home-logo="pyramid"]'),
      stage.querySelector('[data-home-logo="tr"]'),
    ];

    let currentIndex = 0;
    let cycleTimer   = null;
    let scrollTimer  = null;
    let transitioning = false;

    function showLogo(index, animate) {
      const prev = currentIndex;
      currentIndex = ((index % 3) + 3) % 3;
      if (!animate) {
        logoEls.forEach(function (el, i) {
          if (!el) return;
          el.classList.remove("is-visible", "is-leaving");
          if (i === currentIndex) el.classList.add("is-visible");
        });
        return;
      }
      const outEl = logoEls[prev];
      if (outEl && prev !== currentIndex) {
        outEl.classList.remove("is-visible");
        outEl.classList.add("is-leaving");
        setTimeout(function () { outEl.classList.remove("is-leaving"); }, 420);
      }
      setTimeout(function () {
        const inEl = logoEls[currentIndex];
        if (inEl) { inEl.classList.remove("is-leaving"); inEl.classList.add("is-visible"); }
        transitioning = false;
      }, 60);
    }

    function nextLogo() {
      if (transitioning) return;
      transitioning = true;
      showLogo(currentIndex + 1, true);
    }

    function startCycle() { if (!cycleTimer) cycleTimer = setInterval(nextLogo, HOLD); }
    function stopCycle()  { clearInterval(cycleTimer); cycleTimer = null; }

    function onScroll() {
      startCycle();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(stopCycle, IDLE_MS);
    }

    showLogo(2, false);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function init() {
    document.querySelectorAll("[data-home-logo-stage]").forEach(initHomeLogo);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
