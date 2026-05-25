export const storage = {
  get(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Best-effort persistence only.
    }
  },
};

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getDiscountPercentage(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function createBookCover(product) {
  const [primary, secondary] = product.accent;
  const initials = product.category.replace(/\s+/g, "").slice(0, 4).toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="420" viewBox="0 0 320 420">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${primary}" />
          <stop offset="100%" stop-color="${secondary}" />
        </linearGradient>
      </defs>
      <rect width="320" height="420" rx="28" fill="url(#bg)" />
      <rect x="20" y="20" width="280" height="380" rx="22" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.18)" />
      <text x="34" y="72" fill="rgba(255,255,255,0.72)" font-family="Arial, sans-serif" font-size="18" letter-spacing="3">STUDENT FUTURE</text>
      <text x="34" y="160" fill="#ffffff" font-family="Arial, sans-serif" font-size="34" font-weight="700">${escapeSvg(product.category)}</text>
      <text x="34" y="210" fill="rgba(255,255,255,0.94)" font-family="Arial, sans-serif" font-size="24" font-weight="600">${escapeSvg(product.board)}</text>
      <text x="34" y="280" fill="rgba(255,255,255,0.82)" font-family="Arial, sans-serif" font-size="18">${escapeSvg(product.collection)}</text>
      <rect x="34" y="314" width="104" height="44" rx="16" fill="rgba(255,255,255,0.18)" />
      <text x="55" y="343" fill="#ffffff" font-family="Arial, sans-serif" font-size="20" font-weight="700">${escapeSvg(initials)}</text>
      <text x="34" y="384" fill="rgba(255,255,255,0.88)" font-family="Arial, sans-serif" font-size="16">${escapeSvg(product.badge)}</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function statusTone(status) {
  const map = {
    Pending: "warning",
    Packed: "info",
    Shipped: "info",
    "Out for Delivery": "accent",
    Delivered: "success",
  };
  return map[status] || "neutral";
}

export function triggerFileDownload(filename, contents) {
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function csvFromRows(rows) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = `${cell ?? ""}`.replace(/"/g, '""');
          return `"${value}"`;
        })
        .join(","),
    )
    .join("\n");
}

export function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function revealOnScroll(selector = ".reveal") {
  const nodes = document.querySelectorAll(selector);
  if (!nodes.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 },
  );

  nodes.forEach((node) => observer.observe(node));
}

function escapeSvg(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
