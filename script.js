"use strict";

/* =====================================
   HOME PAGE MERCH (MOBILE)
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
  } else {
    homeMerchGrid.addEventListener("change", function (e) {
      if (!e.target.classList.contains("color-selector")) return;
      const select = e.target;
      const option = select.options[select.selectedIndex];
      const newImg = option.getAttribute("data-image");
      const newHover = option.getAttribute("data-hover");
      const card = select.closest(".product-card");
      if (!card) return;

      const mainImg = card.querySelector(".main-image");
      const hoverImg = card.querySelector(".hover-image");
      const addBtn = card.querySelector("[data-add-to-cart]");

      if (mainImg && newImg) mainImg.src = newImg;
      if (hoverImg && newHover) hoverImg.src = newHover;
      if (addBtn && newImg) addBtn.setAttribute("data-product-image", newImg);
    });
  }
}

function syncHeroAuthNote() {
  const heroFooter = document.querySelector(".hero-footer");
  if (!heroFooter || !window.TypeRareAuth) return;

  const isLoggedIn =
    typeof TypeRareAuth.getCurrentUser === "function" &&
    !!TypeRareAuth.getCurrentUser();

  heroFooter.hidden = isLoggedIn;
}

function legacyHomeCardHTML(p) {
  const sizeOptions = (p.sizes || [])
    .map(function (s) {
      return (
        '<option value="' + escapeAttr(s) + '">' + escapeHtml(s) + "</option>"
      );
    })
    .join("");

  const colorOptions = (p.colors || [])
    .map(function (c) {
      return (
        '<option value="' +
        escapeAttr(c.name) +
        '" data-image="' +
        escapeAttr(c.image) +
        '" data-hover="' +
        escapeAttr(c.hoverImage || c.image) +
        '">' +
        escapeHtml(c.name) +
        "</option>"
      );
    })
    .join("");

  const url = "product.html?id=" + encodeURIComponent(p.id);

  return (
    '<article class="product-card product-card--premium" data-product-id="' +
    escapeAttr(p.id) +
    '">' +
    '<div class="product-card-inner">' +
    '<a class="product-card-media-link" href="' +
    escapeAttr(url) +
    '">' +
    '<div class="product-image-container' +
    (p.hoverImage ? " has-hover" : "") +
    '">' +
    '<img src="' +
    escapeAttr(p.image || "tr eye.png") +
    '" alt="' +
    escapeAttr(p.name) +
    '" class="product-image main-image" loading="lazy"' +
    (p.objectPosition ? ' style="object-position:' + escapeAttr(p.objectPosition) + '"' : "") +
    '>' +
    (p.hoverImage
      ? '<img src="' +
        escapeAttr(p.hoverImage) +
        '" alt="' +
        escapeAttr(p.name) +
        ' detail" class="product-image hover-image" loading="lazy">'
      : "") +
    "</div></a>" +
    '<div class="product-info-top">' +
    '<a class="product-card-title-link" href="' +
    escapeAttr(url) +
    '"><h3 class="product-name">' +
    escapeHtml(p.name) +
    "</h3></a>" +
    '<p class="product-price"><span class="product-price-label">EGP</span> ' +
    String(p.price) +
    "</p>" +
    (p.colors && p.colors.length > 0
      ? '<div class="product-variant-select"><span class="product-field-label">Color</span><select class="color-selector" data-product-id="' +
        escapeAttr(p.id) +
        '">' +
        colorOptions +
        "</select></div>"
      : "") +
    (p.sizes && p.sizes.length > 0
      ? '<div class="product-size-select"><span class="product-field-label">Size</span><div class="product-size-row"><select class="size-selector" data-product-id="' +
        escapeAttr(p.id) +
        '">' +
        sizeOptions +
        '</select><button type="button" class="size-guide-trigger product-size-guide" onclick="openSizeGuide()">Size guide</button></div></div>'
      : "") +
    '<div class="product-card-actions">' +
    '<button type="button" class="home-btn product-add product-add--split" data-add-to-cart data-product-id="' +
    escapeAttr(p.id) +
    '" data-product-name="' +
    escapeAttr(p.name) +
    '" data-product-price="' +
    String(p.price) +
    '" data-product-image="' +
    escapeAttr(p.image || "tr eye.png") +
    '">Add to cart</button>' +
    "</div></div></div></article>"
  );
}

const _escapeEl = document.createElement("div");
function escapeHtml(s) {
  _escapeEl.textContent = s;
  return _escapeEl.innerHTML;
}

function escapeAttr(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

/* =====================================
   INITIALIZATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {
  initHomeMerch();
  syncHeroAuthNote();
  initMobileProductHover();
  initScrollReveal();
});

/* =====================================
   SLIDER ARROWS LOGIC
===================================== */

function initSliderArrows() {
  const slider = document.getElementById("home-merch-grid");
  const prevBtn = document.getElementById("merch-prev");
  const nextBtn = document.getElementById("merch-next");

  if (!slider || !prevBtn || !nextBtn) return;

  const scrollAmount = 350; // Adjust based on card width + gap

  prevBtn.addEventListener("click", () => {
    slider.scrollBy({
      left: -scrollAmount,
      behavior: "smooth",
    });
  });

  nextBtn.addEventListener("click", () => {
    slider.scrollBy({
      left: scrollAmount,
      behavior: "smooth",
    });
  });

  // Optional: Hide/Show arrows based on scroll position
  const toggleArrows = () => {
    const isAtStart = slider.scrollLeft <= 10;
    const isAtEnd =
      slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 10;

    prevBtn.style.opacity = isAtStart ? "0" : "1";
    prevBtn.style.pointerEvents = isAtStart ? "none" : "auto";

    nextBtn.style.opacity = isAtEnd ? "0" : "1";
    nextBtn.style.pointerEvents = isAtEnd ? "none" : "auto";
  };

  slider.addEventListener("scroll", toggleArrows);
  window.addEventListener("resize", toggleArrows);
  // Initial check
  setTimeout(toggleArrows, 100);
}

/* =====================================
   SCROLL REVEAL ANIMATION
===================================== */

function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          // Optional: stop observing once revealed
          // observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
    },
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* =====================================
   MOBILE PRODUCT HOVER (TAP TO VIEW)
===================================== */

function initMobileProductHover() {
  // Use event delegation for dynamic products
  document.addEventListener(
    "touchstart",
    function (e) {
      const card = e.target.closest(".product-card");
      if (!card) {
        // If we touch outside, remove active state from all cards
        document.querySelectorAll(".product-card.touch-active").forEach((c) => {
          c.classList.remove("touch-active");
        });
        return;
      }

      // Toggle touch-active on the specific card
      const hasHover = card.querySelector(".product-image-container.has-hover");
      if (hasHover) {
        // Don't toggle if the user is tapping a button inside the card
        if (e.target.closest("button") || e.target.closest("select")) return;

        const wasActive = card.classList.contains("touch-active");

        // Remove active from others
        document.querySelectorAll(".product-card.touch-active").forEach((c) => {
          if (c !== card) c.classList.remove("touch-active");
        });

        card.classList.toggle("touch-active");
      }
    },
    { passive: true },
  );
}

/* =====================================
   PAGE ELEMENTS
===================================== */

const homeLink = document.querySelector(".menu-content ul li a");
const heroContainer = document.querySelector(".hero-container");
const homePage = document.querySelector(".home-page");
const secondPage = document.querySelector(".second-page");
const quizStartBtn = document.getElementById("quiz-start-btn");
const quizAuthMsg = document.getElementById("quiz-auth-msg");

/* SAFE LOCK CHECK */
const quizLocked = false;

/* =====================================
   HOME NAVIGATION
===================================== */

if (homeLink && homePage && secondPage) {
  homeLink.addEventListener("click", function (e) {
    e.preventDefault();

    document.body.classList.remove("quiz-mode");

    secondPage.style.opacity = "0";

    // Use native smooth scroll for professional feel
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    setTimeout(() => {
      secondPage.style.display = "none";
      if (heroContainer) heroContainer.style.display = "flex";
      homePage.style.display = "flex";
      // Force reflow
      void homePage.offsetWidth;
      homePage.style.opacity = "1";
    }, 600);
  });
}

/* =====================================
   GLOBAL QUIZ LINK HANDLER
===================================== */

document.addEventListener("click", function (e) {
  const trigger = e.target.closest(".quiz-trigger");
  if (!trigger) return;

  const locked = false;

  // ON HOME PAGE -> TRIGGER START QUIZ
  if (
    homePage &&
    secondPage &&
    (window.location.pathname.endsWith("index.html") ||
      window.location.pathname === "/" ||
      window.location.pathname.endsWith("/"))
  ) {
    e.preventDefault();
    startQuizAction();
    return;
  }

  // ON OTHER PAGE -> Let it go to index.html with a param
  trigger.href = "index.html?startQuiz=1";
});

/* =====================================
   AUTO-START QUIZ FROM URL
===================================== */

window.addEventListener("DOMContentLoaded", function () {
  const params = new URLSearchParams(window.location.search);
  if (params.get("startQuiz") === "1" && !quizLocked) {
    // Small delay to ensure everything is ready
    setTimeout(() => {
      if (typeof startQuizAction === "function") startQuizAction();
    }, 500);
  }
});

/* =====================================
   START BUTTON LOGIC
===================================== */

const startQuizAction = () => {
  questionIndex = 0;
  answering = false;
  Object.keys(types).forEach((typeKey) => {
    types[typeKey] = 0;
  });

  document.body.classList.add("quiz-mode");

  secondPage.style.display = "flex";
  // Force reflow
  void secondPage.offsetWidth;

  // Use native smooth scroll for professional feel
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });

  setTimeout(() => {
    if (heroContainer) heroContainer.style.opacity = "0";
    homePage.style.opacity = "0";
    secondPage.style.opacity = "1";

    setTimeout(() => {
      if (heroContainer) heroContainer.style.display = "none";
      homePage.style.display = "none";
      loadQuestion(); // ✅ start quiz ONLY here
    }, 600);
  }, 300);
};

if (quizStartBtn && homePage && secondPage) {
  // START QUIZ
  quizStartBtn.addEventListener("click", startQuizAction);
}

// Add event listeners for the new quiz buttons in logos sections
const heroQuizBtn = document.getElementById("hero-quiz-start-btn");
const homeQuizBtn = document.getElementById("home-quiz-start-btn");

if (heroQuizBtn) {
  heroQuizBtn.addEventListener("click", startQuizAction);
}

if (homeQuizBtn) {
  homeQuizBtn.addEventListener("click", startQuizAction);
}

/* =====================================
   QUIZ ENGINE
===================================== */

const types = {
  type01: 0,
  type02: 0,
  type03: 0,
};

let questionIndex = 0;
let answering = false;

/* =====================================
   DOM
===================================== */

const question = document.getElementById("quiz-question");
const questionNumber = document.getElementById("question-number");
const progressBar = document.getElementById("quiz-progress-bar");
const quizWrapper = document.querySelector(".questions");

const buttons = [
  document.querySelector(".btn1"),
  document.querySelector(".btn2"),
  document.querySelector(".btn3"),
];

/* =====================================
   QUESTIONS
===================================== */

const questions = [
  {
    question: "3 AM existential crisis hits. What's the move?",
    answers: [
      { text: "Planning my 5-year takeover.", type: "type01" },
      { text: "Making a mood board for my new era.", type: "type02" },
      { text: "Diving into a deep Wikipedia rabbit hole.", type: "type03" },
    ],
  },
  {
    question: "Someone's doing better than you on IG. Thoughts?",
    answers: [
      { text: "They're my future competition.", type: "type01" },
      { text: "Mid aesthetic. I have better vibes.", type: "type02" },
      { text: "It's all an algorithm game anyway.", type: "type03" },
    ],
  },
  {
    question: "You get the aux cord. What's the atmosphere?",
    answers: [
      { text: "Aggressive Phonk to fuel the grind.", type: "type01" },
      { text: "Underground indie or gatekept tracks.", type: "type02" },
      { text: "A 10-hour video essay audio.", type: "type03" },
    ],
  },
  {
    question: "At a party with zero friends. What's the play?",
    answers: [
      { text: "Network with the most powerful person.", type: "type01" },
      { text: "Lean against the wall looking mysterious.", type: "type02" },
      { text: "Find the host's pet and hide.", type: "type03" },
    ],
  },
  {
    question: "What's your actual 'Roman Empire'?",
    answers: [
      { text: "Reaching the top of the food chain.", type: "type01" },
      { text: "Finding the perfect way to express myself.", type: "type02" },
      { text: "How the world is built and how to exploit it.", type: "type03" },
    ],
  },
  {
    question: "Relatable superpower. Pick one:",
    answers: [
      { text: "Unlimited discipline, zero burnout.", type: "type01" },
      { text: "Always having the perfect 'fit.", type: "type02" },
      { text: "Knowing everyone's true intentions.", type: "type03" },
    ],
  },
  {
    question: "Mysterious door in an alley. Reaction?",
    answers: [
      { text: "Buy the building, turn it into a startup.", type: "type01" },
      { text: "Take a grainy photo for the 'gram.", type: "type02" },
      { text: "Analyze the risks before touching it.", type: "type03" },
    ],
  },
  {
    question: "How should the world remember you?",
    answers: [
      { text: "As the winner who actually made it.", type: "type01" },
      { text: "As an icon who defined a whole vibe.", type: "type02" },
      { text: "As the mastermind behind the scenes.", type: "type03" },
    ],
  },
];

/* =====================================
   LOAD QUESTION
===================================== */

function loadQuestion() {
  if (!question) return;

  const current = questions[questionIndex];

  // Update Progress
  const progress = ((questionIndex + 1) / questions.length) * 100;
  if (progressBar) progressBar.style.width = `${progress}%`;
  if (questionNumber)
    questionNumber.textContent = `Question ${questionIndex + 1} of ${questions.length}`;

  // Reset transition class
  if (quizWrapper) quizWrapper.classList.remove("transitioning");

  question.textContent = current.question;

  buttons.forEach((btn, index) => {
    if (!btn) return;

    const answer = current.answers[index];

    if (answer) {
      btn.style.display = "flex";
      btn.textContent = answer.text;
      btn.onclick = () => selectAnswer(answer.type);
    } else {
      btn.style.display = "none";
    }
  });
}

/* =====================================
   SELECT ANSWER
===================================== */

function selectAnswer(type) {
  if (answering) return;
  answering = true;

  types[type]++;
  questionIndex++;

  // Add transition class
  if (quizWrapper) quizWrapper.classList.add("transitioning");

  setTimeout(() => {
    answering = false;

    if (questionIndex < questions.length) {
      loadQuestion();
    } else {
      showResult();
    }
  }, 250); // Sync with CSS transition
}

/* =====================================
   SHOW RESULT + LOCK QUIZ
===================================== */

function showResult() {
  let highestType = "type01";

  for (const type in types) {
    if (types[type] > types[highestType]) {
      highestType = type;
    }
  }

  const url = TypeRareCatalog.getTypePage(highestType);
  if (window.TypeRareNavigate && typeof TypeRareNavigate.go === "function") {
    TypeRareNavigate.go(url);
  } else {
    window.location.href = url;
  }
}

/* ---- Home logo morph animation ---- */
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
