
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCart,
  removeFromCart,
  updateQuantity,
} from "../utils/cart";

const WHATSAPP_NUMBER = "918077799516";

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

export default function Cart() {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  const refreshCart = () => {
    setCart(getCart());
  };

  useEffect(() => {
    refreshCart();

    window.addEventListener("cartUpdated", refreshCart);
    window.addEventListener("storage", refreshCart);

    return () => {
      window.removeEventListener("cartUpdated", refreshCart);
      window.removeEventListener("storage", refreshCart);
    };
  }, []);

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const handleQuantityChange = (index, value) => {
    updateQuantity(index, Number(value));
    refreshCart();
  };

  const handleRemove = (index) => {
    removeFromCart(index);
    refreshCart();
  };

  const handleWhatsAppOrder = () => {
    if (cart.length === 0) return;

    let message = "Hello Visiglasses,\n\nI would like to order:\n\n";

    cart.forEach((item, index) => {
      message += `${index + 1}. ${item.name}
Brand: ${item.brand || "Not specified"}
Frame Colour: ${item.color || "Default"}
Frame Size: ${item.size || "Standard"}
Quantity: ${item.quantity}
Price: ₹${formatPrice(item.price)}
Subtotal: ₹${formatPrice(item.price * item.quantity)}
Product Link: ${window.location.origin}/product/${item.id}

`;
    });

    message += `Total Amount: ₹${formatPrice(total)}

Please confirm availability and ordering details.

Thank you.`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="min-h-screen bg-page py-8 pb-16">
      <div className="max-w-6xl mx-auto px-4 md:px-6">

        <button
          onClick={() => navigate(-1)}
          className="mb-6 text-sm text-text-secondary hover:text-brand-teal transition"
        >
          ← Continue Shopping
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-brand-navy">
              Your Shopping Cart
            </h1>
            <p className="text-text-secondary mt-1">
              {cart.length} different product{cart.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-border p-10 text-center shadow-card">
            <div className="text-5xl mb-4">🛍️</div>
            <h2 className="text-xl font-semibold text-brand-navy">
              Your cart is empty
            </h2>
            <p className="text-text-secondary mt-2">
              Discover eyewear that matches your style.
            </p>
            <button
              onClick={() => navigate("/products")}
              className="mt-6 bg-brand-teal hover:bg-brand-blue text-white px-8 py-3 rounded-full font-semibold transition"
            >
              Explore Eyewear
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">

            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, index) => (
                <div
                  key={`${item.id}-${item.size}-${item.color}-${index}`}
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
                      Visiglasses
                    </p>

                    <h2
                      onClick={() => navigate(`/product/${item.id}`)}
                      className="font-semibold text-lg text-brand-navy cursor-pointer hover:text-brand-teal mt-1 transition"
                    >
                      {item.name}
                    </h2>

                    <div className="text-sm text-text-secondary mt-2 space-y-1">
                      <p>Frame Colour: {item.color || "Default"}</p>
                      <p>Frame Size: {item.size || "Standard"}</p>
                    </div>

                    <p className="font-bold text-brand-navy mt-3">
                      ₹{formatPrice(item.price)}
                    </p>

                    <div className="flex items-center justify-between sm:justify-start gap-4 mt-3">
                      <div className="flex items-center border border-border rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            handleQuantityChange(index, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="w-9 h-9 text-brand-navy hover:bg-surface-soft disabled:opacity-40 transition"
                        >
                          −
                        </button>

                        <span className="w-10 text-center text-sm font-semibold text-brand-navy">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            handleQuantityChange(index, item.quantity + 1)
                          }
                          className="w-9 h-9 text-brand-navy hover:bg-surface-soft transition"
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
                    <p className="font-bold text-brand-navy mt-1">
                      ₹{formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white border border-border rounded-2xl p-6 sticky top-6 shadow-card">
                <h2 className="text-xl font-bold text-brand-navy mb-5">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-text-body">
                    <span>Products</span>
                    <span>{cart.length}</span>
                  </div>

                  <div className="flex justify-between text-text-body">
                    <span>Total Quantity</span>
                    <span>
                      {cart.reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0
                      )}
                    </span>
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
                  Your order details will be shared through WhatsApp.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
