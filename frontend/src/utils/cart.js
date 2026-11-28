
export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
};

// Save cart
const saveCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
  window.dispatchEvent(new Event("cartUpdated"));
};

// Add item to cart
export const addToCart = (item) => {
  const cart = getCart();

  // Match product + frame size + frame colour
  const existing = cart.find(
    (i) =>
      String(i.id) === String(item.id) &&
      (i.size || "Standard") === (item.size || "Standard") &&
      (i.color || "Default") === (item.color || "Default")
  );

  if (existing) {
    existing.quantity += Number(item.quantity || 1);
  } else {
    cart.push({
      ...item,
      quantity: Number(item.quantity || 1),
    });
  }

  saveCart(cart);
};

// Remove item
export const removeFromCart = (index) => {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
};

// Update quantity
export const updateQuantity = (index, quantity) => {
  const cart = getCart();

  if (!cart[index]) return;

  const safeQuantity = Math.max(1, Number(quantity) || 1);
  cart[index].quantity = safeQuantity;

  saveCart(cart);
};

// Clear cart
export const clearCart = () => {
  saveCart([]);
};
