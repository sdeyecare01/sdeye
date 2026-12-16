export const getCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("cart"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// Save cart and notify every open cart view.
const saveCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
  window.dispatchEvent(new Event("cartUpdated"));
};

const isSameCartLine = (existing, item) => {
  if (String(existing.id) !== String(item.id)) return false;

  // Contact lens lines stay separate for OD/OS and every prescription variant.
  if (existing.product_type === "contact_lens" || item.product_type === "contact_lens") {
    return (
      existing.product_type === "contact_lens" &&
      item.product_type === "contact_lens" &&
      existing.eye === item.eye &&
      String(existing.variant_key || "") === String(item.variant_key || "")
    );
  }

  // Keep the existing eyewear/accessory option matching behaviour.
  return (
    (existing.size || "Standard") === (item.size || "Standard") &&
    (existing.color || "Default") === (item.color || "Default")
  );
};

const getStockLimit = (item, fallback = Infinity) => {
  if (item.product_type === "contact_lens") {
    const stock = Number(item.variant?.stock);
    return Number.isFinite(stock) ? Math.max(0, stock) : fallback;
  }

  if (item.product_type === "accessory") {
    const stock = Number(item.stock);
    return Number.isFinite(stock) ? Math.max(0, stock) : fallback;
  }

  // Eyewear quantity behaviour is intentionally unchanged.
  return Infinity;
};

// Add item to cart. New accessory entries carry their available stock.
export const addToCart = (item) => {
  const cart = getCart();
  const requestedQuantity = Math.max(1, Number(item.quantity || 1));
  const stockLimit = getStockLimit(item);

  if (stockLimit <= 0) return false;

  const existingIndex = cart.findIndex((current) => isSameCartLine(current, item));

  if (existingIndex >= 0) {
    const existing = cart[existingIndex];
    const requested = Number(existing.quantity || 0) + requestedQuantity;
    const effectiveStock = getStockLimit(item, getStockLimit(existing));
    existing.quantity = Math.max(
      1,
      Math.min(requested, effectiveStock)
    );
    // Refresh stock/category metadata when the product is added again.
    if (item.product_type === "accessory") {
      existing.stock = Number(item.stock);
      existing.category = item.category || existing.category || "";
      existing.accessory_category_id =
        item.accessory_category_id ?? existing.accessory_category_id ?? null;
    }
  } else {
    const newItem = { ...item, quantity: requestedQuantity };
    if (Number.isFinite(stockLimit)) {
      newItem.quantity = Math.min(newItem.quantity, stockLimit);
    }
    cart.push(newItem);
  }

  saveCart(cart);
  return true;
};

// Remove item.
export const removeFromCart = (index) => {
  const cart = getCart();
  if (index < 0 || index >= cart.length) return;
  cart.splice(index, 1);
  saveCart(cart);
};

// Update quantity with variant stock limits for contact lenses and product stock
// limits for accessories. Eyewear behaviour remains unchanged.
export const updateQuantity = (index, quantity) => {
  const cart = getCart();
  if (!cart[index]) return;

  let safeQuantity = Math.max(1, Number(quantity) || 1);
  const stockLimit = getStockLimit(cart[index]);
  if (Number.isFinite(stockLimit)) {
    safeQuantity = Math.min(safeQuantity, stockLimit);
  }

  cart[index].quantity = safeQuantity;
  saveCart(cart);
};

// Clear cart.
export const clearCart = () => {
  saveCart([]);
};
