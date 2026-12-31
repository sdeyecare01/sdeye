
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import ProductCard from "../components/common/ProductCard";
import { getAccessoryCategories, getProducts, getOfferProducts } from "../services/productService";

const CATEGORIES = [
  "Eyeglasses",
  "Sunglasses",
  "Kids",
];

const FILTERS = [
  {
    key: "gender",
    title: "Gender",
    options: ["Men", "Women", "Kids", "Unisex"],
  },
  {
    key: "frame_type",
    title: "Frame Type",
    options: ["Full Rim", "Half Rim", "Rimless"],
  },
  {
    key: "frame_shape",
    title: "Frame Shape",
    options: [
      "Round", "Square", "Rectangle", "Aviator",
      "Wayfarer", "Cat Eye", "Oval", "Geometric",
    ],
  },
  {
    key: "frame_material",
    title: "Frame Material",
    options: ["Metal", "Acetate", "TR90", "Plastic","Fibre", "Titanium"],
  },
  {
    key: "lens_type",
    title: "Lens Type",
    options: [
      "Single Vision", "Bifocal", "Progressive",
      "Blue Light", "Polarized", "Photochromic", "Zero Power",
    ],
  },
];

const formatPrice = (value) => Number(value || 0).toLocaleString("en-IN");

// Use the lowest available variant price for catalogue filters and sorting.
const getCataloguePrice = (product) => {
  const specs = product?.specifications && typeof product.specifications === "object" ? product.specifications : {};
  const variants = Array.isArray(specs.variants) ? specs.variants : [];
  const isVariantProduct =
    (product?.product_type === "eyewear" && specs.variant_type === "colour") ||
    (product?.product_type === "accessory" && specs.variant_type === "pack_size");
  if (isVariantProduct && variants.length) {
    const availablePrices = variants
      .filter((variant) => Number(variant.stock) > 0 && Number.isFinite(Number(variant.price)))
      .map((variant) => Number(variant.price));
    const allPrices = variants.map((variant) => Number(variant.price)).filter(Number.isFinite);
    const prices = availablePrices.length ? availablePrices : allPrices;
    if (prices.length) return Math.min(...prices);
  }
  return Number(product?.price || 0);
};

function FilterSection({ title, options, selected, onChange }) {
  return (
    <details open className="border-b border-border py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-brand-navy">
        {title}
        <span className="text-brand-teal">⌄</span>
      </summary>

      <div className="mt-3 space-y-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-2 text-sm text-text-body hover:text-brand-teal"
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onChange(option)}
              className="h-4 w-4 accent-brand-teal"
            />
            {option}
          </label>
        ))}
      </div>
    </details>
  );
}

export default function Products() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeParams = new URLSearchParams(location.search);
  const productTypeFilter = routeParams.get("product_type") || "";
  const accessoryCategoryId = routeParams.get("accessory_category_id") || "";
  const contactLensType = (routeParams.get("contact_lens_type") || "").toLowerCase();
  const contactLensPowerType = (routeParams.get("contact_lens_power_type") || "").toLowerCase();
  const offerId = routeParams.get("offer_id") || "";
  const offersOnly = Boolean(offerId) || routeParams.get("offer") === "true";
  const isContactLensMode = productTypeFilter === "contact_lens";
  const isPowerLensMode = isContactLensMode && contactLensType === "power";
  const isColourLensMode = isContactLensMode && contactLensType === "colour";

  const getLensSpecifications = (product) =>
    product?.specifications && typeof product.specifications === "object"
      ? product.specifications
      : {};

  const getLensVariants = (product) => {
    const variants = getLensSpecifications(product).variants;
    return Array.isArray(variants) ? variants : [];
  };

  const [products, setProducts] = useState([]);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    gender: [],
    frame_type: [],
    frame_shape: [],
    frame_material: [],
    lens_type: [],
    lens_features: [],
    frame_colors: [],
  });

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const selectedAccessoryCategory = accessoryCategories.find(
    (item) => String(item.id) === accessoryCategoryId
  );

  useEffect(() => {
    let mounted = true;

    const loadAccessoryCategories = async () => {
      try {
        const data = await getAccessoryCategories();
        if (mounted) {
          setAccessoryCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Accessory categories loading error:", err);
        if (mounted) setAccessoryCategories([]);
      }
    };

    loadAccessoryCategories();

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = offersOnly ? await getOfferProducts(offerId) : await getProducts();

        if (mounted) {
          setProducts(data || []);
        }
      } catch (err) {
        console.error("Products loading error:", err);

        if (mounted) {
          setError(
            "Unable to load products. Please check your connection and try again."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProducts();

    return () => {
      mounted = false;
    };
  }, [offersOnly, offerId]);
  // Prevent background scrolling while mobile filters are open
  useEffect(() => {
    document.body.style.overflow = showFilters ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [showFilters]);
  // Read category and selected filters from the URL.
  // This makes Home-page collection navigation apply the same filters
  // as selecting the checkboxes manually on this page.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlCategory = params.get("category");

    if (
      urlCategory &&
      CATEGORIES.some(
        (item) => item.toLowerCase() === urlCategory.toLowerCase()
      )
    ) {
      setCategory(
        CATEGORIES.find(
          (item) => item.toLowerCase() === urlCategory.toLowerCase()
        )
      );
    } else {
      setCategory("");
    }

    const matchOption = (key, value) => {
      if (!value) return [];
      const option = FILTERS.find((filter) => filter.key === key)?.options
        .find((item) => item.toLowerCase() === value.trim().toLowerCase());
      return option ? [option] : [];
    };

    setFilters((previous) => ({
      ...previous,
      gender: matchOption("gender", params.get("gender")),
      frame_material: matchOption("frame_material", params.get("frame_material")),
    }));
  }, [location.search]);

  const updateCategory = (value) => {
    const next = category === value ? "" : value;
    setCategory(next);

    if (next) {
      navigate(`/products?category=${encodeURIComponent(next)}`, {
        replace: true,
      });
    } else if (offersOnly) {
      navigate("/products?offer=true", { replace: true });
    } else {
      navigate("/products", { replace: true });
    }
  };

  const toggleFilter = (key, value) => {
    setFilters((previous) => {
      const current = previous[key];

      return {
        ...previous,
        [key]: current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value],
      };
    });
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");

    setFilters({
      gender: [],
      frame_type: [],
      frame_shape: [],
      frame_material: [],
      lens_type: [],
      lens_features: [],
      frame_colors: [],
    });

    if (isContactLensMode) {
      const params = new URLSearchParams({ product_type: "contact_lens" });
      if (contactLensType) params.set("contact_lens_type", contactLensType);
      navigate(`/products?${params.toString()}`, { replace: true });
    } else {
      navigate("/products", { replace: true });
    }
  };

  // Derive filter options from actual database products
  const dynamicOptions = useMemo(() => {
    const uniqueValues = (key) => [
      ...new Set(
        products.flatMap((product) => {
          const value = product[key];

          if (Array.isArray(value)) return value;

          return value ? [value] : [];
        })
      ),
    ].sort();

    return {
      lens_features: uniqueValues("lens_features"),
      frame_colors: uniqueValues("frame_colors"),
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (offersOnly) result = result.filter((product) => product.is_offer === true && product.is_active !== false);
    if (productTypeFilter) {
      result = result.filter(
        (product) => (product.product_type || "eyewear") === productTypeFilter
      );
    }

    if (accessoryCategoryId) {
      result = result.filter(
        (product) => String(product.accessory_category_id || "") === accessoryCategoryId
      );
    }

    // Contact lens subtype is stored in specifications.lens_type.
    if (isContactLensMode && contactLensType) {
      result = result.filter(
        (product) =>
          String(getLensSpecifications(product).lens_type || "").toLowerCase() ===
          contactLensType
      );
    }

    // Colour lenses can be narrowed to Plano or Powered variants.
    if (isColourLensMode && contactLensPowerType) {
      result = result.filter((product) =>
        getLensVariants(product).some(
          (variant) =>
            String(variant.power_type || "").toLowerCase() === contactLensPowerType
        )
      );
    }

    if (category) {
      result = result.filter(
        (p) => p.category?.toLowerCase() === category.toLowerCase()
      );
    }

    if (search.trim()) {
      const term = search.toLowerCase().trim();

      result = result.filter((p) =>
        [
          p.name,
          p.brand,
          p.category,
          p.frame_shape,
          p.frame_material,
          p.lens_type,
          ...getLensVariants(p).flatMap((variant) => [
            variant.power,
            variant.colour,
            variant.power_type,
          ]),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term))
      );
    }

    Object.entries(filters).forEach(([key, selected]) => {
      if (!selected.length) return;

      result = result.filter((product) => {
        const value = product[key];

        if (Array.isArray(value)) {
          return selected.some((item) =>
            value.some(
              (entry) =>
                String(entry).toLowerCase() === item.toLowerCase()
            )
          );
        }

        return selected.some(
          (item) => String(value || "").toLowerCase() === item.toLowerCase()
        );
      });
    });

    if (minPrice !== "") {
      result = result.filter(
        (p) => getCataloguePrice(p) >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (p) => getCataloguePrice(p) <= Number(maxPrice)
      );
    }

    if (sort === "low") {
      result.sort((a, b) => getCataloguePrice(a) - getCataloguePrice(b));
    } else if (sort === "high") {
      result.sort((a, b) => getCataloguePrice(b) - getCataloguePrice(a));
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [
    products,
    offersOnly,
    category,
    search,
    filters,
    minPrice,
    maxPrice,
    sort,
    productTypeFilter,
    accessoryCategoryId,
    contactLensType,
    contactLensPowerType,
    isContactLensMode,
    isColourLensMode,
  ]);

  const activeFilterCount =
    Object.values(filters).reduce((total, items) => total + items.length, 0) +
    (category ? 1 : 0) +
    (offersOnly ? 1 : 0) +
    (minPrice !== "" ? 1 : 0) +
    (maxPrice !== "" ? 1 : 0);

  const FilterContent = ({ showClear = true }) => (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-brand-navy">Filters</h3>

        {showClear && (
          <button
            onClick={clearFilters}
            className="text-sm font-semibold text-brand-teal hover:text-brand-blue"
          >
            Clear All
          </button>
        )}
      </div>

      {productTypeFilter === "accessory" ? (
        <div className="border-b border-border py-3">
          <h4 className="mb-3 font-semibold text-brand-navy">Accessory Category</h4>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => navigate("/products?product_type=accessory", { replace: true })}
              className={`block w-full text-left text-sm ${!accessoryCategoryId ? "font-bold text-brand-teal" : "text-text-body"}`}
            >
              All Accessories
            </button>
            {accessoryCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/products?product_type=accessory&accessory_category_id=${encodeURIComponent(item.id)}`, { replace: true })}
                className={`block w-full text-left text-sm ${accessoryCategoryId === String(item.id) ? "font-bold text-brand-teal" : "text-text-body"}`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
      <>
      <FilterSection
        title="Gender"
        options={FILTERS[0].options}
        selected={filters.gender}
        onChange={(v) => toggleFilter("gender", v)}
      />

      <FilterSection
        title="Frame Type"
        options={FILTERS[1].options}
        selected={filters.frame_type}
        onChange={(v) => toggleFilter("frame_type", v)}
      />

      <FilterSection
        title="Frame Shape"
        options={FILTERS[2].options}
        selected={filters.frame_shape}
        onChange={(v) => toggleFilter("frame_shape", v)}
      />

      <FilterSection
        title="Frame Material"
        options={FILTERS[3].options}
        selected={filters.frame_material}
        onChange={(v) => toggleFilter("frame_material", v)}
      />

      <FilterSection
        title="Lens Type"
        options={FILTERS[4].options}
        selected={filters.lens_type}
        onChange={(v) => toggleFilter("lens_type", v)}
      />

      <FilterSection
        title="Lens Features"
        options={dynamicOptions.lens_features}
        selected={filters.lens_features}
        onChange={(v) => toggleFilter("lens_features", v)}
      />

      <FilterSection
        title="Frame Colour"
        options={dynamicOptions.frame_colors}
        selected={filters.frame_colors}
        onChange={(v) => toggleFilter("frame_colors", v)}
      />
      </>
      )}

      <div className="border-b border-border py-4">
        <h4 className="mb-3 font-semibold text-brand-navy">Price Range</h4>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs text-text-secondary">
              Minimum (₹)
            </label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-teal"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-text-secondary">
              Maximum (₹)
            </label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="5000"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm text-brand-navy outline-none focus:border-brand-teal"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section className="min-h-screen bg-page pb-24">
      <Container>
        {/* PAGE HEADER */}
        <div className="pt-2">

          <div className="flex items-center gap-3 ">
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

<div className="relative flex-1 min-w-0 md:max-w-sm">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1536 1024"
    className="absolute right-5 top-1/2 h-8 w-8 -translate-y-1/2 object-contain"
    fill="none"
  >
    <circle
      cx="680"
      cy="445"
      r="285"
      stroke="#01162D"
      strokeWidth="80"
    />

    <line
      x1="895"
      y1="660"
      x2="1090"
      y2="855"
      stroke="#01162D"
      strokeWidth="80"
      strokeLinecap="round"
    />
  </svg>

  <input
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={
      isContactLensMode
        ? "Search lenses, colours, powers..."
        : productTypeFilter === "accessory"
        ? "Search accessories, brands..."
        : "Search glasses, brands, shapes..."
    }
    className="w-full rounded-xl border border-border bg-white py-3 pl-5 pr-12 text-sm text-brand-navy outline-none focus:border-brand-teal"
  />
</div>
          </div>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              {/* <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
                Discover your perfect look
              </p> */}

              <h1 className="mt-1 text-2xl font-bold text-brand-navy md:text-4xl">
                {productTypeFilter === "accessory"
                  ? "Explore Accessories"
                  : isPowerLensMode
                  ? "Explore Power Lenses"
                  : isColourLensMode
                  ? "Explore Colour Lenses"
                  : isContactLensMode
                  ? "Explore Contact Lenses"
                  : "Explore Eyewear"}
              </h1>

              <p className="mt-2 text-sm text-text-secondary">
                {productTypeFilter === "accessory"
                  ? "Find everyday essentials for your eyewear."
                  : isPowerLensMode
                  ? "Browse prescription contact lenses and their available powers."
                  : isColourLensMode
                  ? "Browse colour lenses with Plano and powered options."
                  : isContactLensMode
                  ? "Find contact lenses for your vision and style."
                  : "Find frames that match your style and vision."}
              </p>
            </div>

            
          </div>
        </div>

        {/* EYEWEAR CATEGORY NAVIGATION */}
        {productTypeFilter !== "accessory" && !isContactLensMode && (
        <div className="mt-4 grid grid-cols-3 gap-1 sm:grid-cols-4">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              onClick={() => updateCategory(item)}
              className={`rounded-xl border px-3 py-4 text-sm font-semibold transition ${
                category === item
                  ? "border-brand-teal bg-brand-teal text-white shadow-md"
                  : "border-border bg-white text-brand-navy hover:border-brand-teal hover:text-brand-teal"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        )}

        {/* CONTACT LENS COLLECTION FILTERS */}
        {isContactLensMode && (
          <div className="mt-4 rounded-2xl border border-[#D8EAF2] bg-white p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">
                  Contact lens collection
                </p>
                <h2 className="mt-1 text-base font-bold text-brand-navy">
                  {isPowerLensMode
                    ? "Prescription Power Lenses"
                    : isColourLensMode
                    ? "Colour Contact Lenses"
                    : "All Contact Lenses"}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate("/products?product_type=contact_lens", { replace: true })
                  }
                  className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                    !contactLensType
                      ? "border-brand-teal bg-brand-teal text-white"
                      : "border-border text-brand-navy hover:border-brand-teal"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate("/products?product_type=contact_lens&contact_lens_type=power", { replace: true })
                  }
                  className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                    isPowerLensMode
                      ? "border-brand-teal bg-brand-teal text-white"
                      : "border-border text-brand-navy hover:border-brand-teal"
                  }`}
                >
                  Power Lenses
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate("/products?product_type=contact_lens&contact_lens_type=colour", { replace: true })
                  }
                  className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                    isColourLensMode
                      ? "border-brand-teal bg-brand-teal text-white"
                      : "border-border text-brand-navy hover:border-brand-teal"
                  }`}
                >
                  Colour Lenses
                </button>
              </div>
            </div>

            {isColourLensMode && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <span className="mr-1 text-xs font-semibold text-text-secondary">
                  Lens power:
                </span>
                {[
                  { label: "All", value: "" },
                  { label: "Plano", value: "plano" },
                  { label: "Powered", value: "powered" },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => {
                      const params = new URLSearchParams({
                        product_type: "contact_lens",
                        contact_lens_type: "colour",
                      });
                      if (option.value) {
                        params.set("contact_lens_power_type", option.value);
                      }
                      navigate(`/products?${params.toString()}`, { replace: true });
                    }}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      contactLensPowerType === option.value
                        ? "border-brand-teal bg-surface-soft text-brand-teal"
                        : "border-border text-text-body hover:border-brand-teal"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* RESULT TOOLBAR */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-brand-navy">
              {productTypeFilter === "accessory"
                ? (selectedAccessoryCategory?.name || "All Accessories")
                : isPowerLensMode
                ? "Power Lenses"
                : isColourLensMode
                ? contactLensPowerType === "plano"
                  ? "Plano Colour Lenses"
                  : contactLensPowerType === "powered"
                  ? "Powered Colour Lenses"
                  : "Colour Lenses"
                : isContactLensMode
                ? "All Contact Lenses"
                : category || "All Eyewear"}
            </h2>

            <p className="mt-1 text-xs text-text-secondary">
              {filteredProducts.length} products found
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isContactLensMode && (
              // <button
              //   onClick={() => setShowFilters(!showFilters)}
              //   className="rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy lg:hidden"
              // >
              //   ☷ Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              // </button>
                <button
                  type="button"
                  onClick={() => setShowFilters(true)}
                  className="rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy transition hover:border-brand-teal"
                >
                  ☷ Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>

            )}

            <label className="flex items-center gap-2 text-sm text-text-body">
              <span className="hidden sm:inline">Sort by:</span>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-border bg-white px-3 py-2.5 text-brand-navy outline-none focus:border-brand-teal"
              >
                <option value="newest">Newest</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        </div>


        {/* MOBILE FILTER DRAWER */}
        {showFilters && !isContactLensMode && (
          <>
            {/* BLURRED BACKGROUND */}
            <div
              className="fixed inset-0 z-[60] bg-brand-navy/45 backdrop-blur-sm lg:hidden"
              onClick={() => setShowFilters(false)}
              aria-label="Close filters"
            />

            {/* SLIDING FILTER SIDEBAR */}
            <aside
              className={`
                fixed left-0 top-0 z-[70]
                flex h-[100dvh] w-[88vw] max-w-sm
                flex-col bg-white shadow-2xl
                transition-transform duration-500
                ease-[cubic-bezier(0.22,1,0.36,1)]
                lg:hidden
                ${showFilters ? "translate-x-0" : "-translate-x-full"}
              `}
            >
              {/* DRAWER HEADER */}
              <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold text-brand-navy">
                    Filters
                  </h3>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    Find your perfect match
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-soft text-lg text-brand-navy transition hover:bg-border"
                  aria-label="Close filters"
                >
                  ✕
                </button>
              </div>

              {/* SCROLLABLE FILTER CONTENT */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-3">
                <FilterContent showClear={false} />
              </div>

              {/* FIXED BOTTOM ACTIONS */}
              <div className="shrink-0 border-t border-border bg-white px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <div className="flex items-center gap-3">

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="flex-1 rounded-xl border border-border bg-white py-3 text-sm font-semibold text-brand-navy transition hover:border-brand-teal hover:text-brand-teal"
                  >
                    Clear Filters
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    className="flex-[1.4] rounded-xl bg-brand-teal py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue"
                  >
                    Apply Filters ({filteredProducts.length})
                  </button>

                </div>
              </div>
            </aside>
          </>
        )}


        {/* DESKTOP FILTERS + PRODUCTS */}
        <div className={`mt-6 grid grid-cols-1 gap-7 ${isContactLensMode ? "" : "lg:grid-cols-[250px_1fr]"}`}>
          {!isContactLensMode && <aside className="hidden h-fit rounded-xl border border-border bg-white p-5 lg:block">
            <FilterContent />
          </aside>}

          <div>
            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="h-72 animate-pulse rounded-xl bg-surface-soft"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl bg-white p-10 text-center">
                <p className="font-semibold text-danger">{error}</p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-lg bg-brand-teal px-5 py-2 text-white transition hover:bg-brand-blue"
                >
                  Retry
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-border bg-white px-5 py-16 text-center">
                <div className="text-5xl">{productTypeFilter === "accessory" ? "🧴" : isContactLensMode ? "👁️" : "👓"}</div>

                <h3 className="mt-4 text-xl font-bold text-brand-navy">
                  {productTypeFilter === "accessory"
                    ? "No accessories found"
                    : isPowerLensMode
                    ? "No power lenses found"
                    : isColourLensMode
                    ? "No matching colour lenses found"
                    : isContactLensMode
                    ? "No contact lenses found"
                    : "No eyewear found"}
                </h3>

                <p className="mt-2 text-sm text-text-secondary">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 rounded-full bg-brand-teal px-6 py-3 font-semibold text-white transition hover:bg-brand-blue"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
