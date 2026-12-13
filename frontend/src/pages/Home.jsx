import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import ProductCard from "../components/common/ProductCard";
import { getProducts } from "../services/productService";

const categories = [
  {
    name: "Eyeglasses",
    description: "Everyday styles",
    icon: "👓",
    path: "/products?category=Eyeglasses",
  },
  {
    name: "Sunglasses",
    description: "Style with protection",
    icon: "🕶️",
    path: "/products?category=Sunglasses",
  },
  {
    name: "Power Glasses",
    description: "Clear vision",
    icon: "👁️",
    path: "/products?category=Power Glasses",
  },
  {
    name: "Kids",
    description: "Little visionaries",
    icon: "🧒",
    path: "/products?category=Kids",
  },
];

export default function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        if (!cancelled) {
          setProducts(data || []);
        }
      } catch (err) {
        console.error("Home products error:", err);
        if (!cancelled) {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    // Detect whether the app is already installed
    const checkInstalled = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

      setIsInstalled(standalone);
    };

    checkInstalled();

    // Listen for browser installation prompt
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    // Listen for successful installation
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      console.log("Visiglasses app installed successfully");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);
  const featuredProducts = products
    .filter((product) => product.is_featured)
    .slice(0, 4);

  const latestProducts = [...products]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 8);

  const installApp = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();

      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === "accepted") {
        console.log("User accepted Visiglasses installation");
      } else {
        console.log("User dismissed Visiglasses installation");
      }
    } catch (error) {
      console.error("PWA installation error:", error);
    } finally {
      setDeferredPrompt(null);
    }
  };

  return (
    <main className="bg-[#FFFDF8]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F6EBDD]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-24">
          <div className="grid md:grid-cols-2 items-center gap-10">

            <div className="relative z-10">
              <p className="uppercase tracking-[4px] text-xs md:text-sm font-semibold text-orange-600">
                See the world differently
              </p>

              <h1 className="mt-5 text-4xl md:text-6xl font-bold leading-tight text-[#252525]">
                Find Your
                <span className="block text-orange-600">
                  Perfect Look.
                </span>
              </h1>

              <p className="mt-5 text-gray-600 text-base md:text-lg max-w-lg leading-relaxed">
                Discover eyewear that brings together comfort,
                confidence and your personal style. Find the
                perfect frames for every moment.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <button
                  onClick={() => navigate("/products")}
                  className="px-8 py-3.5 rounded-full bg-orange-500 text-white font-semibold hover:bg-orange-600 transition"
                >
                  Shop Collection
                </button>

                <button
                  onClick={() =>
                    navigate("/products?category=Sunglasses")
                  }
                  className="px-8 py-3.5 rounded-full border border-gray-800 text-gray-800 font-semibold hover:bg-gray-900 hover:text-white transition"
                >
                  Explore Sunglasses
                </button>
              </div>

              <div className="flex flex-wrap gap-6 mt-10 text-sm text-gray-600">
                <span>✓ Everyday comfort</span>
                <span>✓ Modern designs</span>
                <span>✓ Multiple styles</span>
              </div>
            </div>

            {/* Decorative eyewear visual */}
            <div className="relative flex items-center justify-center min-h-[280px] md:min-h-[430px]">
              <div className="absolute w-64 h-64 md:w-96 md:h-96 rounded-full bg-orange-200/70" />
              <div className="absolute w-52 h-52 md:w-80 md:h-80 rounded-full border border-orange-300" />

              <div className="relative z-10 text-center">
                <div className="text-[120px] md:text-[190px] leading-none drop-shadow-xl">
                  🕶️
                </div>
                <div className="mt-4 inline-block bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 shadow-sm">
                  <p className="text-sm font-bold tracking-widest text-gray-800">
                    Visiglasses COLLECTION
                  </p>
                </div>
              </div>

              <div className="absolute top-8 right-4 md:right-12 bg-white rounded-2xl shadow-lg px-4 py-3">
                <p className="text-xs text-gray-500">Your style</p>
                <p className="font-bold text-gray-900">Your vision.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-14 md:py-20">
        <Container>
          <div className="text-center mb-9">
            <p className="text-orange-600 uppercase tracking-[3px] text-xs font-semibold">
              Explore our collection
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
              Shop by Category
            </h2>
            <p className="text-gray-500 mt-2 text-sm">
              Find the right eyewear for your needs.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => navigate(category.path)}
                className="group bg-white border border-[#F0E5D5] rounded-2xl p-5 md:p-7 text-center hover:shadow-lg hover:-translate-y-1 transition"
              >
                <div className="w-20 h-20 md:w-24 md:h-24 mx-auto rounded-full bg-[#F8EEE1] flex items-center justify-center text-4xl md:text-5xl group-hover:bg-orange-100 transition">
                  {category.icon}
                </div>

                <h3 className="font-bold text-gray-900 mt-4">
                  {category.name}
                </h3>

                <p className="text-xs md:text-sm text-gray-500 mt-1">
                  {category.description}
                </p>

                <span className="inline-block text-orange-600 text-sm font-semibold mt-3">
                  Explore →
                </span>
              </button>
            ))}
          </div>
        </Container>
      </section>

      {/* FEATURED COLLECTION */}
      <section className="py-14 bg-[#F7F0E7]">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-orange-600 uppercase tracking-[3px] text-xs font-semibold">
                Handpicked for you
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
                Featured Collection
              </h2>
            </div>

            <button
              onClick={() => navigate("/products")}
              className="text-orange-600 font-semibold text-sm hover:underline"
            >
              View All Products →
            </button>
          </div>

          {loading ? (
            <p className="text-center py-10 text-gray-500">
              Loading featured products...
            </p>
          ) : error ? (
            <p className="text-center py-10 text-red-500">
              {error}
            </p>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center">
              <p className="text-gray-700 font-medium">
                Our featured collection is being updated.
              </p>
              <p className="text-gray-500 text-sm mt-2">
                Explore our complete eyewear catalogue.
              </p>
              <button
                onClick={() => navigate("/products")}
                className="mt-4 text-orange-600 font-semibold"
              >
                Browse Products →
              </button>
            </div>
          )}
        </Container>
      </section>

      {/* PROMOTIONAL BANNER */}
      <section className="py-14 md:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-[#292929] text-white px-7 py-12 md:px-14 md:py-16">
            <div className="absolute -right-16 -top-24 w-72 h-72 rounded-full border-[35px] border-orange-500/20" />
            <div className="absolute -right-8 -bottom-32 w-72 h-72 rounded-full border-[35px] border-orange-500/20" />

            <div className="relative z-10 max-w-xl">
              <p className="text-orange-400 uppercase tracking-[3px] text-xs font-semibold">
                The Visiglasses edit
              </p>

              <h2 className="text-3xl md:text-5xl font-bold mt-4 leading-tight">
                A Frame for
                <span className="text-orange-400"> Every You.</span>
              </h2>

              <p className="text-gray-300 mt-4 leading-relaxed">
                From timeless everyday frames to bold sunglasses,
                discover styles that make every look your own.
              </p>

              <button
                onClick={() => navigate("/products")}
                className="mt-7 bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-full font-semibold transition"
              >
                Discover More
              </button>
            </div>
          </div>
        </Container>
      </section>

      {/* LATEST ARRIVALS */}
      <section className="py-14 bg-white">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-orange-600 uppercase tracking-[3px] text-xs font-semibold">
                Fresh styles
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
                New Arrivals
              </h2>
            </div>

            <button
              onClick={() => navigate("/products")}
              className="text-orange-600 font-semibold text-sm hover:underline"
            >
              Shop All →
            </button>
          </div>

          {loading ? (
            <p className="text-center py-10 text-gray-500">
              Loading latest products...
            </p>
          ) : latestProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {latestProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center py-10 text-gray-500">
              No products available yet.
            </p>
          )}
        </Container>
      </section>

      {/* BENEFITS */}
      <section className="py-14 bg-[#FFF8EF]">
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl">✦</div>
              <h3 className="font-bold text-gray-900 mt-3">
                Curated Styles
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Explore eyewear styles for different occasions.
              </p>
            </div>

            <div>
              <div className="text-3xl">♡</div>
              <h3 className="font-bold text-gray-900 mt-3">
                Comfort & Style
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Find frames that fit your everyday look.
              </p>
            </div>

            <div>
              <div className="text-3xl">☏</div>
              <h3 className="font-bold text-gray-900 mt-3">
                Easy Ordering
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Contact us directly through WhatsApp to order.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* PWA INSTALL BANNER */}
      {deferredPrompt && !isInstalled && (
        <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] w-[92%] max-w-md">
          <div className="flex items-center justify-between gap-3 bg-white shadow-2xl rounded-2xl px-4 py-3 border border-orange-100">

            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/icon-192.png"
                alt="Visiglasses"
                className="w-12 h-12 rounded-xl object-cover"
              />

              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900">
                  Install Visiglasses
                </p>
                <p className="text-xs text-gray-500">
                  Add to your home screen for easy shopping.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={installApp}
              className="shrink-0 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              Install
            </button>
          </div>
        </div>
      )}

    </main>
  );
}
