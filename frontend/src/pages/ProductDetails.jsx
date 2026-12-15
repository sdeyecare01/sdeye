
import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import {
  getProductById,
  getProducts,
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
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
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
      setQuantity(1);

      try {
        const data = await getProductById(id);
        if (cancelled) return;

        setProduct(data);
        setSelectedImage(data.images?.[0]?.image_url || "");

        const allProducts = await getProducts();
        if (cancelled) return;

        setRelatedProducts(
          allProducts
            .filter(
              (item) =>
                item.id !== data.id &&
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
      ? Object.entries(product.specifications)
      : [];

  const price = Number(product?.price || 0);
  const originalPrice = Number(product?.original_price || 0);
  const hasDiscount = originalPrice > price && price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    if (!product) return;

    if (product.stock <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    const item = {
      id: product.id,
      name: product.name,
      price,
      image: selectedImage,
      size: selectedSize || "Standard",
      color: selectedColor || "Default",
      quantity,
    };

    addToCart(item);
    alert("Added to cart successfully!");
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;

    if (product.stock <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    const message = `
Hello Visiglasses,

I would like to order this eyewear product:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}
Category: ${product.category || "Not specified"}
Frame Type: ${product.frame_type || "Not specified"}
Frame Shape: ${product.frame_shape || "Not specified"}
Frame Material: ${product.frame_material || "Not specified"}
Lens Type: ${product.lens_type || "Not specified"}
Frame Color: ${selectedColor || "Not selected"}
Size: ${selectedSize || "Standard"}
Quantity: ${quantity}
Price: ₹${price}
Total: ₹${price * quantity}

Product Link: ${window.location.origin}/product/${product.id}

Please share the availability and ordering details.
`;

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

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
          Browse Eyewear
        </button>
      </div>
    );
  }

  const isOutOfStock = Number(product.stock) <= 0;

  return (
    <section className="bg-page min-h-screen pt-5 pb-28 md:pb-16">
      <Container>
        <button
          onClick={() => navigate(-1)}
          className="mb-5 text-sm text-text-secondary hover:text-brand-teal"
        >
          ← Back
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

            {product.images?.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto">
                {product.images.map((img, index) => (
                  <button
                    key={img.id || index}
                    onClick={() => setSelectedImage(img.image_url)}
                    className={`shrink-0 rounded-xl overflow-hidden border-2 ${
                      selectedImage === img.image_url
                        ? "border-brand-teal"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={img.image_url}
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
                ₹{formatPrice(price)}
              </span>

              {hasDiscount && (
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

            {product.rating > 0 && (
              <p className="text-sm text-text-body">
                ★ {product.rating}
                {product.review_count
                  ? ` (${product.review_count} reviews)`
                  : ""}
              </p>
            )}

            <p className="text-text-body leading-relaxed whitespace-pre-line">
              {product.description || "Explore this eyewear style from Visiglasses."}
            </p>

            <div className="border-t border-b border-border py-4 space-y-3">
              {[
                ["Frame Type", product.frame_type],
                ["Frame Shape", product.frame_shape],
                ["Frame Material", product.frame_material],
                ["Lens Type", product.lens_type],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span className="text-text-secondary">{label}</span>
                    <span className="font-medium text-brand-navy text-right">
                      {value}
                    </span>
                  </div>
                ))}
            </div>

            {/* Frame Colors */}
            {colors.length > 0 && (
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
            {sizes.length > 0 && (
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
            {lensFeatures.length > 0 && (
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
            {specifications.length > 0 && (
              <div>
                <p className="font-semibold text-brand-navy mb-3">
                  Product Specifications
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
            )}

            {/* Quantity */}
            <div>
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
                      Math.min(Number(product.stock) || 1, q + 1)
                    )
                  }
                  disabled={isOutOfStock || quantity >= Number(product.stock)}
                  className="w-10 h-10 rounded-lg border border-border text-brand-navy hover:bg-surface-soft disabled:opacity-40"
                >
                  +
                </button>
                <span className="text-sm text-text-secondary">
                  {isOutOfStock
                    ? "Out of stock"
                    : `${product.stock} available`}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="hidden md:flex gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 border border-brand-teal text-brand-teal font-semibold py-3 rounded-full hover:bg-surface-soft disabled:opacity-50"
              >
                Add to Cart
              </button>

              <button
                onClick={handleWhatsAppOrder}
                disabled={isOutOfStock}
                className="flex-1 bg-brand-teal hover:bg-brand-blue text-white font-semibold py-3 rounded-full disabled:opacity-50"
              >
                Order on WhatsApp
              </button>
            </div>

            <div className="text-sm text-text-secondary space-y-2 pt-3">
              <p>✓ Quality eyewear collection</p>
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
              ₹{formatPrice(price)}
            </p>
            {hasDiscount && (
              <p className="text-xs text-text-secondary line-through">
                ₹{formatPrice(originalPrice)}
              </p>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="flex-1 border border-brand-teal text-brand-teal font-semibold py-3 rounded-full disabled:opacity-50"
          >
            Add to Cart
          </button>

          <button
            onClick={handleWhatsAppOrder}
            disabled={isOutOfStock}
            className="flex-1 bg-brand-teal text-white font-semibold py-3 rounded-full disabled:opacity-50"
          >
            Order Now
          </button>
        </div>
      </div>
    </section>
  );
}
