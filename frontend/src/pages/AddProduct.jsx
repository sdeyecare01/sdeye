import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../services/api";
import ContactLensVariants, { buildContactLensSpecifications, createDefaultVariants, getVariantTotals } from "../components/admin/ContactLensVariants";
import ProductVariants, { buildProductVariantSpecifications, createDefaultProductVariant } from "../components/admin/ProductVariants";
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
  const [lensVariants, setLensVariants] = useState(createDefaultVariants("power"));
  const [productVariants, setProductVariants] = useState([createDefaultProductVariant("colour")]);
  const [useVariants, setUseVariants] = useState(true);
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
    if (value === "contact_lens") {
      setLensType("power");
      setLensVariants(createDefaultVariants("power"));
    } else {
      const variantType = value === "accessory" ? "pack_size" : "colour";
      setProductVariants([createDefaultProductVariant(variantType)]);
      setUseVariants(true);
    }
  };

  const handleImageSelection = async (event) => {
    const input = event.target;
    setImages([]);
    if (!input.files?.length) return;
    setImageProcessing(true);
    try {
      const result = await prepareProductImages(input.files);
      setImages(result.files);
      if (result.rejected.length) alert(`These image(s) are larger than 1 MB and were not selected:\n${result.rejected.join("\n")}\n\nPlease choose images smaller than 1 MB for better upload.`);
      if (result.files.length) alert(`${result.files.length} image(s) ready. Images have been optimized for upload (maximum 300 KB each).`);
      else if (!result.rejected.length) alert("Please select valid JPG, PNG or WEBP images.");
    } catch (error) {
      console.error("Image compression error:", error);
      alert(error.message || "Unable to compress the selected images.");
      setImages([]);
    } finally {
      setImageProcessing(false);
      input.value = "";
    }
  };

  const validateContactVariants = () => {
    if (!lensVariants.length) return "Add at least one contact lens variant.";
    if (lensVariants.some((v) => v.price === "" || !Number.isFinite(Number(v.price)) || Number(v.price) < 0 || !Number.isInteger(Number(v.stock)) || Number(v.stock) < 0)) return "Every contact lens variant needs a valid price and whole-number stock.";
    if (lensType === "power" && lensVariants.some((v) => !v.power || !Number.isFinite(Number(v.power)) || Number(v.power) === 0)) return "Power lens variants must have a valid non-zero power.";
    if (lensType === "colour" && lensVariants.some((v) => !v.colour.trim() || (v.power_type === "powered" && (!v.power || !Number.isFinite(Number(v.power)) || Number(v.power) === 0)))) return "Enter a colour and valid power for each colour lens variant.";
    const specs = buildContactLensSpecifications(lensType, lensVariants);
    const seen = new Set();
    for (const variant of specs.variants) {
      const key = lensType === "power" ? String(Number(variant.power)) : `${variant.colour.toLowerCase()}|${variant.power_type}|${Number(variant.power)}`;
      if (seen.has(key)) return "Duplicate contact lens variants are not allowed.";
      seen.add(key);
    }
    return "";
  };

  const validateProductVariants = (type) => {
    if (!productVariants.length) return "Add at least one variant.";
    const ids = new Set();
    const names = new Set();
    for (const variant of productVariants) {
      const id = variant.id.trim().toLowerCase();
      const name = variant.name.trim().toLowerCase();
      if (!id || !name) return "Every variant needs an ID and name.";
      if (ids.has(id) || names.has(name)) return "Variant IDs and names must be unique.";
      ids.add(id); names.add(name);
      if (variant.price === "" || !Number.isFinite(Number(variant.price)) || Number(variant.price) < 0) return `Enter a valid selling price for ${variant.name}.`;
      if (variant.original_price !== "" && (!Number.isFinite(Number(variant.original_price)) || Number(variant.original_price) < Number(variant.price))) return `Original price for ${variant.name} must be greater than or equal to its selling price.`;
      if (!/^\d+$/.test(String(variant.stock))) return `Stock for ${variant.name} must be a whole number of zero or more.`;
      if (!variant.imageFiles?.length) return `Upload at least one image for ${variant.name}.`;
      if (type === "colour" && variant.color_code && !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(variant.color_code)) return `Enter a valid HEX colour for ${variant.name}.`;
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isContact = form.product_type === "contact_lens";
    const isAccessory = form.product_type === "accessory";
    const variantType = isAccessory ? "pack_size" : "colour";
    if (!form.name.trim() || (!isContact && !isAccessory && !form.category) || (isAccessory && !form.accessory_category_id)) return alert("Please complete all required fields.");
    if (imageProcessing) return alert("Please wait while images are being optimized.");
    if (!images.length) return alert("Please upload at least one main product image smaller than 1 MB.");

    let specifications;
    if (isContact) {
      const error = validateContactVariants();
      if (error) return alert(error);
      specifications = buildContactLensSpecifications(lensType, lensVariants);
    } else if (useVariants) {
      const error = validateProductVariants(variantType);
      if (error) return alert(error);
      try {
        const legacySpecs = JSON.parse(form.specifications || "{}");
        if (!legacySpecs || typeof legacySpecs !== "object" || Array.isArray(legacySpecs)) throw new Error();
        specifications = { ...legacySpecs, ...buildProductVariantSpecifications(variantType, productVariants) };
      } catch {
        return alert("Please enter valid JSON in the technical specifications field.");
      }
    } else {
      try {
        specifications = JSON.parse(form.specifications || "{}");
        if (!specifications || typeof specifications !== "object" || Array.isArray(specifications)) throw new Error();
      } catch { return alert("Please enter valid JSON in the specifications field."); }
    }

    const totals = isContact ? getVariantTotals(lensVariants) : useVariants ? {
      price: Math.min(...productVariants.map((v) => Number(v.price))),
      stock: productVariants.reduce((sum, v) => sum + Number(v.stock), 0),
    } : { price: Number(form.price), stock: Number(form.stock) };
    if (!isContact && !useVariants && (form.price === "" || !Number.isFinite(totals.price) || totals.price < 0 || !Number.isInteger(totals.stock) || totals.stock < 0)) return alert("Enter a valid price and whole-number stock.");
    if (form.original_price !== "" && (!Number.isFinite(Number(form.original_price)) || Number(form.original_price) < totals.price)) return alert("Product original price cannot be lower than its selling price.");

    const formData = new FormData();
    const fields = ["name", "description", "brand", "gender", "product_type", "frame_type", "frame_shape", "frame_material", "lens_type", "is_featured", "is_active", "is_offer"];
    fields.forEach((field) => formData.append(field, String(form[field] ?? "")));
    formData.append("category", isAccessory ? "Accessories" : isContact ? "Contact Lenses" : form.category);
    formData.append("price", String(totals.price));
    formData.append("stock", String(totals.stock));
    if (isAccessory) formData.append("accessory_category_id", form.accessory_category_id);
    if (form.original_price !== "") formData.append("original_price", form.original_price);
    formData.append("lens_features", JSON.stringify(isContact ? [] : splitValues(form.lens_features)));
    formData.append("frame_colors", JSON.stringify(isContact || isAccessory ? [] : useVariants ? productVariants.map((v) => v.name.trim()) : splitValues(form.frame_colors)));
    formData.append("sizes", JSON.stringify(isContact || isAccessory ? [] : splitValues(form.sizes)));
    formData.append("specifications", JSON.stringify(specifications));
    images.forEach((image) => formData.append("images", image));

    if (!isContact && useVariants) {
      const variantImageMap = [];
      const variantImageFiles = [];
      productVariants.forEach((variant) => {
        const fileIndices = [];
        variant.imageFiles.forEach((file) => {
          fileIndices.push(variantImageFiles.length);
          variantImageFiles.push(file);
        });
        variantImageMap.push({ variant_id: variant.id, file_indices: fileIndices });
      });
      formData.append("variant_image_map", JSON.stringify(variantImageMap));
      variantImageFiles.forEach((file) => formData.append("variant_images", file));
    }

    try {
      setLoading(true);
      await API.post(`/${ADMIN_PATH}/add-product`, formData);
      alert("Visiglasses product added successfully!");
      navigate(`/${ADMIN_PATH}/dashboard`);
    } catch (error) {
      console.error("Product upload error:", error);
      alert(Array.isArray(error.response?.data?.detail) ? error.response.data.detail.map((item) => item.message).join("\n") : error.response?.data?.detail || "Unable to add product. Please check your backend.");
    } finally { setLoading(false); }
  };

  const heading = form.product_type === "contact_lens" ? "Add Contact Lens Product" : form.product_type === "accessory" ? "Add Accessory Product" : "Add Eyewear Product";
  const variantType = form.product_type === "accessory" ? "pack_size" : "colour";
  return (
    <div className="min-h-screen bg-page p-4 md:p-8"><div className="mx-auto max-w-4xl">
      <div className="mb-7"><button type="button" onClick={() => navigate(-1)} className="mb-6 inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy shadow-sm transition hover:border-brand-teal hover:text-brand-teal">← Back to Dashboard</button><p className="text-sm font-semibold uppercase tracking-wider text-brand-teal">Visiglasses Administration</p><h1 className="mt-1 text-3xl font-bold text-brand-navy">{heading}</h1><p className="mt-2 text-sm text-text-secondary">Create and manage your product catalogue.</p></div>
      <form onSubmit={handleSubmit} className="space-y-7 rounded-2xl border border-border bg-white p-5 shadow-card md:p-8">
        <section><h2 className="mb-4 text-lg font-bold text-brand-navy">01. Basic Information</h2><div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><label className={labelClass}>Product Name *</label><input name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="Enter product name" required /></div>
          <div><label className={labelClass}>Brand</label><input name="brand" value={form.brand} onChange={handleChange} className={inputClass} placeholder="Visiglasses" /></div>
          <div><label className={labelClass}>Product Type *</label><select value={form.product_type} onChange={(e) => handleProductType(e.target.value)} className={inputClass}><option value="eyewear">Eyewear</option><option value="contact_lens">Contact Lens</option><option value="accessory">Accessory</option></select></div>
          {form.product_type === "accessory" ? <div><label className={labelClass}>Accessory Category *</label><select name="accessory_category_id" value={form.accessory_category_id} onChange={handleChange} className={inputClass} required disabled={categoriesLoading}><option value="">{categoriesLoading ? "Loading categories..." : "Select category"}</option>{accessoryCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>{!categoriesLoading && !accessoryCategories.length && <p className="mt-1 text-xs text-danger">Create an active accessory category in the dashboard first.</p>}</div> : form.product_type === "eyewear" ? <div><label className={labelClass}>Category *</label><select name="category" value={form.category} onChange={handleChange} className={inputClass} required><option value="">Select category</option><option>Eyeglasses</option><option>Sunglasses</option><option>Kids</option></select></div> : <div><label className={labelClass}>Category</label><input value="Contact Lenses" disabled className={inputClass} /></div>}
          <div><label className={labelClass}>Gender</label><select name="gender" value={form.gender} onChange={handleChange} className={inputClass}><option value="">Select gender</option><option>Men</option><option>Women</option><option>Kids</option><option>Unisex</option></select></div>
          <div className="md:col-span-2"><label className={labelClass}>Description</label><textarea name="description" value={form.description} onChange={handleChange} rows={4} className={inputClass} placeholder="Describe this product..." /></div>
        </div></section>

        {form.product_type === "contact_lens" ? <ContactLensVariants lensType={lensType} setLensType={setLensType} variants={lensVariants} setVariants={setLensVariants} /> : <>
          {form.product_type === "eyewear" && <section><h2 className="mb-4 text-lg font-bold text-brand-navy">02. Frame Information</h2><div className="grid gap-4 md:grid-cols-2">
            <div><label className={labelClass}>Frame Type</label><select name="frame_type" value={form.frame_type} onChange={handleChange} className={inputClass}><option value="">Select frame type</option><option>Full Rim</option><option>Half Rim</option><option>Rimless</option></select></div>
            <div><label className={labelClass}>Frame Shape</label><select name="frame_shape" value={form.frame_shape} onChange={handleChange} className={inputClass}><option value="">Select frame shape</option>{["Round","Square","Rectangle","Aviator","Wayfarer","Cat Eye","Oval","Geometric"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Frame Material</label><select name="frame_material" value={form.frame_material} onChange={handleChange} className={inputClass}><option value="">Select material</option>{["Metal","Acetate","Fibre","TR90","Plastic","Titanium"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Available Sizes</label><input name="sizes" value={form.sizes} onChange={handleChange} className={inputClass} placeholder="Small, Medium, Large" /></div>
            <div><label className={labelClass}>Lens Type</label><select name="lens_type" value={form.lens_type} onChange={handleChange} className={inputClass}><option value="">Select lens type</option>{["Single Vision","Bifocal","Progressive","Blue Light","Polarized","Photochromic","Zero Power"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div className="md:col-span-2"><label className={labelClass}>Lens Features</label><input name="lens_features" value={form.lens_features} onChange={handleChange} className={inputClass} placeholder="UV400, Anti-Glare, Scratch Resistant" /></div>
          </div></section>}
          <section className="space-y-3 rounded-xl border border-border p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-brand-navy">{form.product_type === "eyewear" ? "Colour variants" : "Pack-size variants"}</h2><p className="mt-1 text-xs text-text-secondary">Use independent prices, stock and images for each variant.</p></div><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={useVariants} onChange={(e) => setUseVariants(e.target.checked)} className="h-4 w-4 accent-brand-teal" />Enable variants</label></div>
            {useVariants && <ProductVariants type={variantType} variants={productVariants} setVariants={setProductVariants} />}
          </section>
        </>}

        {form.product_type !== "contact_lens" && !useVariants && <section><h2 className="mb-4 text-lg font-bold text-brand-navy">Pricing & Inventory (legacy single option)</h2><div className="grid gap-4 md:grid-cols-2"><div><label className={labelClass}>Selling Price (₹) *</label><input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} className={inputClass} required /></div><div><label className={labelClass}>Original Price (₹)</label><input name="original_price" type="number" min="0" step="0.01" value={form.original_price} onChange={handleChange} className={inputClass} /></div><div><label className={labelClass}>Stock *</label><input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} className={inputClass} required /></div></div></section>}
        {form.product_type !== "contact_lens" && <section><h2 className="mb-2 text-lg font-bold text-brand-navy">Technical Specifications</h2><p className="mb-3 text-xs text-text-secondary">Enter specifications as a valid JSON object. Variant data is added automatically when variants are enabled.</p><textarea name="specifications" value={form.specifications} onChange={handleChange} rows={7} className={`${inputClass} font-mono text-xs`} /></section>}
        {form.product_type === "contact_lens" && <section className="rounded-xl border border-border p-4"><h3 className="font-bold text-brand-navy">Price & Inventory Summary</h3><p className="mt-2 text-sm text-text-secondary">Minimum variant price: ₹{getVariantTotals(lensVariants).price.toFixed(2)} · Total variant stock: {getVariantTotals(lensVariants).stock}</p><p className="mt-1 text-xs text-text-secondary">The backend calculates the product price and stock from the variants above.</p><div className="mt-3 max-w-sm"><label className={labelClass}>Original Price (₹), optional</label><input name="original_price" type="number" min="0" step="0.01" value={form.original_price} onChange={handleChange} className={inputClass} /></div></section>}
        <section><h2 className="mb-3 text-lg font-bold text-brand-navy">Main Product Images *</h2><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImageSelection} className={inputClass} disabled={imageProcessing} /><p className="mt-2 text-xs text-text-secondary">These images are used as the product's general gallery and catalogue fallback. JPG, PNG and WEBP; originals over 1 MB are rejected and accepted images are optimized to 300 KB or less.</p>{imageProcessing && <p className="mt-2 text-sm font-medium text-brand-teal">Optimizing images...</p>}{images.length > 0 && <p className="mt-2 text-sm text-brand-teal">{images.length} optimized main image(s) ready.</p>}</section>
        <section className="space-y-3"><h2 className="text-lg font-bold text-brand-navy">Product Visibility</h2><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_featured" checked={form.is_featured} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Featured Product</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Active Product</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_offer" checked={form.is_offer} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Offer Product</label></section>
        <button type="submit" disabled={loading || imageProcessing} className="w-full rounded-xl bg-brand-teal py-3.5 font-bold text-white transition hover:bg-brand-blue disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Saving Product..." : "Add Product"}</button>
      </form>
    </div></div>
  );
}
