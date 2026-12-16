import React from "react";

const inputClass = "w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-teal focus:ring-1 focus:ring-brand-teal";
const labelClass = "mb-1.5 block text-sm font-semibold text-text-primary";

export function createDefaultVariants(lensType = "power") {
  return lensType === "colour"
    ? [{ colour: "", power_type: "plano", power: "0.00", price: "", stock: 0 }]
    : [{ power: "-0.50", price: "", stock: 0 }];
}

export function normalizeVariantsForForm(specifications = {}) {
  const type = specifications?.lens_type === "colour" ? "colour" : "power";
  const variants = Array.isArray(specifications?.variants) ? specifications.variants : [];
  if (!variants.length) return { lensType: type, variants: createDefaultVariants(type) };
  return {
    lensType: type,
    variants: variants.map((variant) => ({
      ...variant,
      power: String(variant.power ?? (variant.power_type === "plano" ? "0.00" : "")),
      price: String(variant.price ?? ""),
      stock: String(variant.stock ?? 0),
      colour: variant.colour ?? "",
      power_type: variant.power_type ?? "plano",
    })),
  };
}

export function buildContactLensSpecifications(lensType, variants) {
  return {
    lens_type: lensType,
    variants: variants.map((variant) => lensType === "power"
      ? { power: String(variant.power).trim(), price: Number(variant.price), stock: Number(variant.stock) }
      : {
          colour: String(variant.colour).trim(),
          power_type: variant.power_type,
          power: variant.power_type === "plano" ? "0.00" : String(variant.power).trim(),
          price: Number(variant.price),
          stock: Number(variant.stock),
        }),
  };
}

export function getVariantTotals(variants) {
  const prices = variants.map((item) => Number(item.price)).filter((value) => Number.isFinite(value));
  return {
    price: prices.length ? Math.min(...prices) : 0,
    stock: variants.reduce((total, item) => total + (Number(item.stock) || 0), 0),
  };
}

export default function ContactLensVariants({ lensType, setLensType, variants, setVariants }) {
  const updateVariant = (index, key, value) => {
    setVariants((current) => current.map((item, i) => {
      if (i !== index) return item;
      const next = { ...item, [key]: value };
      if (key === "power_type" && value === "plano") next.power = "0.00";
      if (key === "power_type" && value === "powered" && Number(next.power) === 0) next.power = "-0.50";
      return next;
    }));
  };

  const addVariant = () => setVariants((current) => [...current, ...(lensType === "colour"
    ? [{ colour: "", power_type: "plano", power: "0.00", price: "", stock: 0 }]
    : [{ power: "", price: "", stock: 0 }])]);

  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-brand-navy">Contact Lens Variants</h3>
          <p className="mt-1 text-xs text-text-secondary">Each variant has its own selling price and stock.</p>
        </div>
        <select className={inputClass + " max-w-48"} value={lensType} onChange={(e) => { setLensType(e.target.value); setVariants(createDefaultVariants(e.target.value)); }}>
          <option value="power">Power Lenses</option>
          <option value="colour">Colour Lenses</option>
        </select>
      </div>

      {variants.map((variant, index) => (
        <div key={index} className="rounded-xl border border-border bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold text-brand-navy">Variant {index + 1}</p>
            {variants.length > 1 && <button type="button" onClick={() => setVariants((current) => current.filter((_, i) => i !== index))} className="text-xs font-semibold text-danger hover:underline">Remove</button>}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {lensType === "power" ? (
              <div>
                <label className={labelClass}>Prescription Power *</label>
                <input className={inputClass} type="number" step="0.25" value={variant.power} onChange={(e) => updateVariant(index, "power", e.target.value)} placeholder="e.g. -1.50" required />
              </div>
            ) : (
              <>
                <div>
                  <label className={labelClass}>Colour *</label>
                  <input className={inputClass} value={variant.colour} onChange={(e) => updateVariant(index, "colour", e.target.value)} placeholder="e.g. Hazel" required />
                </div>
                <div>
                  <label className={labelClass}>Power Type *</label>
                  <select className={inputClass} value={variant.power_type} onChange={(e) => updateVariant(index, "power_type", e.target.value)}>
                    <option value="plano">Plano (0.00)</option>
                    <option value="powered">Powered</option>
                  </select>
                </div>
                {variant.power_type === "powered" && <div>
                  <label className={labelClass}>Prescription Power *</label>
                  <input className={inputClass} type="number" step="0.25" value={variant.power} onChange={(e) => updateVariant(index, "power", e.target.value)} placeholder="e.g. -1.50" required />
                </div>}
              </>
            )}
            <div>
              <label className={labelClass}>Selling Price (₹) *</label>
              <input className={inputClass} type="number" min="0" step="0.01" value={variant.price} onChange={(e) => updateVariant(index, "price", e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Stock *</label>
              <input className={inputClass} type="number" min="0" step="1" value={variant.stock} onChange={(e) => updateVariant(index, "stock", e.target.value)} required />
            </div>
          </div>
        </div>
      ))}
      <button type="button" onClick={addVariant} className="rounded-lg border border-brand-teal px-4 py-2 text-sm font-semibold text-brand-teal transition hover:bg-brand-teal hover:text-white">+ Add Variant</button>
    </section>
  );
}
