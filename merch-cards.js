"use strict";

/**
 * Shared premium product cards + color-image swap.
 * Loaded after auth.js (uses TypeRareAuth.getProductPageUrl when available).
 */
(function () {
  const _escapeEl = document.createElement("div");

  function escapeHtml(s) {
    _escapeEl.textContent = s == null ? "" : String(s);
    return _escapeEl.innerHTML;
  }

  function escapeAttr(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function productPageUrl(id) {
    if (
      window.TypeRareAuth &&
      typeof TypeRareAuth.getProductPageUrl === "function"
    ) {
      return TypeRareAuth.getProductPageUrl(id);
    }
    return "product.html?id=" + encodeURIComponent(id);
  }

  function sizeGuideBtn() {
    return (
      '<button type="button" class="size-guide-trigger product-size-guide" onclick="openSizeGuide()">' +
      "Size guide" +
      "</button>"
    );
  }

  /**
   * @param {object} p product from catalog
   * @param {{ compact?: boolean }} opts compact: home slider (tighter copy / layout)
   */
  function buildProductCardHTML(p, opts) {
    opts = opts || {};
    const compact = Boolean(opts.compact);
    const url = productPageUrl(p.id);
    const tagline = p.tagline || "";

    const sizeOptions = (p.sizes || [])
      .map(function (s) {
        return (
          '<option value="' +
          escapeAttr(s) +
          '">' +
          escapeHtml(s) +
          "</option>"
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

    const infoWrapOpen = compact
      ? '<div class="product-info-top">'
      : '<div class="product-card-body">';
    const infoWrapClose = "</div>";

    const taglineBlock =
      tagline && !compact
        ? '<p class="product-card-tagline">' + escapeHtml(tagline) + "</p>"
        : tagline && compact
          ? '<p class="product-card-tagline product-card-tagline--compact">' +
            escapeHtml(tagline) +
            "</p>"
          : "";

    const colorBlock =
      p.colors && p.colors.length > 0
        ? '<div class="product-variant-select">' +
          '<span class="product-field-label">Color</span>' +
          '<select class="color-selector" data-product-id="' +
          escapeAttr(p.id) +
          '" aria-label="Color">' +
          colorOptions +
          "</select>" +
          "</div>"
        : "";

    const sizeBlock =
      p.sizes && p.sizes.length > 0
        ? '<div class="product-size-select">' +
          '<span class="product-field-label">Size</span>' +
          '<div class="product-size-row">' +
          '<select class="size-selector" data-product-id="' +
          escapeAttr(p.id) +
          '" aria-label="Size">' +
          sizeOptions +
          "</select>" +
          sizeGuideBtn() +
          "</div>" +
          "</div>"
        : "";

    return (
      '<article class="product-card product-card--premium" data-product-id="' +
      escapeAttr(p.id) +
      '">' +
      '<div class="product-card-inner">' +
      '<a class="product-card-media-link" href="' +
      escapeAttr(url) +
      '" aria-label="View ' +
      escapeAttr(p.name) +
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
      "</div>" +
      "</a>" +
      '<div class="product-card-body">' +
      '<a class="product-card-title-link" href="' +
      escapeAttr(url) +
      '">' +
      '<h3 class="product-name">' +
      escapeHtml(p.name) +
      "</h3>" +
      "</a>" +
      (p.type ? '<p class="product-type-label">' + escapeHtml(p.type) + "</p>" : "") +
      '<p class="product-price"><span class="product-price-label">EGP</span> ' +
      String(p.price) +
      "</p>" +
      "</div>" +
      "</div></article>"
    );
  }

  function attachColorImageSwap(root) {
    if (!root) return;
    root.addEventListener("change", function (e) {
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

  window.TypeRareMerchCards = {
    escapeHtml: escapeHtml,
    escapeAttr: escapeAttr,
    buildProductCardHTML: buildProductCardHTML,
    attachColorImageSwap: attachColorImageSwap,
  };
})();
