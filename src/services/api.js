import fallbackProducts, { reviewsData as fallbackReviews } from "../data/products";

const API_BASE = import.meta.env.VITE_API_URL || "";

export async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    return data.products || fallbackProducts;
  } catch {
    return fallbackProducts;
  }
}

export async function fetchProduct(id) {
  try {
    const res = await fetch(`${API_BASE}/api/products/${id}`);
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    return data.product || null;
  } catch {
    return fallbackProducts.find((p) => p.id === parseInt(id)) || null;
  }
}

export async function fetchReviews() {
  try {
    const res = await fetch(`${API_BASE}/api/reviews`);
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    return data.reviews || fallbackReviews;
  } catch {
    return fallbackReviews;
  }
}

export async function createOrder(payload) {
  try {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to place order");
    const data = await res.json();
    return data.order;
  } catch {
    return null;
  }
}

export async function trackOrders(mode, value) {
  const param = mode === "orderId" ? `orderId=${encodeURIComponent(value)}` : `phone=${encodeURIComponent(value)}`;
  try {
    const res = await fetch(`${API_BASE}/api/orders/track?${param}`);
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    return data.orders || [];
  } catch {
    return null;
  }
}

export async function submitContact(payload) {
  try {
    const res = await fetch(`${API_BASE}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchSettings() {
  try {
    const res = await fetch(`${API_BASE}/api/settings`);
    if (!res.ok) throw new Error("API unavailable");
    const data = await res.json();
    return data.settings || null;
  } catch {
    return null;
  }
}

export async function validateCoupon(code, subtotal) {
  try {
    const res = await fetch(`${API_BASE}/api/coupons/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    const data = await res.json();
    return data;
  } catch {
    return { valid: false, error: "Could not validate promo code" };
  }
}

export async function trackVisit(path) {
  try {
    await fetch(`${API_BASE}/api/track-visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    });
  } catch {
    // Ignore when offline
  }
}

export async function submitReview(payload) {
  try {
    const res = await fetch(`${API_BASE}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch {
    return { error: "Could not submit review" };
  }
}
