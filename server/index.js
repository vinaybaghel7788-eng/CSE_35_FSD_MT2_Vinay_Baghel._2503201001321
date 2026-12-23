import cors from "cors";
import express from "express";
import { pathToFileURL } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 5000;
const productsUrl = "https://dummyjson.com/products";
const cart = new Map();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  }),
);
app.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json());

async function fetchProductData(path = "") {
  const response = await fetch(`${productsUrl}${path}`);
  if (!response.ok) {
    const error = new Error(`Product source returned ${response.status}`);
    error.status = response.status === 404 ? 404 : 502;
    throw error;
  }
  return response.json();
}

async function fetchProduct(id) {
  const data = await fetchProductData(`/${encodeURIComponent(id)}`);
  return data;
}

function getCartItems() {
  return Array.from(cart.values());
}

function getSummary() {
  const items = getCartItems();
  return {
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    totalPrice: Number(
      items
        .reduce((total, item) => total + item.product.price * item.quantity, 0)
        .toFixed(2),
    ),
  };
}

app.get("/products/search", async (req, res, next) => {
  try {
    const query = String(req.query.q || "").trim();
    if (!query) {
      return res.status(400).json({ error: "Search query 'q' is required." });
    }

    const data = await fetchProductData(
      `/search?q=${encodeURIComponent(query)}&limit=0`,
    );
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get("/products", async (_req, res, next) => {
  try {
    res.json(await fetchProductData("?limit=0"));
  } catch (error) {
    next(error);
  }
});

app.get("/products/:id", async (req, res, next) => {
  try {
    res.json(await fetchProduct(req.params.id));
  } catch (error) {
    next(error);
  }
});

app.post("/cart", async (req, res, next) => {
  try {
    const productId = Number(req.body?.productId);
    const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: "productId must be a positive integer." });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: "quantity must be a positive integer." });
    }

    const existing = cart.get(productId);
    const product = existing ? existing.product : await fetchProduct(productId);
    const item = {
      id: productId,
      product,
      quantity: (existing?.quantity || 0) + quantity,
    };
    cart.set(productId, item);
    res.status(existing ? 200 : 201).json(item);
  } catch (error) {
    if (error.status === 404) {
      return res.status(404).json({ error: "Product not found." });
    }
    next(error);
  }
});

app.get("/cart/summary", (_req, res) => {
  res.json(getSummary());
});

app.get("/cart", (_req, res) => {
  res.json(getCartItems());
});

app.put("/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body?.quantity);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Cart item id must be a positive integer." });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: "quantity must be a positive integer." });
  }

  const existing = cart.get(id);
  if (!existing) {
    return res.status(404).json({ error: "Cart item not found." });
  }
  const updated = { ...existing, quantity };
  cart.set(id, updated);
  res.json(updated);
});

app.delete("/cart/", (_req, res) => {
  cart.clear();
  res.status(204).end();
});

app.delete("/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Cart item id must be a positive integer." });
  }
  if (!cart.has(id)) {
    return res.status(404).json({ error: "Cart item not found." });
  }
  cart.delete(id);
  res.status(204).end();
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({
    error: error.status ? error.message : "An unexpected server error occurred.",
  });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(port, () => {
    console.log(`Shopping cart API listening at http://localhost:${port}`);
  });
}

export default app;
