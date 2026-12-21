import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import OfferManagement from "../components/admin/OfferManagement";
import HeroVideoManagement from "../components/admin/HeroVideoManagement";

const formatPrice = (price) => Number(price || 0).toLocaleString("en-IN");

const PRODUCT_SECTIONS = [
  { id: "eyewear", label: "Eyewear", description: "Eyeglasses, sunglasses and frames", icon: "👓" },
  { id: "contact_lens", label: "Contact Lenses", description: "Power and colour contact lenses", icon: "👁️" },
  { id: "accessory", label: "Accessories", description: "Solutions, cleaning sprays and more", icon: "🧴" },
];

const getContactLensKind = (product) => {
  const specs = product.specifications || {};
  const kind = String(specs.lens_type || specs.contact_lens_type || specs.type || "").toLowerCase();
  if (kind.includes("colour") || kind.includes("color")) return "Colour Lens";
  if (kind.includes("power")) return "Power Lens";
  const variants = Array.isArray(specs.variants) ? specs.variants : [];
  if (variants.some((variant) => String(variant.power_type || "").toLowerCase() === "plano")) {
    return "Colour Lens";
  }
  return "Power Lens";
};

function ProductTable({
  products,
  section,
  deletingId,
  onEdit,
  onDelete,
  onAdd,
}) {
  const isContactLens = section === "contact_lens";
  const isAccessory = section === "accessory";

  if (!products.length) {
    return (
      <div className="px-5 py-14 text-center">
        <div className="mb-3 text-4xl">{PRODUCT_SECTIONS.find((item) => item.id === section)?.icon}</div>
        <h3 className="font-semibold text-brand-navy">No {PRODUCT_SECTIONS.find((item) => item.id === section)?.label.toLowerCase()} found</h3>
        <p className="mt-2 text-sm text-text-secondary">Add a product or adjust your search and filters.</p>
        <button
          type="button"
          onClick={onAdd}
          className="mt-5 rounded-xl bg-brand-teal px-6 py-2.5 font-semibold text-white transition hover:bg-brand-blue"
        >
          + Add {isContactLens ? "Contact Lens" : isAccessory ? "Accessory" : "Eyewear"}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-muted text-text-secondary">
              <th className="px-5 py-4 text-left font-semibold">ID</th>
              <th className="px-5 py-4 text-left font-semibold">Product</th>
              <th className="px-5 py-4 text-left font-semibold">{isContactLens ? "Lens Type" : isAccessory ? "Accessory Category" : "Category"}</th>
              <th className="px-5 py-4 text-left font-semibold">{isContactLens ? "Variants" : isAccessory ? "Details" : "Frame"}</th>
              <th className="px-5 py-4 text-left font-semibold">Price</th>
              <th className="px-5 py-4 text-left font-semibold">Stock</th>
              <th className="px-5 py-4 text-left font-semibold">Status</th>
              <th className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const lensKind = isContactLens ? getContactLensKind(product) : "";
              const variants = Array.isArray(product.specifications?.variants) ? product.specifications.variants : [];
              const detail = isContactLens
                ? `${variants.length} variant${variants.length === 1 ? "" : "s"}`
                : isAccessory
                  ? (product.accessory_category?.name || product.category || "—")
                  : (product.frame_type || "—");
              return (
                <tr key={product.id} className="border-t border-border transition hover:bg-surface-soft/50">
                  <td className="px-5 py-4 text-text-secondary">#{product.id}</td>
                  <td className="px-5 py-4">
                    <div className="flex min-w-[220px] items-center gap-3">
                      <img src={product.images?.[0]?.image_url || ""} alt={product.name} className="h-14 w-14 rounded-xl bg-surface-muted object-contain" />
                      <div>
                        <p className="font-semibold text-brand-navy">{product.name}</p>
                        <p className="mt-1 text-xs text-text-secondary">{product.brand || "No brand specified"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-text-body">{isContactLens ? lensKind : isAccessory ? (product.accessory_category?.name || product.category || "—") : (product.category || "—")}</td>
                  <td className="px-5 py-4 text-text-body">{detail}</td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-brand-navy">₹{formatPrice(product.price)}</td>
                  <td className="px-5 py-4">
                    <span className={Number(product.stock) > 0 ? "font-medium text-success" : "font-medium text-danger"}>{product.stock ?? 0}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${product.is_active ? "bg-emerald-50 text-emerald-700" : "bg-surface-soft text-text-secondary"}`}>
                      {product.is_active ? "Active" : "Inactive"}
                    </span>
                    {product.is_featured && <span className="ml-1 rounded-full bg-surface-soft px-2 py-1 text-xs font-semibold text-brand-teal">Featured</span>}
                    {product.is_offer && <span className="ml-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">Offer</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => onEdit(product.id)} className="rounded-lg bg-surface-soft px-3 py-2 font-medium text-brand-blue transition hover:bg-brand-cyan/15">Edit</button>
                      <button type="button" onClick={() => onDelete(product)} disabled={deletingId === product.id} className="rounded-lg bg-red-50 px-3 py-2 font-medium text-danger hover:bg-red-100 disabled:opacity-50">
                        {deletingId === product.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-4 p-4 lg:hidden">
        {products.map((product) => {
          const lensKind = isContactLens ? getContactLensKind(product) : "";
          const variants = Array.isArray(product.specifications?.variants) ? product.specifications.variants : [];
          return (
            <article key={product.id} className="rounded-2xl border border-border bg-white p-4 shadow-sm">
              <div className="flex gap-4">
                <img src={product.images?.[0]?.image_url || ""} alt={product.name} className="h-24 w-24 rounded-xl bg-surface-muted object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-brand-teal">{product.brand || "Visiglasses"}</p>
                  <h3 className="mt-1 font-bold text-brand-navy">{product.name}</h3>
                  <p className="mt-1 text-sm text-text-secondary">{isContactLens ? lensKind : isAccessory ? (product.accessory_category?.name || product.category || "Accessory") : (product.category || "Eyewear")}</p>
                  <p className="mt-2 font-bold text-brand-navy">₹{formatPrice(product.price)}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-surface-muted p-3">
                  <p className="text-xs text-text-secondary">{isContactLens ? "Variants" : isAccessory ? "Category" : "Frame Type"}</p>
                  <p className="mt-1 font-medium text-brand-navy">{isContactLens ? variants.length : isAccessory ? (product.accessory_category?.name || product.category || "—") : (product.frame_type || "—")}</p>
                </div>
                <div className="rounded-lg bg-surface-muted p-3">
                  <p className="text-xs text-text-secondary">Stock</p>
                  <p className="mt-1 font-medium text-brand-navy">{product.stock ?? 0}</p>
                </div>
                <div className="col-span-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${product.is_active ? "bg-emerald-50 text-emerald-700" : "bg-surface-soft text-text-secondary"}`}>{product.is_active ? "Active" : "Inactive"}</span>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => onEdit(product.id)} className="flex-1 rounded-xl bg-surface-soft py-2.5 font-semibold text-brand-blue">Edit</button>
                <button type="button" onClick={() => onDelete(product)} disabled={deletingId === product.id} className="flex-1 rounded-xl bg-red-50 py-2.5 font-semibold text-danger disabled:opacity-50">{deletingId === product.id ? "Deleting..." : "Delete"}</button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeSection, setActiveSection] = useState("eyewear");
  const [activeView, setActiveView] = useState("products");
  const [deletingId, setDeletingId] = useState(null);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await API.get("/products");
      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Admin products error:", err);
      setError(err.response?.data?.detail || "Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const fetchAccessoryCategories = useCallback(async () => {
    try {
      setCategoryLoading(true);
      const response = await API.get(`/${ADMIN_PATH}/accessory-categories`);
      setAccessoryCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Accessory categories error:", err);
      alert(err.response?.data?.detail || "Unable to load accessory categories.");
    } finally {
      setCategoryLoading(false);
    }
  }, [ADMIN_PATH]);

  useEffect(() => { fetchAccessoryCategories(); }, [fetchAccessoryCategories]);

  const handleCreateCategory = async (event) => {
    event.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;
    try {
      setCategorySaving(true);
      const response = await API.post(`/${ADMIN_PATH}/accessory-categories`, { name });
      setAccessoryCategories((previous) => [...previous, response.data].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategoryName("");
    } catch (err) {
      alert(err.response?.data?.detail || "Unable to create category.");
    } finally {
      setCategorySaving(false);
    }
  };

  const handleRenameCategory = async (category) => {
    const name = window.prompt("Enter the new category name:", category.name);
    if (name === null || !name.trim() || name.trim() === category.name) return;
    try {
      const response = await API.put(`/${ADMIN_PATH}/accessory-categories/${category.id}`, { name: name.trim() });
      setAccessoryCategories((previous) => previous.map((item) => item.id === category.id ? response.data : item));
      setProducts((previous) => previous.map((item) => item.accessory_category_id === category.id ? { ...item, category: response.data.name, accessory_category: response.data } : item));
    } catch (err) {
      alert(err.response?.data?.detail || "Unable to update category.");
    }
  };

  const handleToggleCategory = async (category) => {
    const nextStatus = !category.is_active;
    try {
      const response = await API.put(`/${ADMIN_PATH}/accessory-categories/${category.id}`, { is_active: nextStatus });
      setAccessoryCategories((previous) => previous.map((item) => item.id === category.id ? response.data : item));
    } catch (err) {
      alert(err.response?.data?.detail || "Unable to update category status.");
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${product.name}"?\n\nThis action cannot be undone.`);
    if (!confirmed) return;
    try {
      setDeletingId(product.id);
      await API.delete(`/${ADMIN_PATH}/delete-product/${product.id}`);
      setProducts((previous) => previous.filter((item) => item.id !== product.id));
    } catch (err) {
      console.error("Delete product error:", err);
      alert(err.response?.data?.detail || "Unable to delete this product.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate(`/${ADMIN_PATH}/login`);
  };

  const handleAddProduct = (productType = activeSection) => {
    navigate(`/${ADMIN_PATH}/add-product?product_type=${productType}`);
  };

  const handleEditProduct = (id) => navigate(`/${ADMIN_PATH}/edit-product/${id}`);

  const sectionProducts = useMemo(() => {
    const query = search.toLowerCase().trim();
    return products.filter((product) => {
      const type = product.product_type || "eyewear";
      if (type !== activeSection) return false;
      const searchable = [
        product.name, product.brand, product.category, product.frame_type,
        product.frame_shape, product.accessory_category?.name,
        getContactLensKind(product),
      ].filter(Boolean);
      const matchesSearch = !query || searchable.some((value) => String(value).toLowerCase().includes(query));
      const matchesCategory = categoryFilter === "All" || (
        activeSection === "accessory"
          ? String(product.accessory_category_id || "") === categoryFilter
          : product.category === categoryFilter
      );
      const matchesStatus = statusFilter === "All" || (statusFilter === "Active" ? product.is_active !== false : product.is_active === false);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter, activeSection]);

  const categoriesForSection = useMemo(() => {
    if (activeSection === "accessory") {
      return accessoryCategories.filter((item) => item.is_active).map((item) => ({ value: String(item.id), label: item.name }));
    }
    return [...new Set(products.filter((item) => (item.product_type || "eyewear") === activeSection).map((item) => item.category).filter(Boolean))].sort().map((name) => ({ value: name, label: name }));
  }, [products, accessoryCategories, activeSection]);

  const totalStock = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
  const featuredCount = products.filter((product) => product.is_featured).length;
  const outOfStockCount = products.filter((product) => Number(product.stock) <= 0).length;
  const counts = useMemo(() => ({
    eyewear: products.filter((p) => (p.product_type || "eyewear") === "eyewear").length,
    contact_lens: products.filter((p) => p.product_type === "contact_lens").length,
    accessory: products.filter((p) => p.product_type === "accessory").length,
  }), [products]);

  return (
    <div className="min-h-screen bg-page flex flex-col md:flex-row">
      <aside className="w-full border-r border-border bg-white p-5 md:sticky md:top-0 md:h-screen md:min-h-screen md:w-64">
        <div className="flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Visiglasses" className="h-12 w-auto object-contain" />
            <div>
              <h2 className="text-xl font-bold text-brand-navy">Visiglasses</h2>
              <p className="text-xs text-text-secondary">Admin Panel</p>
            </div>
          </div>
          <button onClick={handleLogout} className="text-sm font-semibold text-danger md:hidden">Logout</button>
        </div>
        <div className="my-7 hidden border-t border-border md:block" />
        <p className="mb-3 hidden text-xs font-semibold uppercase tracking-widest text-text-secondary md:block">Management</p>
        <nav className="mt-5 flex gap-2 md:mt-0 md:flex-col">
          <button onClick={() => setActiveView("products")} className={`flex-1 rounded-xl px-4 py-3 text-left font-semibold transition md:flex-none ${activeView === "products" ? "bg-surface-soft text-brand-teal" : "text-text-body hover:bg-surface-soft hover:text-brand-teal"}`}>▦ <span className="ml-2">Dashboard</span></button>
          <button onClick={() => handleAddProduct("eyewear")} className="flex-1 rounded-xl px-4 py-3 text-left font-medium text-text-body transition hover:bg-surface-soft hover:text-brand-teal md:flex-none">＋ <span className="ml-2">Add Product</span></button>
          <button onClick={() => setActiveView("offers")} className={`flex-1 rounded-xl px-4 py-3 text-left font-medium transition hover:bg-surface-soft hover:text-brand-teal md:flex-none ${activeView === "offers" ? "bg-surface-soft text-brand-teal" : "text-text-body"}`}>▧ <span className="ml-2">Offer Banners</span></button>
          <button onClick={() => setActiveView("hero-video")} className={`flex-1 rounded-xl px-4 py-3 text-left font-medium transition hover:bg-surface-soft hover:text-brand-teal md:flex-none ${activeView === "hero-video" ? "bg-surface-soft text-brand-teal" : "text-text-body"}`}>▶ <span className="ml-2">Hero Video</span></button>
        </nav>
        <div className="mt-10 hidden md:block">
          <div className="rounded-2xl border border-border bg-surface-soft p-4">
            <p className="text-sm font-semibold text-brand-navy">Visiglasses Store</p>
            <p className="mt-1 text-xs text-text-secondary">Eyewear, contact lenses and accessories</p>
          </div>
          <button onClick={handleLogout} className="mt-5 w-full rounded-xl px-4 py-3 text-left font-medium text-danger transition hover:bg-red-50">↪ Logout</button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8 lg:p-10">
        {activeView === "offers" ? (
          <OfferManagement />
        ) : activeView === "hero-video" ? (
          <HeroVideoManagement />
        ) : (
          <>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-brand-teal">Visiglasses / ADMIN</p>
            <h1 className="mt-1 text-2xl font-bold text-brand-navy md:text-3xl">Product Dashboard</h1>
            <p className="mt-1 text-sm text-text-secondary">Manage each product collection, inventory and accessory categories.</p>
          </div>
          <button onClick={() => handleAddProduct(activeSection)} className="rounded-xl bg-brand-teal px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-blue">+ Add {PRODUCT_SECTIONS.find((item) => item.id === activeSection)?.label}</button>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["Total Products", products.length, "Catalogue products"],
            ["Total Stock", totalStock.toLocaleString("en-IN"), "Available units recorded"],
            ["Featured Products", featuredCount, "Featured catalogue items"],
            ["Out of Stock", outOfStockCount, "Products needing restock"],
          ].map(([label, value, note]) => (
            <div key={label} className="rounded-2xl border border-border bg-white p-5 shadow-card">
              <p className="text-sm text-text-secondary">{label}</p>
              <p className="mt-2 text-2xl font-bold text-brand-navy md:text-3xl">{value}</p>
              <p className="mt-1 text-xs text-text-secondary">{note}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {PRODUCT_SECTIONS.map((section) => (
            <button key={section.id} type="button" onClick={() => { setActiveSection(section.id); setCategoryFilter("All"); setSearch(""); setStatusFilter("All"); }} className={`rounded-2xl border p-4 text-left transition ${activeSection === section.id ? "border-brand-teal bg-surface-soft shadow-sm" : "border-border bg-white hover:border-brand-teal"}`}>
              <div className="flex items-center justify-between">
                <span className="text-2xl">{section.icon}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${activeSection === section.id ? "bg-brand-teal text-white" : "bg-surface-soft text-brand-navy"}`}>{counts[section.id]}</span>
              </div>
              <h2 className="mt-3 font-bold text-brand-navy">{section.label}</h2>
              <p className="mt-1 text-xs text-text-secondary">{section.description}</p>
            </button>
          ))}
        </div>

        {activeSection === "accessory" && (
        <section className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-card md:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-brand-navy">
                Accessory Categories
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Add and manage categories shown in the customer storefront.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchAccessoryCategories}
              disabled={categoryLoading}
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-brand-navy transition hover:border-brand-teal disabled:opacity-50"
            >
              ↻ Refresh
            </button>
          </div>

          <form onSubmit={handleCreateCategory} className="mb-5 flex flex-col gap-2 sm:flex-row">
            <input
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              placeholder="New category name, e.g. Cleaning Sprays"
              maxLength={100}
              className="min-w-0 flex-1 rounded-xl border border-border px-4 py-3 text-sm outline-none focus:border-brand-teal"
              required
            />
            <button
              type="submit"
              disabled={categorySaving || !newCategoryName.trim()}
              className="rounded-xl bg-brand-teal px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-blue disabled:opacity-50"
            >
              {categorySaving ? "Adding..." : "+ Add Category"}
            </button>
          </form>

          {categoryLoading ? (
            <p className="py-5 text-sm text-text-secondary">Loading categories...</p>
          ) : accessoryCategories.length === 0 ? (
            <p className="rounded-xl bg-surface-soft p-4 text-sm text-text-secondary">
              No accessory categories yet. Add your first category above.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {accessoryCategories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-brand-navy">{category.name}</p>
                    <p className="mt-1 truncate text-xs text-text-secondary">{category.slug}</p>
                    <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      category.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-surface-soft text-text-secondary"
                    }`}>
                      {category.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleRenameCategory(category)}
                      className="rounded-lg bg-surface-soft px-3 py-2 text-xs font-semibold text-brand-blue hover:bg-brand-cyan/15"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCategory(category)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                        category.is_active
                          ? "bg-red-50 text-danger hover:bg-red-100"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {category.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>


        )}

        <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-card">
          <div className="border-b border-border p-5 md:p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-bold text-brand-navy">
                  {PRODUCT_SECTIONS.find((item) => item.id === activeSection)?.label} Products
                </h2>
                <p className="mt-1 text-sm text-text-secondary">
                  {sectionProducts.length} product{sectionProducts.length === 1 ? "" : "s"} in this section.
                  {activeSection === "contact_lens" ? " Power and colour lenses are identified from their saved variant information." : ""}
                </p>
              </div>
              <button type="button" onClick={fetchProducts} disabled={loading} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-brand-navy transition hover:border-brand-teal hover:bg-surface-soft disabled:opacity-50">↻ Refresh</button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, brand, category..." className="w-full rounded-xl border border-border px-4 py-3 text-sm text-text-primary outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal sm:col-span-1" />
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-brand-teal">
                <option value="All">All Categories</option>
                {categoriesForSection.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
              </select>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-brand-teal">
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-text-secondary">Loading products...</div>
          ) : error ? (
            <div className="p-6 text-center">
              <p className="text-danger">{error}</p>
              <button type="button" onClick={fetchProducts} className="mt-4 font-semibold text-brand-teal hover:text-brand-blue">Try Again</button>
            </div>
          ) : (
            <>
              <ProductTable products={sectionProducts} section={activeSection} deletingId={deletingId} onEdit={handleEditProduct} onDelete={handleDelete} onAdd={() => handleAddProduct(activeSection)} />
              <div className="border-t border-border px-5 py-4 text-xs text-text-secondary">
                Showing {sectionProducts.length} of {counts[activeSection]} {PRODUCT_SECTIONS.find((item) => item.id === activeSection)?.label.toLowerCase()} products
              </div>
            </>
          )}
        </section>

        <p className="mt-8 text-center text-xs text-text-secondary">Visiglasses Admin Panel</p>
          </>
        )}
      </main>
    </div>
  );
}
