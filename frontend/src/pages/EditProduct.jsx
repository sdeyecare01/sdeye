
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-brand-navy outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-brand-navy";

const splitValues = (value) =>
  value.split(",").map((item) => item.trim()).filter(Boolean);

const getError = (error) =>
  error.response?.data?.detail || "Something went wrong. Please try again.";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingImage, setDeletingImage] = useState(null);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setFetching(true);

      const res = await API.get(`/products/${id}`);
      const product = res.data;

      setForm({
        ...product,
        brand: product.brand || "",
        gender: product.gender || "",
        description: product.description || "",
        original_price: product.original_price ?? "",
        frame_type: product.frame_type || "",
        frame_shape: product.frame_shape || "",
        frame_material: product.frame_material || "",
        lens_type: product.lens_type || "",
        lens_features: (product.lens_features || []).join(", "),
        frame_colors: (product.frame_colors || []).join(", "),
        sizes: (product.sizes || []).join(", "),
        specifications: JSON.stringify(
          product.specifications || {},
          null,
          2
        ),
        is_featured: Boolean(product.is_featured),
        is_active: product.is_active !== false,
        stock: product.stock ?? 0,
      });

      setExistingImages(product.images || []);
    } catch (error) {
      console.error("Product loading error:", error);
      alert(getError(error));
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDeleteImage = async (imageId) => {
    if (existingImages.length <= 1) {
      alert("Keep at least one product image.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this image?")) {
      return;
    }

    try {
      setDeletingImage(imageId);

      await API.delete(
        `/${ADMIN_PATH}/delete-product-image/${imageId}`
      );

      setExistingImages((prev) =>
        prev.filter((image) => image.id !== imageId)
      );

      alert("Image deleted successfully.");
    } catch (error) {
      console.error("Image deletion error:", error);
      alert(getError(error));
    } finally {
      setDeletingImage(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.category || form.price === "") {
      alert("Please complete all required fields.");
      return;
    }

    if (
      Number(form.price) < 0 ||
      Number(form.stock) < 0 ||
      (form.original_price !== "" &&
        Number(form.original_price) < 0)
    ) {
      alert("Price and stock cannot be negative.");
      return;
    }

    let parsedSpecifications;

    try {
      parsedSpecifications = JSON.parse(form.specifications || "{}");

      if (
        !parsedSpecifications ||
        typeof parsedSpecifications !== "object" ||
        Array.isArray(parsedSpecifications)
      ) {
        throw new Error("Invalid specifications");
      }
    } catch {
      alert("Please enter valid JSON in specifications.");
      return;
    }

    const formData = new FormData();

    const fields = [
      "name",
      "description",
      "brand",
      "category",
      "gender",
      "price",
      "frame_type",
      "frame_shape",
      "frame_material",
      "lens_type",
      "stock",
      "is_featured",
      "is_active",
    ];

    fields.forEach((field) => {
      formData.append(field, String(form[field] ?? ""));
    });

    if (form.original_price !== "") {
      formData.append("original_price", form.original_price);
    }

    formData.append(
      "lens_features",
      JSON.stringify(splitValues(form.lens_features || ""))
    );

    formData.append(
      "frame_colors",
      JSON.stringify(splitValues(form.frame_colors || ""))
    );

    formData.append(
      "sizes",
      JSON.stringify(splitValues(form.sizes || ""))
    );

    formData.append(
      "specifications",
      JSON.stringify(parsedSpecifications)
    );

    newImages.forEach((image) => {
      formData.append("images", image);
    });

    try {
      setLoading(true);

      await API.put(
        `/${ADMIN_PATH}/update-product/${id}`,
        formData
      );

      alert("Visiglasses product updated successfully!");

      navigate(`/${ADMIN_PATH}/dashboard`);
    } catch (error) {
      console.error("Product update error:", error);
      alert(getError(error));
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <p className="font-semibold text-brand-teal">
          Loading product...
        </p>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <p className="text-text-secondary">Product could not be loaded.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page p-4 md:p-8">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <div className="mb-7">
          <button
            type="button"
            onClick={() => navigate(`/${ADMIN_PATH}/dashboard`)}
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy shadow-sm transition hover:border-brand-teal hover:bg-surface-soft hover:text-brand-teal"
          >
            <span className="text-lg">←</span>
            Back to Dashboard
          </button>

          <p className="text-sm font-semibold uppercase tracking-wider text-brand-teal">
            Visiglasses Administration
          </p>

          <h1 className="mt-1 text-3xl font-bold text-brand-navy">
            Edit Eyewear Product
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            Update product information, frame details and images.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-border bg-white p-5 shadow-card md:p-8"
        >
          {/* BASIC INFORMATION */}

          <section>
            <h2 className="mb-4 text-lg font-bold text-brand-navy">
              01. Basic Information
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>Product Name *</label>
                <input
                  name="name"
                  value={form.name || ""}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Brand</label>
                <input
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <select
                  name="category"
                  value={form.category || ""}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select category</option>
                  <option value="Eyeglasses">Eyeglasses</option>
                  <option value="Sunglasses">Sunglasses</option>
                  <option value="Power Glasses">Power Glasses</option>
                  <option value="Kids">Kids Eyewear</option>
                  <option value="Contact Lenses">Contact Lenses</option>
                  <option value="Accessories">Eyewear Accessories</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Gender</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* FRAME INFORMATION */}

          <section>
            <h2 className="mb-4 text-lg font-bold text-brand-navy">
              02. Frame Information
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Frame Type</label>
                <select
                  name="frame_type"
                  value={form.frame_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select frame type</option>
                  <option value="Full Rim">Full Rim</option>
                  <option value="Half Rim">Half Rim</option>
                  <option value="Rimless">Rimless</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Frame Shape</label>
                <select
                  name="frame_shape"
                  value={form.frame_shape}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select frame shape</option>
                  <option value="Round">Round</option>
                  <option value="Square">Square</option>
                  <option value="Rectangle">Rectangle</option>
                  <option value="Aviator">Aviator</option>
                  <option value="Wayfarer">Wayfarer</option>
                  <option value="Cat Eye">Cat Eye</option>
                  <option value="Oval">Oval</option>
                  <option value="Geometric">Geometric</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Frame Material</label>
                <select
                  name="frame_material"
                  value={form.frame_material}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select material</option>
                  <option value="Metal">Metal</option>
                  <option value="Fibre">Fibre</option>
                  <option value="Acetate">Acetate</option>
                  <option value="TR90">TR90</option>
                  <option value="Plastic">Plastic</option>
                  <option value="Titanium">Titanium</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Frame Colours</label>
                <input
                  name="frame_colors"
                  value={form.frame_colors}
                  onChange={handleChange}
                  placeholder="Black, Brown, Gold"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Available Sizes</label>
                <input
                  name="sizes"
                  value={form.sizes}
                  onChange={handleChange}
                  placeholder="Small, Medium, Large"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* LENS INFORMATION */}

          <section>
            <h2 className="mb-4 text-lg font-bold text-brand-navy">
              03. Lens Information
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Lens Type</label>
                <select
                  name="lens_type"
                  value={form.lens_type}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select lens type</option>
                  <option value="Single Vision">Single Vision</option>
                  <option value="Bifocal">Bifocal</option>
                  <option value="Progressive">Progressive</option>
                  <option value="Blue Light">Blue Light</option>
                  <option value="Polarized">Polarized</option>
                  <option value="Photochromic">Photochromic</option>
                  <option value="Zero Power">Zero Power</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Lens Features</label>
                <input
                  name="lens_features"
                  value={form.lens_features}
                  onChange={handleChange}
                  placeholder="UV400, Anti-Glare"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* PRICE AND STOCK */}

          <section>
            <h2 className="mb-4 text-lg font-bold text-brand-navy">
              04. Pricing & Inventory
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Selling Price (₹) *</label>
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price ?? ""}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Original Price (₹)</label>
                <input
                  name="original_price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.original_price}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Stock</label>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* SPECIFICATIONS */}

          <section>
            <h2 className="mb-2 text-lg font-bold text-brand-navy">
              05. Technical Specifications
            </h2>

            <p className="mb-3 text-xs text-text-secondary">
              Enter specifications as a valid JSON object.
            </p>

            <textarea
              name="specifications"
              value={form.specifications}
              onChange={handleChange}
              rows={7}
              className={`${inputClass} font-mono text-xs`}
            />
          </section>

          <hr className="border-border" />

          {/* EXISTING IMAGES */}

          <section>
            <h2 className="mb-4 text-lg font-bold text-brand-navy">
              06. Existing Product Images
            </h2>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {existingImages.map((image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-border bg-white"
                >
                  <img
                    src={image.image_url}
                    alt={form.name}
                    className="h-32 w-full object-cover bg-surface-muted"
                  />

                  <button
                    type="button"
                    disabled={deletingImage === image.id}
                    onClick={() => handleDeleteImage(image.id)}
                    className="w-full bg-red-50 px-2 py-2 text-xs font-semibold text-danger hover:bg-red-100 disabled:opacity-50 transition"
                  >
                    {deletingImage === image.id
                      ? "Deleting..."
                      : "Remove Image"}
                  </button>
                </div>
              ))}

              {existingImages.length === 0 && (
                <p className="col-span-full text-sm text-text-secondary">
                  No existing images.
                </p>
              )}
            </div>
          </section>

          {/* NEW IMAGES */}

          <section>
            <h2 className="mb-3 text-lg font-bold text-brand-navy">
              07. Add More Images
            </h2>

            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setNewImages(Array.from(e.target.files || []))
              }
              className={inputClass}
            />

            <p className="mt-2 text-xs text-text-secondary">
              JPG, PNG and WEBP. Maximum 5 MB per image.
            </p>

            {newImages.length > 0 && (
              <p className="mt-2 text-sm text-brand-teal">
                {newImages.length} new image(s) selected.
              </p>
            )}
          </section>

          <hr className="border-border" />

          {/* VISIBILITY */}

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-brand-navy">
              08. Product Visibility
            </h2>

            <label className="flex items-center gap-3 text-sm text-text-body">
              <input
                type="checkbox"
                name="is_featured"
                checked={form.is_featured}
                onChange={handleChange}
                className="h-4 w-4 accent-brand-teal"
              />
              Featured Product
            </label>

            <label className="flex items-center gap-3 text-sm text-text-body">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                className="h-4 w-4 accent-brand-teal"
              />
              Active Product
            </label>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-teal py-3.5 font-bold text-white transition hover:bg-brand-blue disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Updating Product..." : "Save Changes"}
          </button>

        </form>
      </div>
    </div>
  );
}
