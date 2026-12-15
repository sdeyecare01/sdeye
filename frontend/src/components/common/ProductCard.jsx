
import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const image = product.images?.[0]?.image_url;

  const price = Number(product.price || 0);
  const originalPrice = Number(product.original_price || 0);

  const hasDiscount =
    originalPrice > price && originalPrice > 0;

  const discount = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <article className="group overflow-hidden rounded-2xl
      border border-border bg-white transition-all duration-300
      hover:-translate-y-1 hover:shadow-card">

      <Link to={`/product/${product.id}`} className="block">

        {/* PRODUCT IMAGE */}
        <div className="relative overflow-hidden bg-surface-muted">

          {image ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-48 w-full object-cover transition
                duration-500 group-hover:scale-105
                sm:h-60 md:h-64"
            />
          ) : (
            <div className="flex h-48 items-center justify-center
              text-5xl sm:h-60">
              👓
            </div>
          )}

          {/* DISCOUNT */}
          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-lg
              bg-brand-teal px-2 py-1 text-[10px]
              font-bold text-white shadow-sm sm:text-xs">
              {discount}% OFF
            </span>
          )}

          {/* OUT OF STOCK */}
          {product.stock === 0 && (
            <span className="absolute bottom-2 left-2 rounded-lg
              bg-slate-800 px-2 py-1 text-xs
              font-semibold text-white">
              Out of Stock
            </span>
          )}

          {/* FEATURED */}
          {product.is_featured && (
            <span className="absolute right-2 top-2 rounded-lg
              border border-border bg-white px-2 py-1
              text-[10px] font-bold text-brand-teal shadow-sm">
              FEATURED
            </span>
          )}
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="space-y-2 p-3 sm:p-4">

          <p className="text-[10px] font-bold uppercase
            tracking-wider text-brand-teal sm:text-xs">
            {product.brand || "Visiglasses"}
          </p>

          <h3 className="line-clamp-2 min-h-10 text-sm
            font-semibold text-text-primary sm:text-base">
            {product.name}
          </h3>

          {/* PRODUCT TAGS */}
          <div className="flex flex-wrap gap-1">

            {product.frame_shape && (
              <span className="rounded-full bg-surface-soft
                px-2 py-1 text-[10px] text-text-body">
                {product.frame_shape}
              </span>
            )}

            {product.frame_type && (
              <span className="rounded-full bg-surface-soft
                px-2 py-1 text-[10px] text-text-body">
                {product.frame_type}
              </span>
            )}

          </div>

          {/* PRICE */}
          <div className="flex flex-wrap items-center gap-2 pt-1">

            <span className="text-base font-extrabold
              text-brand-navy sm:text-lg">
              ₹{price.toLocaleString("en-IN")}
            </span>

            {hasDiscount && (
              <span className="text-xs text-text-secondary line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}

          </div>

          {/* RATING */}
          {Number(product.rating) > 0 && (
            <p className="text-xs text-text-secondary">
              ⭐ {Number(product.rating).toFixed(1)}
              {product.review_count > 0 &&
                ` (${product.review_count} reviews)`}
            </p>
          )}

          {/* VIEW DETAILS */}
          <div className="flex items-center gap-1 pt-1
            text-xs font-bold text-brand-teal
            transition-colors group-hover:text-brand-blue">
            View Details
            <span className="transition-transform
              group-hover:translate-x-1">
              →
            </span>
          </div>

        </div>
      </Link>
    </article>
  );
}
