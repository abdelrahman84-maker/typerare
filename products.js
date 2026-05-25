"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("products-grid");
  const heading = document.getElementById("products-heading");
  const lead = document.getElementById("products-lead");
  if (!grid) return;

  const items = window.TypeRareCatalog
    ? TypeRareCatalog.getGeneralMerch()
    : [
        { id: "tee-01", name: "TypeRare Tee", price: 450, image: "image1.png" },
        {
          id: "cap-01",
          name: "Rare Cap",
          price: 280,
          image: "RARE CAP.png",
        },
        {
          id: "stickers-01",
          name: "Sticker Pack",
          price: 120,
          image: "tr eye.png",
        },
        {
          id: "hoodie-01",
          name: "Rare crewneck",
          price: 550,
          image: "trcrewneck.jpg",
        },
        {
          id: "polo-01",
          name: "Polo Shirt",
          price: 500,
          image: "Black polo shirt on white background (1).png",
          hoverImage: "Black polo shirt details in focus.png",
          sizes: ["S", "M", "L", "XL"],
          colors: [
            {
              name: "Black",
              image: "Black polo shirt on white background (1).png",
              hoverImage: "Black polo shirt details in focus.png",
            },
            {
              name: "White",
              image: "Untitled (2) (1).png",
              hoverImage: "Untitled (2) (1).png",
            },
          ],
        },
      ];

  if (heading) heading.textContent = "TypeRare collection";
  if (lead)
    lead.textContent =
      "Editorial-grade pieces. Tap any item for the full story, sizing, and colors.";

  const build =
    window.TypeRareMerchCards &&
    typeof TypeRareMerchCards.buildProductCardHTML === "function"
      ? function (p) {
          return TypeRareMerchCards.buildProductCardHTML(p, {});
        }
      : function (p) {
          return legacyCardHTML(p);
        };

  grid.innerHTML = items.map(build).join("");

  if (
    window.TypeRareMerchCards &&
    typeof TypeRareMerchCards.attachColorImageSwap === "function"
  ) {
    TypeRareMerchCards.attachColorImageSwap(grid);
  } else {
    attachLegacyColorSwap(grid);
  }
});

function attachLegacyColorSwap(grid) {
  grid.addEventListener("change", function (e) {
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

function legacyCardHTML(p) {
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
    '" class="product-image main-image" loading="lazy">' +
    (p.hoverImage
      ? '<img src="' +
        escapeAttr(p.hoverImage) +
        '" alt="' +
        escapeAttr(p.name) +
        ' detail" class="product-image hover-image" loading="lazy">'
      : "") +
    "</div></a>" +
    '<div class="product-card-body">' +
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
