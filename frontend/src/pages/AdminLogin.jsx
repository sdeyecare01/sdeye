
import { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!ADMIN_PATH) {
      setError("Admin login is not configured. Please contact support.");
      return;
    }

    const formData = new URLSearchParams();
    formData.append("username", email.trim());
    formData.append("password", password);

    try {
      setLoading(true);

      const res = await API.post(`/${ADMIN_PATH}/login`, formData);

      if (!res.data?.access_token) {
        throw new Error("INVALID_RESPONSE");
      }

      localStorage.setItem("token", res.data.access_token);

      navigate(`/${ADMIN_PATH}/dashboard`);
    } catch (err) {
      console.error("Admin login error:", err);

      if (err.message === "INVALID_RESPONSE") {
        setError("Unable to complete login. Please try again.");
      } else if (!err.response) {
        setError(
          "Unable to connect to the server. Check your internet connection and try again."
        );
      } else {
        const status = err.response.status;
        const detail = err.response.data?.detail;

        if (status === 401 || status === 400) {
          setError("Incorrect email or password. Please try again.");
        } else if (status === 403) {
          setError("Access denied. You are not authorized to log in.");
        } else if (status === 422) {
          setError("Invalid login information. Please check your details.");
        } else if (status >= 500) {
          setError("Server error. Please try again later.");
        } else {
          setError(
            typeof detail === "string"
              ? detail
              : "Login failed. Please try again."
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-page p-4">
      <div className="w-full max-w-md bg-white p-7 md:p-9 rounded-2xl border border-border shadow-soft space-y-6">

        {/* BRAND */}
        <div className="text-center">
          <div className="flex items-center justify-center text-3xl font-bold ">
            <img
              src="/logo.png"
              alt="Visiglasses"
              className="h-12 w-auto object-contain"
            />
          </div>

          <p className="mt-4 text-xs font-bold uppercase tracking-[3px] text-brand-teal">
            Visiglasses Administration
          </p>

          <h2 className="text-2xl md:text-3xl font-extrabold text-brand-navy mt-2">
            Admin Login
          </h2>

          <p className="text-sm text-text-secondary mt-2">
            Sign in to manage your eyewear store.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span className="font-bold text-base">!</span>
            <p>{error}</p>
          </div>
        )}

        {/* LOGIN FORM */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-brand-navy mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              autoComplete="username"
              required
              disabled={loading}
              className="w-full border border-border bg-white px-4 py-3 rounded-xl text-sm text-brand-navy outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 disabled:bg-surface-muted"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-navy mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoComplete="current-password"
              required
              disabled={loading}
              className="w-full border border-border bg-white px-4 py-3 rounded-xl text-sm text-brand-navy outline-none transition focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 disabled:bg-surface-muted"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand-teal hover:bg-brand-blue text-white font-bold transition shadow-sm hover:shadow-soft disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Logging in...
              </span>
            ) : (
              "Login to Dashboard"
            )}
          </button>
        </form>

        <div className="border-t border-border pt-5 text-center">
          <p className="text-xs text-text-secondary">
            © {new Date().getFullYear()} Visiglasses. Admin Panel.
          </p>
        </div>
      </div>
    </div>
  );
}
