"use strict";

(function () {
  const TYPE_PAGES = {
    type01: "sigma.html",
    type02: "aura.html",
    type03: "mindmaster.html",
  };

  const TYPE_LABELS = {
    type01: "Clean / Minimal",
    type02: "Bold / Statement",
    type03: "Dark / Editorial",
  };

  const GENERAL_MERCH = [
    {
      id: "cairo-tower-tee-01",
      name: "Cairo Tower Tee",
      price: 480,
      image: "cairo tower tee 1.png",
      hoverImage: "cairo-tower.png",
      objectPosition: "center bottom",
      sizes: ["S", "M", "L", "XL"],
      type: "Type 02 — Frame",
      tagline: "Rooted in Cairo. Built to last.",
      description:
        "The Cairo Tower Tee carries the mark that started it all. Inspired by the iconic silhouette of the Cairo Tower — the same structure that shaped the TypeRare TR logo — this piece is a direct statement of where the brand comes from. Clean construction, heavyweight cotton, made to be worn with intention.",
      details: [
        "100% heavyweight cotton",
        "Oversized streetwear fit",
        "TR Cairo Tower graphic",
        "Ships from Egypt",
      ],
    },
    {
      id: "wrld-tee-01",
      name: "Egypt World Cup",
      price: 480,
      image: "wrld tee.png",
      hoverImage: "wrld tee details.png",
      sizes: ["S", "M", "L", "XL"],
      type: "Type 01 — Core",
      tagline: "Built for another world.",
      description:
        "The WRLD Tee is a statement piece from the TypeRare Collection 01. Heavy cotton, clean construction, made for those who move different.",
      details: [
        "100% heavyweight cotton",
        "Oversized streetwear fit",
        "WRLD graphic",
        "Ships from Egypt",
      ],
    },
    {
      id: "cap-01",
      name: "Rare Cap",
      price: 280,
      image: "RARE CAP.png",
      sizes: ["One Size"],
      type: "Type 03 — Void",
    },
    {
      id: "typerare-polo-01",
      name: "TypeRare Polo",
      price: 520,
      image: "black tr polo.jpg",
      hoverImage: "tr embr.png",
      sizes: ["S", "M", "L", "XL"],
      type: "Type 02 — Frame",
      tagline: "Elevated basics. Rare finish.",
      description:
        "The TypeRare Polo brings structure to the streets. Clean lines, premium cotton, built for those who keep it sharp without trying too hard.",
      details: [
        "100% premium cotton",
        "Regular fit with subtle oversized cut",
        "TypeRare embroidered logo",
        "Ships from Egypt",
      ],
    },
  ];

  const TYPE_MERCH = {
    type01: [],
    type02: [
      {
        id: "cairo-tower-tee-01",
        name: "Cairo Tower Tee",
        price: 480,
        image: "cairo-tower.png",
        objectPosition: "center bottom",
        sizes: ["S", "M", "L", "XL"],
      },
    ],
    type03: [
      {
        id: "cap-01",
        name: "Rare Cap",
        price: 280,
        image: "RARE CAP.png",
        sizes: ["One Size"],
      },
    ],
  };

  function enrichCatalogProduct(p, extras) {
    extras = extras || {};
    const hint = extras.collectionHint || "";
    const tagFromHint = hint ? hint + " piece." : "";
    return Object.assign({}, p, {
      tagline:
        p.tagline ||
        tagFromHint ||
        "Studio preview — specifications finalized at launch.",
      description:
        p.description ||
        "This listing is a preview. Materials, exact sizing notes, care instructions, and delivery timelines will be confirmed before orders open.",
      details:
        Array.isArray(p.details) && p.details.length
          ? p.details.slice()
          : [
              "TypeRare design system",
              "Photography and variants may be updated before launch",
              "Ships from Egypt",
            ],
    });
  }

  function enrichGeneralProduct(p) {
    return enrichCatalogProduct(p, { collectionHint: "Core collection" });
  }

  function enrichTypeProduct(p, typeKey) {
    const label = TYPE_LABELS[typeKey] || "Your type";
    return enrichCatalogProduct(p, { collectionHint: label });
  }

  function isValidTypeKey(key) {
    return Boolean(key && TYPE_PAGES[key]);
  }

  function getTypeLabel(typeKey) {
    return TYPE_LABELS[typeKey] || typeKey;
  }

  function getTypePage(typeKey) {
    return TYPE_PAGES[typeKey] || "index.html";
  }

  function getGeneralMerch() {
    return GENERAL_MERCH.map(enrichGeneralProduct);
  }

  function getTypeMerch(typeKey) {
    return (TYPE_MERCH[typeKey] || []).map(function (p) {
      return enrichTypeProduct(p, typeKey);
    });
  }

  function getProductPageUrl(id) {
    return "product.html?id=" + encodeURIComponent(String(id));
  }

  function getProductById(id) {
    if (id == null || id === "") return null;
    const sid = String(id);
    let found = GENERAL_MERCH.find(function (p) {
      return p.id === sid;
    });
    let typeKey = null;
    if (!found) {
      for (const k of Object.keys(TYPE_MERCH)) {
        const hit = TYPE_MERCH[k].find(function (p) {
          return p.id === sid;
        });
        if (hit) {
          found = hit;
          typeKey = k;
          break;
        }
      }
    }
    if (!found) return null;
    const enriched = typeKey
      ? enrichTypeProduct(found, typeKey)
      : enrichGeneralProduct(found);
    return Object.assign({}, enriched, {
      typeKey: typeKey || undefined,
      typeLabel: typeKey ? TYPE_LABELS[typeKey] : undefined,
    });
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function escapeAttr(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  window.openSizeGuide = function () {
    const modal = document.getElementById("size-guide-modal");
    if (modal) {
      modal.style.display = "flex";
      setTimeout(() => modal.classList.add("is-active"), 10);
    }
  };

  window.closeSizeGuide = function () {
    const modal = document.getElementById("size-guide-modal");
    if (modal) {
      modal.classList.remove("is-active");
      setTimeout(() => (modal.style.display = "none"), 300);
    }
  };

  function initScrollEffect() {
    const nav = document.querySelector(".main-menu");
    if (!nav) return;

    const handleScroll = () => {
      if (window.scrollY > 50) {
        nav.classList.add("scrolled");
      } else {
        nav.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
  }

  function initMobileMenu() {
    const menuContent = document.querySelector(".menu-content");
    if (!menuContent) return;

    if (document.querySelector(".menu-toggle")) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "menu-toggle";
    toggle.setAttribute("aria-label", "Toggle navigation");
    toggle.innerHTML =
      '<i class="fas fa-bars"></i><i class="fas fa-times"></i>';

    const ul = menuContent.querySelector("ul");
    if (ul) {
      const moveCartToggle = () => {
        const cartToggleInUl = ul.querySelector(".cart-toggle");
        const cartToggleInNav = menuContent.querySelector(
          ":scope > .cart-toggle"
        );

        if (window.innerWidth <= 768) {
          if (cartToggleInUl) {
            const cartLi = cartToggleInUl.closest("li");
            if (cartLi) {
              menuContent.appendChild(cartToggleInUl);
              cartLi.style.display = "none";
              cartLi.classList.add("cart-li-hidden");
            }
          }
        } else {
          if (cartToggleInNav) {
            const cartLi = ul.querySelector(".cart-li-hidden");
            if (cartLi) {
              cartLi.appendChild(cartToggleInNav);
              cartLi.style.display = "";
              cartLi.classList.remove("cart-li-hidden");
            }
          }
        }
      };

      moveCartToggle();
      window.addEventListener("resize", moveCartToggle);

      menuContent.insertBefore(toggle, ul);

      toggle.addEventListener("click", function () {
        const isActive = ul.classList.toggle("is-active");
        toggle.classList.toggle("is-active");
        document.body.style.overflow = isActive ? "hidden" : "";
      });

      document.addEventListener("click", function (e) {
        if (
          !menuContent.contains(e.target) &&
          ul.classList.contains("is-active")
        ) {
          ul.classList.remove("is-active");
          toggle.classList.remove("is-active");
          document.body.style.overflow = "";
        }
      });

      ul.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          ul.classList.remove("is-active");
          toggle.classList.remove("is-active");
          document.body.style.overflow = "";
        });
      });
    }
  }

  window.TypeRareCatalog = {
    isValidTypeKey,
    getTypeLabel,
    getTypePage,
    getGeneralMerch,
    getTypeMerch,
    getProductById,
    getProductPageUrl,
    escapeHtml,
    escapeAttr,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initScrollEffect();
      initMobileMenu();
    });
  } else {
    initScrollEffect();
    initMobileMenu();
  }
})();
