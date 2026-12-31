
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getCart } from "../../utils/cart";

const navigation = [
  { label: "Home", path: "/", image: "/home.svg" },
  { label: "Eyeglasses", path: "/products?category=Eyeglasses", image: "/eyeglasses.svg" },
  { label: "Sunglasses", path: "/products?category=Sunglasses", image: "/sunglasses.svg" },
  { label: "Kids", path: "/products?category=Kids", image: "/kids.svg" },
  { label: "Accessories", path: "/accessories", image: "/accessories.svg" },
  { label: "Contact Lenses", path: "/contact-lenses", image: "/contact-lens.svg" },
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
    if (item.path === "/contact-lenses") {
      return location.pathname === "/contact-lenses";
    }

    if (item.path === "/accessories") {
      return location.pathname === "/accessories";
    }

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
      {/* MAIN NAVBAR */}
      <header className="sticky top-0 z-30
        border-b border-border
        bg-page/95 backdrop-blur-xl">

        <div className="max-w-7xl mx-auto px-4 md:px-8
          h-[56px] flex items-center justify-between">

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMenuOpen(true)}
            className="md:hidden text-2xl text-brand-navy
              transition-colors hover:text-brand-teal"
            aria-label="Open menu"
          >
            ☰
          </button>

          {/* LOGO */}
          <Link
            to="/"
            className="inline-flex items-center gap-2"
          >
            <img
              src="/logo.png"
              alt="Visiglasses"
              className="h-7 w-auto object-contain"
            />

            {/* <span className="text-2xl font-extrabold
              text-brand-navy">
              Visi<span className="text-brand-teal">glasses</span>
            </span> */}
            <span
              className="text-2xl font-extrabold text-brand-navy"
              style={{ fontFamily: "'Baloo 2', cursive" }}
            >
              Visi<span className="text-brand-teal">glasses</span>
            </span>

          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden md:flex items-center gap-7">
            {navigation.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                className={`text-sm font-semibold transition-colors ${
                  isActive(item)
                    ? "text-brand-teal"
                    : "text-text-body hover:text-brand-teal"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* CART */}
          <Link
            to="/cart"
            className="relative flex items-center gap-2
              text-brand-navy transition-colors
              hover:text-brand-teal"
            aria-label="Shopping cart"
          >
            <span className="text-2xl">🛒</span>

            <span className="hidden md:inline text-sm font-semibold">
              Cart
            </span>

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3
                min-w-5 h-5 px-1 rounded-full
                bg-brand-teal text-white text-xs
                font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

        </div>
      </header>

      {/* BLURRED BACKGROUND OVERLAY */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40
            bg-brand-navy/45 backdrop-blur-sm md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* MOBILE SLIDING SIDEBAR */}
      <aside
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`
          fixed top-0 left-0 h-full w-72 max-w-[85vw]
          bg-page text-text-primary shadow-2xl
          z-50 md:hidden overflow-y-auto
          transform transition-transform duration-500
          ease-[cubic-bezier(0.22,1,0.36,1)]
          ${menuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        aria-hidden={!menuOpen}
      >

        {/* SIDEBAR HEADER */}
        <div className="flex justify-between items-center
          p-5 border-b border-border">

          <Link to="/" className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Visiglasses"
              className="h-9 w-auto object-contain"
            />

            {/* <span className="text-xl font-extrabold text-brand-navy">
              Visi<span className="text-brand-teal">glasses</span>
            </span> */}
            <span
              className="text-xl font-extrabold text-brand-navy"
              style={{ fontFamily: "'Baloo 2', cursive" }}
            >
              Visi<span className="text-brand-teal">glasses</span>
            </span>


          </Link>

          <button
            onClick={() => setMenuOpen(false)}
            className="text-2xl text-text-body
              transition-colors hover:text-brand-teal"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* SIDEBAR LINKS */}
        <nav className="p-6 space-y-6 text-lg">

          {navigation.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3
                transition-colors ${
                  isActive(item)
                    ? "text-brand-teal font-bold"
                    : "text-text-body hover:text-brand-teal"
                }`}
            >
              <img src={item.image} alt="" className= "h-10 w-10 object-contain"/>
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="border-t border-border
            pt-5 space-y-5">

            <Link
              to="/about"
              onClick={() => setMenuOpen(false)}
              className="block text-text-body
                transition-colors hover:text-brand-teal"
            >
              About Us
            </Link>

            <Link
              to="/contact"
              onClick={() => setMenuOpen(false)}
              className="block text-text-body
                transition-colors hover:text-brand-teal"
            >
              Contact Us
            </Link>

            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              className="block text-brand-teal font-bold"
            >
              Shopping Cart ({cartCount})
            </Link>

          </div>
        </nav>
      </aside>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="fixed bottom-0 left-0 right-0 z-30
        md:hidden bg-white/95 backdrop-blur-xl
        border-t border-border
        shadow-[0_-4px_15px_rgba(16,44,82,0.08)]
        pb-[env(safe-area-inset-bottom)]">

        <div className="grid grid-cols-5 h-[68px]">

          {navigation.filter((item) => item.label !== "Accessories").map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center
                justify-center gap-1 transition-colors ${
                  isActive(item)
                    ? "text-brand-teal"
                    : "text-text-secondary hover:text-brand-teal"
                }`}
            >
              <img
                src={item.image}
                alt=""
                className="h-10 w-10 object-contain"
              />

              <span className="text-[10px] font-semibold
                text-center leading-tight">
                {item.label}
              </span>
            </Link>
          ))}

        </div>
      </nav>
    </>
  );
}
