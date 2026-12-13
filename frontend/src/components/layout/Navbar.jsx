
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getCart } from "../../utils/cart";

const navigation = [
  { label: "Home", path: "/", icon: "⌂" },
  { label: "Eyeglasses", path: "/products?category=Eyeglasses", icon: "◉" },
  { label: "Sunglasses", path: "/products?category=Sunglasses", icon: "☀" },
  { label: "Power Glasses", path: "/products?category=Power Glasses", icon: "◎" },
  { label: "Kids", path: "/products?category=Kids", icon: "♡" },
];

export default function Navbar() {
  const location = useLocation();

  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const touchStartX = useRef(0);

  useEffect(() => {
    const refreshCart = () => {
      setCartCount(
        getCart().reduce(
          (total, item) => total + Number(item.quantity || 0),
          0
        )
      );
    };

    refreshCart();

    window.addEventListener("cartUpdated", refreshCart);
    window.addEventListener("storage", refreshCart);

    return () => {
      window.removeEventListener("cartUpdated", refreshCart);
      window.removeEventListener("storage", refreshCart);
    };
  }, []);

  // Close menu whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Prevent background scrolling while sidebar is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (item) => {
    if (item.path === "/") {
      return location.pathname === "/";
    }

    if (item.path.includes("?category=")) {
      const category = new URLSearchParams(location.search).get("category");

      return (
        location.pathname === "/products" &&
        category === item.path.split("=")[1]
      );
    }

    return false;
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    const endX = event.changedTouches[0].clientX;

    if (touchStartX.current - endX > 80) {
      setMenuOpen(false);
    }
  };

  return (
    <>
      {/* Main Navbar */}
      <header className="sticky top-0 z-30 bg-[#FFFDF8]/90 backdrop-blur-md border-b border-[#F0E5D5]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-[72px] flex items-center justify-between">

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="md:hidden text-2xl text-gray-800"
            aria-label="Open menu"
          >
            ☰
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <a href="/" className="flex items-center">
              <img
                src="/logo.png"
                alt="Visiglasses"
                className="h-12 w-auto object-contain"
              />
            </a>

            <span className="text-xl md:text-2xl font-bold tracking-wide text-gray-900">
              Visi<span className="text-orange-500">glasses</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className={`text-sm font-medium transition ${
                  isActive(item)
                    ? "text-orange-600"
                    : "text-gray-700 hover:text-orange-600"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative flex items-center gap-2 text-gray-800 hover:text-orange-600"
            aria-label="Shopping cart"
          >
            <span className="text-2xl">🛒</span>

            <span className="hidden md:inline text-sm font-medium">
              Cart
            </span>

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 min-w-5 h-5 px-1 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Blurred Background Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* Mobile Sliding Sidebar */}
      <aside
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`
          fixed top-0 left-0 h-full w-72 max-w-[85vw]
          bg-[#FFFDF8] text-gray-800 shadow-2xl
          z-50 md:hidden overflow-y-auto
          transform transition-transform duration-500
          ease-[cubic-bezier(0.22,1,0.36,1)]
          ${menuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        aria-hidden={!menuOpen}
      >
        {/* Sidebar Header */}
        <div className="flex justify-between items-center p-5 border-b border-[#F0E5D5]">
          <span className="text-xl font-bold tracking-wide">
            Visi<span className="text-orange-500">glasses</span>
          </span>

          <button
            onClick={() => setMenuOpen(false)}
            className="text-2xl text-gray-700 hover:text-orange-500"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Sidebar Links */}
        <nav className="p-6 space-y-6 text-lg">
          {navigation.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 transition ${
                isActive(item)
                  ? "text-orange-600 font-semibold"
                  : "text-gray-700 hover:text-orange-500"
              }`}
            >
              {/* <span>{item.icon}</span> */}
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="border-t border-[#F0E5D5] pt-5 space-y-5">
            <Link
              to="/about"
              onClick={() => setMenuOpen(false)}
              className="block hover:text-orange-500"
            >
              About Us
            </Link>

            <Link
              to="/contact"
              onClick={() => setMenuOpen(false)}
              className="block hover:text-orange-500"
            >
              Contact Us
            </Link>

            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="block text-orange-600 font-semibold"
            >
              Shopping Cart ({cartCount})
            </Link>
          </div>
        </nav>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-white border-t border-gray-200 shadow-[0_-4px_15px_rgba(0,0,0,0.06)]">
        <div className="grid grid-cols-5 h-[68px]">
          {navigation.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center justify-center gap-1 ${
                isActive(item) ? "text-orange-600" : "text-gray-500"
              }`}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span className="text-[10px] font-medium text-center leading-tight">
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
