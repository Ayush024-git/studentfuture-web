import {
  classCategories,
  deliveryZones,
  examCategories,
  navLinks,
  offerCards,
  products,
  testimonials,
  trackingSteps,
  trustIndicators,
} from "./data.js";
import {
  createCartItem,
  createClassCard,
  createExamCard,
  createOfferCard,
  createProductCard,
  createTestimonialCard,
  createTrackingStep,
} from "./components.js";
import { formatCurrency, revealOnScroll, storage, wait } from "./utils.js";

const STORAGE_KEYS = {
  cart: "student-future-cart",
  wishlist: "student-future-wishlist",
  latestOrder: "student-future-latest-order",
};

const couponRules = {
  FUTURE10: { type: "percent", value: 10, min: 999 },
  OPENING22: { type: "percent", value: 22, min: 1499 },
  RANK15: { type: "percent", value: 15, min: 1299 },
  DELIVERFREE: { type: "shipping", value: 999, min: 0 },
};

const deliveryRules = {
  Jainamore: { base: 29, freeAbove: 799, eta: "Today, 6:30 PM" },
  Phusro: { base: 39, freeAbove: 1499, eta: "Today, 8:00 PM" },
  "Bokaro Steel City": { base: 59, freeAbove: 1999, eta: "Tomorrow, 11:00 AM" },
  Chas: { base: 69, freeAbove: 1999, eta: "Tomorrow, 1:00 PM" },
};

const state = {
  cart: storage.get(STORAGE_KEYS.cart, []),
  wishlist: storage.get(STORAGE_KEYS.wishlist, []),
  latestOrder: storage.get(STORAGE_KEYS.latestOrder, {
    id: "SF-10828",
    statusIndex: 3,
    eta: "Today, 6:30 PM",
  }),
  search: "",
  activeFilter: "All",
  activeTab: "all",
  appliedCoupon: "",
};

const selectors = {};

document.addEventListener("DOMContentLoaded", async () => {
  cacheSelectors();
  populateStaticContent();
  renderProducts();
  renderCart();
  renderTracking(state.latestOrder.statusIndex, state.latestOrder.id, state.latestOrder.eta);
  bindEvents();
  await bootExperience();
});

function cacheSelectors() {
  selectors.nav = document.getElementById("nav-links");
  selectors.mobileNav = document.getElementById("mobile-nav-links");
  selectors.mobileNavPanel = document.getElementById("mobile-nav-panel");
  selectors.mobileNavBackdrop = document.getElementById("mobile-nav-backdrop");
  selectors.mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  selectors.trust = document.getElementById("trust-grid");
  selectors.classGrid = document.getElementById("class-grid");
  selectors.examGrid = document.getElementById("exam-grid");
  selectors.productGrid = document.getElementById("product-grid");
  selectors.offerGrid = document.getElementById("offer-grid");
  selectors.testimonialGrid = document.getElementById("testimonial-grid");
  selectors.deliveryGrid = document.getElementById("delivery-grid");
  selectors.catalogCount = document.getElementById("catalog-count");
  selectors.catalogState = document.getElementById("catalog-state");
  selectors.heroSearch = document.getElementById("hero-search");
  selectors.catalogSearch = document.getElementById("catalog-search");
  selectors.cartItems = document.getElementById("cart-items");
  selectors.cartCount = document.querySelectorAll("[data-cart-count]");
  selectors.cartSubtotal = document.getElementById("cart-subtotal");
  selectors.cartDelivery = document.getElementById("cart-delivery");
  selectors.cartDiscount = document.getElementById("cart-discount");
  selectors.cartTotal = document.getElementById("cart-total");
  selectors.couponInput = document.getElementById("coupon-input");
  selectors.couponFeedback = document.getElementById("coupon-feedback");
  selectors.checkoutSummary = document.getElementById("checkout-summary");
  selectors.checkoutForm = document.getElementById("checkout-form");
  selectors.deliveryZone = document.getElementById("delivery-zone");
  selectors.checkoutDelivery = document.getElementById("checkout-delivery");
  selectors.checkoutGrandTotal = document.getElementById("checkout-grand-total");
  selectors.proceedCheckout = document.getElementById("proceed-checkout");
  selectors.placeOrderButton = document.getElementById("checkout-trigger");
  selectors.orderConfirmation = document.getElementById("order-confirmation");
  selectors.confirmationOrder = document.getElementById("confirmation-order");
  selectors.confirmationTotal = document.getElementById("confirmation-total");
  selectors.confirmationEta = document.getElementById("confirmation-eta");
  selectors.trackingSteps = document.getElementById("tracking-steps");
  selectors.trackingOrderId = document.getElementById("tracking-order-id");
  selectors.trackingEta = document.getElementById("tracking-eta");
  selectors.trackingInput = document.getElementById("tracking-input");
  selectors.cartPanel = document.getElementById("cart-panel");
  selectors.checkoutPanel = document.getElementById("checkout-panel");
  selectors.cartBackdrop = document.getElementById("panel-backdrop");
  selectors.mobileFilters = document.getElementById("mobile-filter-label");
  selectors.preloader = document.getElementById("preloader");
  selectors.contactForm = document.getElementById("contact-form");
  selectors.contactFeedback = document.getElementById("contact-feedback");
}

async function bootExperience() {
  document.body.classList.add("is-loading");
  await wait(500);
  selectors.preloader.classList.add("is-hidden");
  document.body.classList.remove("is-loading");
  revealOnScroll();
}

function populateStaticContent() {
  const navMarkup = navLinks
    .map((link) => `<a href="${link.href}">${link.label}</a>`)
    .join("");
  selectors.nav.innerHTML = navMarkup;
  selectors.mobileNav.innerHTML = navMarkup;

  selectors.trust.innerHTML = trustIndicators
    .map(
      (item) => `
        <article class="trust-card reveal">
          <strong>${item.value}</strong>
          <p>${item.label}</p>
        </article>
      `,
    )
    .join("");

  selectors.classGrid.innerHTML = classCategories.map(createClassCard).join("");
  selectors.examGrid.innerHTML = examCategories.map(createExamCard).join("");
  selectors.offerGrid.innerHTML = offerCards.map(createOfferCard).join("");
  selectors.testimonialGrid.innerHTML = testimonials.map(createTestimonialCard).join("");
  selectors.deliveryGrid.innerHTML = deliveryZones
    .map(
      (zone) => `
        <article class="delivery-card reveal">
          <strong>${zone.area}</strong>
          <span>${zone.time}</span>
          <p>${zone.fee}</p>
        </article>
      `,
    )
    .join("");
}

function bindEvents() {
  document.addEventListener("click", handleClickEvents);
  document.addEventListener("keydown", handleGlobalKeys);
  selectors.heroSearch.addEventListener("submit", handleSearchSubmit);
  selectors.catalogSearch.addEventListener("input", handleCatalogSearch);
  selectors.deliveryZone.addEventListener("change", renderCart);
  selectors.couponInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyCoupon(selectors.couponInput.value);
    }
  });
  selectors.checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  selectors.trackingInput.addEventListener("input", handleTrackingLookup);
  selectors.contactForm.addEventListener("submit", handleContactSubmit);

  document.querySelectorAll(".catalog-tab").forEach((button) => {
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".catalog-tab")
        .forEach((node) => node.classList.toggle("active", node === button));
      state.activeTab = button.dataset.tab;
      renderProducts();
    });
  });
}

function handleClickEvents(event) {
  if (event.target.closest("#mobile-menu-toggle")) {
    openMobileNav();
    return;
  }

  if (
    event.target.closest("[data-close-mobile-nav]") ||
    event.target === selectors.mobileNavBackdrop ||
    event.target.closest("#mobile-nav-links a")
  ) {
    closeMobileNav();
    return;
  }

  const addButton = event.target.closest(".product-add");
  if (addButton) {
    addToCart(addButton.dataset.productId);
    return;
  }

  const wishlistButton = event.target.closest(".product-wishlist");
  if (wishlistButton) {
    toggleWishlist(wishlistButton.dataset.wishlistId);
    return;
  }

  const orderButton = event.target.closest(".product-order");
  if (orderButton) {
    quickOrder(orderButton.dataset.orderId);
    return;
  }

  const filterButton = event.target.closest("[data-filter]");
  if (filterButton && !filterButton.classList.contains("catalog-tab")) {
    applyFilter(filterButton.dataset.filter);
    return;
  }

  const qtyButton = event.target.closest("[data-qty-action]");
  if (qtyButton) {
    updateQuantity(qtyButton.dataset.qtyId, qtyButton.dataset.qtyAction);
    return;
  }

  const panelToggle = event.target.closest("[data-panel-target]");
  if (panelToggle) {
    closeMobileNav();
    togglePanel(panelToggle.dataset.panelTarget, true);
    return;
  }

  const panelClose = event.target.closest("[data-close-panel]");
  if (panelClose || event.target === selectors.cartBackdrop) {
    closePanels();
    return;
  }

  const couponButton = event.target.closest(".offer-apply, #apply-coupon");
  if (couponButton) {
    const coupon = couponButton.dataset.coupon || selectors.couponInput.value;
    applyCoupon(coupon);
    togglePanel("cart-panel", true);
    return;
  }

  if (event.target.closest("#proceed-checkout")) {
    if (!state.cart.length) return;
    togglePanel("checkout-panel", true);
    return;
  }

  if (event.target.closest("#confirmation-close")) {
    selectors.orderConfirmation.classList.remove("open");
    return;
  }
}

function handleSearchSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const query = (formData.get("search") || "").toString().trim();
  state.search = query;
  selectors.catalogSearch.value = query;
  state.activeFilter = "All";
  renderProducts();
  document.getElementById("featured").scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleCatalogSearch(event) {
  state.search = event.target.value.trim();
  renderProducts();
}

function handleTrackingLookup(event) {
  const value = event.target.value.trim().toUpperCase();
  if (!value) {
    renderTracking(state.latestOrder.statusIndex, state.latestOrder.id, state.latestOrder.eta);
    return;
  }
  const lastDigit = Number.parseInt(value.slice(-1), 10);
  const statusIndex = Number.isNaN(lastDigit) ? 1 : Math.min(4, Math.max(0, lastDigit % 5));
  renderTracking(statusIndex, value, statusIndex >= 3 ? "Today, 6:30 PM" : "Preparing dispatch");
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (!state.cart.length) return;
  if (!selectors.checkoutForm.reportValidity()) return;

  const totals = computeTotals();
  const orderId = `SF-${Math.floor(10000 + Math.random() * 89999)}`;
  const eta = deliveryRules[getSelectedZone()].eta;

  state.latestOrder = {
    id: orderId,
    statusIndex: 1,
    eta,
  };

  storage.set(STORAGE_KEYS.latestOrder, state.latestOrder);
  state.cart = [];
  state.appliedCoupon = "";
  selectors.couponInput.value = "";
  selectors.checkoutForm.reset();
  closePanels();
  renderCart();
  renderProducts();
  renderTracking(1, orderId, eta);
  openConfirmation(orderId, totals.total, eta);
  startTrackingSimulation();
}

function handleContactSubmit(event) {
  event.preventDefault();
  if (!selectors.contactForm.reportValidity()) return;

  const formData = new FormData(selectors.contactForm);
  const name = formData.get("name");
  const phone = formData.get("phone");
  const message = formData.get("message");
  const encoded = encodeURIComponent(
    `Hello STUDENT FUTURE, my name is ${name}. Phone: ${phone}. Inquiry: ${message}`,
  );
  selectors.contactFeedback.textContent = "Opening WhatsApp with your inquiry details.";
  selectors.contactForm.reset();
  window.open(`https://wa.me/918434531720?text=${encoded}`, "_blank", "noopener");
}

function handleGlobalKeys(event) {
  if (event.key === "Escape") {
    closePanels();
    closeMobileNav();
    selectors.orderConfirmation.classList.remove("open");
  }
}

function renderProducts() {
  const filteredProducts = getVisibleProducts();
  selectors.catalogCount.textContent = `${filteredProducts.length} curated picks`;
  selectors.catalogState.textContent =
    state.activeFilter === "All"
      ? state.search
        ? `Showing results for “${state.search}”`
        : "Filter by class, board, competition or collection"
      : `Filtered by ${state.activeFilter}`;
  selectors.mobileFilters.textContent = state.activeFilter;
  syncFilterStates();

  selectors.productGrid.innerHTML = filteredProducts.length
    ? filteredProducts.map((product) => createProductCard(product, state)).join("")
    : `
        <article class="empty-state">
          <strong>No matches found</strong>
          <p>Try a different class, board or keyword such as NEET, Class 10 or stationery.</p>
        </article>
      `;
  revealOnScroll();
}

function renderCart() {
  const totals = computeTotals();
  selectors.cartItems.innerHTML = state.cart.length
    ? state.cart.map(createCartItem).join("")
    : `
        <article class="empty-state compact">
          <strong>Your cart is empty</strong>
          <p>Add textbooks, stationery or competition books to begin checkout.</p>
        </article>
      `;

  selectors.checkoutSummary.innerHTML = state.cart.length
    ? state.cart
        .map(
          (item) => `
            <div class="summary-row">
              <span>${item.name} × ${item.quantity}</span>
              <strong>${formatCurrency(item.price * item.quantity)}</strong>
            </div>
          `,
        )
        .join("") +
      `
        <div class="summary-row">
          <span>Delivery to ${getSelectedZone()}</span>
          <strong>${totals.delivery ? formatCurrency(totals.delivery) : "Free"}</strong>
        </div>
        <div class="summary-row total">
          <span>Payable total</span>
          <strong>${formatCurrency(totals.total)}</strong>
        </div>
      `
    : `<p class="summary-empty">Your order summary will appear here.</p>`;

  selectors.cartSubtotal.textContent = formatCurrency(totals.subtotal);
  selectors.cartDelivery.textContent = totals.delivery ? formatCurrency(totals.delivery) : "Free";
  selectors.cartDiscount.textContent = `− ${formatCurrency(totals.discount)}`;
  selectors.cartTotal.textContent = formatCurrency(totals.total);
  selectors.checkoutDelivery.textContent = totals.delivery ? formatCurrency(totals.delivery) : "Free";
  selectors.checkoutGrandTotal.textContent = formatCurrency(totals.total);
  selectors.proceedCheckout.disabled = !state.cart.length;
  selectors.placeOrderButton.disabled = !state.cart.length;

  selectors.cartCount.forEach((node) => {
    node.textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  });

  storage.set(STORAGE_KEYS.cart, state.cart);
}

function renderTracking(currentIndex, orderId, eta) {
  selectors.trackingOrderId.textContent = orderId;
  selectors.trackingEta.textContent = eta;
  selectors.trackingSteps.innerHTML = trackingSteps
    .map((step, index) => createTrackingStep(step, currentIndex, index))
    .join("");
}

function getVisibleProducts() {
  const query = state.search.toLowerCase();

  return products.filter((product) => {
    const matchesTab = state.activeTab === "all" ? true : product.type === state.activeTab;
    const matchesFilter =
      state.activeFilter === "All"
        ? true
        : [product.category, product.board, product.collection].some(
            (value) => value.toLowerCase() === state.activeFilter.toLowerCase(),
          );
    const matchesQuery = !query
      ? true
      : [product.name, product.category, product.board, product.collection]
          .join(" ")
          .toLowerCase()
          .includes(query);

    return matchesTab && matchesFilter && matchesQuery;
  });
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      quantity: 1,
    });
  }

  renderCart();
  renderProducts();
  togglePanel("cart-panel", true);
}

function toggleWishlist(productId) {
  const exists = state.wishlist.includes(productId);
  state.wishlist = exists
    ? state.wishlist.filter((id) => id !== productId)
    : [...state.wishlist, productId];
  storage.set(STORAGE_KEYS.wishlist, state.wishlist);
  renderProducts();
}

function quickOrder(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  const message = encodeURIComponent(
    `Hello STUDENT FUTURE, I would like to quick order "${product.name}" (${product.category}) for ${formatCurrency(product.price)}.`,
  );
  window.open(`https://wa.me/918434531720?text=${message}`, "_blank", "noopener");
}

function applyFilter(filterLabel) {
  state.activeFilter = filterLabel;
  renderProducts();
  document.getElementById("featured").scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateQuantity(productId, action) {
  const target = state.cart.find((item) => item.id === productId);
  if (!target) return;

  target.quantity += action === "increase" ? 1 : -1;
  state.cart = state.cart.filter((item) => item.quantity > 0);
  renderCart();
  renderProducts();
}

function computeTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const coupon = couponRules[state.appliedCoupon];
  let discount = 0;
  const zone = getSelectedZone();
  const deliveryBase = getDeliveryCharge(subtotal, zone);

  if (coupon && subtotal >= coupon.min) {
    discount =
      coupon.type === "percent"
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(deliveryBase, coupon.value);
  }

  return {
    subtotal,
    delivery: Math.max(0, deliveryBase - (coupon?.type === "shipping" ? discount : 0)),
    discount,
    total: Math.max(0, subtotal + deliveryBase - discount),
  };
}

function applyCoupon(input) {
  const coupon = input.trim().toUpperCase();
  if (!coupon) {
    selectors.couponFeedback.textContent = "Enter a coupon to apply savings.";
    return;
  }
  if (!couponRules[coupon]) {
    selectors.couponFeedback.textContent = "That coupon is not active right now.";
    return;
  }

  state.appliedCoupon = coupon;
  const totals = computeTotals();
  if (!state.cart.length) {
    selectors.couponFeedback.textContent = `${coupon} is ready. Add products to unlock the offer.`;
  } else if (totals.discount) {
    selectors.couponFeedback.textContent = `${coupon} applied successfully.`;
  } else {
    selectors.couponFeedback.textContent = `Add more to qualify for ${coupon}.`;
  }

  renderCart();
}

function togglePanel(panelId, open) {
  selectors.cartBackdrop.classList.toggle("open", open);
  document.body.classList.toggle("no-scroll", open);
  [selectors.cartPanel, selectors.checkoutPanel].forEach((panel) => {
    panel.classList.toggle("open", open && panel.id === panelId);
  });
}

function closePanels() {
  selectors.cartBackdrop.classList.remove("open");
  selectors.cartPanel.classList.remove("open");
  selectors.checkoutPanel.classList.remove("open");
  if (!selectors.mobileNavPanel.classList.contains("open")) {
    document.body.classList.remove("no-scroll");
  }
}

function openConfirmation(orderId, total, eta) {
  selectors.confirmationOrder.textContent = orderId;
  selectors.confirmationTotal.textContent = formatCurrency(total);
  selectors.confirmationEta.textContent = eta;
  selectors.orderConfirmation.classList.add("open");
}

function startTrackingSimulation() {
  const maxStep = trackingSteps.length - 1;
  let current = state.latestOrder.statusIndex;
  const interval = window.setInterval(() => {
    current += 1;
    state.latestOrder.statusIndex = Math.min(maxStep, current);
    storage.set(STORAGE_KEYS.latestOrder, state.latestOrder);
    renderTracking(state.latestOrder.statusIndex, state.latestOrder.id, state.latestOrder.eta);
    if (current >= maxStep) window.clearInterval(interval);
  }, 3200);
}

function syncFilterStates() {
  document.querySelectorAll("[data-filter]").forEach((node) => {
    node.classList.toggle("active", node.dataset.filter === state.activeFilter);
  });
}

function getSelectedZone() {
  return selectors.deliveryZone?.value || "Jainamore";
}

function getDeliveryCharge(subtotal, zone) {
  if (subtotal <= 0) return 0;
  const rule = deliveryRules[zone] || deliveryRules.Jainamore;
  return subtotal >= rule.freeAbove ? 0 : rule.base;
}

function openMobileNav() {
  closePanels();
  selectors.mobileNavBackdrop.classList.add("open");
  selectors.mobileNavPanel.classList.add("open");
  selectors.mobileNavPanel.setAttribute("aria-hidden", "false");
  selectors.mobileMenuToggle.setAttribute("aria-expanded", "true");
  document.body.classList.add("no-scroll");
}

function closeMobileNav() {
  selectors.mobileNavBackdrop.classList.remove("open");
  selectors.mobileNavPanel.classList.remove("open");
  selectors.mobileNavPanel.setAttribute("aria-hidden", "true");
  selectors.mobileMenuToggle.setAttribute("aria-expanded", "false");
  if (!selectors.cartBackdrop.classList.contains("open")) {
    document.body.classList.remove("no-scroll");
  }
}
