"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const root = document.getElementById("product-detail-root");
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    renderMissing(root, "missing-id");
    return;
  }

  if (!window.TypeRareAuth || typeof TypeRareAuth.getProductById !== "function") {
    renderMissing(root, "no-auth");
    return;
  }

  const p = TypeRareAuth.getProductById(id);
  if (!p) {
    renderNotFound(root);
    return;
  }

  document.title = p.name + " — TypeRare.eg";

  const esc =
    window.TypeRareMerchCards && TypeRareMerchCards.escapeHtml
      ? TypeRareMerchCards.escapeHtml
      : function (s) {
          const d = document.createElement("div");
          d.textContent = s == null ? "" : String(s);
          return d.innerHTML;
        };

  const ea =
    window.TypeRareMerchCards && TypeRareMerchCards.escapeAttr
      ? TypeRareMerchCards.escapeAttr
      : function (s) {
          return String(s == null ? "" : s)
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;");
        };

  root.innerHTML = buildProductHTML(p, esc, ea);
  bindProductInteractions(root, p);
});

function renderMissing(root, reason) {
  root.innerHTML =
    '<section class="product-detail-empty">' +
    '<p class="product-detail-empty-lead">We could not load this product.</p>' +
    '<a class="home-btn product-detail-back" href="products.html">Back to collection</a>' +
    "</section>";
  void reason;
}

function renderNotFound(root) {
  root.innerHTML =
    '<section class="product-detail-empty">' +
    '<h1 class="product-detail-empty-title">Piece not found</h1>' +
    '<p class="product-detail-empty-lead">This id is not in the catalog yet. Add an entry to GENERAL_MERCH or TYPE_MERCH in auth.js (keeping the same id string), and reload this URL.</p>' +
    '<a class="home-btn product-detail-back" href="products.html">View all merch</a>' +
    "</section>";
}

function buildProductHTML(p, esc, ea) {
  const typeCrumb =
    p.typeLabel &&
    p.typeKey &&
    window.TypeRareCatalog &&
    typeof TypeRareCatalog.getTypePage === "function"
      ? '<span class="product-breadcrumb-sep" aria-hidden="true">/</span><a href="' +
        ea(TypeRareCatalog.getTypePage(p.typeKey)) +
        '">' +
        esc(p.typeLabel) +
        "</a>"
      : "";

  const crumbs =
    '<nav class="product-breadcrumb" aria-label="Breadcrumb">' +
    '<a href="index.html">Home</a>' +
    '<span class="product-breadcrumb-sep" aria-hidden="true">/</span>' +
    '<a href="products.html">Collection</a>' +
    typeCrumb +
    '<span class="product-breadcrumb-sep" aria-hidden="true">/</span>' +
    "<span>" +
    esc(p.name) +
    "</span>" +
    "</nav>";

  const badge = p.typeLabel
    ? '<span class="product-detail-badge">' + esc(p.typeLabel) + "</span>"
    : '<span class="product-detail-badge product-detail-badge--core">TypeRare core</span>';

  const detailsList = (p.details || [])
    .map(function (line) {
      return "<li>" + esc(line) + "</li>";
    })
    .join("");

  const sizes = p.sizes || [];
  const sizeOptions = sizes
    .map(function (s) {
      return '<option value="' + ea(s) + '">' + esc(s) + "</option>";
    })
    .join("");

  const colors = p.colors || [];
  const swatches =
    colors.length > 0
      ? '<div class="product-detail-swatches" role="list">' +
        colors
          .map(function (c, i) {
            return (
              '<button type="button" role="listitem" class="product-detail-swatch' +
              (i === 0 ? " is-active" : "") +
              '" data-idx="' +
              i +
              '" aria-label="' +
              esc(c.name) +
              '">' +
              '<img src="' +
              ea(c.image) +
              '" alt="">' +
              '<span>' +
              esc(c.name) +
              "</span>" +
              "</button>"
            );
          })
          .join("") +
        "</div>"
      : "";

  const galleryInner =
    '<div class="product-detail-gallery-inner' +
    (p.hoverImage ? " has-hover" : "") +
    '">' +
    '<img id="pd-main" src="' +
    ea(p.image || "tr eye.png") +
    '" alt="' +
    ea(p.name) +
    '" class="product-image main-image pd-main-img">' +
    (p.hoverImage
      ? '<img id="pd-hover" src="' +
        ea(p.hoverImage) +
        '" alt="" class="product-image hover-image pd-hover-img">'
      : "") +
    "</div>";

  const sizeBlock =
    sizes.length > 0
      ? '<div class="product-size-select product-detail-field">' +
        '<span class="product-field-label">Size</span>' +
        '<div class="product-size-row">' +
        '<select id="pd-size" class="size-selector" data-product-id="' +
        ea(p.id) +
        '" aria-label="Size">' +
        sizeOptions +
        "</select>" +
        '<button type="button" class="size-guide-trigger product-size-guide" onclick="openSizeGuide()">Size guide</button>' +
        "</div>" +
        "</div>"
      : "";

  const hiddenColorSelect =
    colors.length > 0
      ? '<select id="pd-color" class="color-selector visually-hidden" aria-hidden="true" tabindex="-1" data-product-id="' +
        ea(p.id) +
        '">' +
        colors
          .map(function (c) {
            return (
              '<option value="' +
              ea(c.name) +
              '" data-image="' +
              ea(c.image) +
              '" data-hover="' +
              ea(c.hoverImage || c.image) +
              '">' +
              esc(c.name) +
              "</option>"
            );
          })
          .join("") +
        "</select>"
      : "";

  const sizeSummary =
    sizes.length > 0
      ? '<p class="product-detail-meta"><span class="product-detail-meta-label">Sizes</span> ' +
        esc(sizes.join(" · ")) +
        "</p>"
      : "";

  const colorSummary =
    colors.length > 0
      ? '<p class="product-detail-meta"><span class="product-detail-meta-label">Colors</span> ' +
        esc(colors.map(function (c) { return c.name; }).join(" · ")) +
        "</p>"
      : "";

  return (
    crumbs +
    '<article class="product-detail">' +
    '<div class="product-detail-grid">' +
    '<div class="product-detail-visual">' +
    galleryInner +
    swatches +
    "</div>" +
    '<div class="product-detail-info">' +
    badge +
    '<h1 class="product-detail-title">' +
    esc(p.name) +
    "</h1>" +
    '<p class="product-detail-price"><span class="product-price-label">EGP</span> ' +
    String(p.price) +
    "</p>" +
    '<p class="product-detail-tagline">' +
    esc(p.tagline || "") +
    "</p>" +
    '<div class="product-detail-desc">' +
    esc(p.description || "") +
    "</div>" +
    (detailsList
      ? '<ul class="product-detail-specs">' + detailsList + "</ul>"
      : "") +
    sizeSummary +
    colorSummary +
    '<div class="product-card-inner product-detail-buy">' +
    hiddenColorSelect +
    sizeBlock +
    '<button type="button" class="home-btn product-add product-detail-add" id="pd-add" data-add-to-cart data-product-id="' +
    ea(p.id) +
    '" data-product-name="' +
    ea(p.name) +
    '" data-product-price="' +
    String(p.price) +
    '" data-product-image="' +
    ea(p.image || "tr eye.png") +
    '">' +
    "Add to cart" +
    "</button>" +
    "</div>" +
    '<a class="product-detail-secondary" href="products.html">Continue shopping</a>' +
    "</div>" +
    "</div>" +
    "</article>"
  );
}

function bindProductInteractions(root, p) {
  const main = root.querySelector("#pd-main");
  const hover = root.querySelector("#pd-hover");
  const gallery = root.querySelector(".product-detail-gallery-inner");
  const addBtn = root.querySelector("#pd-add");
  const colorSelect = root.querySelector("#pd-color");
  const swatches = root.querySelectorAll(".product-detail-swatch");

  function applyColorIndex(idx) {
    const colors = p.colors || [];
    if (!colors.length || !main) return;
    const c = colors[idx];
    if (!c) return;
    main.src = c.image;
    if (hover) hover.src = c.hoverImage || c.image;
    if (addBtn) addBtn.setAttribute("data-product-image", c.image);
    if (colorSelect) colorSelect.selectedIndex = idx;
    swatches.forEach(function (btn, i) {
      btn.classList.toggle("is-active", i === idx);
    });
    if (gallery) {
      gallery.classList.toggle("has-hover", Boolean(c.hoverImage && c.hoverImage !== c.image));
    }
  }

  swatches.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const idx = parseInt(btn.getAttribute("data-idx"), 10);
      if (!Number.isNaN(idx)) applyColorIndex(idx);
    });
  });

  if (colorSelect && main && addBtn) {
    colorSelect.addEventListener("change", function () {
      const opt = colorSelect.options[colorSelect.selectedIndex];
      const img = opt.getAttribute("data-image");
      const hv = opt.getAttribute("data-hover");
      if (img) main.src = img;
      if (hover && hv) hover.src = hv;
      if (img) addBtn.setAttribute("data-product-image", img);
    });
  }

  if (swatches.length) applyColorIndex(0);
}
