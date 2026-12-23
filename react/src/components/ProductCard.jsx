export default function ProductCard({ product, onAdd, adding, busy }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img className="product-image" src={product.thumbnail} alt={product.title} loading="lazy" />
        {product.discountPercentage > 0 && (
          <span className="discount-tag">-{Math.round(product.discountPercentage)}%</span>
        )}
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3>{product.title}</h3>
        <div className="product-bottom">
          <p className="product-price">${product.price.toFixed(2)}</p>
          <button
            className="add-button"
            type="button"
            onClick={() => onAdd(product.id)}
            disabled={busy}
            aria-label={`Add ${product.title} to cart`}
          >
            {adding ? "Adding…" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
