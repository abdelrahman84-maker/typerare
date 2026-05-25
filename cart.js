"use strict";

(function () {
  const BASE_STORAGE_KEY = "typerareCart";

  function getStorageKey() {
    if (
      window.TypeRareAuth &&
      typeof TypeRareAuth.getSessionUserId === "function"
    ) {
      const userId = TypeRareAuth.getSessionUserId();
      if (userId) return BASE_STORAGE_KEY + "_" + userId;
    }
    return BASE_STORAGE_KEY;
  }

  function parseCart() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(getStorageKey(), JSON.stringify(items));
    window.dispatchEvent(
      new CustomEvent("typerare:cartchange", { detail: items }),
    );
  }

  function getCart() {
    return parseCart();
  }

  function getItemCount() {
    return parseCart().reduce(
      (sum, line) => sum + (Number(line.quantity) || 0),
      0,
    );
  }

  function getSubtotal() {
    return parseCart().reduce((sum, line) => {
      const q = Number(line.quantity) || 0;
      const p = Number(line.price) || 0;
      return sum + q * p;
    }, 0);
  }

  function addToCart(product) {
    const id = product.id;
    const name = product.name;
    const price = Number(product.price);
    const size = product.size || "";
    if (!id || !name || Number.isNaN(price)) return;

    // Unique ID for cart line (product + size)
    const lineId = size ? `${id}-${size}` : id;

    const qty = Math.max(1, parseInt(product.quantity, 10) || 1);
    const cart = parseCart();
    const found = cart.find((line) => line.lineId === lineId);
    if (found) {
      found.quantity = (Number(found.quantity) || 0) + qty;
    } else {
      cart.push({
        lineId: String(lineId),
        id: String(id),
        name: String(name),
        price,
        image: product.image || "",
        size: String(size),
        quantity: qty,
      });
    }
    saveCart(cart);
  }

  function setQuantity(lineId, quantity) {
    const q = parseInt(quantity, 10);
    const cart = parseCart();
    const line = cart.find((l) => l.lineId === lineId);
    if (!line) return;
    if (Number.isNaN(q) || q < 1) {
      removeLine(lineId);
      return;
    }
    line.quantity = q;
    saveCart(cart);
  }

  function removeLine(lineId) {
    saveCart(parseCart().filter((line) => line.lineId !== lineId));
  }

  function clearCart() {
    saveCart([]);
  }

  window.TypeRareCart = {
    getCart,
    getItemCount,
    getSubtotal,
    addToCart,
    setQuantity,
    removeLine,
    clearCart,
  };

  function formatMoney(n) {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency: "EGP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);
  }

  function bindDrawer() {
    const toggle = document.getElementById("cart-toggle");
    const drawer = document.getElementById("cart-drawer");
    const backdrop = document.getElementById("cart-backdrop");
    const closeBtn = document.getElementById("cart-close");
    if (!toggle || !drawer || !backdrop) return;

    function open() {
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      const nav = document.querySelector(".main-menu");
      if (nav) nav.classList.add("nav-hidden");
    }

    function close() {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      const nav = document.querySelector(".main-menu");
      if (nav) nav.classList.remove("nav-hidden");
    }

    function toggleCart() {
      if (drawer.classList.contains("is-open")) {
        close();
      } else {
        open();
      }
    }

    toggle.addEventListener("click", toggleCart);
    backdrop.addEventListener("click", close);
    if (closeBtn) closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    return { close };
  }

  function renderCart() {
    const listEl = document.getElementById("cart-lines");
    const countEl = document.getElementById("cart-count");
    const subtotalEl = document.getElementById("cart-subtotal");
    const emptyEl = document.getElementById("cart-empty");

    // Update badge even if the drawer isn't on the page
    if (countEl) {
      const n = getItemCount();
      countEl.textContent = n > 99 ? "99+" : String(n);
      countEl.hidden = n === 0;
    }

    if (!listEl) return;

    const cart = getCart();
    if (subtotalEl) subtotalEl.textContent = formatMoney(getSubtotal());
    if (emptyEl) emptyEl.hidden = cart.length > 0;

    const fragment = document.createDocumentFragment();
    cart.forEach((line) => {
      const row = document.createElement("div");
      row.className = "cart-line";
      row.dataset.lineId = line.lineId;

      // PRODUCT IMAGE
      const imgContainer = document.createElement("div");
      imgContainer.className = "cart-line-image-container";
      const img = document.createElement("img");
      img.src = line.image || "tr eye.png";
      img.alt = line.name;
      img.className = "cart-line-image";
      imgContainer.appendChild(img);

      const info = document.createElement("div");
      info.className = "cart-line-info";
      const title = document.createElement("div");
      title.className = "cart-line-name";
      title.textContent = line.name;

      const sizeInfo = document.createElement("div");
      sizeInfo.className = "cart-line-size";
      sizeInfo.textContent = line.size ? `Size: ${line.size}` : "";

      const meta = document.createElement("div");
      meta.className = "cart-line-meta";
      meta.textContent = formatMoney(line.price) + " each";
      info.appendChild(title);
      if (line.size) info.appendChild(sizeInfo);
      info.appendChild(meta);

      const controls = document.createElement("div");
      controls.className = "cart-line-controls";

      const minus = document.createElement("button");
      minus.type = "button";
      minus.className = "cart-qty-btn";
      minus.setAttribute("aria-label", "Decrease quantity");
      minus.textContent = "−";

      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.className = "cart-qty-input";
      qtyInput.min = "1";
      qtyInput.value = String(line.quantity || 1);
      qtyInput.setAttribute("aria-label", "Quantity");

      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "cart-qty-btn";
      plus.setAttribute("aria-label", "Increase quantity");
      plus.textContent = "+";

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "cart-remove";
      removeBtn.setAttribute("aria-label", "Remove item");
      removeBtn.textContent = "Remove";

      minus.addEventListener("click", function () {
        const next = (line.quantity || 1) - 1;
        if (next < 1) removeLine(line.lineId);
        else setQuantity(line.lineId, next);
      });
      plus.addEventListener("click", function () {
        setQuantity(line.lineId, (line.quantity || 1) + 1);
      });
      qtyInput.addEventListener("change", function () {
        setQuantity(line.lineId, qtyInput.value);
      });
      removeBtn.addEventListener("click", function () {
        removeLine(line.lineId);
      });

      controls.appendChild(minus);
      controls.appendChild(qtyInput);
      controls.appendChild(plus);

      row.appendChild(imgContainer);
      row.appendChild(info);
      row.appendChild(controls);
      row.appendChild(removeBtn);

      fragment.appendChild(row);
    });

    listEl.innerHTML = "";
    listEl.appendChild(fragment);

    const checkout = document.getElementById("cart-checkout");
    if (checkout) {
      checkout.disabled = cart.length === 0;
    }
  }

  function bindAddButtons() {
    document.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-add-to-cart]");
      if (!btn) return;
      const id = btn.getAttribute("data-product-id");
      const name = btn.getAttribute("data-product-name");
      const price = btn.getAttribute("data-product-price");
      const image = btn.getAttribute("data-product-image");

      // Find the associated size selector if it exists
      const card = btn.closest(".product-card-inner");
      let size = "";
      if (card) {
        const selector = card.querySelector(".size-selector");
        if (selector) {
          size = selector.value;
        }
      }

      addToCart({ id, name, price, image, size });
    });
  }

  function bindCheckout() {
    const checkout = document.getElementById("cart-checkout");
    if (!checkout) return;
    checkout.addEventListener("click", function () {
      if (getCart().length === 0) return;
      if (window.TypeRareNavigate && typeof TypeRareNavigate.go === "function") {
        TypeRareNavigate.go("checkout.html");
      } else {
        window.location.href = "checkout.html";
      }
    });
  }

  function init() {
    bindDrawer();
    bindAddButtons();
    bindCheckout();
    renderCart();
    window.addEventListener("typerare:cartchange", renderCart);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ---- Types dropdown nav ---- */
(function () {
  function initTypesDropdown() {
    const li = document.querySelector(".nav-types-li");
    if (!li) return;

    const trigger = li.querySelector(".nav-types-trigger");
    if (!trigger) return;

    function open() {
      li.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }

    function close() {
      li.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    }

    function toggle() {
      li.classList.contains("is-open") ? close() : open();
    }

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      toggle();
    });

    // Close when clicking outside
    document.addEventListener("click", function (e) {
      if (!li.contains(e.target)) close();
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    // On mobile the dropdown is inline — keep it open/close via trigger only
    // On desktop close when focus leaves the dropdown
    li.addEventListener("focusout", function (e) {
      if (window.innerWidth > 768 && !li.contains(e.relatedTarget)) close();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTypesDropdown);
  } else {
    initTypesDropdown();
  }
})();
