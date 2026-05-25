import {
  adminCustomers,
  adminMetrics,
  adminOrders,
  coupons,
  deliveryPartners,
  inventoryItems,
  managementCards,
  notifications,
  paymentsSummary,
  revenueSeries,
  settingsGroups,
} from "./data.js";
import {
  createCouponCard,
  createCustomerCard,
  createInventoryRow,
  createManagementCard,
  createMetricCard,
  createNotificationCard,
  createOrderRow,
  createPartnerCard,
  createPaymentRow,
  createSettingGroup,
} from "./components.js";
import { csvFromRows, revealOnScroll, storage, triggerFileDownload } from "./utils.js";

const STORAGE_KEYS = {
  auth: "student-future-admin-auth",
  theme: "student-future-admin-theme",
};

const state = {
  authenticated: storage.get(STORAGE_KEYS.auth, false),
  theme: storage.get(STORAGE_KEYS.theme, "light"),
  orderSearch: "",
  orderStatus: "All",
  activeSection: "overview",
};

const selectors = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheSelectors();
  applyTheme();
  bindEvents();
  renderApp();
});

function cacheSelectors() {
  selectors.loginShell = document.getElementById("admin-login");
  selectors.dashboardShell = document.getElementById("admin-dashboard");
  selectors.loginForm = document.getElementById("admin-login-form");
  selectors.metricGrid = document.getElementById("metric-grid");
  selectors.revenueChart = document.getElementById("revenue-chart");
  selectors.notifications = document.getElementById("notification-list");
  selectors.ordersBody = document.getElementById("orders-body");
  selectors.inventoryBody = document.getElementById("inventory-body");
  selectors.customerGrid = document.getElementById("customer-grid");
  selectors.managementGrid = document.getElementById("management-grid");
  selectors.partnerGrid = document.getElementById("partner-grid");
  selectors.couponGrid = document.getElementById("coupon-grid");
  selectors.paymentRows = document.getElementById("payment-rows");
  selectors.settingsGrid = document.getElementById("settings-grid");
  selectors.orderSearch = document.getElementById("order-search");
  selectors.orderStatus = document.getElementById("order-status-filter");
  selectors.orderSummary = document.getElementById("order-summary");
  selectors.themeToggle = document.getElementById("theme-toggle");
  selectors.sidebarLinks = Array.from(document.querySelectorAll(".sidebar-link"));
  selectors.sections = Array.from(document.querySelectorAll("[data-admin-section]"));
  selectors.sidebar = document.getElementById("admin-sidebar");
  selectors.sidebarBackdrop = document.getElementById("admin-sidebar-backdrop");
}

function bindEvents() {
  selectors.loginForm.addEventListener("submit", handleLogin);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSidebar();
  });
  selectors.orderSearch.addEventListener("input", (event) => {
    state.orderSearch = event.target.value.trim().toLowerCase();
    renderOrders();
  });
  selectors.orderStatus.addEventListener("change", (event) => {
    state.orderStatus = event.target.value;
    renderOrders();
  });
  selectors.themeToggle.addEventListener("click", toggleTheme);

  document.addEventListener("click", (event) => {
    const link = event.target.closest(".sidebar-link");
    if (link) {
      setActiveSection(link.dataset.section);
      return;
    }

    if (event.target.closest("#logout-button")) {
      state.authenticated = false;
      storage.set(STORAGE_KEYS.auth, false);
      renderApp();
      return;
    }

    if (event.target.closest("#mobile-sidebar-toggle")) {
      selectors.sidebar.classList.toggle("open");
      selectors.sidebarBackdrop.classList.toggle("open", selectors.sidebar.classList.contains("open"));
      return;
    }

    if (event.target === selectors.sidebarBackdrop) {
      closeSidebar();
      return;
    }

    if (event.target.closest("#export-orders")) {
      exportOrders();
    }
  });
}

function renderApp() {
  selectors.loginShell.hidden = state.authenticated;
  selectors.dashboardShell.hidden = !state.authenticated;

  if (!state.authenticated) return;

  selectors.metricGrid.innerHTML = adminMetrics.map(createMetricCard).join("");
  selectors.revenueChart.innerHTML = createRevenueBars();
  selectors.notifications.innerHTML = notifications.map(createNotificationCard).join("");
  selectors.inventoryBody.innerHTML = inventoryItems.map(createInventoryRow).join("");
  selectors.customerGrid.innerHTML = adminCustomers.map(createCustomerCard).join("");
  selectors.managementGrid.innerHTML = managementCards.map(createManagementCard).join("");
  selectors.partnerGrid.innerHTML = deliveryPartners.map(createPartnerCard).join("");
  selectors.couponGrid.innerHTML = coupons.map(createCouponCard).join("");
  selectors.paymentRows.innerHTML = paymentsSummary.map(createPaymentRow).join("");
  selectors.settingsGrid.innerHTML = settingsGroups.map(createSettingGroup).join("");
  renderOrders();
  setActiveSection(state.activeSection);
  revealOnScroll();
}

function renderOrders() {
  const filtered = adminOrders.filter((order) => {
    const searchBucket = [order.id, order.customer, order.zone, order.payment].join(" ").toLowerCase();
    const matchesSearch = !state.orderSearch || searchBucket.includes(state.orderSearch);
    const matchesStatus = state.orderStatus === "All" || order.status === state.orderStatus;
    return matchesSearch && matchesStatus;
  });

  selectors.ordersBody.innerHTML = filtered.length
    ? filtered.map(createOrderRow).join("")
    : `<tr><td colspan="7">No orders match the current filter.</td></tr>`;

  selectors.orderSummary.textContent = `${filtered.length} orders in view • ${filtered.filter((item) => item.status === "Pending").length} pending`;
}

function createRevenueBars() {
  const max = Math.max(...revenueSeries.map((point) => point.value));
  return revenueSeries
    .map(
      (point) => `
        <article class="bar-group">
          <div class="bar-rail">
            <div class="bar-fill" style="height:${(point.value / max) * 100}%"></div>
          </div>
          <strong>₹${point.value.toFixed(1)}L</strong>
          <span>${point.month}</span>
        </article>
      `,
    )
    .join("");
}

function setActiveSection(sectionId) {
  state.activeSection = sectionId;
  closeSidebar();
  selectors.sidebarLinks.forEach((link) => link.classList.toggle("active", link.dataset.section === sectionId));
  selectors.sections.forEach((section) => {
    section.hidden = section.dataset.adminSection !== sectionId;
  });
}

function handleLogin(event) {
  event.preventDefault();
  if (!selectors.loginForm.reportValidity()) return;
  state.authenticated = true;
  storage.set(STORAGE_KEYS.auth, true);
  renderApp();
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  storage.set(STORAGE_KEYS.theme, state.theme);
  applyTheme();
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  selectors.themeToggle.textContent = state.theme === "light" ? "Dark mode" : "Light mode";
}

function exportOrders() {
  const rows = [
    ["Order ID", "Customer", "Zone", "Items", "Total", "Status", "Payment"],
    ...adminOrders.map((order) => [
      order.id,
      order.customer,
      order.zone,
      order.items,
      order.total,
      order.status,
      order.payment,
    ]),
  ];
  triggerFileDownload("student-future-orders.csv", csvFromRows(rows));
}

function closeSidebar() {
  selectors.sidebar.classList.remove("open");
  selectors.sidebarBackdrop.classList.remove("open");
}
