import { Link } from "react-router-dom";

const getContactLensInfo = (product) => {
  if (product.product_type !== "contact_lens") return null;

  const specifications =
    product.specifications && typeof product.specifications === "object"
      ? product.specifications
      : {};
  const variants = Array.isArray(specifications.variants)
    ? specifications.variants
    : [];

  return {
    lensType: String(specifications.lens_type || "").toLowerCase(),
    variants,
  };
};

export default function ProductCard({ product }) {
  const specifications = product.specifications && typeof product.specifications === "object"
    ? product.specifications
    : {};
  const catalogVariants = Array.isArray(specifications.variants) ? specifications.variants : [];
  const hasEyewearColourVariants = product.product_type === "eyewear" && specifications.variant_type === "colour" && catalogVariants.length > 0;
  const hasAccessoryPackVariants = product.product_type === "accessory" && specifications.variant_type === "pack_size" && catalogVariants.length > 0;
  const hasCatalogVariants = hasEyewearColourVariants || hasAccessoryPackVariants;
  const availableCatalogVariants = catalogVariants.filter((variant) => Number(variant.stock) > 0);
  const priceVariants = catalogVariants.filter((variant) => Number.isFinite(Number(variant.price)) && Number(variant.price) >= 0);
  const originalPriceVariants = catalogVariants.filter((variant) => Number(variant.original_price) > 0);
  const price = hasCatalogVariants && priceVariants.length
    ? Math.min(...priceVariants.map((variant) => Number(variant.price)))
    : Number(product.price || 0);
  const originalPrice = hasCatalogVariants && originalPriceVariants.length
    ? Math.min(...originalPriceVariants.map((variant) => Number(variant.original_price)))
    : Number(product.original_price || 0);
  const firstVariantImage = hasCatalogVariants
    ? (availableCatalogVariants[0] || catalogVariants[0])?.images?.[0]
    : null;
  const image = (typeof firstVariantImage === "string" ? firstVariantImage : firstVariantImage?.image_url) || product.images?.[0]?.image_url;
  const hasDiscount = originalPrice > price && originalPrice > 0;
  const discount = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const isAccessory = product.product_type === "accessory";
  const contactLensInfo = getContactLensInfo(product);
  const contactLensVariants = contactLensInfo?.variants || [];
  const availableVariants = contactLensVariants.filter(
    (variant) => Number(variant.stock) > 0
  );

  const uniquePowers = [
    ...new Set(
      contactLensVariants
        .map((variant) => String(variant.power ?? "").trim())
        .filter(Boolean)
    ),
  ];

  const uniqueColours = [
    ...new Set(
      contactLensVariants
        .map((variant) => String(variant.colour ?? "").trim())
        .filter(Boolean)
    ),
  ];

  const isOutOfStock = contactLensInfo
    ? availableVariants.length === 0
    : hasCatalogVariants
      ? availableCatalogVariants.length === 0
      : Number(product.stock) <= 0;
  const colourLabels = hasEyewearColourVariants
    ? catalogVariants.map((variant) => variant.name || variant.colour).filter(Boolean)
    : [];
  const packLabels = hasAccessoryPackVariants
    ? catalogVariants.map((variant) => variant.name || variant.pack_size).filter(Boolean)
    : [];

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative overflow-hidden bg-surface-muted">
          {image ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="h-48 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-60 md:h-64"
            />
          ) : (
            <div className="flex h-48 items-center justify-center text-5xl sm:h-60">
              {contactLensInfo ? "👁️" : isAccessory ? "🧴" : "👓"}
            </div>
          )}

          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-lg bg-brand-teal px-2 py-1 text-[10px] font-bold text-white shadow-sm sm:text-xs">
              {discount}% OFF
            </span>
          )}

          {isOutOfStock && (
            <span className="absolute bottom-2 left-2 rounded-lg bg-slate-800 px-2 py-1 text-xs font-semibold text-white">
              Out of Stock
            </span>
          )}

          {product.is_featured && (
            <span className="absolute right-2 top-2 rounded-lg border border-border bg-white px-2 py-1 text-[10px] font-bold text-brand-teal shadow-sm">
              FEATURED
            </span>
          )}
        </div>

        <div className="space-y-2 p-3 sm:p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-teal sm:text-xs">
            {product.brand || "Visiglasses"}
          </p>

          <h3 className="line-clamp-2 min-h-10 text-sm font-semibold text-text-primary sm:text-base">
            {product.name}
          </h3>

          {hasEyewearColourVariants && colourLabels.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-text-secondary">Colours:</span>
              {catalogVariants.slice(0, 5).map((variant) => (
                // <span key={variant.id} title={variant.name || variant.colour || "Colour"} className="h-3.5 w-3.5 rounded-full border border-slate-300" style={{ backgroundColor: variant.hex || variant.color_hex || "#d1d5db" }} />
<span
  key={variant.id}
  title={variant.name || variant.colour || "Colour"}
  className="h-4 w-4 shrink-0 rounded-full border border-slate-300 shadow-sm"
  style={{
    backgroundColor:
      variant.color_code ||
      variant.hex ||
      variant.color_hex ||
      "#d1d5db",
  }}
/>                
              ))}
              {catalogVariants.length > 5 && <span className="text-[10px] text-text-secondary">+{catalogVariants.length - 5}</span>}
            </div>
          )}

          {isAccessory ? (
            <div className="space-y-1">
              <span className="inline-flex rounded-full bg-[#E7F8FC] px-2 py-1 text-[10px] font-semibold text-[#087E89]">
                Accessory
              </span>
              {packLabels.length > 0 && (
                <p className="text-[10px] text-text-secondary">Pack sizes: {packLabels.slice(0, 4).join(", ")}{packLabels.length > 4 ? ` +${packLabels.length - 4}` : ""}</p>
              )}
              {product.category && (
                <p className="text-[11px] text-text-secondary">{product.category}</p>
              )}
              <p className="text-[10px] text-text-secondary">
                {isOutOfStock ? "Currently unavailable" : "Ready to order"}
              </p>
            </div>
          ) : contactLensInfo ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-[#E7F8FC] px-2 py-1 text-[10px] font-semibold capitalize text-[#087E89]">
                  {contactLensInfo.lensType === "colour" ? "Colour Lens" : "Power Lens"}
                </span>
                {contactLensInfo.lensType === "colour" && (
                  <span className="rounded-full bg-surface-soft px-2 py-1 text-[10px] font-medium text-text-body">
                    {contactLensVariants.some((variant) => variant.power_type === "plano") ? "Plano" : ""}
                    {contactLensVariants.some((variant) => variant.power_type === "plano") &&
                    contactLensVariants.some((variant) => variant.power_type === "powered")
                      ? " & "
                      : ""}
                    {contactLensVariants.some((variant) => variant.power_type === "powered") ? "Powered" : ""}
                  </span>
                )}
              </div>

              {contactLensInfo.lensType === "power" && uniquePowers.length > 0 && (
                <p className="text-[11px] leading-relaxed text-text-secondary">
                  <span className="font-semibold text-text-body">Powers: </span>
                  {uniquePowers.slice(0, 5).join(", ")}
                  {uniquePowers.length > 5 ? ` +${uniquePowers.length - 5} more` : ""}
                </p>
              )}

              {contactLensInfo.lensType === "colour" && uniqueColours.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {uniqueColours.slice(0, 4).map((colour) => (
                    <span key={colour} className="rounded-full bg-surface-soft px-2 py-1 text-[10px] text-text-body">
                      {colour}
                    </span>
                  ))}
                  {uniqueColours.length > 4 && (
                    <span className="rounded-full bg-surface-soft px-2 py-1 text-[10px] text-text-body">
                      +{uniqueColours.length - 4}
                    </span>
                  )}
                </div>
              )}

              <p className="text-[10px] text-text-secondary">
                {availableVariants.length} of {contactLensVariants.length} variants in stock
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1">
              {product.frame_shape && (
                <span className="rounded-full bg-surface-soft px-2 py-1 text-[10px] text-text-body">
                  {product.frame_shape}
                </span>
              )}
              {product.frame_type && (
                <span className="rounded-full bg-surface-soft px-2 py-1 text-[10px] text-text-body">
                  {product.frame_type}
                </span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-base font-extrabold text-brand-navy sm:text-lg">
              {contactLensInfo || hasCatalogVariants ? "From " : ""}₹{price.toLocaleString("en-IN")}
            </span>
            {hasDiscount && (
              <span className="text-xs text-text-secondary line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {Number(product.rating) > 0 && (
            <p className="text-xs text-text-secondary">
              ⭐ {Number(product.rating).toFixed(1)}
              {product.review_count > 0 && ` (${product.review_count} reviews)`}
            </p>
          )}

          <div className="flex items-center gap-1 pt-1 text-xs font-bold text-brand-teal transition-colors group-hover:text-brand-blue">
            {isAccessory ? "View Accessory" : "View Details"} 
          </div>
        </div>
      </Link>
    </article>
  );
}
