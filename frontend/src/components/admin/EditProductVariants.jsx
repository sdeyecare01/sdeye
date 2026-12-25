import { useMemo, useState } from "react";
import { prepareProductImages } from "../../utils/imageCompression";

const inputClass = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-brand-navy outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";
const labelClass = "mb-1.5 block text-xs font-semibold text-brand-navy";

export default function EditProductVariants({ type, variants, setVariants, disabled = false }) {
  const [processing, setProcessing] = useState({});
  const [errors, setErrors] = useState({});
  const update = (index, key, value) => setVariants((current) => current.map((item, i) => i === index ? { ...item, [key]: value } : item));
  const chooseImages = async (index, files) => {
    if (!files?.length) return;
    setProcessing((v) => ({ ...v, [index]: true }));
    try {
      const result = await prepareProductImages(files);
      setVariants((current) => current.map((item, i) => i === index ? { ...item, imageFiles: [...(item.imageFiles || []), ...result.files] } : item));
      setErrors((v) => ({ ...v, [index]: result.rejected.length ? `Rejected (>1 MB): ${result.rejected.join(", ")}` : "" }));
    } catch (error) { setErrors((v) => ({ ...v, [index]: error.message || "Image processing failed." })); }
    finally { setProcessing((v) => ({ ...v, [index]: false })); }
  };
  const duplicateNames = useMemo(() => {
    const names = variants.map((v) => String(v.name || "").trim().toLowerCase()).filter(Boolean);
    return new Set(names.filter((name, i) => names.indexOf(name) !== i));
  }, [variants]);
  const addVariant = () => setVariants((current) => [...current, { id: `variant-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: "", color_code: type === "colour" ? "#171717" : "", price: "", original_price: "", stock: "0", images: [], imageFiles: [] }]);
  return <section className="space-y-4 rounded-xl border border-border bg-surface-soft p-4">
    <div><h3 className="font-bold text-brand-navy">{type === "colour" ? "Eyewear Colour Variants" : "Accessory Pack-Size Variants"}</h3><p className="mt-1 text-xs text-text-secondary">Existing images are retained unless you remove them. New images are uploaded when you save.</p></div>
    {variants.map((variant, index) => <div key={variant.id} className="space-y-3 rounded-xl border border-border bg-white p-4">
      <div className="flex items-center justify-between"><p className="text-sm font-bold text-brand-navy">{type === "colour" ? "Colour" : "Pack size"} {index + 1}</p>{variants.length > 1 && <button type="button" disabled={disabled} onClick={() => setVariants((v) => v.filter((_, i) => i !== index))} className="text-xs font-semibold text-danger">Remove variant</button>}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={labelClass}>{type === "colour" ? "Colour name *" : "Pack size *"}</label><input className={inputClass} value={variant.name || ""} disabled={disabled} onChange={(e) => update(index, "name", e.target.value)} placeholder={type === "colour" ? "Black, Brown" : "60 ml, 120 ml"} />{duplicateNames.has(String(variant.name || "").trim().toLowerCase()) && <p className="mt-1 text-xs text-danger">Names must be unique.</p>}</div>
        {type === "colour" && <div><label className={labelClass}>Swatch HEX</label><div className="flex gap-2"><input type="color" value={/^#[0-9a-f]{6}$/i.test(variant.color_code || "") ? variant.color_code : "#171717"} onChange={(e) => update(index, "color_code", e.target.value)} className="h-11 w-14 rounded border p-1"/><input className={inputClass} value={variant.color_code || ""} onChange={(e) => update(index, "color_code", e.target.value)} placeholder="#171717" /></div></div>}
        <div><label className={labelClass}>Selling price (₹) *</label><input type="number" min="0" step="0.01" className={inputClass} value={variant.price ?? ""} onChange={(e) => update(index, "price", e.target.value)} /></div>
        <div><label className={labelClass}>Original price (₹)</label><input type="number" min="0" step="0.01" className={inputClass} value={variant.original_price ?? ""} onChange={(e) => update(index, "original_price", e.target.value)} /></div>
        <div><label className={labelClass}>Stock *</label><input type="number" min="0" step="1" className={inputClass} value={variant.stock ?? 0} onChange={(e) => update(index, "stock", e.target.value)} /></div>
      </div>
      <div><label className={labelClass}>Saved images</label><div className="flex flex-wrap gap-2">{(variant.images || []).map((url, imageIndex) => <div key={`${url}-${imageIndex}`} className="relative"><img src={url} alt={`${variant.name} ${imageIndex + 1}`} className="h-20 w-20 rounded-lg border object-cover"/><button type="button" onClick={() => update(index, "images", variant.images.filter((_, i) => i !== imageIndex))} className="absolute -right-2 -top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs text-white" aria-label="Remove saved image">×</button></div>)}{!variant.images?.length && <p className="text-xs text-text-secondary">No saved images. Add at least one image.</p>}</div></div>
      <div><label className={labelClass}>Add more images</label><input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={disabled || processing[index]} className={inputClass} onChange={(e) => { chooseImages(index, e.target.files); e.target.value = ""; }}/><p className="mt-1 text-xs text-text-secondary">Original images over 1 MB are rejected; optimized uploads must be 300 KB or smaller.</p>{processing[index] && <p className="text-xs text-brand-teal">Optimizing...</p>}{variant.imageFiles?.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{variant.imageFiles.map((file, fileIndex) => <span key={`${file.name}-${fileIndex}`} className="rounded bg-surface-soft px-2 py-1 text-xs">{file.name}<button type="button" className="ml-2 font-bold text-danger" onClick={() => update(index, "imageFiles", variant.imageFiles.filter((_, i) => i !== fileIndex))}>×</button></span>)}</div>}{errors[index] && <p className="text-xs text-danger">{errors[index]}</p>}</div>
    </div>)}
    <button type="button" disabled={disabled} onClick={addVariant} className="rounded-lg border border-brand-teal px-4 py-2 text-sm font-semibold text-brand-teal">+ Add {type === "colour" ? "Colour" : "Pack Size"}</button>
  </section>;
}
