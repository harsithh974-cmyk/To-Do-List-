"use strict";

const STORAGE_KEY = "shopease_cart";
const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 40;

/**
 * Helper to encode crisp studio SVG illustrations as data URI images.
 * Guarantees unique, fast-loading product artwork with zero broken links.
 * @param {string} svgMarkup
 * @returns {string}
 */
function svgDataUri(svgMarkup) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svgMarkup)}`;
}

// Product Catalogue (8 fictional products across 4 categories)
const products = [
  {
    id: 1,
    name: "Wireless Earbuds Pro",
    price: 1299,
    category: "Electronics",
    description: "Active noise cancellation with 24-hour charging case and crisp bass.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <rect x="64" y="42" width="112" height="96" rx="28" fill="#1E293B"/>
      <rect x="74" y="52" width="92" height="44" rx="18" fill="#334155"/>
      <circle cx="100" cy="74" r="14" fill="#60A5FA"/>
      <circle cx="140" cy="74" r="14" fill="#818CF8"/>
      <rect x="96" y="84" width="8" height="26" rx="4" fill="#E2E8F0"/>
      <rect x="136" y="84" width="8" height="26" rx="4" fill="#E2E8F0"/>
      <circle cx="120" cy="118" r="4" fill="#34D399"/>
    </svg>`)
  },
  {
    id: 2,
    name: "Smart Fitness Band",
    price: 1499,
    category: "Electronics",
    description: "AMOLED touch display, heart-rate monitor, and 10-day battery life.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <rect x="96" y="16" width="48" height="148" rx="18" fill="#312E81"/>
      <rect x="86" y="48" width="68" height="84" rx="20" fill="#0F172A" stroke="#6366F1" stroke-width="4"/>
      <path d="M98 92H108L115 76L123 104L130 88H142" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="120" cy="64" r="4" fill="#A78BFA"/>
    </svg>`)
  },
  {
    id: 3,
    name: "Canvas Tote Bag",
    price: 399,
    category: "Accessories",
    description: "Durable organic cotton carryall with inner zip pocket for daily essentials.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <path d="M92 64V48C92 32.536 104.536 20 120 20C135.464 20 148 32.536 148 48V64" stroke="#4338CA" stroke-width="8" stroke-linecap="round"/>
      <path d="M68 64H172L182 154H58L68 64Z" fill="#DBEAFE" stroke="#2563EB" stroke-width="4" stroke-linejoin="round"/>
      <rect x="92" y="92" width="56" height="36" rx="8" fill="#EFF6FF" stroke="#60A5FA" stroke-width="3"/>
    </svg>`)
  },
  {
    id: 4,
    name: "Polarized Aviator Sunglasses",
    price: 449,
    category: "Accessories",
    description: "UV400 protective tinted lenses with lightweight stainless steel frames.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <path d="M48 76H192" stroke="#1E293B" stroke-width="6" stroke-linecap="round"/>
      <path d="M52 76C52 108 68 124 88 124C106 124 114 104 114 76H52Z" fill="#4F46E5" fill-opacity="0.82" stroke="#0F172A" stroke-width="5"/>
      <path d="M126 76C126 104 134 124 152 124C172 124 188 108 188 76H126Z" fill="#2563EB" fill-opacity="0.82" stroke="#0F172A" stroke-width="5"/>
      <path d="M114 82C118 78 122 78 126 82" stroke="#0F172A" stroke-width="5" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 5,
    name: "Classic Cotton Hoodie",
    price: 899,
    category: "Fashion",
    description: "Ultra-soft brushed fleece pullover tailored for relaxed everyday comfort.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <path d="M84 44C84 28 100 20 120 20C140 20 156 28 156 44L190 76L172 98L158 84V156H82V84L68 98L50 76L84 44Z" fill="#6D28D9"/>
      <path d="M100 44C100 56 109 64 120 64C131 64 140 56 140 44" stroke="#DDD6FE" stroke-width="4" stroke-linecap="round"/>
      <rect x="96" y="108" width="48" height="28" rx="8" fill="#5B21B6"/>
    </svg>`)
  },
  {
    id: 6,
    name: "Urban Running Sneakers",
    price: 1799,
    category: "Fashion",
    description: "Breathable knit upper paired with cushioned shock-absorbing sole.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <path d="M44 120C44 104 58 92 78 92L106 64L136 86C156 96 184 98 198 110C204 116 204 130 194 134H48C45 130 44 126 44 120Z" fill="#2563EB"/>
      <rect x="42" y="128" width="162" height="16" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/>
      <path d="M102 82L122 96" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
      <path d="M114 74L134 88" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 7,
    name: "LED Touch Desk Lamp",
    price: 649,
    category: "Home & Living",
    description: "Three brightness levels with warm eye-care glow and flexible neck.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <ellipse cx="120" cy="146" rx="44" ry="12" fill="#334155"/>
      <path d="M120 144V76C120 56 136 44 156 44" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      <path d="M138 44H186L174 72H132L138 44Z" fill="#4F46E5"/>
      <path d="M136 74L124 106H182L170 74H136Z" fill="#FEF08A" fill-opacity="0.72"/>
    </svg>`)
  },
  {
    id: 8,
    name: "Ceramic Coffee Mug Set",
    price: 349,
    category: "Home & Living",
    description: "Hand-glazed matte stoneware mugs built for morning coffee and tea.",
    image: svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" fill="none">
      <rect x="64" y="58" width="64" height="78" rx="12" fill="#4F46E5"/>
      <path d="M128 74H142C150 74 156 80 156 88V102C156 110 150 116 142 116H128" stroke="#4F46E5" stroke-width="8"/>
      <rect x="114" y="72" width="58" height="68" rx="12" fill="#2563EB"/>
      <path d="M172 86H184C191 86 196 91 196 98V110C196 117 191 122 184 122H172" stroke="#2563EB" stroke-width="7"/>
    </svg>`)
  }
];

// Application State: cart object keyed by product ID -> quantity
let cart = {};
let activeCategory = "All Products";

// DOM References
const productsGrid = document.getElementById("products-grid");
const categoryFilters = document.getElementById("category-filters");
const cartCountBadge = document.getElementById("cart-count");
const cartItemsList = document.getElementById("cart-items");
const emptyCartBox = document.getElementById("empty-cart");
const cartSummaryBox = document.getElementById("cart-summary");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartDeliveryEl = document.getElementById("cart-delivery");
const deliveryHintEl = document.getElementById("delivery-hint");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const openCartBtn = document.getElementById("open-cart-btn");
const closeCartBtn = document.getElementById("close-cart-btn");
const continueShoppingBtn = document.getElementById("continue-shopping-btn");

const checkoutModal = document.getElementById("checkout-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalDoneBtn = document.getElementById("modal-done-btn");
const checkoutItemsList = document.getElementById("checkout-items");
const checkoutSubtotalEl = document.getElementById("checkout-subtotal");
const checkoutDeliveryEl = document.getElementById("checkout-delivery");
const checkoutTotalEl = document.getElementById("checkout-total");

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mainNav = document.getElementById("main-nav");

/* ==========================================================================
   Currency & Calculation Helpers
   ========================================================================== */

/**
 * Format a numeric amount in Indian Rupees (INR).
 * @param {number} amount
 * @returns {string}
 */
function formatINR(amount) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

/**
 * Calculate total items, subtotal, delivery charge, and grand total using reduce().
 * @returns {{ totalItems: number, subtotal: number, delivery: number, grandTotal: number }}
 */
function calculateCartTotals() {
  const entries = Object.entries(cart);

  const summary = entries.reduce(
    (acc, [productId, quantity]) => {
      const product = products.find((item) => item.id === Number(productId));
      if (!product || quantity <= 0) {
        return acc;
      }

      acc.totalItems += quantity;
      acc.subtotal += product.price * quantity;
      return acc;
    },
    { totalItems: 0, subtotal: 0 }
  );

  let delivery = 0;
  if (summary.subtotal > 0 && summary.subtotal < FREE_DELIVERY_THRESHOLD) {
    delivery = DELIVERY_FEE;
  }

  return {
    totalItems: summary.totalItems,
    subtotal: summary.subtotal,
    delivery,
    grandTotal: summary.subtotal + delivery
  };
}

/* ==========================================================================
   LocalStorage Functions
   ========================================================================== */

/**
 * Save the cart object to LocalStorage safely.
 */
function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Failed to save cart to LocalStorage:", error);
  }
}

/**
 * Load and validate the cart object from LocalStorage safely.
 */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cart = {};
      return;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid cart structure in LocalStorage.");
    }

    const validatedCart = {};
    for (const [idKey, qty] of Object.entries(parsed)) {
      const numericId = Number(idKey);
      const numericQty = Number(qty);
      const exists = products.some((product) => product.id === numericId);

      if (exists && Number.isInteger(numericQty) && numericQty > 0) {
        validatedCart[numericId] = numericQty;
      }
    }

    cart = validatedCart;
  } catch (error) {
    console.warn("Corrupted cart LocalStorage data detected. Resetting cart.", error);
    cart = {};
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (cleanupError) {
      console.error("Failed to clear corrupted cart key:", cleanupError);
    }
  }
}

/* ==========================================================================
   Rendering Functions (Products & Cart)
   ========================================================================== */

/**
 * Render filtered products dynamically from the products array.
 * @param {string} category
 */
function renderProducts(category) {
  const filteredProducts =
    category === "All Products"
      ? products
      : products.filter((product) => product.category === category);

  const cards = filteredProducts.map((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image-wrap";

    const img = document.createElement("img");
    img.className = "product-image";
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    imageWrap.appendChild(img);

    const body = document.createElement("div");
    body.className = "product-body";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "product-category";
    categoryBadge.textContent = product.category;

    const title = document.createElement("h3");
    title.className = "product-name";
    title.textContent = product.name;

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    const footer = document.createElement("div");
    footer.className = "product-footer";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatINR(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-to-cart-btn";
    addBtn.dataset.id = String(product.id);
    addBtn.textContent = "Add to Cart";

    footer.appendChild(price);
    footer.appendChild(addBtn);

    body.appendChild(categoryBadge);
    body.appendChild(title);
    body.appendChild(description);
    body.appendChild(footer);

    card.appendChild(imageWrap);
    card.appendChild(body);

    return card;
  });

  const fragment = document.createDocumentFragment();
  cards.forEach((card) => fragment.appendChild(card));
  productsGrid.replaceChildren(fragment);
}

/**
 * Render the shopping cart items, empty state, badge, and totals.
 */
function renderCart() {
  const totals = calculateCartTotals();
  const entries = Object.entries(cart);

  // Update cart count badge
  cartCountBadge.textContent = String(totals.totalItems);
  cartCountBadge.classList.remove("is-bumped");
  void cartCountBadge.offsetWidth;
  cartCountBadge.classList.add("is-bumped");

  // Build cart item rows
  const fragment = document.createDocumentFragment();
  entries.forEach(([productId, quantity]) => {
    const product = products.find((item) => item.id === Number(productId));
    if (!product || quantity <= 0) {
      return;
    }

    const li = document.createElement("li");
    li.className = "cart-item";

    const img = document.createElement("img");
    img.className = "cart-item-img";
    img.src = product.image;
    img.alt = product.name;

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const topRow = document.createElement("div");
    topRow.className = "cart-item-top";

    const nameEl = document.createElement("span");
    nameEl.className = "cart-item-name";
    nameEl.textContent = product.name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "cart-remove-btn";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.id = String(product.id);
    removeBtn.textContent = "Remove";

    topRow.appendChild(nameEl);
    topRow.appendChild(removeBtn);

    const unitEl = document.createElement("span");
    unitEl.className = "cart-item-unit";
    unitEl.textContent = `${formatINR(product.price)} each`;

    const bottomRow = document.createElement("div");
    bottomRow.className = "cart-item-bottom";

    const qtyControls = document.createElement("div");
    qtyControls.className = "qty-controls";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "qty-btn";
    decBtn.dataset.action = "decrease";
    decBtn.dataset.id = String(product.id);
    decBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);
    decBtn.textContent = "-";

    const qtyVal = document.createElement("span");
    qtyVal.className = "qty-value";
    qtyVal.textContent = String(quantity);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "qty-btn";
    incBtn.dataset.action = "increase";
    incBtn.dataset.id = String(product.id);
    incBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);
    incBtn.textContent = "+";

    qtyControls.appendChild(decBtn);
    qtyControls.appendChild(qtyVal);
    qtyControls.appendChild(incBtn);

    const lineTotal = document.createElement("span");
    lineTotal.className = "cart-item-total";
    lineTotal.textContent = formatINR(product.price * quantity);

    bottomRow.appendChild(qtyControls);
    bottomRow.appendChild(lineTotal);

    details.appendChild(topRow);
    details.appendChild(unitEl);
    details.appendChild(bottomRow);

    li.appendChild(img);
    li.appendChild(details);
    fragment.appendChild(li);
  });

  cartItemsList.replaceChildren(fragment);

  const isEmpty = totals.totalItems === 0;
  emptyCartBox.hidden = !isEmpty;
  cartSummaryBox.hidden = isEmpty;
  checkoutBtn.disabled = isEmpty;

  // Update summary totals
  cartSubtotalEl.textContent = formatINR(totals.subtotal);
  if (isEmpty) {
    cartDeliveryEl.textContent = formatINR(0);
    deliveryHintEl.textContent = "";
  } else if (totals.delivery === 0) {
    cartDeliveryEl.textContent = "FREE";
    deliveryHintEl.textContent = "You unlocked FREE delivery!";
  } else {
    cartDeliveryEl.textContent = formatINR(totals.delivery);
    const remaining = FREE_DELIVERY_THRESHOLD - totals.subtotal;
    deliveryHintEl.textContent = `Add ${formatINR(remaining)} more for FREE delivery.`;
  }
  cartTotalEl.textContent = formatINR(totals.grandTotal);
}

/* ==========================================================================
   Cart State Mutations
   ========================================================================== */

/**
 * Add a product to the cart by its unique ID.
 * @param {number} id
 */
function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    return;
  }

  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
}

/**
 * Increase or decrease product quantity, removing it if quantity reaches 0.
 * @param {number} id
 * @param {number} delta
 */
function changeQuantity(id, delta) {
  if (!cart[id]) {
    return;
  }

  const nextQuantity = cart[id] + delta;
  if (nextQuantity <= 0) {
    delete cart[id];
  } else {
    cart[id] = nextQuantity;
  }

  saveCart();
  renderCart();
}

/**
 * Remove a product completely from the cart.
 * @param {number} id
 */
function removeItem(id) {
  if (!cart[id]) {
    return;
  }

  delete cart[id];
  saveCart();
  renderCart();
}

/* ==========================================================================
   Drawer & Checkout Modal Controls
   ========================================================================== */

function openCartDrawer() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  openCartBtn.setAttribute("aria-expanded", "true");
  cartBackdrop.hidden = false;
}

function closeCartDrawer() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  openCartBtn.setAttribute("aria-expanded", "false");
  cartBackdrop.hidden = true;
}

/**
 * Populate and open the Checkout Preview <dialog> modal.
 */
function openCheckoutModal() {
  const totals = calculateCartTotals();
  if (totals.totalItems === 0) {
    return;
  }

  const fragment = document.createDocumentFragment();
  Object.entries(cart).forEach(([productId, quantity]) => {
    const product = products.find((item) => item.id === Number(productId));
    if (!product || quantity <= 0) {
      return;
    }

    const li = document.createElement("li");
    li.className = "checkout-item";

    const infoWrap = document.createElement("div");

    const nameEl = document.createElement("span");
    nameEl.className = "checkout-item-name";
    nameEl.textContent = product.name;

    const qtyEl = document.createElement("span");
    qtyEl.className = "checkout-item-qty";
    qtyEl.textContent = ` × ${quantity}`;

    infoWrap.appendChild(nameEl);
    infoWrap.appendChild(qtyEl);

    const priceEl = document.createElement("span");
    priceEl.className = "checkout-item-price";
    priceEl.textContent = formatINR(product.price * quantity);

    li.appendChild(infoWrap);
    li.appendChild(priceEl);
    fragment.appendChild(li);
  });

  checkoutItemsList.replaceChildren(fragment);
  checkoutSubtotalEl.textContent = formatINR(totals.subtotal);
  checkoutDeliveryEl.textContent = totals.delivery === 0 ? "FREE" : formatINR(totals.delivery);
  checkoutTotalEl.textContent = formatINR(totals.grandTotal);

  closeCartDrawer();
  if (typeof checkoutModal.showModal === "function") {
    checkoutModal.showModal();
  } else {
    checkoutModal.setAttribute("open", "");
  }
}

function closeCheckoutModal() {
  if (typeof checkoutModal.close === "function") {
    checkoutModal.close();
  } else {
    checkoutModal.removeAttribute("open");
  }
}

/* ==========================================================================
   Event Listeners & Startup
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  renderProducts(activeCategory);
  renderCart();

  // Category filter buttons (event delegation)
  categoryFilters.addEventListener("click", (event) => {
    const filterBtn = event.target.closest(".filter-btn");
    if (!filterBtn) {
      return;
    }

    activeCategory = filterBtn.dataset.category;
    categoryFilters.querySelectorAll(".filter-btn").forEach((btn) => {
      const isSelected = btn.dataset.category === activeCategory;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    renderProducts(activeCategory);
  });

  // Product grid Add to Cart buttons (event delegation)
  productsGrid.addEventListener("click", (event) => {
    const addBtn = event.target.closest(".add-to-cart-btn");
    if (!addBtn) {
      return;
    }

    const productId = Number(addBtn.dataset.id);
    addToCart(productId);

    // Brief visual confirmation on button
    addBtn.textContent = "Added ✓";
    addBtn.classList.add("is-added");
    setTimeout(() => {
      addBtn.textContent = "Add to Cart";
      addBtn.classList.remove("is-added");
    }, 900);
  });

  // Cart item quantity & remove buttons (event delegation)
  cartItemsList.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) {
      return;
    }

    const productId = Number(actionBtn.dataset.id);
    const action = actionBtn.dataset.action;

    if (action === "increase") {
      changeQuantity(productId, 1);
    } else if (action === "decrease") {
      changeQuantity(productId, -1);
    } else if (action === "remove") {
      removeItem(productId);
    }
  });

  // Cart drawer controls
  openCartBtn.addEventListener("click", openCartDrawer);
  closeCartBtn.addEventListener("click", closeCartDrawer);
  continueShoppingBtn.addEventListener("click", closeCartDrawer);
  cartBackdrop.addEventListener("click", closeCartDrawer);

  // Checkout modal controls
  checkoutBtn.addEventListener("click", openCheckoutModal);
  closeModalBtn.addEventListener("click", closeCheckoutModal);
  modalDoneBtn.addEventListener("click", closeCheckoutModal);
  checkoutModal.addEventListener("click", (event) => {
    if (event.target === checkoutModal) {
      closeCheckoutModal();
    }
  });

  // Escape key closes open cart drawer
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) {
      closeCartDrawer();
    }
  });

  // Responsive mobile navigation toggle
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.addEventListener("click", (event) => {
    if (event.target.closest(".nav-link")) {
      mainNav.classList.remove("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    }
  });
});
