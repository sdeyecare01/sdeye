import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import ContactLensVariants, { buildContactLensSpecifications, createDefaultVariants, getVariantTotals, normalizeVariantsForForm } from "../components/admin/ContactLensVariants";
import EditProductVariants from "../components/admin/EditProductVariants";
import { prepareProductImages } from "../utils/imageCompression";

const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;
const inputClass = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-brand-navy outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";
const labelClass = "mb-1.5 block text-sm font-semibold text-brand-navy";
const splitValues = (value) => String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
const getError = (error) => error.response?.data?.detail || "Something went wrong. Please try again.";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [newImages, setNewImages] = useState([]);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deletingImage, setDeletingImage] = useState(null);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [lensType, setLensType] = useState("power");
  const [variants, setVariants] = useState(createDefaultVariants("power"));
  const [productVariants, setProductVariants] = useState([]);
  const [useProductVariants, setUseProductVariants] = useState(false);
  const [variantType, setVariantType] = useState("colour");

  useEffect(() => {
    let cancelled = false;
    API.get(`/products/${id}`).then((res) => {
      if (cancelled) return;
      const product = res.data;
      const normalized = normalizeVariantsForForm(product.specifications || {});
      setLensType(normalized.lensType);
      setVariants(normalized.variants);
      const savedVariantType = product.specifications?.variant_type;
      const savedProductVariants = Array.isArray(product.specifications?.variants) ? product.specifications.variants : [];
      setUseProductVariants(["colour", "pack_size"].includes(savedVariantType));
      setVariantType(savedVariantType || (product.product_type === "accessory" ? "pack_size" : "colour"));
      setProductVariants(savedProductVariants.map((item) => ({ ...item, images: Array.isArray(item.images) ? item.images : [], imageFiles: [] })));
      setForm({
        ...product,
        product_type: product.product_type || "eyewear",
        accessory_category_id: product.accessory_category_id ? String(product.accessory_category_id) : "",
        brand: product.brand || "", gender: product.gender || "", description: product.description || "",
        original_price: product.original_price ?? "", frame_type: product.frame_type || "", frame_shape: product.frame_shape || "",
        frame_material: product.frame_material || "", lens_type: product.lens_type || "",
        lens_features: (product.lens_features || []).join(", "), frame_colors: (product.frame_colors || []).join(", "),
        sizes: (product.sizes || []).join(", "), specifications: JSON.stringify(product.specifications || {}, null, 2),
        is_featured: Boolean(product.is_featured), is_active: product.is_active !== false, is_offer: Boolean(product.is_offer), stock: product.stock ?? 0,
        price: product.price ?? "",
      });
      setExistingImages(product.images || []);
    }).catch((error) => { console.error("Product loading error:", error); alert(getError(error)); }).finally(() => { if (!cancelled) setFetching(false); });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    API.get("/accessory-categories").then((response) => { if (!cancelled) setAccessoryCategories(Array.isArray(response.data) ? response.data : []); })
      .catch((error) => console.error("Accessory categories error:", error))
      .finally(() => { if (!cancelled) setCategoriesLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleProductType = (value) => {
    setForm((prev) => ({ ...prev, product_type: value, category: value === "contact_lens" ? "Contact Lenses" : value === "accessory" ? "Accessories" : "", accessory_category_id: "", lens_type: "" }));
    if (value === "contact_lens") { setLensType("power"); setVariants(createDefaultVariants("power")); setUseProductVariants(false); }
    if (value === "accessory") { setVariantType("pack_size"); setProductVariants([]); setUseProductVariants(false); }
    if (value === "eyewear") { setVariantType("colour"); setProductVariants([]); setUseProductVariants(false); }
  };

  const handleNewImageSelection = async (event) => {
    const input = event.target;
    setNewImages([]);
    if (!input.files?.length) return;

    setImageProcessing(true);
    try {
      const result = await prepareProductImages(input.files);
      setNewImages(result.files);

      if (result.rejected.length) {
        alert(`These image(s) are larger than 1 MB and were not selected:\\n${result.rejected.join("\\n")}\\n\\nPlease choose images smaller than 1 MB for better upload.`);
      }
      if (result.files.length) {
        alert(`${result.files.length} image(s) ready. Images have been optimized for upload (target approximately 280 KB each).`);
      } else if (!result.rejected.length) {
        alert("Please select valid JPG, PNG or WEBP images.");
      }
    } catch (error) {
      console.error("Image compression error:", error);
      alert(error.message || "Unable to compress the selected images.");
      setNewImages([]);
    } finally {
      setImageProcessing(false);
      input.value = "";
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (existingImages.length <= 1) return alert("Keep at least one product image.");
    if (!window.confirm("Are you sure you want to delete this image?")) return;
    try {
      setDeletingImage(imageId);
      await API.delete(`/${ADMIN_PATH}/delete-product-image/${imageId}`);
      setExistingImages((prev) => prev.filter((image) => image.id !== imageId));
      alert("Image deleted successfully.");
    } catch (error) { console.error("Image deletion error:", error); alert(getError(error)); }
    finally { setDeletingImage(null); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isContact = form.product_type === "contact_lens";
    const isAccessory = form.product_type === "accessory";
    if (!form.name.trim() || (!isContact && !isAccessory && !form.category) || (isAccessory && !form.accessory_category_id)) return alert("Please complete all required fields.");
    if (imageProcessing) return alert("Please wait while images are being optimized.");
    if (!existingImages.length && !newImages.length) return alert("At least one product image is required.");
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
      catch { return alert("Please enter valid JSON in specifications."); }
      if (useProductVariants) {
        if (!productVariants.length) return alert("Add at least one variant.");
        const names = productVariants.map((v) => String(v.name || "").trim().toLowerCase());
        const ids = productVariants.map((v) => String(v.id || "").trim().toLowerCase());
        if (names.some((v) => !v) || new Set(names).size !== names.length) return alert("Variant names are required and must be unique.");
        if (ids.some((v) => !v) || new Set(ids).size !== ids.length) return alert("Variant IDs must be unique.");
        if (productVariants.some((v) => v.price === "" || !Number.isFinite(Number(v.price)) || Number(v.price) < 0 || !Number.isInteger(Number(v.stock)) || Number(v.stock) < 0)) return alert("Each variant needs a valid non-negative price and whole-number stock.");
        if (productVariants.some((v) => v.original_price !== "" && v.original_price != null && (!Number.isFinite(Number(v.original_price)) || Number(v.original_price) < Number(v.price)))) return alert("Each original price must be greater than or equal to its selling price.");
        if (productVariants.some((v) => !(v.images || []).length && !(v.imageFiles || []).length)) return alert("Every variant must have at least one saved or new image.");
        specifications = { ...specifications, variant_type: variantType, variants: productVariants.map(({ imageFiles, ...v }) => ({ ...v, price: Number(v.price), original_price: v.original_price === "" || v.original_price == null ? null : Number(v.original_price), stock: Number(v.stock), images: v.images || [] })) };
      } else if (["colour", "pack_size"].includes(specifications.variant_type)) {
        // Explicitly convert a variant product back to the legacy single-option format.
        delete specifications.variant_type;
        delete specifications.variants;
      }
    }
    const variantPrices = useProductVariants && !isContact ? productVariants.map((v) => Number(v.price)) : [];
    const totals = isContact ? getVariantTotals(variants) : useProductVariants ? { price: Math.min(...variantPrices), stock: productVariants.reduce((sum, v) => sum + Number(v.stock), 0) } : { price: Number(form.price), stock: Number(form.stock) };
    if (!isContact && !useProductVariants && (form.price === "" || totals.price < 0 || totals.stock < 0)) return alert("Enter a valid price and stock.");
    if (form.original_price !== "" && Number(form.original_price) < 0) return alert("Original price cannot be negative.");

    const formData = new FormData();
    ["name", "description", "brand", "gender", "product_type", "frame_type", "frame_shape", "frame_material", "lens_type", "is_featured", "is_active", "is_offer"].forEach((field) => formData.append(field, String(form[field] ?? "")));
    formData.append("category", isAccessory ? "Accessories" : isContact ? "Contact Lenses" : form.category);
    formData.append("price", String(totals.price));
    formData.append("stock", String(totals.stock));
    if (isAccessory) formData.append("accessory_category_id", form.accessory_category_id);
    if (form.original_price !== "") formData.append("original_price", form.original_price);
    formData.append("lens_features", JSON.stringify(isContact ? [] : splitValues(form.lens_features)));
    formData.append("frame_colors", JSON.stringify(isContact || isAccessory ? [] : splitValues(form.frame_colors)));
    formData.append("sizes", JSON.stringify(isContact || isAccessory ? [] : splitValues(form.sizes)));
    formData.append("specifications", JSON.stringify(specifications));
    newImages.forEach((image) => formData.append("images", image));
    if (useProductVariants && !isContact) {
      const variantImageMap = [];
      const variantImageFiles = [];
      productVariants.forEach((variant) => {
        const fileIndices = [];
        (variant.imageFiles || []).forEach((file) => { fileIndices.push(variantImageFiles.length); variantImageFiles.push(file); });
        if (fileIndices.length) variantImageMap.push({ variant_id: variant.id, file_indices: fileIndices });
      });
      variantImageFiles.forEach((file) => formData.append("variant_images", file));
      formData.append("variant_image_map", JSON.stringify(variantImageMap));
    }

    try {
      setLoading(true);
      await API.put(`/${ADMIN_PATH}/update-product/${id}`, formData);
      alert("Visiglasses product updated successfully!");
      navigate(`/${ADMIN_PATH}/dashboard`);
    } catch (error) { console.error("Product update error:", error); alert(getError(error)); }
    finally { setLoading(false); }
  };

  if (fetching) return <div className="flex min-h-screen items-center justify-center bg-page"><p className="font-semibold text-brand-teal">Loading product...</p></div>;
  if (!form) return <div className="flex min-h-screen items-center justify-center bg-page"><p className="text-text-secondary">Product could not be loaded.</p></div>;
  const heading = form.product_type === "contact_lens" ? "Edit Contact Lens Product" : form.product_type === "accessory" ? "Edit Accessory Product" : "Edit Eyewear Product";

  return (
    <div className="min-h-screen bg-page p-4 md:p-8"><div className="mx-auto max-w-4xl">
      <div className="mb-7"><button type="button" onClick={() => navigate(`/${ADMIN_PATH}/dashboard`)} className="mb-6 inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy shadow-sm transition hover:border-brand-teal hover:text-brand-teal">← Back to Dashboard</button><p className="text-sm font-semibold uppercase tracking-wider text-brand-teal">Visiglasses Administration</p><h1 className="mt-1 text-3xl font-bold text-brand-navy">{heading}</h1><p className="mt-2 text-sm text-text-secondary">Update product information, variants, inventory and images.</p></div>
      <form onSubmit={handleSubmit} className="space-y-7 rounded-2xl border border-border bg-white p-5 shadow-card md:p-8">
        <section><h2 className="mb-4 text-lg font-bold text-brand-navy">01. Basic Information</h2><div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><label className={labelClass}>Product Name *</label><input name="name" value={form.name} onChange={handleChange} className={inputClass} required /></div>
          <div><label className={labelClass}>Brand</label><input name="brand" value={form.brand} onChange={handleChange} className={inputClass} /></div>
          <div><label className={labelClass}>Product Type *</label><select value={form.product_type} onChange={(e) => handleProductType(e.target.value)} className={inputClass}><option value="eyewear">Eyewear</option><option value="contact_lens">Contact Lens</option><option value="accessory">Accessory</option></select><p className="mt-1 text-xs text-text-secondary">Changing the type replaces the current type-specific fields.</p></div>
          {form.product_type === "accessory" ? <div><label className={labelClass}>Accessory Category *</label><select name="accessory_category_id" value={form.accessory_category_id} onChange={handleChange} className={inputClass} required disabled={categoriesLoading}><option value="">{categoriesLoading ? "Loading categories..." : "Select category"}</option>{form.accessory_category_id && !accessoryCategories.some((item) => String(item.id) === form.accessory_category_id) && <option value={form.accessory_category_id}>{form.category || "Current category (inactive)"}</option>}{accessoryCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div> : form.product_type === "eyewear" ? <div><label className={labelClass}>Category *</label><select name="category" value={form.category || ""} onChange={handleChange} className={inputClass} required><option value="">Select category</option>{["Eyeglasses","Sunglasses","Power Glasses","Kids"].map((v) => <option key={v}>{v}</option>)}{form.category && !["Eyeglasses","Sunglasses","Power Glasses","Kids"].includes(form.category) && <option value={form.category}>{form.category}</option>}</select></div> : <div><label className={labelClass}>Category</label><input value="Contact Lenses" disabled className={inputClass} /></div>}
          <div><label className={labelClass}>Gender</label><select name="gender" value={form.gender} onChange={handleChange} className={inputClass}><option value="">Select gender</option><option>Men</option><option>Women</option><option>Kids</option><option>Unisex</option></select></div>
          <div className="md:col-span-2"><label className={labelClass}>Description</label><textarea name="description" value={form.description} onChange={handleChange} rows={4} className={inputClass} /></div>
        </div></section>

        {form.product_type === "contact_lens" ? <ContactLensVariants lensType={lensType} setLensType={setLensType} variants={variants} setVariants={setVariants} /> : form.product_type === "eyewear" ? <>
          <hr className="border-border" /><section><h2 className="mb-4 text-lg font-bold text-brand-navy">02. Frame & Lens Information</h2><div className="grid gap-4 md:grid-cols-2">
            <div><label className={labelClass}>Frame Type</label><select name="frame_type" value={form.frame_type} onChange={handleChange} className={inputClass}><option value="">Select frame type</option>{["Full Rim","Half Rim","Rimless"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Frame Shape</label><select name="frame_shape" value={form.frame_shape} onChange={handleChange} className={inputClass}><option value="">Select frame shape</option>{["Round","Square","Rectangle","Aviator","Wayfarer","Cat Eye","Oval","Geometric"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Frame Material</label><select name="frame_material" value={form.frame_material} onChange={handleChange} className={inputClass}><option value="">Select material</option>{["Metal","Fibre","Acetate","TR90","Plastic","Titanium"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div><label className={labelClass}>Frame Colours</label><input name="frame_colors" value={form.frame_colors} onChange={handleChange} className={inputClass} placeholder="Black, Brown, Gold" /></div>
            <div><label className={labelClass}>Available Sizes</label><input name="sizes" value={form.sizes} onChange={handleChange} className={inputClass} placeholder="Small, Medium, Large" /></div>
            <div><label className={labelClass}>Lens Type</label><select name="lens_type" value={form.lens_type} onChange={handleChange} className={inputClass}><option value="">Select lens type</option>{["Single Vision","Bifocal","Progressive","Blue Light","Polarized","Photochromic","Zero Power"].map((v) => <option key={v}>{v}</option>)}</select></div>
            <div className="md:col-span-2"><label className={labelClass}>Lens Features</label><input name="lens_features" value={form.lens_features} onChange={handleChange} className={inputClass} placeholder="UV400, Anti-Glare" /></div>
          </div></section>
        </> : null}

        {form.product_type !== "contact_lens" ? <><hr className="border-border" />
          <section className="space-y-3 rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-brand-navy">{form.product_type === "eyewear" ? "Colour variants" : "Pack-size variants"}</h2><p className="mt-1 text-xs text-text-secondary">Enable this for independent variant images, prices and stock. Existing single-option products remain supported.</p></div><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={useProductVariants} onChange={(e) => { setUseProductVariants(e.target.checked); setVariantType(form.product_type === "accessory" ? "pack_size" : "colour"); if (e.target.checked && !productVariants.length) setProductVariants([{ id: `variant-${Date.now()}`, name: "", color_code: form.product_type === "eyewear" ? "#171717" : "", price: form.price ?? "", original_price: form.original_price ?? "", stock: form.stock ?? 0, images: [], imageFiles: [] }]); }} className="h-4 w-4 accent-brand-teal" />Enable variants</label></div>
            {useProductVariants && <EditProductVariants type={variantType} variants={productVariants} setVariants={setProductVariants} disabled={loading} />}
          </section>
          {!useProductVariants && <section><h2 className="mb-4 text-lg font-bold text-brand-navy">Pricing & Inventory (single option)</h2><div className="grid gap-4 md:grid-cols-2"><div><label className={labelClass}>Selling Price (₹) *</label><input name="price" type="number" min="0" step="0.01" value={form.price ?? ""} onChange={handleChange} className={inputClass} required /></div><div><label className={labelClass}>Original Price (₹)</label><input name="original_price" type="number" min="0" step="0.01" value={form.original_price} onChange={handleChange} className={inputClass} /></div><div><label className={labelClass}>Stock *</label><input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} className={inputClass} required /></div></div><section className="mt-4"><h2 className="mb-2 text-lg font-bold text-brand-navy">Technical Specifications</h2><p className="mb-3 text-xs text-text-secondary">Enter specifications as a valid JSON object.</p><textarea name="specifications" value={form.specifications} onChange={handleChange} rows={7} className={`${inputClass} font-mono text-xs`} /></section></section>}
        </> : <section className="rounded-xl border border-border p-4"><h3 className="font-bold text-brand-navy">Price & Inventory Summary</h3><p className="mt-2 text-sm text-text-secondary">Minimum variant price: ₹{getVariantTotals(variants).price.toFixed(2)} · Total variant stock: {getVariantTotals(variants).stock}</p><p className="mt-1 text-xs text-text-secondary">The backend recalculates product price and stock from these variants.</p><div className="mt-3 max-w-sm"><label className={labelClass}>Original Price (₹), optional</label><input name="original_price" type="number" min="0" step="0.01" value={form.original_price} onChange={handleChange} className={inputClass} /></div></section>}

        <section><h2 className="mb-4 text-lg font-bold text-brand-navy">Existing Product Images</h2><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">{existingImages.map((image) => <div key={image.id} className="overflow-hidden rounded-xl border border-border bg-white"><img src={image.image_url} alt={form.name} className="h-32 w-full bg-surface-muted object-cover" /><button type="button" disabled={deletingImage === image.id} onClick={() => handleDeleteImage(image.id)} className="w-full bg-red-50 px-2 py-2 text-xs font-semibold text-danger transition hover:bg-red-100 disabled:opacity-50">{deletingImage === image.id ? "Deleting..." : "Remove Image"}</button></div>)}{!existingImages.length && <p className="col-span-full text-sm text-text-secondary">No existing images.</p>}</div></section>
        <section><h2 className="mb-3 text-lg font-bold text-brand-navy">Add More Images</h2><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleNewImageSelection} className={inputClass} disabled={imageProcessing} /><p className="mt-2 text-xs text-text-secondary">JPG, PNG and WEBP. Images over 1 MB are rejected. Accepted images are optimized to approximately 280 KB.</p>{imageProcessing && <p className="mt-2 text-sm font-medium text-brand-teal">Optimizing images...</p>}{newImages.length > 0 && <p className="mt-2 text-sm text-brand-teal">{newImages.length} optimized image(s) ready.</p>}</section>
        <section className="space-y-3"><h2 className="text-lg font-bold text-brand-navy">Product Visibility</h2><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_featured" checked={form.is_featured} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Featured Product</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Active Product</label><label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_offer" checked={form.is_offer} onChange={handleChange} className="h-4 w-4 accent-brand-teal" />Offer Product</label></section>
        <button type="submit" disabled={loading || imageProcessing} className="w-full rounded-xl bg-brand-teal py-3.5 font-bold text-white transition hover:bg-brand-blue disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Updating Product..." : "Save Changes"}</button>
      </form>
    </div></div>
  );
}
