
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const INITIAL_FORM = {
  name: "",
  description: "",
  brand: "Visiglasses",
  category: "",
  gender: "",
  price: "",
  original_price: "",
  frame_type: "",
  frame_shape: "",
  frame_material: "",
  lens_type: "",
  lens_features: "",
  frame_colors: "",
  sizes: "",
  specifications: '{\n  "frame_width": "",\n  "bridge_width": "",\n  "temple_length": "",\n  "lens_width": "",\n  "warranty": ""\n}',
  stock: 10,
  is_featured: false,
  is_active: true,
};

const inputClass =
  "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-text-primary";

const splitValues = (value) =>
  value.split(",").map((item) => item.trim()).filter(Boolean);

export default function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.category || !form.price) {
      alert("Please fill all required fields.");
      return;
    }

    if (!images.length) {
      alert("Please upload at least one product image.");
      return;
    }

    if (Number(form.price) < 0 || Number(form.stock) < 0) {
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
        throw new Error("Specifications must be a JSON object.");
      }
    } catch {
      alert("Please enter valid JSON in the specifications field.");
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

    // Do not send an empty string for an optional numeric field.
    if (form.original_price !== "") {
      formData.append("original_price", form.original_price);
    }

    formData.append(
      "lens_features",
      JSON.stringify(splitValues(form.lens_features))
    );

    formData.append(
      "frame_colors",
      JSON.stringify(splitValues(form.frame_colors))
    );

    formData.append(
      "sizes",
      JSON.stringify(splitValues(form.sizes))
    );

    formData.append(
      "specifications",
      JSON.stringify(parsedSpecifications)
    );

    images.forEach((image) => {
      formData.append("images", image);
    });

    try {
      setLoading(true);

      await API.post(`/${ADMIN_PATH}/add-product`, formData);

      alert("Visiglasses product added successfully!");

      setForm(INITIAL_FORM);
      setImages([]);
    } catch (error) {
      console.error("Product upload error:", error);

      alert(
        error.response?.data?.detail ||
          "Unable to add product. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-7">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy shadow-sm transition hover:border-brand-teal hover:bg-surface-soft hover:text-brand-teal"
          >
            <span className="text-lg">←</span>
            Back to Dashboard
          </button>

          <p className="text-sm font-semibold uppercase tracking-wider text-brand-teal">
            Visiglasses Administration
          </p>

          <h1 className="mt-1 text-3xl font-bold text-brand-navy">
            Add Eyewear Product
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            Add sunglasses, eyeglasses and other eyewear products.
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
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Premium Aviator Sunglasses"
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
                  placeholder="Visiglasses"
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <select
                  name="category"
                  value={form.category}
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
                  placeholder="Describe the eyewear product..."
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
                  <option value="Acetate">Acetate</option>
                  <option value="Fibre">Fibre</option>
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
                  className={inputClass}
                  placeholder="Black, Brown, Gold"
                />
                <p className="mt-1 text-xs text-text-secondary">
                  Separate multiple colours with commas.
                </p>
              </div>

              <div>
                <label className={labelClass}>Available Sizes</label>
                <input
                  name="sizes"
                  value={form.sizes}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Small, Medium, Large"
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
                  className={inputClass}
                  placeholder="UV400, Anti-Glare, Scratch Resistant"
                />
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* PRICING */}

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
                  value={form.price}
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
                <label className={labelClass}>Available Stock</label>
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

          {/* IMAGES */}

          <section>
            <h2 className="mb-4 text-lg font-bold text-brand-navy">
              06. Product Images
            </h2>

            <label className={labelClass}>
              Upload Images * (JPG, PNG, WEBP; max 5 MB each)
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => setImages(Array.from(e.target.files || []))}
              className={inputClass}
            />

            {images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.map((image, index) => (
                  <span
                    key={`${image.name}-${index}`}
                    className="rounded-full border border-border bg-surface-soft px-3 py-1 text-xs font-medium text-brand-teal"
                  >
                    {image.name}
                  </span>
                ))}
              </div>
            )}
          </section>

          <hr className="border-border" />

          {/* VISIBILITY */}

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-brand-navy">
              07. Product Visibility
            </h2>

            <label className="flex items-center gap-3 text-sm text-text-body">
              <input
                type="checkbox"
                name="is_featured"
                checked={form.is_featured}
                onChange={handleChange}
                className="h-4 w-4 accent-brand-teal"
              />
              Show as featured product
            </label>

            <label className="flex items-center gap-3 text-sm text-text-body">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                className="h-4 w-4 accent-brand-teal"
              />
              Make product visible in store
            </label>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-brand-teal py-3.5 font-bold text-white shadow-sm transition hover:bg-brand-blue hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Uploading Product..." : "Add Product to Visiglasses"}
          </button>
        </form>
      </div>
    </div>
  );
}
