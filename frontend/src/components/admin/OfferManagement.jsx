import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Pencil, RefreshCw, Trash2, X } from "lucide-react";
import API from "../../services/api";

const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const getErrorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg || item.message).join(", ");
  return fallback;
};

export default function OfferManagement() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [minDiscount, setMinDiscount] = useState("0");
  const [maxDiscount, setMaxDiscount] = useState("100");
  const [categories, setCategories] = useState(["eyeglasses", "sunglasses", "contact_lenses", "accessories"]);
  const categoryOptions = [
    ["eyeglasses", "Eyeglasses"], ["sunglasses", "Sunglasses"],
    ["contact_lenses", "Contact Lenses"], ["accessories", "Accessories"],
  ];

  const fetchOffers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await API.get(`/${ADMIN_PATH}/offer-banners`);
      setOffers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load offer banners."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const resetForm = () => {
    setSelectedOffer(null);
    setImage(null);
    setPreview("");
    setSortOrder(String(offers.length));
    setIsActive(true);
    setMinDiscount("0");
    setMaxDiscount("100");
    setCategories(["eyeglasses", "sunglasses", "contact_lenses", "accessories"]);
  };

  const startEdit = (offer) => {
    setSelectedOffer(offer);
    setImage(null);
    setPreview("");
    setSortOrder(String(offer.sort_order));
    setIsActive(offer.is_active);
    setMinDiscount(String(offer.discount_percent ?? 0));
    setMaxDiscount(String(offer.max_discount_percent ?? 100));
    const saved = String(offer.applies_to || "all");
    setCategories(saved === "all" ? ["eyeglasses", "sunglasses", "contact_lenses", "accessories"] : saved.split(",").map((item) => item.trim()).filter(Boolean));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previewSource = image ? preview : (selectedOffer?.image_url || "");

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError("Banner image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setImage(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (categories.length === 0) { setError("Select at least one category."); return; }
    if (Number(minDiscount) < 0 || Number(maxDiscount) > 100 || Number(minDiscount) > Number(maxDiscount)) { setError("Enter a valid discount range between 0 and 100."); return; }

    if (!selectedOffer && !image) {
      setError("Please select a complete banner image.");
      return;
    }

    const formData = new FormData();
    if (image) formData.append("image", image);
    formData.append("is_active", String(isActive));
    formData.append("sort_order", String(Math.max(0, Number(sortOrder) || 0)));
    formData.append("discount_percent", String(minDiscount));
    formData.append("max_discount_percent", String(maxDiscount));
    formData.append("applies_to", categories.join(","));

    try {
      setSaving(true);
      setError("");
      if (selectedOffer) {
        await API.put(`/${ADMIN_PATH}/offer-banners/${selectedOffer.id}`, formData);
      } else {
        await API.post(`/${ADMIN_PATH}/offer-banners`, formData);
      }
      resetForm();
      await fetchOffers();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save this offer banner."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (offer) => {
    const formData = new FormData();
    formData.append("is_active", String(!offer.is_active));
    try {
      await API.put(`/${ADMIN_PATH}/offer-banners/${offer.id}`, formData);
      await fetchOffers();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update offer status."));
    }
  };

  const handleDelete = async (offer) => {
    if (!window.confirm("Delete this offer banner permanently?")) return;
    try {
      setDeletingId(offer.id);
      setError("");
      await API.delete(`/${ADMIN_PATH}/offer-banners/${offer.id}`);
      if (selectedOffer?.id === offer.id) resetForm();
      await fetchOffers();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete this offer banner."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-teal">Visiglasses / ADMIN</p>
          <h1 className="mt-1 text-2xl font-bold text-brand-navy md:text-3xl">Offer Banner Management</h1>
          <p className="mt-1 text-sm text-text-secondary">Upload complete promotional banners. A maximum of four banners can be saved.</p>
        </div>
        <button type="button" onClick={fetchOffers} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-brand-navy hover:border-brand-teal disabled:opacity-50">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-4">
          <p className="text-xs text-text-secondary">Total banners</p>
          <p className="mt-1 text-2xl font-bold text-brand-navy">{offers.length}/4</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4">
          <p className="text-xs text-text-secondary">Active</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{offers.filter((item) => item.is_active).length}</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-brand-navy">{selectedOffer ? "Update offer banner" : "Add new offer banner"}</h2>
            <p className="mt-1 text-xs text-text-secondary">Upload the complete banner image with all promotional text already included.</p>
          </div>
          {selectedOffer && (
            <button type="button" onClick={resetForm} aria-label="Cancel editing" className="rounded-full bg-surface-soft p-2 text-text-secondary hover:text-brand-navy">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border bg-surface-muted text-center transition hover:border-brand-teal">
          {previewSource ? (
            <img src={previewSource} alt="Offer banner preview" className="max-h-64 w-full object-contain" />
          ) : (
            <span className="flex flex-col items-center px-4 py-8">
              <ImagePlus className="mb-2 h-8 w-8 text-brand-teal" />
              <span className="text-sm font-semibold text-brand-navy">Choose complete banner image</span>
              <span className="mt-1 text-xs text-text-secondary">JPG, PNG or WEBP · Maximum 5 MB</span>
            </span>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="sr-only" />
        </label>
        {selectedOffer && !image && <p className="mt-2 text-xs text-text-secondary">Leave the image unchanged to keep the current banner.</p>}

        <div className="mt-5 space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-brand-navy">Eligible categories</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {categoryOptions.map(([value, label]) => (
                <label key={value} className="flex items-center gap-2 rounded-xl border border-border px-3 py-3 text-sm text-brand-navy">
                  <input type="checkbox" checked={categories.includes(value)} onChange={(event) => setCategories((current) => event.target.checked ? [...current, value] : current.filter((item) => item !== value))} className="h-4 w-4 accent-teal-600" />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-brand-navy">Minimum discount (%)<input type="number" min="0" max="100" value={minDiscount} onChange={(event) => setMinDiscount(event.target.value)} className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-brand-teal" /></label>
            <label className="text-sm font-semibold text-brand-navy">Maximum discount (%)<input type="number" min="0" max="100" value={maxDiscount} onChange={(event) => setMaxDiscount(event.target.value)} className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-brand-teal" /></label>
          </div>
          <p className="text-xs text-text-secondary">Only active products marked “Offer Product” whose existing price discount falls within this range will qualify automatically. Product prices are not changed.</p>
        </div>

        {/* <div className="mt-5 space-y-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-brand-navy">Eligible categories</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {categoryOptions.map(([value, label]) => <label key={value} className="flex items-center gap-2 rounded-xl border border-border px-3 py-3 text-sm text-brand-navy"><input type="checkbox" checked={categories.includes(value)} onChange={(event) => setCategories((current) => event.target.checked ? [...current, value] : current.filter((item) => item !== value))} className="h-4 w-4 accent-teal-600" />{label}</label>)}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-brand-navy">Minimum discount (%)<input type="number" min="0" max="100" value={minDiscount} onChange={(event) => setMinDiscount(event.target.value)} className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-brand-teal" /></label>
            <label className="text-sm font-semibold text-brand-navy">Maximum discount (%)<input type="number" min="0" max="100" value={maxDiscount} onChange={(event) => setMaxDiscount(event.target.value)} className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-brand-teal" /></label>
          </div>
          <p className="text-xs text-text-secondary">Only active products marked “Offer Product” whose existing price discount falls within this range qualify automatically. Product prices are never changed.</p>
        </div> */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-brand-navy">
            Display order
            <input type="number" min="0" max="1000" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className="mt-2 w-full rounded-xl border border-border px-4 py-3 font-normal outline-none focus:border-brand-teal" />
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-brand-navy">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} className="h-4 w-4 accent-teal-600" />
            Show this banner on homepage
          </label>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {selectedOffer && <button type="button" onClick={resetForm} className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-brand-navy">Cancel</button>}
          <button type="submit" disabled={saving || (!selectedOffer && offers.length >= 4)} className="rounded-xl bg-brand-teal px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-blue disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? "Saving..." : selectedOffer ? "Save changes" : offers.length >= 4 ? "Maximum 4 banners reached" : "+ Add offer banner"}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-brand-navy">Saved offer banners</h2>
          <span className="text-xs text-text-secondary">{offers.length} of 4</span>
        </div>
        {loading ? (
          <p className="py-10 text-center text-sm text-text-secondary">Loading offer banners...</p>
        ) : offers.length === 0 ? (
          <div className="rounded-xl bg-surface-muted px-4 py-10 text-center text-sm text-text-secondary">No offer banners yet. Upload your first banner above.</div>
        ) : (
          <div className="space-y-4">
            {offers.map((offer) => (
              <article key={offer.id} className="overflow-hidden rounded-xl border border-border">
                <img src={offer.image_url} alt={`Offer banner ${offer.sort_order + 1}`} className="aspect-[3/1] w-full bg-surface-muted object-cover" />
                <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                  <div>
                    <p className="text-sm font-bold text-brand-navy">Banner #{offer.sort_order + 1}</p>
                    <p className="mt-1 text-xs text-text-secondary">Display order: {offer.sort_order}</p>
                    <p className="mt-1 text-xs text-text-secondary">Discount: {offer.discount_percent}%–{offer.max_discount_percent}% · Categories: {String(offer.applies_to || "all").replaceAll("_", " ")}</p>
                    <p className="mt-1 text-xs text-text-secondary">Discount: {offer.discount_percent}%–{offer.max_discount_percent}% · Categories: {String(offer.applies_to || "all").replaceAll("_", " ")}</p>
                    <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${offer.is_active ? "bg-emerald-50 text-emerald-700" : "bg-surface-soft text-text-secondary"}`}>
                      {offer.is_active ? "Active on homepage" : "Hidden"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleToggle(offer)} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-brand-navy hover:border-brand-teal">{offer.is_active ? "Hide" : "Activate"}</button>
                    <button type="button" onClick={() => startEdit(offer)} className="inline-flex items-center gap-1.5 rounded-lg bg-surface-soft px-3 py-2 text-xs font-semibold text-brand-blue"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                    <button type="button" onClick={() => handleDelete(offer)} disabled={deletingId === offer.id} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-danger disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> {deletingId === offer.id ? "Deleting..." : "Delete"}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
