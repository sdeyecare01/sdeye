import { useEffect, useState } from "react";
import { Film, RefreshCw, Upload } from "lucide-react";
import API from "../../services/api";

const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

const errorText = (error) =>
  error.response?.data?.detail || "Unable to update the hero background video.";

export default function HeroVideoManagement() {
  const [currentUrl, setCurrentUrl] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCurrent = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/site-settings/hero-video");
      setCurrentUrl(data?.hero_video_url || "");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCurrent(); }, []);

  useEffect(() => {
    if (!file) { setPreviewUrl(""); return undefined; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const validType = ["video/mp4", "video/webm"].includes(selected.type);
    if (!validType) {
      setError("Please select an MP4 or WEBM video.");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_VIDEO_SIZE) {
      setError("Hero video must be 50 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setSuccess("");
    setFile(selected);
  };

  const saveVideo = async (event) => {
    event.preventDefault();
    if (!file) { setError("Choose a new video before saving."); return; }
    const form = new FormData();
    form.append("video", file);
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const { data } = await API.put(`/${ADMIN_PATH}/site-settings/hero-video`, form);
      setCurrentUrl(data.hero_video_url);
      setFile(null);
      setSuccess("Hero background video updated successfully.");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  };

  const shownUrl = previewUrl || currentUrl;

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-semibold text-brand-teal">Visiglasses / ADMIN</p>
        <h1 className="mt-1 text-2xl font-bold text-brand-navy md:text-3xl">Hero Background Video</h1>
        <p className="mt-1 text-sm text-text-secondary">Replace the video displayed behind the homepage hero section.</p>
      </div>

      <div className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-brand-navy">
            <Film className="h-5 w-5 text-brand-teal" /> Current homepage video
          </div>
          <button type="button" onClick={loadCurrent} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-brand-navy">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
        {loading ? (
          <div className="flex aspect-video items-center justify-center rounded-xl bg-surface-muted text-sm text-text-secondary">Loading video…</div>
        ) : shownUrl ? (
          <video key={shownUrl} src={shownUrl} controls muted playsInline className="aspect-video w-full rounded-xl bg-black object-contain" />
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-xl bg-surface-muted text-sm text-text-secondary">No uploaded video. The homepage will use its default /hero.mp4 file.</div>
        )}

        <form onSubmit={saveVideo} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-brand-navy">Upload replacement video
            <input type="file" accept="video/mp4,video/webm" onChange={chooseFile} className="mt-2 block w-full rounded-xl border border-border p-3 text-sm" />
          </label>
          <p className="text-xs text-text-secondary">Supported formats: MP4 and WEBM. Maximum file size: 50 MB. The uploaded file is stored in your existing Supabase product-images bucket.</p>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {success && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
          <button type="submit" disabled={!file || saving} className="inline-flex items-center gap-2 rounded-xl bg-brand-teal px-5 py-3 font-semibold text-white disabled:opacity-50">
            <Upload className="h-4 w-4" /> {saving ? "Uploading…" : "Save Hero Video"}
          </button>
        </form>
      </div>
    </section>
  );
}
