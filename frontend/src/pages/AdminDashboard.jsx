
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

export default function AdminDashboard() {
  const navigate = useNavigate();

  const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/products");

      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Admin products error:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = search.toLowerCase().trim();

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        [
          product.name,
          product.brand,
          product.category,
          product.frame_type,
          product.frame_shape,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0
  );

  const featuredCount = products.filter(
    (product) => product.is_featured
  ).length;

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product.id);

      await API.delete(
        `/${ADMIN_PATH}/delete-product/${product.id}`
      );

      setProducts((previous) =>
        previous.filter((item) => item.id !== product.id)
      );

      alert("Product deleted successfully.");
    } catch (err) {
      console.error("Delete product error:", err);

      alert(
        err.response?.data?.detail ||
          "Unable to delete this product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate(`/${ADMIN_PATH}/login`);
  };

  const handleAddProduct = () => {
    navigate(`/${ADMIN_PATH}/add-product`);
  };

  const handleEditProduct = (id) => {
    navigate(`/${ADMIN_PATH}/edit-product/${id}`);
  };

  return (
    <div className="min-h-screen bg-page flex flex-col md:flex-row">

      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r border-border p-5 md:min-h-screen md:sticky md:top-0 md:h-screen">

        <div className="flex items-center justify-between md:block">
          <div>
            <div className="flex items-center gap-3">
<img
              src="/logo.png"
              alt="Visiglasses"
              className="h-12 w-auto object-contain"
            />

              <div>
                <h2 className="text-xl font-bold text-brand-navy">
                  Visiglasses
                </h2>
                <p className="text-xs text-text-secondary">
                  Admin Panel
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="md:hidden text-sm text-danger font-semibold"
          >
            Logout
          </button>
        </div>

        <div className="hidden md:block border-t border-border my-7" />

        <p className="hidden md:block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-3">
          Management
        </p>

        <nav className="flex md:flex-col gap-2 mt-5 md:mt-0">
          <button
            onClick={() =>
              navigate(`/${ADMIN_PATH}/dashboard`)
            }
            className="flex-1 md:flex-none text-left px-4 py-3 rounded-xl bg-surface-soft text-brand-teal font-semibold"
          >
            <span className="mr-3">▦</span>
            Dashboard
          </button>

          <button
            onClick={handleAddProduct}
            className="flex-1 md:flex-none text-left px-4 py-3 rounded-xl text-text-body hover:bg-surface-soft hover:text-brand-teal font-medium transition"
          >
            <span className="mr-3">＋</span>
            Add Product
          </button>
        </nav>

        <div className="hidden md:block mt-auto pt-10">
          <div className="bg-surface-soft rounded-2xl p-4 border border-border">
            <p className="text-sm font-semibold text-brand-navy">
              Visiglasses Store
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Eyewear product management
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="mt-5 w-full text-left px-4 py-3 rounded-xl text-danger hover:bg-red-50 font-medium transition"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 p-4 md:p-8 lg:p-10">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-brand-teal font-semibold">
              Visiglasses / ADMIN
            </p>

            <h1 className="text-2xl md:text-3xl font-bold text-brand-navy mt-1">
              Product Dashboard
            </h1>

            <p className="text-sm text-text-secondary mt-1">
              Manage your eyewear catalogue and inventory.
            </p>
          </div>

          <button
            onClick={handleAddProduct}
            className="bg-brand-teal hover:bg-brand-blue text-white font-semibold px-6 py-3 rounded-xl transition shadow-sm"
          >
            + Add New Product
          </button>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <div className="bg-white rounded-2xl p-5 border border-border shadow-card">
            <p className="text-sm text-text-secondary">
              Total Products
            </p>
            <p className="text-2xl md:text-3xl font-bold text-brand-navy mt-2">
              {products.length}
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Catalogue products
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-border shadow-card">
            <p className="text-sm text-text-secondary">
              Total Stock
            </p>
            <p className="text-2xl md:text-3xl font-bold text-brand-navy mt-2">
              {totalStock.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Available units recorded
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-border shadow-card">
            <p className="text-sm text-text-secondary">
              Featured Products
            </p>
            <p className="text-2xl md:text-3xl font-bold text-brand-teal mt-2">
              {featuredCount}
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Featured catalogue items
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-border shadow-card">
            <p className="text-sm text-text-secondary">
              Out of Stock
            </p>
            <p className="text-2xl md:text-3xl font-bold text-danger mt-2">
              {products.filter(
                (product) => Number(product.stock) <= 0
              ).length}
            </p>
            <p className="text-xs text-text-secondary mt-1">
              Products needing restock
            </p>
          </div>
        </div>

        {/* PRODUCT MANAGEMENT */}
        <section className="bg-white rounded-2xl border border-border shadow-card">

          <div className="p-5 md:p-6 border-b border-border">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-brand-navy">
                  Manage Products
                </h2>
                <p className="text-sm text-text-secondary mt-1">
                  View, edit and delete eyewear products.
                </p>
              </div>

              <button
                onClick={fetchProducts}
                disabled={loading}
                className="border border-border px-4 py-2 rounded-lg text-sm font-medium text-brand-navy hover:bg-surface-soft hover:border-brand-teal disabled:opacity-50 transition"
              >
                ↻ Refresh
              </button>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="grid sm:grid-cols-2 gap-3 mt-5">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, brand, frame type..."
                className="w-full border border-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full border border-border rounded-xl px-4 py-3 text-sm bg-white text-text-primary outline-none focus:border-brand-teal"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "All"
                      ? "All Categories"
                      : category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="py-16 text-center text-text-secondary">
              Loading products...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="p-6 text-center">
              <p className="text-danger">{error}</p>
              <button
                onClick={fetchProducts}
                className="mt-4 text-brand-teal font-semibold hover:text-brand-blue"
              >
                Try Again
              </button>
            </div>
          )}

          {/* DESKTOP TABLE */}
          {!loading && !error && (
            <>
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-surface-muted text-text-secondary">
                      <th className="text-left px-5 py-4 font-semibold">ID</th>
                      <th className="text-left px-5 py-4 font-semibold">Product</th>
                      <th className="text-left px-5 py-4 font-semibold">Category</th>
                      <th className="text-left px-5 py-4 font-semibold">Frame</th>
                      <th className="text-left px-5 py-4 font-semibold">Price</th>
                      <th className="text-left px-5 py-4 font-semibold">Stock</th>
                      <th className="text-left px-5 py-4 font-semibold">Status</th>
                      <th className="text-right px-5 py-4 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="border-t border-border hover:bg-surface-soft/50 transition"
                      >
                        <td className="px-5 py-4 text-text-secondary">
                          #{product.id}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <img
                              src={product.images?.[0]?.image_url || ""}
                              alt={product.name}
                              className="w-14 h-14 rounded-xl object-contain bg-surface-muted"
                            />

                            <div>
                              <p className="font-semibold text-brand-navy">
                                {product.name}
                              </p>
                              <p className="text-xs text-text-secondary mt-1">
                                {product.brand || "No brand specified"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-text-body">
                          {product.category || "—"}
                        </td>

                        <td className="px-5 py-4 text-text-body">
                          {product.frame_type || "—"}
                        </td>

                        <td className="px-5 py-4 font-semibold text-brand-navy whitespace-nowrap">
                          ₹{formatPrice(product.price)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={
                              Number(product.stock) > 0
                                ? "text-success font-medium"
                                : "text-danger font-medium"
                            }
                          >
                            {product.stock ?? 0}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {product.is_featured ? (
                            <span className="bg-surface-soft text-brand-teal px-3 py-1 rounded-full text-xs font-semibold">
                              Featured
                            </span>
                          ) : (
                            <span className="text-text-secondary text-xs">
                              Standard
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEditProduct(product.id)}
                              className="px-3 py-2 rounded-lg bg-surface-soft text-brand-blue hover:bg-brand-cyan/15 font-medium transition"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(product)}
                              disabled={deletingId === product.id}
                              className="px-3 py-2 rounded-lg bg-red-50 text-danger hover:bg-red-100 font-medium disabled:opacity-50"
                            >
                              {deletingId === product.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE AND TABLET CARDS */}
              <div className="lg:hidden p-4 space-y-4">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="border border-border rounded-2xl p-4 bg-white shadow-sm"
                  >
                    <div className="flex gap-4">
                      <img
                        src={product.images?.[0]?.image_url || ""}
                        alt={product.name}
                        className="w-24 h-24 rounded-xl object-contain bg-surface-muted"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-brand-teal font-semibold">
                          {product.brand || "Visiglasses"}
                        </p>

                        <h3 className="font-bold text-brand-navy mt-1">
                          {product.name}
                        </h3>

                        <p className="text-sm text-text-secondary mt-1">
                          {product.category || "Uncategorised"}
                        </p>

                        <p className="font-bold text-brand-navy mt-2">
                          ₹{formatPrice(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
                      <div className="bg-surface-muted rounded-lg p-3">
                        <p className="text-text-secondary text-xs">Frame Type</p>
                        <p className="font-medium text-brand-navy mt-1">
                          {product.frame_type || "—"}
                        </p>
                      </div>

                      <div className="bg-surface-muted rounded-lg p-3">
                        <p className="text-text-secondary text-xs">Stock</p>
                        <p className="font-medium text-brand-navy mt-1">
                          {product.stock ?? 0}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => handleEditProduct(product.id)}
                        className="flex-1 bg-surface-soft text-brand-blue font-semibold py-2.5 rounded-xl hover:bg-brand-cyan/15 transition"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product.id}
                        className="flex-1 bg-red-50 text-danger font-semibold py-2.5 rounded-xl disabled:opacity-50 hover:bg-red-100 transition"
                      >
                        {deletingId === product.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* EMPTY STATE */}
              {filteredProducts.length === 0 && (
                <div className="py-14 px-5 text-center">
                  <div className="text-4xl mb-3">👓</div>
                  <h3 className="font-semibold text-brand-navy">
                    No products found
                  </h3>
                  <p className="text-sm text-text-secondary mt-2">
                    Try another search or add a new eyewear product.
                  </p>

                  <button
                    onClick={handleAddProduct}
                    className="mt-5 bg-brand-teal hover:bg-brand-blue text-white px-6 py-2.5 rounded-xl font-semibold transition"
                  >
                    Add Product
                  </button>
                </div>
              )}

              <div className="border-t border-border px-5 py-4 text-xs text-text-secondary">
                Showing {filteredProducts.length} of {products.length} products
              </div>
            </>
          )}
        </section>

        <p className="text-center text-xs text-text-secondary mt-8">
          Visiglasses Admin Panel
        </p>
      </main>
    </div>
  );
}
