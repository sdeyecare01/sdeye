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
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col md:flex-row">

      {/* SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-100 p-5 md:min-h-screen md:sticky md:top-0 md:h-screen">

        <div className="flex items-center justify-between md:block">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-orange-500 text-white flex items-center justify-center text-2xl font-bold">
                O
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Visiglasses
                </h2>
                <p className="text-xs text-gray-500">
                  Admin Panel
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="md:hidden text-sm text-red-600 font-semibold"
          >
            Logout
          </button>
        </div>

        <div className="hidden md:block border-t border-gray-100 my-7" />

        <p className="hidden md:block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          Management
        </p>

        <nav className="flex md:flex-col gap-2 mt-5 md:mt-0">
          <button
            onClick={() =>
              navigate(`/${ADMIN_PATH}/dashboard`)
            }
            className="flex-1 md:flex-none text-left px-4 py-3 rounded-xl bg-orange-50 text-orange-700 font-semibold"
          >
            <span className="mr-3">▦</span>
            Dashboard
          </button>

          <button
            onClick={handleAddProduct}
            className="flex-1 md:flex-none text-left px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-orange-600 font-medium transition"
          >
            <span className="mr-3">＋</span>
            Add Product
          </button>
        </nav>

        <div className="hidden md:block mt-auto pt-10">
          <div className="bg-[#FFF7EC] rounded-2xl p-4">
            <p className="text-sm font-semibold text-gray-800">
              Visiglasses Store
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Eyewear product management
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="mt-5 w-full text-left px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 font-medium transition"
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
            <p className="text-sm text-orange-600 font-semibold">
              Visiglasses / ADMIN
            </p>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
              Product Dashboard
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage your eyewear catalogue and inventory.
            </p>
          </div>

          <button
            onClick={handleAddProduct}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            + Add New Product
          </button>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <p className="text-sm text-gray-500">
              Total Products
            </p>
            <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
              {products.length}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Catalogue products
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <p className="text-sm text-gray-500">
              Total Stock
            </p>
            <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
              {totalStock.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Available units recorded
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <p className="text-sm text-gray-500">
              Featured Products
            </p>
            <p className="text-2xl md:text-3xl font-bold text-orange-600 mt-2">
              {featuredCount}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Featured catalogue items
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100">
            <p className="text-sm text-gray-500">
              Out of Stock
            </p>
            <p className="text-2xl md:text-3xl font-bold text-red-500 mt-2">
              {products.filter(
                (product) => Number(product.stock) <= 0
              ).length}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Products needing restock
            </p>
          </div>
        </div>

        {/* PRODUCT MANAGEMENT */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm">

          <div className="p-5 md:p-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Manage Products
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  View, edit and delete eyewear products.
                </p>
              </div>

              <button
                onClick={fetchProducts}
                disabled={loading}
                className="border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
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
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-400"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white outline-none focus:border-orange-400"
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
            <div className="py-16 text-center text-gray-500">
              Loading products...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="p-6 text-center">
              <p className="text-red-600">{error}</p>
              <button
                onClick={fetchProducts}
                className="mt-4 text-orange-600 font-semibold"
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
                    <tr className="bg-[#FAF8F4] text-gray-500">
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
                        className="border-t border-gray-100 hover:bg-[#FFFCF7]"
                      >
                        <td className="px-5 py-4 text-gray-500">
                          #{product.id}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <img
                              src={product.images?.[0]?.image_url || ""}
                              alt={product.name}
                              className="w-14 h-14 rounded-xl object-contain bg-[#F7F2E9]"
                            />

                            <div>
                              <p className="font-semibold text-gray-900">
                                {product.name}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {product.brand || "No brand specified"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {product.category || "—"}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {product.frame_type || "—"}
                        </td>

                        <td className="px-5 py-4 font-semibold text-gray-900 whitespace-nowrap">
                          ₹{formatPrice(product.price)}
                        </td>

                        <td className="px-5 py-4">
                          <span className={
                            Number(product.stock) > 0
                              ? "text-green-700"
                              : "text-red-600"
                          }>
                            {product.stock ?? 0}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {product.is_featured ? (
                            <span className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold">
                              Featured
                            </span>
                          ) : (
                            <span className="text-gray-400 text-xs">
                              Standard
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEditProduct(product.id)}
                              className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(product)}
                              disabled={deletingId === product.id}
                              className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-medium disabled:opacity-50"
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
                    className="border border-gray-100 rounded-2xl p-4"
                  >
                    <div className="flex gap-4">
                      <img
                        src={product.images?.[0]?.image_url || ""}
                        alt={product.name}
                        className="w-24 h-24 rounded-xl object-contain bg-[#F7F2E9]"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-orange-600 font-semibold">
                          {product.brand || "Visiglasses"}
                        </p>

                        <h3 className="font-bold text-gray-900 mt-1">
                          {product.name}
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                          {product.category || "Uncategorised"}
                        </p>

                        <p className="font-bold text-gray-900 mt-2">
                          ₹{formatPrice(product.price)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 text-sm">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-500 text-xs">Frame Type</p>
                        <p className="font-medium mt-1">
                          {product.frame_type || "—"}
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-500 text-xs">Stock</p>
                        <p className="font-medium mt-1">
                          {product.stock ?? 0}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => handleEditProduct(product.id)}
                        className="flex-1 bg-blue-50 text-blue-700 font-semibold py-2.5 rounded-xl"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(product)}
                        disabled={deletingId === product.id}
                        className="flex-1 bg-red-50 text-red-600 font-semibold py-2.5 rounded-xl disabled:opacity-50"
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
                  <h3 className="font-semibold text-gray-900">
                    No products found
                  </h3>
                  <p className="text-sm text-gray-500 mt-2">
                    Try another search or add a new eyewear product.
                  </p>

                  <button
                    onClick={handleAddProduct}
                    className="mt-5 bg-orange-500 text-white px-6 py-2.5 rounded-xl font-semibold"
                  >
                    Add Product
                  </button>
                </div>
              )}

              <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
                Showing {filteredProducts.length} of {products.length} products
              </div>
            </>
          )}
        </section>

        <p className="text-center text-xs text-gray-400 mt-8">
          Visiglasses Admin Panel
        </p>
      </main>
    </div>
  );
}
