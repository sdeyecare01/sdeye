
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import {
  getProductById,
  getProducts,
  getAccessoryCategories,
} from "../services/productService";
import { addToCart } from "../utils/cart";

const WHATSAPP_NUMBER = "918077799516";

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return value.split(",").map((item) => item.trim()).filter(Boolean);
    }
  }
  return [];
};

const displayValue = (value) => {
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => `${key}: ${val}`)
      .join(" | ");
  }
  return value ?? "";
};

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedCatalogVariantId, setSelectedCatalogVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedODVariant, setSelectedODVariant] = useState(null);
  const [selectedOSVariant, setSelectedOSVariant] = useState(null);
  const [odQuantity, setOdQuantity] = useState(1);
  const [osQuantity, setOsQuantity] = useState(1);
  const [includeOD, setIncludeOD] = useState(true);
  const [includeOS, setIncludeOS] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);

    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      setRelatedProducts([]);
      setSelectedImage("");
      setSelectedColor("");
      setSelectedSize("");
      setSelectedCatalogVariantId("");
      setQuantity(1);
      setSelectedODVariant(null);
      setSelectedOSVariant(null);
      setOdQuantity(1);
      setOsQuantity(1);
      setIncludeOD(true);
      setIncludeOS(true);

      try {
        const data = await getProductById(id);
        if (cancelled) return;

        setProduct(data);
        const catalogVariants = Array.isArray(data.specifications?.variants)
          ? data.specifications.variants
          : [];
        const hasCatalogVariants =
          (data.product_type === "eyewear" && data.specifications?.variant_type === "colour") ||
          (data.product_type === "accessory" && data.specifications?.variant_type === "pack_size");
        const firstCatalogVariant = hasCatalogVariants
          ? (catalogVariants.find((variant) => Number(variant.stock) > 0) || catalogVariants[0] || null)
          : null;
        setSelectedCatalogVariantId(firstCatalogVariant?.id ? String(firstCatalogVariant.id) : "");
        const firstVariantImage = Array.isArray(firstCatalogVariant?.images)
          ? firstCatalogVariant.images[0]
          : "";
        setSelectedImage(firstVariantImage || data.images?.[0]?.image_url || "");
        if (data.product_type === "accessory") {
          try {
            const categoryData = await getAccessoryCategories();
            if (!cancelled) setAccessoryCategories(Array.isArray(categoryData) ? categoryData : []);
          } catch (categoryError) {
            console.warn("Accessory category lookup failed:", categoryError);
          }
        }
        if (data.product_type === "contact_lens") {
          const variants = Array.isArray(data.specifications?.variants)
            ? data.specifications.variants
            : [];
          const firstAvailable = variants.find((variant) => Number(variant.stock) > 0) || null;
          setSelectedODVariant(firstAvailable);
          setSelectedOSVariant(firstAvailable);
        }

        const allProducts = await getProducts();
        if (cancelled) return;

        setRelatedProducts(
          allProducts
            .filter(
              (item) =>
                item.id !== data.id &&
                item.product_type === data.product_type &&
                item.category === data.category
            )
            .slice(0, 8)
        );
      } catch (err) {
        console.error("Product details error:", err);
        if (!cancelled) {
          setError("Unable to load this product. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (product) {
      document.title = `${product.name} | Visiglasses`;
    }
    return () => {
      document.title = "Visiglasses";
    };
  }, [product]);

  const colors = useMemo(
    () => toArray(product?.frame_colors),
    [product]
  );

  const sizes = useMemo(
    () => toArray(product?.sizes),
    [product]
  );

  const lensFeatures = useMemo(
    () => toArray(product?.lens_features),
    [product]
  );

  const specifications =
    product?.specifications &&
    typeof product.specifications === "object"
      ? Object.entries(product.specifications).filter(
          ([key]) => !["variants", "variant_type"].includes(key)
        )
      : [];

  const isContactLens = product?.product_type === "contact_lens";
  const isAccessory = product?.product_type === "accessory";
  const catalogVariantType = product?.specifications?.variant_type || "";
  const catalogVariants = Array.isArray(product?.specifications?.variants)
    ? product.specifications.variants
    : [];
  const hasCatalogVariants =
    (product?.product_type === "eyewear" && catalogVariantType === "colour") ||
    (isAccessory && catalogVariantType === "pack_size");
  const selectedCatalogVariant = hasCatalogVariants
    ? catalogVariants.find((variant) => String(variant.id) === String(selectedCatalogVariantId)) || null
    : null;
  const selectedVariantImages = Array.isArray(selectedCatalogVariant?.images)
    ? selectedCatalogVariant.images.filter((url) => typeof url === "string" && url.trim())
    : [];
  const productGalleryImages = (product?.images || [])
    .map((image) => image?.image_url)
    .filter(Boolean);
  const galleryImages = hasCatalogVariants && selectedVariantImages.length
    ? selectedVariantImages
    : productGalleryImages;
  const firstSelectedVariantImage = selectedVariantImages[0] || productGalleryImages[0] || "";
  const selectedCatalogVariantName = selectedCatalogVariant?.name || "";

  useEffect(() => {
    if (!hasCatalogVariants) return;
    setSelectedImage(firstSelectedVariantImage);
    setQuantity(1);
    if (catalogVariantType === "colour") setSelectedColor(selectedCatalogVariantName);
    if (catalogVariantType === "pack_size") setSelectedSize(selectedCatalogVariantName);
  }, [selectedCatalogVariantId, hasCatalogVariants, firstSelectedVariantImage, catalogVariantType, selectedCatalogVariantName]);

  const contactLensSpecifications =
    product?.product_type === "contact_lens" &&
    product?.specifications &&
    typeof product.specifications === "object"
      ? product.specifications
      : null;

  const contactLensVariants = Array.isArray(contactLensSpecifications?.variants)
    ? contactLensSpecifications.variants
    : [];

  const isPowerContactLens = contactLensSpecifications?.lens_type === "power";
  const isColourContactLens = contactLensSpecifications?.lens_type === "colour";

  const price = Number(selectedCatalogVariant?.price ?? product?.price ?? 0);
  const originalPrice = Number(selectedCatalogVariant?.original_price ?? product?.original_price ?? 0);
  const selectedStock = hasCatalogVariants
    ? Number(selectedCatalogVariant?.stock || 0)
    : Number(product?.stock || 0);
  const hasDiscount = originalPrice > price && price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const accessoryCategoryName =
    accessoryCategories.find(
      (category) => String(category.id) === String(product?.accessory_category_id)
    )?.name || product?.category || "Accessories";

  const getVariantLabel = (variant) => {
    if (!variant) return "Not selected";
    if (isPowerContactLens) return `Power ${variant.power}`;
    return `${variant.colour} · ${variant.power_type} · Power ${variant.power}`;
  };

  const selectedEyeLines = [
    includeOD ? { eye: "OD", variant: selectedODVariant, quantity: odQuantity } : null,
    includeOS ? { eye: "OS", variant: selectedOSVariant, quantity: osQuantity } : null,
  ].filter(Boolean);

  const contactLensTotal = selectedEyeLines.reduce(
    (sum, line) => sum + Number(line.variant?.price || 0) * Number(line.quantity || 0),
    0
  );

  const hasValidContactLensSelection =
    selectedEyeLines.length > 0 &&
    selectedEyeLines.every(
      (line) =>
        line.variant &&
        Number(line.variant.stock) >= Number(line.quantity) &&
        Number(line.quantity) >= 1
    );

  const addContactLensSelectionsToCart = () => {
    selectedEyeLines.forEach(({ eye, variant, quantity: eyeQuantity }) => {
      const variantKey = isPowerContactLens
        ? `power:${variant.power}`
        : `colour:${variant.colour}|${variant.power_type}|${variant.power}`;

      addToCart({
        id: product.id,
        name: product.name,
        brand: product.brand || "",
        image: selectedImage,
        product_type: "contact_lens",
        eye,
        lens_type: contactLensSpecifications?.lens_type || "",
        variant_key: variantKey,
        variant: {
          colour: variant.colour || "",
          power_type: variant.power_type || "",
          power: variant.power ?? "",
          price: Number(variant.price || 0),
          stock: Number(variant.stock || 0),
        },
        price: Number(variant.price || 0),
        quantity: Number(eyeQuantity),
      });
    });
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (isContactLens) {
      if (!hasValidContactLensSelection) {
        alert("Select an in-stock variant and valid quantity for at least one eye.");
        return;
      }
      addContactLensSelectionsToCart();
      alert("Contact lens selection added to cart!");
      return;
    }

    if (selectedStock <= 0 || (hasCatalogVariants && !selectedCatalogVariant)) {
      alert("This option is currently out of stock. Please select another option.");
      return;
    }
    if (quantity > selectedStock) {
      alert(`Only ${selectedStock} item(s) are available for this option.`);
      return;
    }

    const catalogVariantKey = hasCatalogVariants
      ? `${catalogVariantType}:${selectedCatalogVariant.id}`
      : "";
    const added = addToCart({
      id: product.id,
      name: product.name,
      price,
      image: selectedImage,
      size: catalogVariantType === "pack_size" ? (selectedCatalogVariant?.name || selectedSize || "Standard") : (selectedSize || "Standard"),
      color: catalogVariantType === "colour" ? (selectedCatalogVariant?.name || selectedColor || "Default") : (selectedColor || "Default"),
      variant_key: catalogVariantKey,
      variant: hasCatalogVariants ? {
        id: selectedCatalogVariant.id,
        name: selectedCatalogVariant.name,
        variant_type: catalogVariantType,
        color_code: selectedCatalogVariant.color_code || "",
        price,
        original_price: originalPrice,
        stock: selectedStock,
      } : undefined,
      quantity,
      product_type: product.product_type || "eyewear",
      accessory_category_id: product.accessory_category_id || null,
      category: isAccessory ? accessoryCategoryName : (product.category || ""),
      stock: hasCatalogVariants || isAccessory ? selectedStock : undefined,
    });

    if (!added && isAccessory) {
      alert("This accessory is currently out of stock.");
      return;
    }

    alert(isAccessory ? "Accessory added to cart successfully!" : "Added to cart successfully!");
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;

    let message = "";

    if (isContactLens) {
      if (!hasValidContactLensSelection) {
        alert("Select an in-stock variant and valid quantity for at least one eye.");
        return;
      }

      const lines = selectedEyeLines.map(({ eye, variant, quantity: eyeQuantity }) => {
        const label = getVariantLabel(variant);
        const lineTotal = Number(variant.price) * Number(eyeQuantity);
        return `${eye} (${eye === "OD" ? "Right Eye" : "Left Eye"})
Variant: ${label}
Quantity: ${eyeQuantity}
Unit Price: ₹${formatPrice(variant.price)}
Subtotal: ₹${formatPrice(lineTotal)}`;
      }).join("\n\n");

      message = `Hello Visiglasses,

I would like to order contact lenses:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}

${lines}

Total Amount: ₹${formatPrice(contactLensTotal)}

Product Link: ${window.location.origin}/product/${product.id}

Please confirm availability and ordering details.`;
    } else {
      if (selectedStock <= 0 || (hasCatalogVariants && !selectedCatalogVariant)) {
        alert("This option is currently out of stock. Please select another option.");
        return;
      }
      if (quantity > selectedStock) {
        alert(`Only ${selectedStock} item(s) are available for this option.`);
        return;
      }

      const selectedOptionLabel = hasCatalogVariants
        ? `${catalogVariantType === "colour" ? "Colour" : "Pack size"}: ${selectedCatalogVariant?.name || "Not selected"}`
        : "";
      message = isAccessory
        ? `Hello Visiglasses,

I would like to order this accessory:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}
Category: ${accessoryCategoryName}
${selectedOptionLabel}
Quantity: ${quantity}
Unit Price: ₹${formatPrice(price)}
Total: ₹${formatPrice(price * quantity)}
Availability: ${isOutOfStock ? "Out of stock" : "Please confirm"}

Product Link: ${window.location.origin}/product/${product.id}

Please confirm availability and ordering details.`
        : `Hello Visiglasses,

I would like to order this eyewear product:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}
Category: ${product.category || "Not specified"}
Frame Type: ${product.frame_type || "Not specified"}
Frame Shape: ${product.frame_shape || "Not specified"}
Frame Material: ${product.frame_material || "Not specified"}
Lens Type: ${product.lens_type || "Not specified"}
Frame Color: ${selectedCatalogVariant?.name || selectedColor || "Not selected"}
Size: ${selectedSize || "Standard"}
Quantity: ${quantity}
Price: ₹${price}
Total: ₹${price * quantity}

Product Link: ${window.location.origin}/product/${product.id}

Please share the availability and ordering details.`;
    }

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page">
        <p className="text-text-secondary">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 bg-page">
        <h2 className="text-xl font-semibold text-brand-navy">
          {error || "Product not found"}
        </h2>
        <button
          onClick={() => navigate("/products")}
          className="bg-brand-teal hover:bg-brand-blue text-white px-6 py-3 rounded-full transition"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const isOutOfStock = selectedStock <= 0;

  return (
    <section className="bg-page min-h-screen pt-5 pb-28 md:pb-16">
      <Container>
            <button
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="flex shrink-0 items-center justify-center transition hover:scale-110"
            >
              <img
                src="/back.png"
                alt="Back"
                className="h-10 w-10 object-contain"
              />
            </button>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
          {/* Product Images */}
          <div>
            <div className="bg-surface-muted rounded-3xl overflow-hidden">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full aspect-square object-contain"
                />
              ) : (
                <div className="aspect-square flex items-center justify-center text-text-secondary">
                  No product image available
                </div>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto">
                {galleryImages.map((imageUrl, index) => (
                  <button
                    key={`${imageUrl}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(imageUrl)}
                    className={`shrink-0 rounded-xl overflow-hidden border-2 ${
                      selectedImage === imageUrl ? "border-brand-teal" : "border-transparent"
                    }`}
                  >
                    <img
                      src={imageUrl}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-20 h-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="space-y-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-teal">
                {product.brand || "Visiglasses Collection"}
              </p>

              <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mt-2">
                {product.name}
              </h1>

              <p className="text-sm text-text-secondary mt-2">
                {product.category}
                {product.gender ? ` • ${product.gender}` : ""}
              </p>
            </div>

            {/* Price */}
            <div className="flex items-center flex-wrap gap-3">
              <span className="text-3xl font-bold text-brand-navy">
                ₹{formatPrice(isContactLens ? contactLensTotal : price)}
              </span>

              {!isContactLens && hasDiscount && (
                <>
                  <span className="text-lg text-text-secondary line-through">
                    ₹{formatPrice(originalPrice)}
                  </span>
                  <span className="bg-surface-soft text-brand-teal text-sm font-semibold px-3 py-1 rounded-full">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Colour / pack-size variants */}
            {hasCatalogVariants && (
              <div className="space-y-3 rounded-2xl border border-border bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-brand-navy">
                    {catalogVariantType === "colour" ? "Choose Frame Colour" : "Choose Pack Size"}
                  </p>
                  {selectedCatalogVariant && (
                    <span className="text-sm font-semibold text-brand-teal">
                      {selectedCatalogVariant.name}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {catalogVariants.map((variant) => {
                    const active = String(variant.id) === String(selectedCatalogVariantId);
                    const available = Number(variant.stock) > 0;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={!available}
                        onClick={() => setSelectedCatalogVariantId(String(variant.id))}
                        className={`min-w-[104px] rounded-xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-brand-teal bg-surface-soft ring-1 ring-brand-teal"
                            : "border-border bg-white hover:border-brand-teal"
                        } disabled:cursor-not-allowed disabled:opacity-40`}
                      >
                        {catalogVariantType === "colour" && (
                          <span
                            className="mb-2 block h-6 w-6 rounded-full border border-black/10"
                            style={{ backgroundColor: variant.color_code || "#d1d5db" }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="block text-sm font-semibold text-brand-navy">{variant.name}</span>
                        <span className="mt-1 block text-xs text-text-secondary">₹{formatPrice(variant.price)}</span>
                        <span className="mt-1 block text-[11px] text-text-secondary">
                          {available ? `${variant.stock} available` : "Out of stock"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {/* {selectedCatalogVariant && (
                  <p className="text-xs text-text-secondary">
                    {catalogVariantType === "colour"
                      ? "Images and price update when you select a frame colour."
                      : "Image, price and availability update when you select a pack size."}
                  </p>
                )} */}
              </div>
            )}

            {contactLensSpecifications && (
              <div className="rounded-2xl border border-[#D8EAF2] bg-white p-4 md:p-5">
                <div className="mb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                    Contact lens options
                  </p>
                  <h2 className="mt-1 text-base font-bold text-brand-navy">
                    {isPowerContactLens ? "Available Prescription Powers" : "Available Colours & Powers"}
                  </h2>
                  <p className="mt-1 text-xs text-text-secondary">
                    Prices and stock are listed separately for each variant. Product starting price is shown above.
                  </p>
                </div>

                <div className="space-y-2">
                  {contactLensVariants.map((variant, index) => (
                    <div
                      key={`${variant.colour || "power"}-${variant.power_type || ""}-${variant.power}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-soft/50 p-3"
                    >
                      <div className="min-w-0">
                        {isPowerContactLens ? (
                          <p className="font-semibold text-brand-navy">
                            Power {variant.power}
                          </p>
                        ) : (
                          <>
                            <p className="font-semibold text-brand-navy">
                              {variant.colour}
                            </p>
                            <p className="mt-0.5 text-xs capitalize text-text-secondary">
                              {variant.power_type} · Power {variant.power}
                            </p>
                          </>
                        )}
                        <p className="mt-1 text-xs text-text-secondary">
                          {Number(variant.stock) > 0
                            ? `${variant.stock} available`
                            : "Out of stock"}
                        </p>
                      </div>
                      <p className="font-bold text-brand-teal">
                        ₹{formatPrice(variant.price)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {contactLensSpecifications && (
              <div className="space-y-4 rounded-2xl border border-border bg-white p-4 md:p-5">
                <div>
                  <h2 className="font-bold text-brand-navy">Prescription selection</h2>
                  <p className="mt-1 text-xs text-text-secondary">
                    Select the right and left eye independently. You can choose different powers, colours and quantities.
                  </p>
                </div>

                {[
                  {
                    eye: "OD",
                    description: "Right Eye",
                    enabled: includeOD,
                    setEnabled: setIncludeOD,
                    selected: selectedODVariant,
                    setSelected: setSelectedODVariant,
                    quantity: odQuantity,
                    setQuantity: setOdQuantity,
                  },
                  {
                    eye: "OS",
                    description: "Left Eye",
                    enabled: includeOS,
                    setEnabled: setIncludeOS,
                    selected: selectedOSVariant,
                    setSelected: setSelectedOSVariant,
                    quantity: osQuantity,
                    setQuantity: setOsQuantity,
                  },
                ].map((eye) => {
                  const selectedIndex = contactLensVariants.findIndex(
                    (variant) => variant === eye.selected
                  );
                  const availableStock = Number(eye.selected?.stock || 0);
                  return (
                    <div key={eye.eye} className="rounded-xl border border-border p-3 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-brand-navy">{eye.eye} · {eye.description}</p>
                          <p className="text-xs text-text-secondary">Select this eye for your order</p>
                        </div>
                        <label className="flex items-center gap-2 text-sm font-medium text-brand-navy">
                          <input
                            type="checkbox"
                            checked={eye.enabled}
                            onChange={(event) => eye.setEnabled(event.target.checked)}
                            className="h-4 w-4 accent-[#087E89]"
                          />
                          Include
                        </label>
                      </div>

                      {eye.enabled && (
                        <>
                          <select
                            value={selectedIndex >= 0 ? String(selectedIndex) : ""}
                            onChange={(event) => {
                              const next = contactLensVariants[Number(event.target.value)] || null;
                              eye.setSelected(next);
                              eye.setQuantity(1);
                            }}
                            className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm text-brand-navy"
                          >
                            <option value="" disabled>Select {isPowerContactLens ? "power" : "colour and power"}</option>
                            {contactLensVariants.map((variant, index) => {
                              const label = isPowerContactLens
                                ? `Power ${variant.power}`
                                : `${variant.colour} · ${variant.power_type} · Power ${variant.power}`;
                              return (
                                <option key={`${label}-${index}`} value={index} disabled={Number(variant.stock) <= 0}>
                                  {label} — ₹{formatPrice(variant.price)} ({variant.stock} in stock)
                                </option>
                              );
                            })}
                          </select>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => eye.setQuantity((value) => Math.max(1, value - 1))}
                                disabled={eye.quantity <= 1}
                                className="h-9 w-9 rounded-lg border border-border text-brand-navy disabled:opacity-40"
                              >−</button>
                              <span className="min-w-5 text-center font-semibold text-brand-navy">{eye.quantity}</span>
                              <button
                                type="button"
                                onClick={() => eye.setQuantity((value) => Math.min(availableStock || 1, value + 1))}
                                disabled={!eye.selected || eye.quantity >= availableStock}
                                className="h-9 w-9 rounded-lg border border-border text-brand-navy disabled:opacity-40"
                              >+</button>
                              <span className="text-xs text-text-secondary">Qty</span>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-text-secondary">Eye subtotal</p>
                              <p className="font-bold text-brand-teal">
                                ₹{formatPrice(Number(eye.selected?.price || 0) * eye.quantity)}
                              </p>
                            </div>
                          </div>
                          {eye.selected && (
                            <p className="text-xs text-text-secondary">
                              {getVariantLabel(eye.selected)} · {availableStock} available
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="font-semibold text-brand-navy">Selected total</span>
                  <span className="text-xl font-bold text-brand-teal">₹{formatPrice(contactLensTotal)}</span>
                </div>
              </div>
            )}

            {product.rating > 0 && (
              <p className="text-sm text-text-body">
                ★ {product.rating}
                {product.review_count
                  ? ` (${product.review_count} reviews)`
                  : ""}
              </p>
            )}

            <p className="text-text-body leading-relaxed whitespace-pre-line">
              {product.description ||
                  (isContactLens
                    ? "Explore this contact lens collection from Visiglasses."
                    : isAccessory
                    ? "Explore this everyday eyewear-care essential from Visiglasses."
                    : "Explore this eyewear style from Visiglasses.")}
            </p>

            <div className="border-t border-b border-border py-4 space-y-3">
              {(isAccessory
                ? [["Product Type", "Accessory"], ["Category", accessoryCategoryName], ["Availability", isOutOfStock ? "Out of stock" : "In stock"]]
                : [["Frame Type", product.frame_type], ["Frame Shape", product.frame_shape], ["Frame Material", product.frame_material], ["Lens Type", product.lens_type]]
              )
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 text-sm">
                    <span className="text-text-secondary">{label}</span>
                    <span className="font-medium text-brand-navy text-right">{value}</span>
                  </div>
                ))}
            </div>

            {/* Frame Colors */}
            {!isAccessory && !hasCatalogVariants && colors.length > 0 && (
              <div>
                <p className="font-semibold text-brand-navy mb-3">
                  Frame Colour
                </p>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color, index) => {
                    const colorName =
                      typeof color === "object"
                        ? color.name || color.color || `Colour ${index + 1}`
                        : color;

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedColor(colorName)}
                        className={`px-4 py-2 rounded-full border text-sm ${
                          selectedColor === colorName
                            ? "border-brand-teal bg-surface-soft text-brand-navy"
                            : "border-border text-text-body"
                        }`}
                      >
                        {colorName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Sizes */}
            {!isAccessory && sizes.length > 0 && (
              <div>
                <p className="font-semibold text-brand-navy mb-3">
                  Frame Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size, index) => {
                    const sizeName =
                      typeof size === "object"
                        ? size.name || size.size || `Size ${index + 1}`
                        : size;

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedSize(sizeName)}
                        className={`px-5 py-2 rounded-lg border text-sm ${
                          selectedSize === sizeName
                            ? "bg-brand-teal text-white border-brand-teal"
                            : "bg-white text-text-body border-border"
                        }`}
                      >
                        {sizeName}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Lens Features */}
            {!isAccessory && lensFeatures.length > 0 && (
              <div>
                <p className="font-semibold text-brand-navy mb-3">
                  Lens Features
                </p>
                <div className="flex flex-wrap gap-2">
                  {lensFeatures.map((feature, index) => (
                    <span
                      key={index}
                      className="bg-surface-soft text-brand-navy text-sm px-3 py-2 rounded-lg"
                    >
                      {displayValue(feature)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Specifications */}
            {/* {specifications.length > 0 && (
              <div>
                <p className="font-semibold text-brand-navy mb-3">
                  {isAccessory ? "Accessory Specifications" : "Product Specifications"}
                </p>
                <div className="rounded-xl border border-border divide-y divide-border">
                  {specifications.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between gap-4 p-3 text-sm"
                    >
                      <span className="text-text-secondary capitalize">
                        {key.replaceAll("_", " ")}
                      </span>
                      <span className="font-medium text-brand-navy text-right">
                        {displayValue(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )} */}

            {/* Quantity */}
            {!isContactLens && <div>
              <p className="font-semibold text-brand-navy mb-2">Quantity</p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-lg border border-border text-brand-navy hover:bg-surface-soft"
                >
                  −
                </button>
                <span className="font-semibold w-6 text-center text-brand-navy">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedStock || 1, q + 1)
                    )
                  }
                  disabled={isOutOfStock || quantity >= selectedStock}
                  className="w-10 h-10 rounded-lg border border-border text-brand-navy hover:bg-surface-soft disabled:opacity-40"
                >
                  +
                </button>
                <span className="text-sm text-text-secondary">
                  {isOutOfStock
                    ? "Out of stock"
                    : `${selectedStock} available`}
                </span>
              </div>
            </div>}

            {/* Actions */}
            <div className="hidden md:flex gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock}
                className="flex-1 border border-brand-teal text-brand-teal font-semibold py-3 rounded-full hover:bg-surface-soft disabled:opacity-50"
              >
                Add to Cart
              </button>

              <button
                onClick={handleWhatsAppOrder}
                disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock}
                className="flex-1 bg-brand-teal hover:bg-brand-blue text-white font-semibold py-3 rounded-full disabled:opacity-50"
              >
                {isAccessory ? "Order Accessory on WhatsApp" : "Order on WhatsApp"}
              </button>
            </div>

            <div className="text-sm text-text-secondary space-y-2 pt-3">
              <p>{isAccessory ? "✓ Everyday eyewear-care essentials" : "✓ Quality eyewear collection"}</p>
              <p>✓ Contact us for product and lens assistance</p>
              <p>✓ Order directly through WhatsApp</p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-brand-navy mb-6">
              You May Also Like
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(`/product/${item.id}`)}
                  className="text-left bg-white rounded-2xl border border-border overflow-hidden hover:shadow-lg transition"
                >
                  <div className="bg-surface-muted">
                    <img
                      src={item.images?.[0]?.image_url || ""}
                      alt={item.name}
                      className="w-full aspect-square object-contain"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-brand-teal font-semibold">
                      {item.brand || "Visiglasses"}
                    </p>
                    <h3 className="font-medium text-brand-navy mt-1 line-clamp-2">
                      {item.name}
                    </h3>
                    <p className="font-bold text-brand-navy mt-2">
                      ₹{formatPrice(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </Container>

      {/* Mobile Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-lg p-3 md:hidden">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div className="min-w-0">
            <p className="font-bold text-brand-navy">
              ₹{formatPrice(isContactLens ? contactLensTotal : price)}
            </p>
            {!isContactLens && hasDiscount && (
              <p className="text-xs text-text-secondary line-through">
                ₹{formatPrice(originalPrice)}
              </p>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock}
            className="flex-1 border border-brand-teal text-brand-teal font-semibold py-3 rounded-full disabled:opacity-50"
          >
            Add to Cart
          </button>

          <button
            onClick={handleWhatsAppOrder}
            disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock}
            className="flex-1 bg-brand-teal text-white font-semibold py-3 rounded-full disabled:opacity-50"
          >
            Order Now
          </button>
        </div>
      </div>
    </section>
  );
}
