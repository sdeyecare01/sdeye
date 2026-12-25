
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import ProductCard from "../components/common/ProductCard";
import {
  getAccessoryCategories,
  getProducts,
} from "../services/productService";

const formatCount = (value) =>
  `${value} ${value === 1 ? "product" : "products"}`;

// Same accessory image mapping as Home.jsx
const accessoryIcons = {
  "Cleaning Sprays": "/cleaning-sprays.png",
  Solutions: "/solutions.png",
  Accessories: "/accessoriess.png",
};

const DEFAULT_ACCESSORY_IMAGE = "/accessoriess.png";

export default function Accessories() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadAccessories = async () => {
      setLoading(true);
      setError("");

      try {
        const [categoryData, productData] = await Promise.all([
          getAccessoryCategories(),
          getProducts(),
        ]);

        if (cancelled) return;

        setCategories(Array.isArray(categoryData) ? categoryData : []);
        setProducts(Array.isArray(productData) ? productData : []);
      } catch (err) {
        console.error("Accessories page loading error:", err);

        if (!cancelled) {
          setError(
            "Unable to load accessories right now. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadAccessories();

    return () => {
      cancelled = true;
    };
  }, []);

  const accessoryProducts = useMemo(
    () =>
      products.filter(
        (product) => product.product_type === "accessory"
      ),
    [products]
  );

  const getCategoryCount = (category) =>
    accessoryProducts.filter(
      (product) =>
        String(product.accessory_category_id || "") ===
        String(category.id)
    ).length;

  const openCategory = (category) =>
    navigate(
      `/products?product_type=accessory&accessory_category_id=${encodeURIComponent(
        category.id
      )}`
    );

  return (
    <main className="min-h-screen bg-[#F2F9FF] pb-24">

      {/* HERO SECTION */}
      <section className="px-3 pt-5 md:pt-8">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[26px] bg-gradient-to-br from-[#EAF8FF] via-[#D5F2FC] to-[#A9E7F4] px-5 py-8 shadow-sm md:rounded-[32px] md:px-10 md:py-12">

            <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#35C4DF]/25 blur-2xl md:h-80 md:w-80" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#087E89] md:text-xs">
                Everyday vision care
              </p>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#102C52] md:text-5xl">
                Accessories
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#334B66] md:text-base">
                Discover the essentials that help you care for,
                clean and protect your eyewear.
              </p>

              <button
                onClick={() =>
                  navigate("/products?product_type=accessory")
                }
                className="mt-5 rounded-full bg-gradient-to-r from-[#13B8D5] to-[#075BA9] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Shop All Accessories →
              </button>
            </div>

            {/* Accessories Image */}
            <img
              src="/accessoriess.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-3 h-24 w-24 object-contain opacity-25 md:bottom-3 md:right-10 md:h-40 md:w-40"
            />

          </div>
        </Container>
      </section>

      {/* ACCESSORY CATEGORIES */}
      <section className="px-3 py-7 md:py-10">
        <Container>

          {/* Section Heading */}
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#078D9B] md:text-xs">
                Shop by category
              </p>

              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#102C52] md:text-2xl">
                Explore Accessories
              </h2>

              <p className="mt-1 text-sm text-[#60758A]">
                Choose a category to find the right essentials.
              </p>
            </div>

            <button
              onClick={() =>
                navigate("/products?product_type=accessory")
              }
              className="text-xs font-bold text-[#078D9B] transition hover:text-[#102C52] md:text-sm"
            >
              View All Products →
            </button>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-[104px] animate-pulse rounded-2xl bg-white shadow-sm md:h-[130px]"
                />
              ))}
            </div>
          ) : error ? (
            /* Error State */
            <div className="rounded-2xl border border-[#D9EDF4] bg-white p-8 text-center">
              <p className="font-semibold text-[#102C52]">
                {error}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-full bg-[#078D9B] px-5 py-2.5 text-sm font-bold text-white"
              >
                Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            /* Empty Categories State */
            <div className="rounded-2xl border border-[#D9EDF4] bg-white px-5 py-12 text-center">

              <img
                src="/accessoriess.png"
                alt=""
                className="mx-auto h-16 w-16 object-contain"
              />

              <h3 className="mt-3 text-lg font-bold text-[#102C52]">
                No accessory categories available
              </h3>

              <p className="mt-1 text-sm text-[#60758A]">
                Please check back soon.
              </p>

              <button
                onClick={() =>
                  navigate("/products?product_type=accessory")
                }
                className="mt-5 rounded-full bg-[#078D9B] px-5 py-2.5 text-sm font-bold text-white"
              >
                Browse Accessories
              </button>
            </div>
          ) : (
            /* Category Cards */
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">

              {categories.map((category) => {
                const image =
                  accessoryIcons[category.name] ||
                  DEFAULT_ACCESSORY_IMAGE;

                return (
                  <button
                    key={category.id}
                    onClick={() => openCategory(category)}
                    className="group flex min-h-[104px] w-full items-center justify-between gap-2 overflow-hidden rounded-2xl border border-[#D9EDF4] bg-white px-3 py-3 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#13B9D5] hover:shadow-md sm:px-4 md:min-h-[130px] md:px-5 md:py-4"
                  >

                    {/* Category Information */}
                    <span className="min-w-0 flex-1">

                      <span className="block text-[9px] font-bold uppercase tracking-wider text-[#078D9B] md:text-[10px]">
                        Accessory
                      </span>

                      <span className="mt-1 block break-words text-[11px] font-extrabold leading-tight text-[#102C52] sm:text-sm md:text-base">
                        {category.name}
                      </span>

                      <span className="mt-1 block text-[10px] font-medium text-[#60758A] md:text-xs">
                        {formatCount(getCategoryCount(category))}
                      </span>

                      <span className="mt-2 block text-[10px] font-bold text-[#078D9B] transition group-hover:translate-x-1 md:text-xs">
                        Explore →
                      </span>

                    </span>

                    {/* Category Image */}
                    {/* <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8F8FC] p-2 transition duration-300 group-hover:scale-110 md:h-14 md:w-14"> */}

                      <img
                        src={image}
                        alt={category.name}
                        loading="lazy"
                        className="flex h-20 w-20 shrink-0 items-center
                    justify-center md:h-20 md:w-20"
                        onError={(event) => {
                          if (
                            !event.currentTarget.src.endsWith(
                              DEFAULT_ACCESSORY_IMAGE
                            )
                          ) {
                            event.currentTarget.src =
                              DEFAULT_ACCESSORY_IMAGE;
                          }
                        }}
                      />
                      {/* <img
                      src={accessoryIcons[item.name] || "/accessoriess.png"}
                      alt={item.name}
                      className="flex h-20 w-20 shrink-0 items-center
                    justify-center md:h-20 md:w-20"
                      onError={(e) => {
                        e.currentTarget.src = "/accessoriess.png";
                      }}
                    /> */}

                    {/* </span> */}

                  </button>
                );
              })}

            </div>
          )}

          {/* No Products Message */}
          {!loading &&
            !error &&
            accessoryProducts.length === 0 &&
            categories.length > 0 && (
              <p className="mt-5 rounded-xl bg-white p-4 text-center text-sm text-[#60758A]">
                Categories are ready. Products will appear here
                once accessories are added to the catalogue.
              </p>
            )}

          {/* ACCESSORY PRODUCT PREVIEW */}
          {!loading && !error && accessoryProducts.length > 0 && (
            <section className="mt-9">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#078D9B] md:text-xs">
                    Find your essentials
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#102C52] md:text-2xl">
                    Popular Accessories
                  </h2>
                  <p className="mt-1 text-sm text-[#60758A]">
                    Compare available pack sizes and prices.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/products?product_type=accessory")}
                  className="text-xs font-bold text-[#078D9B] transition hover:text-[#102C52] md:text-sm"
                >
                  View All Accessories →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {accessoryProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

        </Container>
      </section>
    </main>
  );
}
