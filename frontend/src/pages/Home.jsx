
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import { ShoppingCart, Glasses } from "lucide-react";
import { getProducts } from "../services/productService";
import { Eye, Baby } from "lucide-react";
import ProductCard from "../components/common/ProductCard";

const categories = [
  {
    name: "Eyeglasses",
    icon: "◉",
    color: "from-cyan-400 to-blue-600",
    path: "/products?category=Eyeglasses",
  },
  {
    name: "Sunglasses",
    icon: "🕶",
    color: "from-teal-400 to-cyan-700",
    path: "/products?category=Sunglasses",
  },
  {
    name: "Power Glasses",
    icon: "◉",
    color: "from-violet-500 to-indigo-700",
    path: "/products?category=Power%20Glasses",
  },
  {
    name: "Kids",
    icon: "♧",
    color: "from-emerald-400 to-green-700",
    path: "/products?category=Kids",
  },
];

function CheckItem({ children, color = "bg-cyan-600" }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl bg-white/70
      backdrop-blur-sm px-3 py-3 shadow-sm">
      <span className={`${color} flex h-7 w-7 shrink-0 items-center
        justify-center rounded-full text-sm font-bold text-white`}>
        ✓
      </span>
      <span className="text-xs font-semibold text-[#102C52]">
        {children}
      </span>
    </div>
  );
}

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

  // Preserve PWA installation functionality
  useEffect(() => {
    const checkInstalled = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

      setIsInstalled(standalone);
    };

    checkInstalled();

    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch (error) {
      console.error("PWA installation error:", error);
    } finally {
      setDeferredPrompt(null);
    }
  };

  const featuredProducts = products
    .filter((product) => product.is_featured)
    .slice(0, 4);

  const latestProducts = [...products]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 8);

  return (
    <main className="min-h-screen bg-[#F2F9FF] pb-4">

      {/* HERO SECTION */}
      
<section className="px-3 pt-3">
  <div
    className="relative isolate mx-auto min-h-[255px] max-w-7xl
    overflow-hidden rounded-[24px] bg-gradient-to-br
    from-[#EAF8FF] via-[#D5F2FC] to-[#A9E7F4]
    shadow-sm md:min-h-[440px] md:rounded-[30px]"
  >
    {/* Background decoration */}
    <div className="absolute -right-16 -top-16 h-64 w-64
      rounded-full bg-[#35C4DF]/20 blur-2xl md:h-96 md:w-96" />

    <div className="absolute right-0 top-0 h-[65%] w-[48%]
      rounded-bl-[100%] bg-gradient-to-bl
      from-[#24BBD5]/35 to-transparent" />

    <div className="absolute bottom-0 right-0 h-20 w-full
      bg-gradient-to-t from-white/20 to-transparent" />

    {/* Hero content */}
    <div className="relative z-10 w-[65%] px-4 pt-7 pb-24
      sm:w-[60%] sm:px-6 sm:pt-9
      md:w-[58%] md:px-12 md:pt-14 md:pb-32">

      <p className="text-[8px] font-bold uppercase
        tracking-[2.5px] text-[#087E89]
        sm:text-[10px] md:text-sm md:tracking-[4px]">
        See the world differently
      </p>

      <h1 className="mt-3 text-[23px] font-extrabold
        leading-[1.08] tracking-tight text-[#102C52]
        sm:text-3xl md:mt-5 md:text-6xl">
        Find Your
        <span className="block text-[#078D9B]">
          Perfect Look.
        </span>
      </h1>

      <p className="mt-2 max-w-[320px] text-[9px]
        leading-[1.45] text-[#334B66]
        sm:text-xs md:mt-4 md:text-base md:leading-relaxed">
        Discover eyewear that brings together comfort,
        confidence and your personal style. Find the
        perfect frames for every moment.
      </p>

      
{/* Action buttons */}
<div className="mt-4 flex items-center gap-2.5 sm:mt-5 md:mt-7 md:gap-4">

  {/* Shop Collection */}
  <button
    onClick={() => navigate("/products")}
    className="flex min-w-[105px] flex-col items-center
      justify-center gap-1.5 rounded-[16px]
      bg-gradient-to-br from-[#13B8D5] via-[#078FC5]
      to-[#075BA9] px-4 py-2.5
      text-white shadow-[0_5px_12px_rgba(0,100,170,0.22)]
      transition-all duration-300 hover:-translate-y-1
      hover:shadow-lg sm:min-w-[125px] sm:py-3
      md:min-w-[160px] md:gap-2 md:rounded-[20px]
      md:py-4"
  >
    <ShoppingCart className="h-5 w-5 md:h-7 md:w-7" />

    <span className="whitespace-nowrap text-[9px]
      font-extrabold md:text-base">
      Shop Collection
    </span>
  </button>

  {/* Explore Sunglasses */}
  <button
    onClick={() =>
      navigate("/products?category=Sunglasses")
    }
    className="flex min-w-[105px] flex-col items-center
      justify-center gap-1.5 rounded-[16px]
      border border-[#078D9B]/60 bg-white/75
      px-4 py-2.5 text-[#102C52]
      shadow-[0_4px_12px_rgba(20,80,110,0.10)]
      backdrop-blur-md transition-all duration-300
      hover:-translate-y-1 hover:bg-white
      sm:min-w-[125px] sm:py-3
      md:min-w-[160px] md:gap-2 md:rounded-[20px]
      md:py-4"
  >
    <Glasses className="h-5 w-5 text-[#087E89]
      md:h-7 md:w-7" />

    <span className="text-center text-[9px]
      font-extrabold leading-tight md:text-base">
      Explore Sunglasses
      {/* <br className="md:hidden" />
      <span className="md:ml-3">Sunglasses</span> */}
    </span>
  </button>

</div>

    </div>

    {/* Glasses image */}
    <div className="pointer-events-none absolute right-0
      top-[65px] z-[5] flex w-[48%] items-center
      justify-center sm:top-[55px]
      md:right-3 md:top-10 md:w-[48%]">

      <img
        src="/hero-glasses.png"
        alt="Premium Visiglasses eyewear"
        className="h-auto w-full object-contain
          drop-shadow-[0_15px_15px_rgba(15,65,100,0.20)]
          md:max-h-[340px]"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
    </div>

    

    {/* Bottom benefits */}
    
{/* Bottom Benefits */}
<div className="absolute bottom-3 left-3 right-3
  z-20 grid grid-cols-3 gap-2
  md:bottom-5 md:left-10 md:right-10 md:gap-4">

  {[
    {
      icon: "teal",
      text: <>Everyday<br />comfort</>,
    },
    {
      icon: "purple",
      text: <>Modern<br />designs</>,
    },
    {
      icon: "green",
      text: <>Multiple<br />styles</>,
    },
  ].map((item, index) => (
    <div
      key={index}
      className="flex min-h-[52px] items-center
        justify-center gap-2 rounded-[13px]
        border border-white/80 bg-white/65
        px-2 py-2
        shadow-[0_4px_12px_rgba(40,100,130,0.09)]
        backdrop-blur-md
        sm:gap-2.5 md:min-h-[76px]
        md:gap-3 md:rounded-[18px] md:px-4"
    >
      {/* Colored check icon */}
      <span
        className={`flex h-[22px] w-[22px] shrink-0
          items-center justify-center rounded-full
          text-[12px] font-bold text-white
          md:h-10 md:w-10 md:text-lg
          ${
            item.icon === "teal"
              ? "bg-[#16AEBB]"
              : item.icon === "purple"
              ? "bg-[#7543C7]"
              : "bg-[#079D70]"
          }`}
      >
        ✓
      </span>

      {/* Benefit text */}
      <span className="text-[9px] font-extrabold
        leading-[1.2] text-[#243344]
        sm:text-[10px] md:text-sm">
        {item.text}
      </span>
    </div>
  ))}
</div>

  </div>
</section>



{/* FEATURED COLLECTIONS */}
<section className="px-3 pt-5 pb-3 md:pt-8 md:pb-5">
  <Container>

    {/* Heading */}
    <div className="mb-3 flex items-center justify-between md:mb-5">
      <h2 className="text-base font-extrabold tracking-tight
        text-[#102C52] md:text-2xl">
        Featured Collections
      </h2>

      <button
        onClick={() => navigate("/products")}
        className="flex items-center gap-1 text-[10px]
          font-bold text-[#078D9B] hover:text-[#075BA9]
          md:text-sm"
      >
        View All <span>→</span>
      </button>
    </div>

    {/* Category Cards */}
    <div className="grid grid-cols-4 gap-2.5 sm:gap-3 md:gap-5">
      {categories.map((category, index) => (
        <button
          key={category.name}
          onClick={() => navigate(category.path)}
          className={`flex h-[82px] flex-col
            items-center justify-center gap-2
            rounded-[14px] bg-gradient-to-br
            ${category.color} px-1.5 py-2
            text-white shadow-[0_5px_12px_rgba(25,75,120,0.18)]
            transition-all duration-300
            hover:-translate-y-1 hover:shadow-lg
            active:scale-95
            sm:h-[95px] sm:rounded-[16px]
            md:h-[150px] md:gap-4 md:rounded-[22px]`}
        >
          {/* Category Icon */}
          {index === 0 && (
            <Glasses className="h-6 w-6 md:h-11 md:w-11"
              strokeWidth={1.8} />
          )}

          {index === 1 && (
            <Glasses className="h-6 w-6 md:h-11 md:w-11"
              strokeWidth={1.8} />
          )}

          {index === 2 && (
            <Eye className="h-6 w-6 md:h-11 md:w-11"
              strokeWidth={1.8} />
          )}

          {index === 3 && (
            <Baby className="h-6 w-6 md:h-11 md:w-11"
              strokeWidth={1.8} />
          )}

          {/* Category Name */}
          <span className="text-center text-[8px]
            font-bold leading-tight sm:text-[10px]
            md:text-base">
            {category.name}
          </span>
        </button>
      ))}
    </div>

  </Container>
</section>

      {/* DAY 2: Featured collections and shop by style
          will be added here. */}

      {/* Featured products - existing API integration */}
      <section className="px-3 py-6">
        <Container>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#102C52]">
              Featured Products
            </h2>

            <button
              onClick={() => navigate("/products")}
              className="text-sm font-bold text-[#078D9B]"
            >
              View All →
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
      
{/* BENEFITS */}
<section className="py-14 bg-[#EAF7FC]">
  <Container>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">

      <div>
        <div className="text-3xl text-[#078D9B]">✦</div>
        <h3 className="font-bold text-[#102C52] mt-3">
          Curated Styles
        </h3>
        <p className="text-sm text-[#60758B] mt-2">
          Explore eyewear styles for different occasions.
        </p>
      </div>

      <div>
        <div className="text-3xl text-[#078D9B]">♡</div>
        <h3 className="font-bold text-[#102C52] mt-3">
          Comfort & Style
        </h3>
        <p className="text-sm text-[#60758B] mt-2">
          Find frames that fit your everyday look.
        </p>
      </div>

      <div>
        <div className="text-3xl text-[#078D9B]">☏</div>
        <h3 className="font-bold text-[#102C52] mt-3">
          Easy Ordering
        </h3>
        <p className="text-sm text-[#60758B] mt-2">
          Contact us directly through WhatsApp to order.
        </p>
      </div>

    </div>
  </Container>
</section>

      {/* PWA INSTALL */}
      {deferredPrompt && !isInstalled && (
        <div className="fixed bottom-24 left-1/2 z-[60]
          w-[92%] max-w-md -translate-x-1/2">
          <div className="flex items-center justify-between
            gap-3 rounded-2xl border border-blue-100
            bg-white p-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <img
                src="/icon-192.png"
                alt="Visiglasses"
                className="h-11 w-11 rounded-xl"
              />
              <div>
                <p className="font-bold text-[#102C52]">
                  Install Visiglasses
                </p>
                <p className="text-xs text-gray-500">
                  Shop directly from your home screen.
                </p>
              </div>
            </div>

            <button
              onClick={installApp}
              className="rounded-xl bg-[#078D9B] px-4
                py-2 font-bold text-white"
            >
              Install
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
