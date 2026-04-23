import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import InteractiveGrid from "../../components/ui/InteractiveGrid";

const ACCENT = "#f59e0b";

export default function LoginPage() {
  const { loginApi } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname ?? "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await loginApi(form);
    setLoading(false);
    if (res.ok) {
      navigate(redirectTo, { replace: true });
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0800] flex items-center justify-center px-4 relative overflow-hidden">
      <InteractiveGrid />
      <div className="w-full max-w-sm relative z-10">

        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="w-10 h-10 rounded-xl mx-auto mb-4 flex items-center justify-center font-black text-lg"
            style={{ background: ACCENT, color: "#0a0800" }}
          >
            T
          </div>
          <h1 className="text-2xl font-bold text-zinc-50">Welcome back</h1>
          <p className="text-sm text-zinc-500 mt-1">Sign in to your Ticket Wallah account</p>
        </div>

        {/* Card */}
        <div className="bg-[#100d00] border border-[#292400] rounded-2xl p-6">

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="yourname@gmail.com"
                className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="not password123, right? RIGHT?"
                className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-semibold text-sm transition-opacity disabled:opacity-60"
              style={{ background: ACCENT, color: "#0a0800" }}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-5">
            Don't have an account?{" "}
            <Link to="/register" style={{ color: ACCENT }} className="font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>

        {/* Admin shortcut */}
        <p className="text-center text-xs text-zinc-600 mt-4">
          Are you an admin?{" "}
          <Link to="/admin" className="hover:text-zinc-400 transition-colors underline">
            Admin login
          </Link>
        </p>
      </div>
    </div>
  );
}
