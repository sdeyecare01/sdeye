
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import {
  ShoppingCart,
  Glasses,
  Sparkles,
  Heart,
  MessageCircle
} from "lucide-react";
import { getProducts, getAccessoryCategories } from "../services/productService";
import { Eye, Baby } from "lucide-react";
import ProductCard from "../components/common/ProductCard";
import OfferCarousel from "../components/common/OfferCarousel";
import API from "../services/api";


const categories = [
  {
    name: "Eyeglasses",
    image: "/eyeglasses.png",
    color: "from-[#13B9D5] to-[#0876B9]",
    path: "/products?category=Eyeglasses",
  },
  {
    name: "Sunglasses",
    image: "/sunglasses.png",
    color: "from-[#078D9B] to-[#13B9D5]",
    path: "/products?category=Sunglasses",
  },
  {
    name: "Contact Lens",
    image: "/contact-lens.png",
    color: "from-[#3979C9] to-[#075BA9]",
    path: "/contact-lenses",
  },
  {
    name: "Kids",
    image: "/kids.png",
    color: "from-[#18B98D] to-[#008765]",
    path: "/products?category=Kids",
  },
];
const accessoryIcons = {
  "Cleaning Sprays": "/cleaning-sprays.png",
  "Solutions": "/solutions.png",
  "Accessories": "/accessoriess.png",
};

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

  const [heroVideoUrl, setHeroVideoUrl] = useState("");
  const [products, setProducts] = useState([]);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showShopPopup, setShowShopPopup] = useState(false);
  const [popupStep, setPopupStep] = useState("gender");
  const [selectedType, setSelectedType] = useState("");
  const [selectedGender, setSelectedGender] = useState("");

  useEffect(() => {
    let cancelled = false;
    API.get("/site-settings/hero-video")
      .then(({ data }) => {
        if (!cancelled) setHeroVideoUrl(data?.hero_video_url || "");
      })
      .catch((err) => console.error("Hero video loading error:", err));
    return () => { cancelled = true; };
  }, []);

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
    let cancelled = false;

    const loadAccessoryCategories = async () => {
      try {
        const data = await getAccessoryCategories();
        if (!cancelled) setAccessoryCategories(data);
      } catch (err) {
        console.error("Accessory categories loading error:", err);
        if (!cancelled) setAccessoryCategories([]);
      }
    };

    loadAccessoryCategories();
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
    .slice(0, 6);

  const latestProducts = [...products]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 8);

  const openShopPopup = (type) => {
    setSelectedType(type);
    setSelectedGender("");
    setPopupStep("gender");
    setShowShopPopup(true);
  };

  const selectGender = (gender) => {
    setSelectedGender(gender);
    setPopupStep("material");
  };

  const selectMaterial = (material) => {
    const params = new URLSearchParams({
      category: selectedType,
      gender: selectedGender,
      frame_material: material,
    });

    setShowShopPopup(false);
    navigate(`/products?${params.toString()}`);
  };

  // View All: category + gender only
  const viewAll = () => {
    const params = new URLSearchParams({
      category: selectedType,
      gender: selectedGender,
    });

    setShowShopPopup(false);
    navigate(`/products?${params.toString()}`);
  };

  const closeShopPopup = () => {
    setShowShopPopup(false);
    setSelectedType("");
    setSelectedGender("");
    setPopupStep("gender");
  };

  return (
    <main className="min-h-screen bg-[#F2F9FF] pb-4">

      {/* HERO SECTION */}

{/* <section className="px-3 pt-3"> */}
<section>  
  <div
    className="relative isolate mx-auto min-h-[255px] max-w-7xl
    overflow-hidden  bg-[#D5F2FC]
    shadow-sm md:min-h-[440px] md:rounded-[30px]"
  >
  {/* <div
    className="relative isolate mx-auto min-h-[255px] max-w-7xl
    overflow-hidden rounded-[24px] bg-[#D5F2FC]
    shadow-sm md:min-h-[440px] md:rounded-[30px]"
  >     */}

    {/* Background Video */}
    <video
      key={heroVideoUrl || "default-hero-video"}
      src={heroVideoUrl || "/hero.mp4"}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      className="absolute inset-0 z-0 h-full w-full
        object-cover"
      onError={(event) => {
        if (heroVideoUrl && event.currentTarget.src !== `${window.location.origin}/hero.mp4`) {
          event.currentTarget.src = "/hero.mp4";
          event.currentTarget.load();
        }
      }}
    />

    {/* Video Overlay for Text Readability */}
    <div className="absolute inset-0 z-[1]
      bg-gradient-to-r from-[#EAF8FF]/90
      via-[#D5F2FC]/45 to-transparent"
    />

    {/* Background Decoration */}
    <div className="absolute -right-16 -top-16 z-[2]
      h-64 w-64 rounded-full bg-[#35C4DF]/20
      blur-2xl md:h-96 md:w-96"
    />

    <div className="absolute right-0 top-0 z-[2]
      h-[65%] w-[48%] rounded-bl-[100%]
      bg-gradient-to-bl from-[#24BBD5]/20 to-transparent"
    />

    <div className="absolute bottom-0 right-0 z-[2]
      h-20 w-full bg-gradient-to-t
      from-white/20 to-transparent"
    />

    {/* Hero Content */}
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

      {/* Action Buttons */}
      <div className="mt-4 flex items-center gap-2.5
        sm:mt-5 md:mt-7 md:gap-4">

        {/* Shop Collection */}
        <button
          onClick={() => navigate("/products")}
          className="flex min-w-[105px] flex-col items-center
            justify-center gap-1.5 rounded-[16px]
            bg-gradient-to-br from-[#13B8D5] via-[#078FC5]
            to-[#075BA9] px-4 py-2.5 text-white
            shadow-[0_5px_12px_rgba(0,100,170,0.22)]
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
          </span>
        </button>

      </div>
    </div>

    {/* Glasses Image */}
    {/* <div className="pointer-events-none absolute right-0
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
    </div> */}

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
            backdrop-blur-md sm:gap-2.5
            md:min-h-[76px] md:gap-3
            md:rounded-[18px] md:px-4"
        >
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


      {/* DYNAMIC OFFER BANNERS */}
      <OfferCarousel />

      {/* FEATURED COLLECTIONS */}
      <section className=" py-6 md:py-10">
        <Container>

          {/* Section Heading */}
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

          {/* Collection Banners */}
          <div className="grid grid-cols-2 gap-3 md:gap-5">

            {/* TRENDY SUNGLASSES */}
            <button
              onClick={() => openShopPopup("Sunglasses")}
              className="group relative aspect-[1.78/1] w-full
                overflow-hidden rounded-xl text-left
                shadow-md transition-all duration-300
                hover:-translate-y-1 hover:shadow-xl
                md:rounded-2xl"
            >
              {/* Background Image */}
              <img
                src="/sunglasses-bg.png"
                alt=""
                className="absolute inset-0 h-full w-full
                  object-cover transition-transform duration-500
                  group-hover:scale-105"
              />

              {/* Text Contrast Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r
                from-[#003C58]/65 via-[#003C58]/15 to-transparent" />

              {/* Content */}
              <div className="absolute inset-0 z-10 flex
                flex-col items-start justify-between
                p-2.5 sm:p-3 md:p-5">

                <h3 className="max-w-[90%] text-[10px]
                  font-extrabold leading-tight text-white
                  sm:text-xs md:text-xl">
                  Trendy<br />Sunglasses
                </h3>

                <span className="inline-flex items-center gap-1
                  rounded-full bg-white px-2 py-1
                  text-[8px] font-extrabold text-[#102C52]
                  shadow-sm transition group-hover:bg-[#DDF7FF]
                  sm:px-3 sm:text-[10px] md:px-4 md:py-2
                  md:text-xs">
                  Shop Now <span>→</span>
                </span>
              </div>
            </button>

            {/* STYLISH EYEGLASSES */}
            <button
              onClick={() => openShopPopup("Eyeglasses")}
              className="group relative aspect-[1.78/1] w-full
                overflow-hidden rounded-xl text-left
                shadow-md transition-all duration-300
                hover:-translate-y-1 hover:shadow-xl
                md:rounded-2xl"
            >
              {/* Background Image */}
              <img
                src="/eyeglasses-bg.png"
                alt=""
                className="absolute inset-0 h-full w-full
                  object-cover transition-transform duration-500
                  group-hover:scale-105"
              />

              {/* Text Contrast Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r
                from-[#062C50]/70 via-[#062C50]/20 to-transparent" />

              {/* Content */}
              <div className="absolute inset-0 z-10 flex
                flex-col items-start justify-between
                p-2.5 sm:p-3 md:p-5">

                <h3 className="max-w-[90%] text-[10px]
                  font-extrabold leading-tight text-white
                  sm:text-xs md:text-xl">
                  Stylish<br />Eyeglasses
                </h3>

                <span className="inline-flex items-center gap-1
                  rounded-full bg-white px-2 py-1
                  text-[8px] font-extrabold text-[#102C52]
                  shadow-sm transition group-hover:bg-[#DDF7FF]
                  sm:px-3 sm:text-[10px] md:px-4 md:py-2
                  md:text-xs">
                  Shop Now <span>→</span>
                </span>
              </div>
            </button>

          </div>
        </Container>
      </section>

      {/* SHOPPING BOTTOM SHEET */}
      {showShopPopup && (
        <div
          className="fixed inset-0 z-[100] flex items-end
            justify-center bg-[#07172B]/55 backdrop-blur-[2px]"
          onClick={closeShopPopup}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-popup-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden
              rounded-t-[25px] bg-white shadow-2xl
              animate-[slideUp_0.3s_ease-out]"
          >

            {/* Popup Header */}
            <div className="flex items-center justify-between
              border-b border-border px-5 py-4">

              <div>
                <p className="text-[10px] font-bold uppercase
                  tracking-widest text-[#078D9B]">
                  Visiglasses Collection
                </p>

                <h3
                  id="shop-popup-title"
                  className="mt-1 text-base font-extrabold
                    text-[#102C52]"
                >
                  {popupStep === "gender"
                    ? `${selectedType} for`
                    : `${selectedGender}'s ${selectedType}`}
                </h3>
              </div>

              <button
                onClick={closeShopPopup}
                aria-label="Close shopping navigation"
                className="flex h-9 w-9 items-center
                  justify-center rounded-full bg-surface-muted
                  text-xl text-text-body hover:bg-surface-soft"
              >
                ×
              </button>
            </div>

            {/* STEP 1: GENDER */}
            {popupStep === "gender" && (
              <div className="p-5">

                <p className="mb-4 text-xs text-text-secondary">
                  Select your preferred collection.
                </p>

                <div className="grid grid-cols-3 gap-3">

                {[
                  { name: "Men", image: "/men.png" },
                  { name: "Women", image: "/women.png" },
                  { name: "Kids", image: "/kid.png" },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => selectGender(item.name)}
                    className="flex min-h-[115px] flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-page transition hover:border-brand-teal hover:bg-surface-soft"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-14 object-contain"
                    />

                    <span className="text-sm font-bold text-[#102C52]">
                      {item.name}
                    </span>
                  </button>
                ))}

                </div>
              </div>
            )}

            {/* STEP 2: MATERIAL */}

            {/* STEP 2: MATERIAL */}
            {popupStep === "material" && (
              <div className="p-5">

                <button
                  onClick={() => setPopupStep("gender")}
                  className="mb-4 text-xs font-bold text-brand-teal"
                >
                  ← Back to Gender
                </button>

                <p className="mb-4 text-xs text-text-secondary">
                  Choose your preferred frame material.
                </p>

                {/* MATERIAL OPTIONS */}
                <div className="grid grid-cols-2 gap-3">

                  {[
                    {
                      name: "Fiber",
                      description: "Lightweight everyday frames",
                      icon: "◉",
                    },
                    {
                      name: "Metal",
                      description: "Sleek and elegant frames",
                      icon: "◇",
                    },
                  ].map((item) => (
                    <button
                      key={item.name}
                      onClick={() => selectMaterial(item.name)}
                      className="flex min-h-[115px] flex-col
                        items-center justify-center gap-2
                        rounded-2xl border border-border
                        bg-page p-3 transition
                        hover:border-brand-teal
                        hover:bg-surface-soft
                        hover:shadow-md"
                    >
                      <span className="text-3xl text-brand-teal">
                        {item.icon}
                      </span>

                      <span className="text-sm font-extrabold text-[#102C52]">
                        {item.name}
                      </span>

                      <span className="text-center text-[10px] text-text-secondary">
                        {item.description}
                      </span>
                    </button>
                  ))}

                </div>

                {/* DIVIDER */}
                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[10px] font-semibold text-text-secondary">
                    OR
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                {/* VIEW ALL */}
                <button
                  onClick={viewAll}
                  className="w-full rounded-xl border
                    border-border bg-page
                    py-4 text-sm font-extrabold
                    text-[#102C52] transition
                    hover:border-brand-teal
                    hover:bg-surface-soft"
                >
                  View All Collection →
                </button>

              </div>
            )}

            {/* Bottom spacing */}
            <div className="h-[env(safe-area-inset-bottom)] bg-white" />

          </div>
        </div>
      )}
      {/* CONTACT LENSES */}

<section className="px-3 pb-6 pt-2 md:pb-9">
  <Container>
    <div className="mb-3 flex items-end justify-between md:mb-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#078D9B] md:text-xs">
          Clear vision, more choices
        </p>
        <h2 className="mt-1 text-base font-extrabold tracking-tight text-[#102C52] md:text-2xl">
          Contact Lenses
        </h2>
      </div>

      <button
        onClick={() => navigate("/contact-lenses")}
        className="text-xs font-bold text-[#078D9B] transition hover:text-[#102C52] md:text-sm"
      >
        Explore All →
      </button>
    </div>

    <div className="grid grid-cols-2 gap-3 md:gap-5">

      {/* Power Lenses */}
      <button
        onClick={() => navigate("/contact-lenses")}
        className="group relative flex min-h-[132px] items-center justify-between overflow-hidden rounded-2xl border border-[#D6EDF5] bg-cover bg-center bg-no-repeat p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md md:min-h-[180px] md:p-6"
        style={{
          backgroundImage: "url('/power-lenses-bg.png')"
        }}
      >
        <span className="relative z-10 max-w-[68%]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#078D9B] md:text-xs">
            For your prescription
          </span>
          <span className="mt-1 block text-sm font-extrabold text-[#102C52] md:text-xl">
            Power Lenses
          </span>
          <span className="mt-2 block text-xs font-semibold text-[#087E89] transition-transform group-hover:translate-x-1 md:text-sm">
            Explore →
          </span>
        </span>
      </button>

      {/* Colour Lenses */}
      <button
        onClick={() => navigate("/contact-lenses")}
        className="group relative flex min-h-[132px] items-center justify-between overflow-hidden rounded-2xl border border-[#D6EDF5] bg-cover bg-center bg-no-repeat p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md md:min-h-[180px] md:p-6"
        style={{
          backgroundImage: "url('colour-lenses-bg.png')"
        }}
      >
        <span className="relative z-10 max-w-[68%]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#078D9B] md:text-xs">
            Add a touch of colour
          </span>
          <span className="mt-1 block text-sm font-extrabold text-[#102C52] md:text-xl">
            Colour Lenses
          </span>
          <span className="mt-2 block text-xs font-semibold text-[#087E89] transition-transform group-hover:translate-x-1 md:text-sm">
            Explore →
          </span>
        </span>
      </button>

    </div>
  </Container>
</section>

      {/* DYNAMIC ACCESSORY CATEGORIES */}
      {accessoryCategories.length > 0 && (
        <section className="px-3 pb-5 pt-2 md:pb-8">
          <Container>
            <div className="mb-3 flex items-center justify-between md:mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#078D9B] md:text-xs">
                  More essentials
                </p>
                <h2 className="mt-1 text-base font-extrabold tracking-tight text-[#102C52] md:text-2xl">
                  Accessories
                </h2>
              </div>
              <button
                onClick={() => navigate("/accessories")}
                className="text-xs font-bold text-[#078D9B] transition hover:text-[#102C52] md:text-sm"
              >
                View All →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {accessoryCategories.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() =>
                    navigate(
                      `/products?product_type=accessory&accessory_category_id=${item.id}`
                    )
                  }
                  className="group flex min-h-[104px] items-center justify-between gap-3 rounded-2xl border border-[#D9EDF4] bg-white px-4 py-4 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#13B9D5] hover:shadow-md md:min-h-[130px] md:px-5"
                >
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#078D9B]">
                      Accessory
                    </span>
                    <span className="mt-1 block break-words text-[11px] font-extrabold text-[#102C52] md:text-base">
                      {item.name}
                    </span>
                    <span className="mt-2 block text-xs font-semibold text-[#078D9B]">
                      Explore →
                    </span>
                  </span>
                  {/* <span className="flex h-22 w-22 shrink-0 items-center
                    justify-center rounded-full bg-[#E8F8FC] p-2
                    transition group-hover:scale-110 md:h-14 md:w-14">

                    <img
                      src={accessoryIcons[item.name] || "/accessoriess.png"}
                      alt={item.name}
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        e.currentTarget.src = "/accessoriess.png";
                      }}
                    />

                  </span> */}

                  <img
                      src={accessoryIcons[item.name] || "/accessoriess.png"}
                      alt={item.name}
                      className="flex h-20 w-20 shrink-0 items-center
                    justify-center md:h-20 md:w-20"
                      onError={(e) => {
                        e.currentTarget.src = "/accessoriess.png";
                      }}
                    />
                </button>
              ))}
            </div>
          </Container>
        </section>
      )}


      {/* SHOP BY CATEGORY */}
      {/* <section className="px-3 py-5 md:py-8">
        <Container>
          <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-5">

            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => navigate(category.path)}
                className={`group flex aspect-[1.14/1] w-full
                  flex-col items-center justify-center
                  gap-1.5 overflow-hidden rounded-[13px]
                  bg-gradient-to-br ${category.color}
                  px-1 py-2 text-white
                  shadow-[0_4px_12px_rgba(25,75,120,0.18)]
                  transition-all duration-300
                  hover:-translate-y-1 hover:shadow-lg
                  active:scale-95
                  sm:rounded-[15px]
                  md:gap-2.5 md:rounded-[20px]`}
              >

               
                <img
                  src={category.image}
                  alt=""
                  aria-hidden="true"
                  className="h-24 w-24 object-contain
                    brightness-0 invert
                    transition-transform duration-300
                    group-hover:scale-110
                    sm:h-36 sm:w-36
                    md:h-36 md:w-36"
                />

        
                <span className="whitespace-nowrap text-center
                  text-[12px] font-bold leading-tight
                  tracking-tight text-white
                  sm:text-[10px]
                  md:text-sm">
                  {category.name}
                </span>

              </button>
            ))}

          </div>
        </Container>
      </section> */}


      {/* DAY 2: Featured collections and shop by style
          will be added here. */}

      {/* Featured products - existing API integration */}
      <section className="px-3 py-6">
        <Container>

          <div className="mb-3 flex items-center justify-between md:mb-5">
            <h2 className="text-base font-extrabold tracking-tight
              text-[#102C52] md:text-2xl">
              Featured Products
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

          {loading ? (
            <p className="text-center py-10 text-text-secondary">
              Loading featured products...
            </p>
          ) : error ? (
            <p className="text-center py-10 text-danger">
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
              <p className="text-text-body font-medium">
                Our featured collection is being updated.
              </p>
              <p className="text-text-secondary text-sm mt-2">
                Explore our complete eyewear catalogue.
              </p>
              <button
                onClick={() => navigate("/products")}
                className="mt-4 text-brand-teal font-semibold"
              >
                Browse Products →
              </button>
            </div>
          )}


<div className="mt-3 flex w-full justify-center">
  <button
    type="button"
    onClick={() => navigate("/products")}
    className="inline-flex rounded-full bg-brand-teal
      px-9 py-3 text-s font-bold text-white
      shadow-sm transition-all hover:shadow-md
      hover:scale-105"
  >
    View All
  </button>
</div>

        </Container>
      </section>

      {/* BENEFITS */}
      {/* <section className="py-14 bg-surface-muted">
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
      </section> */}

{/* WHY CHOOSE VISIGLASSES */}
<section className="relative overflow-hidden bg-gradient-to-b
  from-[#F2F9FF] via-[#EAF8FF] to-[#F2F9FF]
  px-3 py-10 sm:px-5 md:py-14">

  <Container>

    {/* SECTION HEADING */}
    <div className="mb-7 text-center md:mb-9">

      <p className="text-[10px] font-extrabold uppercase
        tracking-[0.22em] text-[#078D9B] sm:text-xs">
        The Visiglasses Experience
      </p>

      <h2 className="mt-2 text-xl font-extrabold
        tracking-tight text-[#102C52]
        sm:text-2xl md:text-3xl">
        More Than Just Eyewear
      </h2>

      <p className="mx-auto mt-2 max-w-md text-xs
        leading-relaxed text-[#60758B] sm:text-sm">
        Discover the perfect combination of style,
        comfort and effortless shopping.
      </p>

    </div>

    {/* BENEFIT CARDS */}
    <div className="grid grid-cols-1 gap-3
      sm:grid-cols-3 sm:gap-4 md:gap-5">

      {/* CARD 1 */}
      <div className="group flex items-center gap-4
        rounded-2xl border border-[#D9EDF5]
        bg-white/85 p-4 shadow-[0_4px_15px_rgba(16,44,82,0.04)]
        transition-all duration-300
        hover:-translate-y-1 hover:border-[#13B9D5]
        hover:shadow-[0_8px_22px_rgba(16,44,82,0.09)]
        sm:flex-col sm:gap-3 sm:p-5 sm:text-center
        md:p-6">

        <div className="flex h-12 w-12 shrink-0
          items-center justify-center rounded-2xl
          bg-[#E5F8FC] text-[#078D9B]
          transition-transform duration-300
          group-hover:scale-110 sm:h-14 sm:w-14">

          <Sparkles className="h-6 w-6" />

        </div>

        <div>
          <h3 className="text-sm font-extrabold
            text-[#102C52] md:text-base">
            Curated Styles
          </h3>

          <p className="mt-1 text-[11px] leading-relaxed
            text-[#60758B] sm:text-xs">
            Explore eyewear styles for every occasion
            and express your unique personality.
          </p>
        </div>

      </div>

      {/* CARD 2 */}
      <div className="group flex items-center gap-4
        rounded-2xl border border-[#D9EDF5]
        bg-white/85 p-4 shadow-[0_4px_15px_rgba(16,44,82,0.04)]
        transition-all duration-300
        hover:-translate-y-1 hover:border-[#13B9D5]
        hover:shadow-[0_8px_22px_rgba(16,44,82,0.09)]
        sm:flex-col sm:gap-3 sm:p-5 sm:text-center
        md:p-6">

        <div className="flex h-12 w-12 shrink-0
          items-center justify-center rounded-2xl
          bg-[#E5F8FC] text-[#078D9B]
          transition-transform duration-300
          group-hover:scale-110 sm:h-14 sm:w-14">

          <Heart className="h-6 w-6" />

        </div>

        <div>
          <h3 className="text-sm font-extrabold
            text-[#102C52] md:text-base">
            Comfort Meets Style
          </h3>

          <p className="mt-1 text-[11px] leading-relaxed
            text-[#60758B] sm:text-xs">
            Find frames designed to complement
            your everyday look and comfort.
          </p>
        </div>

      </div>

      {/* CARD 3 */}
      <div className="group flex items-center gap-4
        rounded-2xl border border-[#D9EDF5]
        bg-white/85 p-4 shadow-[0_4px_15px_rgba(16,44,82,0.04)]
        transition-all duration-300
        hover:-translate-y-1 hover:border-[#13B9D5]
        hover:shadow-[0_8px_22px_rgba(16,44,82,0.09)]
        sm:flex-col sm:gap-3 sm:p-5 sm:text-center
        md:p-6">

        <div className="flex h-12 w-12 shrink-0
          items-center justify-center rounded-2xl
          bg-[#E5F8FC] text-[#078D9B]
          transition-transform duration-300
          group-hover:scale-110 sm:h-14 sm:w-14">

          <MessageCircle className="h-6 w-6" />

        </div>

        <div>
          <h3 className="text-sm font-extrabold
            text-[#102C52] md:text-base">
            Easy Ordering
          </h3>

          <p className="mt-1 text-[11px] leading-relaxed
            text-[#60758B] sm:text-xs">
            Connect with us directly through WhatsApp
            for a simple ordering experience.
          </p>
        </div>

      </div>

    </div>

  </Container>
</section>

{/* GOOGLE REVIEW SECTION */}
<section className="relative overflow-hidden bg-gradient-to-br
  from-[#F2F9FF] via-[#EAF8FF] to-[#DDF5FC]
  px-4 py-10 sm:py-12 md:py-16">

  <div className="relative mx-auto flex max-w-7xl
    flex-col items-center text-center">

    {/* Heading */}
    <p className="mb-2 text-[10px] font-bold uppercase
      tracking-[0.22em] text-[#078D9B]
      sm:text-xs">
      Your feedback matters
    </p>

    <h2 className="text-2xl font-extrabold tracking-tight
      text-[#102C52] sm:text-3xl md:text-4xl">
      Review Us
    </h2>

    <p className="mt-2 max-w-sm text-xs leading-relaxed
      text-[#60758B] sm:text-sm">
      Enjoyed shopping with Visiglasses?
      Share your experience with us.
    </p>

    {/* Google Review Stars */}
    <a
      href="https://g.page/r/CfpwMqbLUnciEBM/review"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Rate Visiglasses on Google"
      className="mt-5 flex items-center justify-center
        gap-2 rounded-2xl border border-[#D3EBF4]
        bg-white/75 px-5 py-3 shadow-sm
        backdrop-blur-sm transition-all duration-300
        hover:-translate-y-1 hover:border-[#13B9D5]
        hover:shadow-md sm:gap-3 sm:px-7 sm:py-4
        md:gap-4 md:px-9 md:py-5"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className="text-[35px] leading-none text-[#D5A928]
            transition-transform duration-200
            hover:scale-110 sm:text-5xl md:text-6xl"
        >
          ☆
        </span>
      ))}
    </a>

    
    

  </div>
</section>

{/* INSTAGRAM FOLLOW BUTTON */}
<div className="flex justify-center bg-[#F2F9FF] px-4 pb-8">

  <a
    href="https://www.instagram.com/visiglasses.india?avpt=MTYzcXIyMTI5a2V6aA=="
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Follow Visiglasses on Instagram"
    className="group relative inline-flex items-center gap-3
      overflow-hidden rounded-2xl border border-[#BCEAF3]
      bg-gradient-to-r from-[#102C52] via-[#075B82]
      to-[#078D9B] px-6 py-3.5 text-white
      shadow-[0_8px_22px_rgba(7,89,130,0.20)]
      transition-all duration-300
      hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(7,89,130,0.30)]
      active:scale-95 sm:px-8 sm:py-4">

    {/* <span className="flex h-10 w-10 items-center
      justify-center rounded-xl border border-white/25
      bg-white/15 backdrop-blur-sm
      transition-transform duration-300
      group-hover:rotate-[-8deg]">

    </span> */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-9 w-9"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
    <span className="flex flex-col items-start">
      <span className="text-sm font-extrabold tracking-wide">
        Follow Us on Instagram
      </span>
      <span className="mt-0.5 text-[10px] font-medium
        text-white/75">
        Explore our latest styles & collections
      </span>
    </span>

    
  </a>

</div>

      {/* PWA INSTALL */}
      {deferredPrompt && !isInstalled && (
        <div className="fixed bottom-24 left-1/2 z-[60]
          w-[92%] max-w-md -translate-x-1/2">
          <div className="flex items-center justify-between
            gap-3 rounded-2xl border border-border
            bg-white p-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Visiglasses"
                className="h-11 w-11 rounded-xl"
              />
              <div>
                <p className="font-bold text-[#102C52]">
                  Install Visiglasses
                </p>
                <p className="text-xs text-text-secondary">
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
