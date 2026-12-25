import { useMemo, useState } from "react";
import { prepareProductImages } from "../../utils/imageCompression";

const inputClass = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";
const labelClass = "mb-1.5 block text-sm font-semibold text-text-primary";

const makeId = () => `variant-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
export const createDefaultProductVariant = (type) => ({
  id: makeId(),
  name: type === "colour" ? "Black" : "60 ml",
  color_code: type === "colour" ? "#171717" : "",
  price: "",
  original_price: "",
  stock: "0",
  imageFiles: [],
});

export function buildProductVariantSpecifications(type, variants) {
  return {
    variant_type: type,
    variants: variants.map(({ id, name, color_code, price, original_price, stock }) => ({
      id: id.trim(),
      name: name.trim(),
      ...(type === "colour" && color_code ? { color_code: color_code.trim() } : {}),
      price: Number(price),
      original_price: original_price === "" ? null : Number(original_price),
      stock: Number(stock),
      images: [],
    })),
  };
}

export default function ProductVariants({ type, variants, setVariants, disabled = false }) {
  const [processing, setProcessing] = useState({});
  const [errors, setErrors] = useState({});
  const title = type === "colour" ? "Eyewear Colour Variants" : "Accessory Pack-Size Variants";
  const helper = type === "colour"
    ? "Add each frame colour with its own images, selling price and stock."
    : "Add each pack size (for example 60 ml or 120 ml) with its own image, price and stock.";

  const update = (index, key, value) => setVariants((current) => current.map((item, i) => i === index ? { ...item, [key]: value } : item));

  const chooseImages = async (index, fileList) => {
    const selected = Array.from(fileList || []);
    if (!selected.length) return;
    setProcessing((current) => ({ ...current, [index]: true }));
    setErrors((current) => ({ ...current, [index]: "" }));
    try {
      const result = await prepareProductImages(selected);
      setVariants((current) => current.map((item, i) => i === index
        ? { ...item, imageFiles: [...(item.imageFiles || []), ...result.files] }
        : item));
      if (result.rejected.length) setErrors((current) => ({ ...current, [index]: `Rejected (>1 MB): ${result.rejected.join(", ")}` }));
      if (!result.files.length && !result.rejected.length) setErrors((current) => ({ ...current, [index]: "Choose JPG, PNG or WEBP images." }));
    } catch (error) {
      setErrors((current) => ({ ...current, [index]: error.message || "Image processing failed." }));
    } finally {
      setProcessing((current) => ({ ...current, [index]: false }));
    }
  };

  const duplicateNames = useMemo(() => {
    const names = variants.map((item) => item.name.trim().toLowerCase()).filter(Boolean);
    return new Set(names.filter((name, index) => names.indexOf(name) !== index));
  }, [variants]);

  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface-soft p-4">
      <div>
        <h3 className="font-bold text-brand-navy">{title}</h3>
        <p className="mt-1 text-xs text-text-secondary">{helper}</p>
      </div>
      {variants.map((variant, index) => (
        <div key={variant.id} className="space-y-3 rounded-xl border border-border bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-brand-navy">{type === "colour" ? "Colour" : "Pack size"} {index + 1}</p>
            {variants.length > 1 && <button type="button" disabled={disabled} onClick={() => setVariants((current) => current.filter((_, i) => i !== index))} className="text-xs font-semibold text-danger hover:underline">Remove</button>}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass}>{type === "colour" ? "Colour name *" : "Pack size *"}</label>
              <input className={inputClass} value={variant.name} disabled={disabled} onChange={(e) => update(index, "name", e.target.value)} placeholder={type === "colour" ? "Black, Brown, Transparent" : "60 ml, 120 ml"} required />
              {duplicateNames.has(variant.name.trim().toLowerCase()) && <p className="mt-1 text-xs text-danger">Variant names must be unique.</p>}
            </div>
            {type === "colour" && <div>
              <label className={labelClass}>Colour swatch (HEX)</label>
              <div className="flex gap-2"><input type="color" value={/^#[0-9a-f]{6}$/i.test(variant.color_code || "") ? variant.color_code : "#171717"} disabled={disabled} onChange={(e) => update(index, "color_code", e.target.value)} className="h-11 w-14 rounded border border-border p-1" /><input className={inputClass} value={variant.color_code || ""} disabled={disabled} onChange={(e) => update(index, "color_code", e.target.value)} placeholder="#171717" /></div>
            </div>}
            <div><label className={labelClass}>Selling price (₹) *</label><input className={inputClass} type="number" min="0" step="0.01" value={variant.price} disabled={disabled} onChange={(e) => update(index, "price", e.target.value)} required /></div>
            <div><label className={labelClass}>Original price (₹)</label><input className={inputClass} type="number" min="0" step="0.01" value={variant.original_price} disabled={disabled} onChange={(e) => update(index, "original_price", e.target.value)} /></div>
            <div><label className={labelClass}>Available stock *</label><input className={inputClass} type="number" min="0" step="1" value={variant.stock} disabled={disabled} onChange={(e) => update(index, "stock", e.target.value)} required /></div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Images for this {type === "colour" ? "colour" : "pack size"} *</label>
              <input className={inputClass} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={disabled || processing[index]} onChange={(e) => { chooseImages(index, e.target.files); e.target.value = ""; }} />
              <p className="mt-1 text-xs text-text-secondary">Each original image must be 1 MB or smaller; accepted images are optimized to 300 KB or less.</p>
              {processing[index] && <p className="mt-1 text-xs text-brand-teal">Optimizing images...</p>}
              {!!variant.imageFiles?.length && <div className="mt-2 flex flex-wrap gap-2">{variant.imageFiles.map((file, fileIndex) => <div key={`${file.name}-${fileIndex}`} className="flex items-center gap-2 rounded-lg border border-border px-2 py-1 text-xs"><span className="max-w-40 truncate">{file.name}</span><button type="button" disabled={disabled} onClick={() => update(index, "imageFiles", variant.imageFiles.filter((_, i) => i !== fileIndex))} className="font-bold text-danger">×</button></div>)}</div>}
              {errors[index] && <p className="mt-1 text-xs text-danger">{errors[index]}</p>}
            </div>
          </div>
        </div>
      ))}
      <button type="button" disabled={disabled} onClick={() => setVariants((current) => [...current, createDefaultProductVariant(type)])} className="rounded-lg border border-brand-teal px-4 py-2 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal hover:text-white">+ Add {type === "colour" ? "Colour" : "Pack Size"}</button>
    </section>
  );
}
