import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import CartPanel from "./components/CartPanel.jsx";
import ProductCard from "./components/ProductCard.jsx";

export default function App() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ totalItems: 0, totalPrice: 0 });
  const [query, setQuery] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCart, setLoadingCart] = useState(true);
  const [busy, setBusy] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    const [cartItems, cartSummary] = await Promise.all([api.getCart(), api.getSummary()]);
    setItems(cartItems);
    setSummary(cartSummary);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoadingProducts(true);
      try {
        const data = await api.getProducts(query.trim(), controller.signal);
        setProducts(data.products || []);
        setError("");
      } catch (requestError) {
        if (requestError.name !== "AbortError") setError(requestError.message);
      } finally {
        if (!controller.signal.aborted) setLoadingProducts(false);
      }
    }, query.trim() ? 250 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    loadCart()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoadingCart(false));
  }, [loadCart]);

  async function runCartAction(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      await loadCart();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
      setAddingId(null);
    }
  }

  function addToCart(productId) {
    setAddingId(productId);
    return runCartAction(() => api.addToCart(productId));
  }

  function updateQuantity(id, quantity) {
    return runCartAction(() =>
      quantity < 1 ? api.removeFromCart(id) : api.updateQuantity(id, quantity),
    );
  }

  function removeFromCart(id) {
    return runCartAction(() => api.removeFromCart(id));
  }

  function clearCart() {
    return runCartAction(() => api.clearCart());
  }

  const cartReady = !loadingCart;

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Goodcart home">
          <span className="brand-mark">g.</span> goodcart
        </a>
        <nav className="header-note" aria-label="Store information">
          Thoughtful finds for everyday living
        </nav>
        <a className="header-cart-link" href="#cart">
          Bag <span>{summary.totalItems}</span>
        </a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">A BETTER KIND OF BROWSING</p>
            <h1>Good things,<br /><em>come in carts.</em></h1>
            <p className="hero-description">
              Everyday essentials and little upgrades, picked to make life feel that bit brighter.
            </p>
          </div>
          <div className="hero-stamp" aria-hidden="true">
            <span>GOOD FINDS</span>
            <strong>✳</strong>
            <span>GOOD DAYS</span>
          </div>
        </section>

        <section className="shop-layout" aria-label="Shop products and cart">
          <div className="catalog">
            <div className="catalog-heading">
              <div>
                <p className="eyebrow">THE GOOD STUFF</p>
                <h2>Find your next favourite</h2>
              </div>
              <label className="search-box">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <span className="visually-hidden">Search products</span>
                <input
                  type="search"
                  placeholder="Search products"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
            </div>

            {error && <div className="error-banner" role="alert">{error}</div>}
            {loadingProducts ? (
              <div className="status-message">Finding the good stuff…</div>
            ) : products.length > 0 ? (
              <div className="product-grid">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAdd={addToCart}
                    adding={busy && addingId === product.id}
                    busy={busy}
                  />
                ))}
              </div>
            ) : (
              <div className="status-message">No products found. Try another search.</div>
            )}
          </div>

          <div id="cart" className="cart-column">
            {cartReady ? (
              <CartPanel
                items={items}
                summary={summary}
                onQuantityChange={updateQuantity}
                onRemove={removeFromCart}
                onClear={clearCart}
                busy={busy}
              />
            ) : (
              <div className="cart-loading">Loading your bag…</div>
            )}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>goodcart <span aria-hidden="true">✳</span> good things, thoughtfully found.</span>
        <span>Product catalogue powered by DummyJSON</span>
      </footer>
    </div>
  );
}
