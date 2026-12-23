const API_URL = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getProducts: (query = "", signal) => {
    const path = query
      ? `/products/search?q=${encodeURIComponent(query)}`
      : "/products";
    return request(path, { signal });
  },
  getCart: () => request("/cart"),
  getSummary: () => request("/cart/summary"),
  addToCart: (productId) =>
    request("/cart", {
      method: "POST",
      body: JSON.stringify({ productId, quantity: 1 }),
    }),
  updateQuantity: (id, quantity) =>
    request(`/cart/${id}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }),
  removeFromCart: (id) => request(`/cart/${id}`, { method: "DELETE" }),
  clearCart: () => request("/cart/", { method: "DELETE" }),
};
