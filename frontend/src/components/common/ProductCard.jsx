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
    <article className="group overflow-hidden rounded-xl border border-orange-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative overflow-hidden bg-[#F7F3EC]">
          {image ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-48 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-60 md:h-64"
            />
          ) : (
            <div className="flex h-48 items-center justify-center text-5xl sm:h-60">
              👓
            </div>
          )}

          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-md bg-orange-600 px-2 py-1 text-[10px] font-bold text-white sm:text-xs">
              {discount}% OFF
            </span>
          )}

          {product.stock === 0 && (
            <span className="absolute bottom-2 left-2 rounded-md bg-gray-900 px-2 py-1 text-xs font-semibold text-white">
              Out of Stock
            </span>
          )}

          {product.is_featured && (
            <span className="absolute right-2 top-2 rounded-md bg-white px-2 py-1 text-[10px] font-bold text-orange-600 shadow-sm">
              FEATURED
            </span>
          )}
        </div>

        <div className="space-y-2 p-3 sm:p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600 sm:text-xs">
            {product.brand || "Visiglasses"}
          </p>

          <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-gray-900 sm:text-base">
            {product.name}
          </h3>

          <div className="flex flex-wrap gap-1">
            {product.frame_shape && (
              <span className="rounded-full bg-orange-50 px-2 py-1 text-[10px] text-gray-600">
                {product.frame_shape}
              </span>
            )}

            {product.frame_type && (
              <span className="rounded-full bg-orange-50 px-2 py-1 text-[10px] text-gray-600">
                {product.frame_type}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-base font-bold text-gray-900 sm:text-lg">
              ₹{price.toLocaleString("en-IN")}
            </span>

            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {Number(product.rating) > 0 && (
            <p className="text-xs text-gray-500">
              ⭐ {Number(product.rating).toFixed(1)}
              {product.review_count > 0 &&
                ` (${product.review_count} reviews)`}
            </p>
          )}

          <div className="flex items-center gap-1 pt-1 text-xs font-semibold text-orange-600">
            View Details <span>→</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
