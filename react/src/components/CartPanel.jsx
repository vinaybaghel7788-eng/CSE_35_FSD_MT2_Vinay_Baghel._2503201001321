function money(value) {
  return `$${value.toFixed(2)}`;
}

export default function CartPanel({
  items,
  summary,
  onQuantityChange,
  onRemove,
  onClear,
  busy,
}) {
  return (
    <aside className="cart-panel" aria-label="Shopping cart">
      <div className="cart-heading">
        <div>
          <p className="eyebrow">YOUR BAG</p>
          <h2>Shopping cart <span className="cart-count">{summary.totalItems}</span></h2>
        </div>
        {items.length > 0 && (
          <button className="text-button" type="button" onClick={onClear} disabled={busy}>
            Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-cart">
          <span className="empty-bag" aria-hidden="true">⌑</span>
          <h3>Your cart is waiting</h3>
          <p>Find something lovely and add it to your bag.</p>
        </div>
      ) : (
        <>
          <ul className="cart-items">
            {items.map((item) => (
              <li className="cart-item" key={item.id}>
                <img src={item.product.thumbnail} alt="" />
                <div className="cart-item-details">
                  <h3>{item.product.title}</h3>
                  <p>{money(item.product.price)}</p>
                  <div className="quantity-control" aria-label={`Quantity for ${item.product.title}`}>
                    <button
                      type="button"
                      onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                      disabled={busy || item.quantity <= 1}
                      aria-label="Decrease quantity"
                    >−</button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                      disabled={busy}
                      aria-label="Increase quantity"
                    >+</button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <strong>{money(item.product.price * item.quantity)}</strong>
                  <button
                    className="remove-button"
                    type="button"
                    onClick={() => onRemove(item.id)}
                    disabled={busy}
                    aria-label={`Remove ${item.product.title}`}
                  >Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="cart-total">
            <div><span>Subtotal</span><strong>{money(summary.totalPrice)}</strong></div>
            <p>Shipping and taxes calculated at checkout.</p>
            <button type="button" className="checkout-button" disabled>
              Checkout <span aria-hidden="true">→</span>
            </button>
            <p className="secure-note">A little joy, just around the corner.</p>
          </div>
        </>
      )}
    </aside>
  );
}
