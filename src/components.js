import { createBookCover, formatCurrency, getDiscountPercentage, statusTone } from "./utils.js";

export function createClassCard(item) {
  return `
    <button class="class-card reveal" data-filter="${item.label}">
      <span class="eyebrow-chip">${item.label}</span>
      <h3>${item.label}</h3>
      <p>${item.subtitle}</p>
      <span class="class-card-arrow">Browse collection</span>
    </button>
  `;
}

export function createExamCard(item) {
  return `
    <button class="exam-card reveal" data-filter="${item.label}">
      <div>
        <span class="eyebrow-chip accent-chip">${item.label}</span>
        <h3>${item.label} resources</h3>
        <p>${item.subtitle}</p>
      </div>
      <span class="exam-card-meta">${item.seats}</span>
    </button>
  `;
}

export function createProductCard(product, state) {
  const cover = createBookCover(product);
  const discount = getDiscountPercentage(product.price, product.oldPrice);
  const inWishlist = state.wishlist.includes(product.id);
  const quantity = state.cart.find((item) => item.id === product.id)?.quantity || 0;

  return `
    <article class="product-card reveal">
      <div class="product-media">
        <img src="${cover}" alt="${product.name}" loading="lazy" />
        <span class="product-badge">${product.badge}</span>
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span>${product.collection}</span>
          <span>${product.category}</span>
        </div>
        <h3>${product.name}</h3>
        <p class="product-description">${product.board} • ${product.delivery}</p>
        <div class="rating-row">
          <span>★ ${product.rating}</span>
          <span class="availability ${product.availability === "Limited" ? "limited" : ""}">${product.availability}</span>
        </div>
        <div class="price-row">
          <strong>${formatCurrency(product.price)}</strong>
          <span>${formatCurrency(product.oldPrice)}</span>
          <em>${discount}% off</em>
        </div>
        <div class="product-actions">
          <button class="button button-primary product-add" data-product-id="${product.id}">
            ${quantity ? `Added (${quantity})` : "Add to cart"}
          </button>
          <button class="icon-button product-wishlist ${inWishlist ? "active" : ""}" data-wishlist-id="${product.id}" aria-label="Add ${product.name} to wishlist">
            ♡
          </button>
          <button class="button button-secondary product-order" data-order-id="${product.id}">Quick order</button>
        </div>
      </div>
    </article>
  `;
}

export function createOfferCard(offer) {
  return `
    <article class="offer-card reveal">
      <span class="offer-label">${offer.label}</span>
      <h3>${offer.headline}</h3>
      <p>${offer.detail}</p>
      <button class="button button-secondary offer-apply" data-coupon="${offer.coupon}">
        Apply ${offer.coupon}
      </button>
    </article>
  `;
}

export function createTestimonialCard(item) {
  return `
    <article class="testimonial-card reveal">
      <div class="quote-mark">“</div>
      <p>${item.quote}</p>
      <footer>
        <strong>${item.name}</strong>
        <span>${item.role}</span>
      </footer>
    </article>
  `;
}

export function createCartItem(item) {
  return `
    <article class="cart-item">
      <div>
        <h4>${item.name}</h4>
        <p>${item.category}</p>
      </div>
      <div class="cart-item-meta">
        <strong>${formatCurrency(item.price * item.quantity)}</strong>
        <div class="qty-control">
          <button data-qty-action="decrease" data-qty-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-qty-action="increase" data-qty-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
    </article>
  `;
}

export function createTrackingStep(step, currentIndex, index) {
  const active = index <= currentIndex;
  const current = index === currentIndex;
  return `
    <article class="tracking-step ${active ? "active" : ""} ${current ? "current" : ""}">
      <div class="tracking-dot"></div>
      <div>
        <h4>${step.label}</h4>
        <p>${step.description}</p>
      </div>
    </article>
  `;
}

export function createMetricCard(metric) {
  return `
    <article class="metric-card">
      <span>${metric.label}</span>
      <strong>${metric.value}</strong>
      <em class="${metric.tone}">${metric.delta}</em>
    </article>
  `;
}

export function createOrderRow(order) {
  return `
    <tr>
      <td>${order.id}</td>
      <td>${order.customer}</td>
      <td>${order.zone}</td>
      <td>${order.items} items</td>
      <td>${formatCurrency(order.total)}</td>
      <td><span class="status-pill ${statusTone(order.status)}">${order.status}</span></td>
      <td>${order.payment}</td>
    </tr>
  `;
}

export function createInventoryRow(item) {
  const low = item.stock <= item.threshold;
  return `
    <tr>
      <td>${item.sku}</td>
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td>${item.stock}</td>
      <td>${item.threshold}</td>
      <td><span class="status-pill ${low ? "warning" : "success"}">${low ? "Reorder soon" : "Healthy"}</span></td>
    </tr>
  `;
}

export function createCustomerCard(item) {
  return `
    <article class="mini-card">
      <strong>${item.name}</strong>
      <span>${item.segment}</span>
      <p>${item.orders} orders • LTV ${item.ltv}</p>
    </article>
  `;
}

export function createNotificationCard(item) {
  return `
    <article class="notification-card">
      <div>
        <strong>${item.title}</strong>
        <p>${item.body}</p>
      </div>
      <span>${item.time}</span>
    </article>
  `;
}

export function createManagementCard(item) {
  return `
    <article class="mini-card">
      <strong>${item.title}</strong>
      <p>${item.detail}</p>
    </article>
  `;
}

export function createPartnerCard(item) {
  return `
    <article class="mini-card">
      <strong>${item.partner}</strong>
      <span>${item.zone}</span>
      <p>${item.activeOrders} live orders • ETA ${item.eta}</p>
    </article>
  `;
}

export function createCouponCard(item) {
  return `
    <article class="coupon-card">
      <strong>${item.code}</strong>
      <span>${item.discount}</span>
      <p>${item.scope}</p>
    </article>
  `;
}

export function createPaymentRow(item) {
  return `
    <div class="payment-row">
      <span>${item.channel}</span>
      <div class="payment-bar">
        <div style="width:${item.share}%"></div>
      </div>
      <strong>${item.share}%</strong>
    </div>
  `;
}

export function createSettingGroup(group) {
  return `
    <article class="settings-card">
      <strong>${group.title}</strong>
      <div class="settings-fields">
        ${group.fields
          .map(
            (field) => `
              <label>
                <span>${field}</span>
                <input type="text" placeholder="${field}" />
              </label>
            `,
          )
          .join("")}
      </div>
    </article>
  `;
}
