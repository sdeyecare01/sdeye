import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../services/api";
import ContactLensVariants, { buildContactLensSpecifications, createDefaultVariants, getVariantTotals } from "../components/admin/ContactLensVariants";
import { prepareProductImages } from "../utils/imageCompression";

const INITIAL_FORM = {
  name: "", product_type: "eyewear", accessory_category_id: "", description: "", brand: "Visiglasses", category: "",
  gender: "", price: "", original_price: "", frame_type: "", frame_shape: "", frame_material: "", lens_type: "",
  lens_features: "", frame_colors: "", sizes: "", specifications: '{\n  "frame_width": "",\n  "bridge_width": "",\n  "temple_length": "",\n  "lens_width": "",\n  "warranty": ""\n}',
  stock: 10, is_featured: false, is_active: true, is_offer: false,
};
const inputClass = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";
const labelClass = "mb-1.5 block text-sm font-semibold text-text-primary";
const splitValues = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);
const validTypes = ["eyewear", "contact_lens", "accessory"];

export default function AddProduct() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialType = validTypes.includes(searchParams.get("product_type")) ? searchParams.get("product_type") : "eyewear";
  const [form, setForm] = useState({ ...INITIAL_FORM, product_type: initialType, category: initialType === "contact_lens" ? "Contact Lenses" : "" });
  const [images, setImages] = useState([]);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [lensType, setLensType] = useState("power");
  const [variants, setVariants] = useState(createDefaultVariants("power"));
  const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;

  useEffect(() => {
    let cancelled = false;
    API.get("/accessory-categories").then((response) => {
      if (!cancelled) setAccessoryCategories(Array.isArray(response.data) ? response.data : []);
    }).catch((error) => console.error("Accessory categories error:", error)).finally(() => { if (!cancelled) setCategoriesLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleProductType = (value) => {
    setForm((prev) => ({ ...prev, product_type: value, category: value === "contact_lens" ? "Contact Lenses" : value === "accessory" ? "Accessories" : "", accessory_category_id: "", lens_type: "" }));
    if (value === "contact_lens") { setLensType("power"); setVariants(createDefaultVariants("power")); }
  };

  const handleImageSelection = async (event) => {
    const input = event.target;
    setImages([]);
    if (!input.files?.length) return;

    setImageProcessing(true);
    try {
      const result = await prepareProductImages(input.files);
      setImages(result.files);

      if (result.rejected.length) {
        alert(`These image(s) are larger than 1 MB and were not selected:\\n${result.rejected.join("\\n")}\\n\\nPlease choose images smaller than 1 MB for better upload.`);
      }
      if (result.files.length) {
        const total = result.files.reduce((sum, file) => sum + file.size, 0);
        alert(`${result.files.length} image(s) ready. Images have been optimized for upload (target approximately 280 KB each).`);
      } else if (!result.rejected.length) {
        alert("Please select valid JPG, PNG or WEBP images.");
      }
    } catch (error) {
      console.error("Image compression error:", error);
      alert(error.message || "Unable to compress the selected images.");
      setImages([]);
    } finally {
      setImageProcessing(false);
      input.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isContact = form.product_type === "contact_lens";
    const isAccessory = form.product_type === "accessory";
    if (!form.name.trim() || (!isContact && !isAccessory && !form.category) || (isAccessory && !form.accessory_category_id)) return alert("Please complete all required fields.");
    if (imageProcessing) return alert("Please wait while images are being optimized.");
    if (!images.length) return alert("Please upload at least one image smaller than 1 MB.");
    let specifications;
    if (isContact) {
      if (!variants.length) return alert("Add at least one contact lens variant.");
      if (variants.some((v) => !v.price || Number(v.price) < 0 || !Number.isInteger(Number(v.stock)) || Number(v.stock) < 0)) return alert("Every variant needs a valid price and whole-number stock.");
      if (lensType === "power" && variants.some((v) => !v.power || !Number.isFinite(Number(v.power)) || Number(v.power) === 0)) return alert("Power lens variants must have a valid non-zero power.");
      if (lensType === "colour" && variants.some((v) => !v.colour.trim() || (v.power_type === "powered" && (!v.power || !Number.isFinite(Number(v.power)) || Number(v.power) === 0)))) return alert("Enter a colour and valid power for each colour lens variant.");
      specifications = buildContactLensSpecifications(lensType, variants);
      const seen = new Set();
      for (const v of specifications.variants) {
        const key = lensType === "power" ? String(Number(v.power)) : `${v.colour.toLowerCase()}|${v.power_type}|${Number(v.power)}`;
        if (seen.has(key)) return alert("Duplicate contact lens variants are not allowed.");
        seen.add(key);
      }
    } else {
      try { specifications = JSON.parse(form.specifications || "{}"); if (!specifications || typeof specifications !== "object" || Array.isArray(specifications)) throw new Error(); }
      catch { return alert("Please enter valid JSON in the specifications field."); }
    }
    const totals = isContact ? getVariantTotals(variants) : { price: Number(form.price), stock: Number(form.stock) };
    if (!isContact && (form.price === "" || totals.price < 0 || totals.stock < 0)) return alert("Enter a valid price and stock.");
    if (form.original_price !== "" && Number(form.original_price) < 0) return alert("Original price cannot be negative.");

    const formData = new FormData();
    const fields = ["name", "description", "brand", "gender", "product_type", "frame_type", "frame_shape", "frame_material", "lens_type", "is_featured", "is_active", "is_offer"];
    fields.forEach((field) => formData.append(field, String(form[field] ?? "")));
    formData.append("category", isAccessory ? "Accessories" : isContact ? "Contact Lenses" : form.category);
    formData.append("price", String(totals.price));
    formData.append("stock", String(totals.stock));
    if (isAccessory) formData.append("accessory_category_id", form.accessory_category_id);
    if (form.original_price !== "") formData.append("original_price", form.original_price);
    formData.append("lens_features", JSON.stringify(isContact ? [] : splitValues(form.lens_features)));
    formData.append("frame_colors", JSON.stringify(isContact || isAccessory ? [] : splitValues(form.frame_colors)));
    formData.append("sizes", JSON.stringify(isContact || isAccessory ? [] : splitValues(form.sizes)));
    formData.append("specifications", JSON.stringify(specifications));
    images.forEach((image) => formData.append("images", image));

    try {
      setLoading(true);
      await API.post(`/${ADMIN_PATH}/add-product`, formData);
      alert("Visiglasses product added successfully!");
      navigate(`/${ADMIN_PATH}/dashboard`);
    } catch (error) {
      console.error("Product upload error:", error);
      alert(error.response?.data?.detail || "Unable to add product. Please check your backend.");
    } finally { setLoading(false); }
  };

  const heading = form.product_type === "contact_lens" ? "Add Contact Lens Product" : form.product_type === "accessory" ? "Add Accessory Product" : "Add Eyewear Product";
  return (
    <div className="min-h-screen bg-page p-4 md:p-8"><div className="mx-auto max-w-4xl">
      <div className="mb-7"><button type="button" onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy shadow-sm transition hover:border-brand-teal hover:text-brand-teal">← Back to Dashboard</button><p className="text-sm font-semibold uppercase tracking-wider text-brand-teal">Visiglasses Administration</p><h1 className="mt-1 text-3xl font-bold text-brand-navy">{heading}</h1><p className="mt-2 text-sm text-text-secondary">Create and manage your product catalogue.</p></div>
      <form onSubmit={handleSubmit} className="space-y-7 rounded-2xl border border-border bg-white p-5 shadow-card md:p-8">
        <section><h2 className="mb-4 text-lg font-bold text-brand-navy">01. Basic Information</h2><div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><label className={labelClass}>Product Name *</label><input name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="Enter product name" required /></div>
          <div><label className={labelClass}>Brand</label><input name="brand" value={form.brand} onChange={handleChange} className={inputClass} placeholder="Visiglasses" /></div>
          <div><label className={labelClass}>Product Type *</label><select value={form.product_type} onChange={(e) => handleProductType(e.target.value)} className={inputClass}><option value="eyewear">Eyewear</option><option value="contact_lens">Contact Lens</option><option value="accessory">Accessory</option></select></div>
          {form.product_type === "accessory" ? <div><label className={labelClass}>Accessory Category *</label><select name="accessory_category_id" value={form.accessory_category_id} onChange={handleChange} className={inputClass} required disabled={categoriesLoading}><option value="">{categoriesLoading ? "Loading categories..." : "Select category"}</option>{accessoryCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>{!categoriesLoading && !accessoryCategories.length && <p className="mt-1 text-xs text-danger">Create an active accessory category in the dashboard first.</p>}</div> : form.product_type === "eyewear" ? <div><label className={labelClass}>Category *</label><select name="category" value={form.category} onChange={handleChange} className={inputClass} required><option value="">Select category</option><option>Eyeglasses</option><option>Sunglasses</option><option>Power Glasses</option><option>Kids</option></select></div> : <div><label className={labelClass}>Category</label><input value="Contact Lenses" disabled className={inputClass} /></div>}
          <div><label className={labelClass}>Gender</label><select name="gender" value={form.gender} onChange={handleChange} className={inputClass}><option value="">Select gender</option><option>Men</option><option>Women</option><option>Kids</option><option>Unisex</option></select></div>
          <div className="md:col-span-2"><label className={labelClass}>Description</label><textarea name="description" value={form.description} onChange={handleChange} rows={4} className={inputClass} placeholder="Describe this product..." /></div>
        </div></section>

        {form.product_type === "contact_lens" ? <ContactLensVariants lensType={lensType} setLensType={setLensType} variants={variants} setVariants={setVariants} /> : form.product_type === "eyewear" ? <>
          <hr className="border-border" /><section><h2 className="mb-4 text-lg font-bold text-brand-navy">02. Frame Information</h2><div className="grid gap-4 md:grid-cols-2">
            <div><label className={labelClass}>Frame Type</label><select name="frame_type" value={form.frame_type} onChange={handleChange} className={inputClass}><option value="">Select frame type</option><option>Full Rim</option><option>Half Rim</option><option>Rimless</option></select></div>
            <div><label className={labelClass}>Frame Shape</label><select name="frame_shape" value={form.frame_shape} onChange={handleChange} className={inputClass}><option value="">Select frame shape</option>{["Round","Square","Rectangle","Aviator","Wayfarer","Cat Eye","Oval","Geometric"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Frame Material</label><select name="frame_material" value={form.frame_material} onChange={handleChange} className={inputClass}><option value="">Select material</option>{["Metal","Acetate","Fibre","TR90","Plastic","Titanium"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Frame Colours</label><input name="frame_colors" value={form.frame_colors} onChange={handleChange} className={inputClass} placeholder="Black, Brown, Gold" /></div>
            <div><label className={labelClass}>Available Sizes</label><input name="sizes" value={form.sizes} onChange={handleChange} className={inputClass} placeholder="Small, Medium, Large" /></div>
            <div><label className={labelClass}>Lens Type</label><select name="lens_type" value={form.lens_type} onChange={handleChange} className={inputClass}><option value="">Select lens type</option>{["Single Vision","Bifocal","Progressive","Blue Light","Polarized","Photochromic","Zero Power"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div className="md:col-span-2"><label className={labelClass}>Lens Features</label><input name="lens_features" value={form.lens_features} onChange={handleChange} className={inputClass} placeholder="UV400, Anti-Glare, Scratch Resistant" /></div>
          </div></section>
        </> : null}

        {form.product_type !== "contact_lens" && <><hr className="border-border" /><section><h2 className="mb-4 text-lg font-bold text-brand-navy">{form.product_type === "accessory" ? "02. Accessory Pricing & Inventory" : "03. Pricing & Inventory"}</h2><div className="grid gap-4 md:grid-cols-2"><div><label className={labelClass}>Selling Price (₹) *</label><input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} className={inputClass} required /></div><div><label className={labelClass}>Original Price (₹)</label><input name="original_price" type="number" min="0" step="0.01" value={form.original_price} onChange={handleChange} className={inputClass} /></div><div><label className={labelClass}>Stock *</label><input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} className={inputClass} required /></div></div></section></>}
        {form.product_type === "contact_lens" && <section className="rounded-xl border border-border p-4"><h3 className="font-bold text-brand-navy">Price & Inventory Summary</h3><p className="mt-2 text-sm text-text-secondary">Minimum variant price: ₹{getVariantTotals(variants).price.toFixed(2)} · Total variant stock: {getVariantTotals(variants).stock}</p><p className="mt-1 text-xs text-text-secondary">The backend calculates the product price and stock from the variants above.</p><div className="mt-3 max-w-sm"><label className={labelClass}>Original Price (₹), optional</label><input name="original_price" type="number" min="0" step="0.01" value={form.original_price} onChange={handleChange} className={inputClass} /></div></section>}
        {form.product_type !== "contact_lens" && <section><h2 className="mb-2 text-lg font-bold text-brand-navy">Technical Specifications</h2><p className="mb-3 text-xs text-text-secondary">Enter specifications as a valid JSON object.</p><textarea name="specifications" value={form.specifications} onChange={handleChange} rows={7} className={`${inputClass} font-mono text-xs`} /></section>}
        <section><h2 className="mb-3 text-lg font-bold text-brand-navy">Product Images *</h2><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImageSelection} className={inputClass} disabled={imageProcessing} /><p className="mt-2 text-xs text-text-secondary">JPG, PNG and WEBP. Images over 1 MB are rejected. Accepted images are optimized to approximately 280 KB.</p>{imageProcessing && <p className="mt-2 text-sm font-medium text-brand-teal">Optimizing images...</p>}{images.length > 0 && <p className="mt-2 text-sm text-brand-teal">{images.length} optimized image(s) ready.</p>}</section>
        <section className="space-y-3"><h2 className="text-lg font-bold text-brand-navy">Product Visibility</h2><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_featured" checked={form.is_featured} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Featured Product</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Active Product</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_offer" checked={form.is_offer} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Offer Product</label></section>
        <button type="submit" disabled={loading || imageProcessing} className="w-full rounded-xl bg-brand-teal py-3.5 font-bold text-white transition hover:bg-brand-blue disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Saving Product..." : "Add Product"}</button>
      </form>
    </div></div>
  );
}
