import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCart,
  getCartTotals,
  removeFromCart,
  updateQuantity,
} from "../utils/cart";
import { getProductById } from "../services/productService";

const WHATSAPP_NUMBER = "918077799516";

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

const getContactLensVariantLabel = (item) => {
  const variant = item.variant || {};
  if (item.lens_type === "power") return `Power ${variant.power}`;
  return `${variant.colour || "Colour not specified"} · ${variant.power_type || ""} · Power ${variant.power ?? ""}`;
};

export default function Cart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  const refreshCart = () => setCart(getCart());

  useEffect(() => {
    refreshCart();
    window.addEventListener("cartUpdated", refreshCart);
    window.addEventListener("storage", refreshCart);
    return () => {
      window.removeEventListener("cartUpdated", refreshCart);
      window.removeEventListener("storage", refreshCart);
    };
  }, []);

  const { total, quantity: totalQuantity } = getCartTotals(cart);

  const handleQuantityChange = (index, value) => {
    updateQuantity(index, Number(value));
    refreshCart();
  };

  const handleRemove = (index) => {
    removeFromCart(index);
    refreshCart();
  };

  const handleWhatsAppOrder = async () => {
    if (cart.length === 0) return;

    // Recheck active status and current stock for colour/pack-size variants.
    // This is a pre-check only; stock is not reserved until the seller confirms.
    const productCache = new Map();
    const issues = [];

    for (const item of cart) {
      if (!productCache.has(String(item.id))) {
        try {
          productCache.set(String(item.id), await getProductById(item.id));
        } catch {
          productCache.set(String(item.id), null);
        }
      }

      const latestProduct = productCache.get(String(item.id));
      if (!latestProduct) {
        issues.push(`${item.name}: product is unavailable or could not be checked.`);
        continue;
      }

      if (item.variant_key && item.variant?.id != null) {
        const latestVariants = Array.isArray(latestProduct.specifications?.variants)
          ? latestProduct.specifications.variants
          : [];
        const latestVariant = latestVariants.find(
          (variant) => String(variant.id) === String(item.variant.id)
        );
        if (!latestVariant) {
          issues.push(`${item.name}: selected option is no longer available. Please remove it and select again.`);
          continue;
        }
        const available = Math.max(0, Number(latestVariant.stock) || 0);
        if (available < Number(item.quantity || 0)) {
          issues.push(`${item.name} (${latestVariant.name || item.variant.name}): only ${available} available; your cart has ${item.quantity}.`);
        }
      } else if (item.product_type === "accessory") {
        const available = Math.max(0, Number(latestProduct.stock) || 0);
        if (available < Number(item.quantity || 0)) {
          issues.push(`${item.name}: only ${available} available; your cart has ${item.quantity}.`);
        }
      }
    }

    if (issues.length) {
      alert(`Please review your cart before ordering:\n\n${issues.join("\n")}`);
      return;
    }

    const latestTotal = getCartTotals(cart).total;
    let message = "Hello Visiglasses,\n\nI would like to order:\n\n";

    cart.forEach((item, index) => {
      const safe = getCartTotals([item]).items[0];
      const subtotal = safe.price * safe.quantity;
      const selectedOption = item.variant?.variant_type === "pack_size"
        ? `Pack Size: ${item.variant.name || item.size || "Not selected"}`
        : item.variant?.variant_type === "colour"
          ? `Frame Colour: ${item.variant.name || item.color || "Not selected"}`
          : "";

      if (item.product_type === "contact_lens") {
        message += `${index + 1}. ${item.name}\nEye: ${item.eye} (${item.eye === "OD" ? "Right Eye" : "Left Eye"})\nLens Type: ${item.lens_type || "Contact Lens"}\nVariant: ${getContactLensVariantLabel(item)}\nQuantity: ${safe.quantity}\nUnit Price: ₹${formatPrice(safe.price)}\nSubtotal: ₹${formatPrice(subtotal)}\nProduct Link: ${window.location.origin}/product/${item.id}\n\n`;
      } else {
        message += `${index + 1}. ${item.name}\nProduct Type: ${item.product_type || "Eyewear"}\n${selectedOption ? `${selectedOption}\n` : ""}Frame Size: ${item.size || "Standard"}\nQuantity: ${safe.quantity}\nUnit Price: ₹${formatPrice(safe.price)}\nSubtotal: ₹${formatPrice(subtotal)}\nProduct Link: ${window.location.origin}/product/${item.id}\n\n`;
      }
    });

    message += `Total Amount: ₹${formatPrice(latestTotal)}\n\nPlease confirm final availability and ordering details.\n\nThank you.`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="min-h-screen bg-page py-4 pb-16">
      <div className="max-w-6xl mx-auto px-2 md:px-6">
           

        <div className="flex items-center gap-5 mb-8">
          

          <div>
            <button
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="flex shrink-0 items-center justify-center transition hover:scale-110"
            >

          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1536 1024"
            fill="none"
            className="h-10 w-10"
          >
            <path
              d="M 724 263 L 430 550 L 724 826 M 430 550 L 1104 550"
              stroke="#06245F"
              stroke-width="124"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>


            </button>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-brand-navy">Your Shopping Cart</h1>
            <p className="text-text-secondary ">
              {cart.length} cart item{cart.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-border p-10 text-center shadow-card">
            <div className="text-5xl mb-4">🛍️</div>
            <h2 className="text-xl font-semibold text-brand-navy">Your cart is empty</h2>
            <p className="text-text-secondary mt-2">
              Discover eyewear, contact lenses and accessories from Visiglasses.
            </p>
            <button
              onClick={() => navigate("/products")}
              className="mt-6 bg-brand-teal hover:bg-brand-blue text-white px-8 py-3 rounded-full font-semibold transition"
            >
              Explore Products
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, index) => {
                const isContactLens = item.product_type === "contact_lens";
                const subtotal = Number(item.price || 0) * Number(item.quantity || 0);

                return (
                  <div
                    key={`${item.id}-${item.eye || "product"}-${item.variant_key || item.size || ""}-${item.color || ""}-${index}`}
                    className="bg-white rounded-2xl border border-border p-4 flex flex-col sm:flex-row gap-4 shadow-card"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      onClick={() => navigate(`/product/${item.id}`)}
                      className="w-full sm:w-32 h-32 object-contain rounded-xl bg-surface-muted cursor-pointer"
                    />

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-brand-teal uppercase">
                        {isContactLens ? "Contact Lens" : item.product_type === "accessory" ? "Accessory" : "Eyewear"}
                      </p>

                      <h2
                        onClick={() => navigate(`/product/${item.id}`)}
                        className="font-semibold text-lg text-brand-navy cursor-pointer hover:text-brand-teal mt-1 transition"
                      >
                        {item.name}
                      </h2>

                      <div className="text-sm text-text-secondary mt-2 space-y-1">
                        {isContactLens ? (
                          <>
                            <p className="font-semibold text-brand-navy">
                              {item.eye} · {item.eye === "OD" ? "Right Eye" : "Left Eye"}
                            </p>
                            <p>{item.lens_type === "power" ? "Power Lens" : "Colour Lens"}</p>
                            <p>{getContactLensVariantLabel(item)}</p>
                            <p>{Number(item.variant?.stock ?? 0)} available for this variant</p>
                          </>
                        ) : item.product_type === "accessory" ? (
                          <>
                            <p>Category: {item.category || "Accessories"}</p>
                            {item.variant?.variant_type === "pack_size" && (
                              <p className="font-semibold text-brand-navy">Pack Size: {item.variant.name || item.size}</p>
                            )}
                            {Number.isFinite(Number(item.stock)) && (
                              <p>{Number(item.stock)} available for this option</p>
                            )}
                          </>
                        ) : (
                          <>
                            <p>Frame Colour: {item.variant?.variant_type === "colour" ? item.variant.name : (item.color || "Default")}</p>
                            <p>Frame Size: {item.size || "Standard"}</p>
                            {item.variant?.variant_type === "colour" && Number.isFinite(Number(item.variant.stock)) && (
                              <p>{Number(item.variant.stock)} available for this colour</p>
                            )}
                          </>
                        )}
                      </div>

                      <p className="font-bold text-brand-navy mt-3">
                        ₹{formatPrice(item.price)}
                      </p>

                      <div className="flex items-center justify-between sm:justify-start gap-4 mt-3">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() => handleQuantityChange(index, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-9 h-9 text-brand-navy hover:bg-surface-soft disabled:opacity-40 transition"
                          >
                            −
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-brand-navy">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(index, item.quantity + 1)}
                            disabled={
                              ((isContactLens || item.variant_key) &&
                                Number(item.quantity) >= Number(item.variant?.stock || 0)) ||
                              (item.product_type === "accessory" &&
                                !item.variant_key &&
                                Number.isFinite(Number(item.stock)) &&
                                Number(item.quantity) >= Number(item.stock))
                            }
                            className="w-9 h-9 text-brand-navy hover:bg-surface-soft disabled:opacity-40 transition"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => handleRemove(index)}
                          className="text-sm text-danger hover:text-red-700 transition"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-xs text-text-secondary">Subtotal</p>
                      <p className="font-bold text-brand-navy mt-1">₹{formatPrice(subtotal)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <div className="bg-white border border-border rounded-2xl p-6 sticky top-6 shadow-card">
                <h2 className="text-xl font-bold text-brand-navy mb-5">Order Summary</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-text-body">
                    <span>Cart Items</span>
                    <span>{cart.length}</span>
                  </div>
                  <div className="flex justify-between text-text-body">
                    <span>Total Quantity</span>
                    <span>{totalQuantity}</span>
                  </div>
                  <div className="border-t border-border pt-4 flex justify-between font-bold text-lg text-brand-navy">
                    <span>Total</span>
                    <span>₹{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  onClick={handleWhatsAppOrder}
                  className="w-full mt-6 bg-brand-teal hover:bg-brand-blue text-white font-semibold py-3 rounded-full transition"
                >
                  Order on WhatsApp
                </button>

                <p className="text-xs text-text-secondary text-center mt-3">
                  Your selected products, quantities and order details will be shared through WhatsApp.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
