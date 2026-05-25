"use strict";

(function () {
  const form = document.getElementById("checkout-form");
  const itemsContainer = document.getElementById("checkout-items");
  const subtotalEl = document.getElementById("summary-subtotal");
  const totalEl = document.getElementById("summary-total");
  const shippingCost = 80;
  let discount = 0;

  function init() {
    if (!window.TypeRareCart) {
      console.error("Cart module not loaded.");
      return;
    }

    const cart = TypeRareCart.getCart();
    if (cart.length === 0) {
      alert("Your cart is empty! Redirecting to home...");
      if (
        window.TypeRareNavigate &&
        typeof TypeRareNavigate.go === "function"
      ) {
        TypeRareNavigate.go("index.html");
      } else {
        window.location.href = "index.html";
      }
      return;
    }

    renderSummary();
    prefillUser();
    bindForm();
    bindDiscount();
  }

  function renderSummary() {
    const cart = TypeRareCart.getCart();
    const subtotal = TypeRareCart.getSubtotal();
    const total = subtotal + shippingCost - discount;

    itemsContainer.innerHTML = cart
      .map(
        (line) => `
      <div class="summary-item">
        <div class="item-info">
          <span class="item-name">${escapeHtml(line.name)}</span>
          ${line.size ? `<span class="item-size">Size: ${escapeHtml(line.size)}</span>` : ""}
          <span class="item-qty">Qty: ${line.quantity}</span>
        </div>
        <span class="item-price">EGP ${line.price * line.quantity}</span>
      </div>
    `,
      )
      .join("");

    subtotalEl.textContent = `EGP ${subtotal}`;

    // Update summary totals with discount if any
    let summaryHtml = `
      <div class="summary-row">
        <span>Subtotal</span>
        <span>EGP ${subtotal}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>EGP ${shippingCost}</span>
      </div>
    `;

    if (discount > 0) {
      summaryHtml += `
        <div class="summary-row" style="color: #ff8080;">
          <span>Discount</span>
          <span>- EGP ${discount}</span>
        </div>
      `;
    }

    summaryHtml += `
      <div class="summary-row total">
        <span>Total</span>
        <span>EGP ${total}</span>
      </div>
    `;

    document.querySelector(".summary-totals").innerHTML = summaryHtml;
  }

  function bindDiscount() {
    const applyBtn = document.getElementById("apply-discount");
    const codeInput = document.getElementById("discount-code");
    const msgEl = document.getElementById("discount-msg");

    if (!applyBtn || !codeInput) return;

    applyBtn.addEventListener("click", function () {
      const code = codeInput.value.trim().toUpperCase();
      const subtotal = TypeRareCart.getSubtotal();

      if (code === "LAUNCH10") {
        discount = Math.floor(subtotal * 0.1);
        msgEl.textContent = "Code applied! 10% discount added.";
        msgEl.style.color = "#80ff80";
        renderSummary();
      } else if (code === "RARE20") {
        discount = Math.floor(subtotal * 0.2);
        msgEl.textContent = "Code applied! 20% discount added.";
        msgEl.style.color = "#80ff80";
        renderSummary();
      } else {
        discount = 0;
        msgEl.textContent = "Invalid discount code.";
        msgEl.style.color = "#ff8080";
        renderSummary();
      }
    });
  }

  function bindForm() {
    if (!form) return;

    form.addEventListener("submit", function (e) {
      // DON'T e.preventDefault() yet, we need to fill hidden fields
      const cart = TypeRareCart.getCart();
      const subtotal = TypeRareCart.getSubtotal();
      const total = subtotal + shippingCost;

      const itemsList = cart
        .map(
          (item) =>
            `${item.name}${item.size ? ` (Size: ${item.size})` : ""} x ${item.quantity} - EGP ${item.price * item.quantity}`,
        )
        .join("\n");

      // Fill hidden FormSubmit fields
      const summaryInput = document.getElementById("form-summary");
      const subtotalInput = document.getElementById("form-subtotal");
      const shippingInput = document.getElementById("form-shipping");
      const totalInput = document.getElementById("form-total");
      const subjectInput = document.getElementById("form-subject");
      const nextInput = document.querySelector('input[name="_next"]');

      if (summaryInput) summaryInput.value = itemsList;
      if (subtotalInput) subtotalInput.value = `EGP ${subtotal}`;
      if (shippingInput) shippingInput.value = `EGP ${shippingCost}`;
      if (totalInput) totalInput.value = `EGP ${total}`;
      if (subjectInput) {
        const name = document.getElementById("full-name")?.value || "Customer";
        subjectInput.value = `New Order from ${name} - EGP ${total}`;
      }

      // Fix redirection for local files
      if (nextInput) {
        const currentPath = window.location.href;
        const basePath = currentPath.substring(
          0,
          currentPath.lastIndexOf("/") + 1,
        );
        nextInput.value = basePath + "order-success.html";
      }

      // DB INTEGRATION: Save order to Supabase
      if (window.TypeRareDB && TypeRareDB.isConnected()) {
        try {
          TypeRareDB.client.from("orders").insert([
            {
              customer_name: document.getElementById("full-name")?.value,
              customer_phone: document.getElementById("phone")?.value,
              customer_address: document.getElementById("address")?.value,
              notes:
                document.getElementById("notes")?.value || "No notes provided",
              items: JSON.stringify(cart),
              total_amount: total,
              status: "pending",
            },
          ]);
        } catch (dbErr) {
          console.error("Database save error:", dbErr);
        }
      }

      // Clear cart locally before leaving page
      TypeRareCart.clearCart();

      // SAVE ORDER DATA FOR SUCCESS PAGE (PREMIUM CONFIRMATION)
      const orderId = "TR-" + Math.floor(1000 + Math.random() * 9000);
      const confirmationData = {
        orderId: orderId,
        items: cart,
        total: total,
        name: document.getElementById("full-name")?.value || "Customer",
        email: document.getElementById("email")?.value || "",
        date: new Date().toLocaleDateString("en-EG", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      };
      localStorage.setItem(
        "typerare_last_order",
        JSON.stringify(confirmationData),
      );

      // Let the form submit naturally to FormSubmit.co
    });
  }

  function showSuccess() {
    const container = document.querySelector(".checkout-container");
    container.innerHTML = `
      <div class="checkout-success">
        <div class="success-icon">✓</div>
        <h2>Order Placed Successfully!</h2>
        <p>Thank you for shopping with TypeRare. We will contact you soon to confirm your order.</p>
        <a href="index.html" class="home-btn">CONTINUE SHOPPING</a>
      </div>
    `;
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
