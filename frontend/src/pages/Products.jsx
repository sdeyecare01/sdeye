
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import ProductCard from "../components/common/ProductCard";
import { getProducts } from "../services/productService";

const CATEGORIES = [
  "Eyeglasses",
  "Sunglasses",
  "Power Glasses",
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

const formatPrice = (value) =>
  Number(value || 0).toLocaleString("en-IN");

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

  const [products, setProducts] = useState([]);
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

  useEffect(() => {
    let mounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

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
  }, []);

  // Read category from URL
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
  }, [location.search]);

  const updateCategory = (value) => {
    const next = category === value ? "" : value;
    setCategory(next);

    if (next) {
      navigate(`/products?category=${encodeURIComponent(next)}`, {
        replace: true,
      });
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

    navigate("/products", { replace: true });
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
        (p) => Number(p.price) >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (p) => Number(p.price) <= Number(maxPrice)
      );
    }

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [products, category, search, filters, minPrice, maxPrice, sort]);

  const activeFilterCount =
    Object.values(filters).reduce((total, items) => total + items.length, 0) +
    (category ? 1 : 0) +
    (minPrice !== "" ? 1 : 0) +
    (maxPrice !== "" ? 1 : 0);

  const FilterContent = () => (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-brand-navy">Filters</h3>

        <button
          onClick={clearFilters}
          className="text-sm font-semibold text-brand-teal hover:text-brand-blue"
        >
          Clear All
        </button>
      </div>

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
        <div className="pt-7">
          <button
            onClick={() => navigate(-1)}
            className="mb-4 text-sm font-medium text-text-secondary hover:text-brand-teal"
          >
            ← Back
          </button>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-teal">
                Discover your perfect look
              </p>

              <h1 className="mt-1 text-3xl font-bold text-brand-navy md:text-4xl">
                Explore Eyewear
              </h1>

              <p className="mt-2 text-sm text-text-secondary">
                Find frames that match your style and vision.
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search glasses, brands, shapes..."
                className="w-full rounded-full border border-border bg-white py-3 pl-5 pr-12 text-sm text-brand-navy outline-none focus:border-brand-teal"
              />

              <span className="absolute right-5 top-1/2 -translate-y-1/2">
                🔍
              </span>
            </div>
          </div>
        </div>

        {/* CATEGORY NAVIGATION */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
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

        {/* RESULT TOOLBAR */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-brand-navy">
              {category || "All Eyewear"}
            </h2>

            <p className="mt-1 text-xs text-text-secondary">
              {filteredProducts.length} products found
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy lg:hidden"
            >
              ☷ Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>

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

        {/* MOBILE FILTER PANEL */}
        {showFilters && (
          <div className="mt-4 rounded-xl border border-border bg-white p-4 lg:hidden">
            <FilterContent />

            <button
              onClick={() => setShowFilters(false)}
              className="mt-4 w-full rounded-lg bg-brand-teal py-3 font-semibold text-white transition hover:bg-brand-blue"
            >
              Show {filteredProducts.length} Products
            </button>
          </div>
        )}

        {/* DESKTOP FILTERS + PRODUCTS */}
        <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-[250px_1fr]">
          <aside className="hidden h-fit rounded-xl border border-border bg-white p-5 lg:block">
            <FilterContent />
          </aside>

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
                <div className="text-5xl">👓</div>

                <h3 className="mt-4 text-xl font-bold text-brand-navy">
                  No eyewear found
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
