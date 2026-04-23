import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import InteractiveGrid from "../../components/ui/InteractiveGrid";

const ACCENT = "#f59e0b";

export default function RegisterPage() {
  const { registerApi } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    setLoading(true);

    const { confirm, ...payload } = form;
    const res = await registerApi(payload);
    setLoading(false);
    if (res.ok) {
      navigate("/dashboard", { replace: true });
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0800] flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <InteractiveGrid />
      <div className="w-full max-w-sm relative z-10">

        <div className="text-center mb-8">
          <div
            className="w-10 h-10 rounded-xl mx-auto mb-4 flex items-center justify-center font-black text-lg"
            style={{ background: ACCENT, color: "#0a0800" }}
          >
            C
          </div>
          <h1 className="text-2xl font-bold text-zinc-50">Create account</h1>
          <p className="text-sm text-zinc-500 mt-1">Start booking in seconds</p>
        </div>

        <div className="bg-[#100d00] border border-[#292400] rounded-2xl p-6">

          {error && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { name: "name", label: "Full Name", type: "text", placeholder: "Bruce 'I am Batman' Wayne" },
              { name: "email", label: "Email", type: "email", placeholder: "yourname@gmail.com" },
              { name: "phone", label: "Phone Number", type: "tel", placeholder: "the one you never pick up" },
              { name: "password", label: "Password", type: "password", placeholder: "something stronger than your wifi" },
              { name: "confirm", label: "Confirm Password", type: "password", placeholder: "yes, the exact same one. again." },
            ].map(({ name, label, type, placeholder }) => (
              <div key={name}>
                <label className="block text-xs text-zinc-400 mb-1.5 font-medium">{label}</label>
                <input
                  type={type}
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  placeholder={placeholder}
                  className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
                />
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl font-semibold text-sm mt-2 transition-opacity disabled:opacity-60"
              style={{ background: ACCENT, color: "#0a0800" }}
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-5">
            Already have an account?{" "}
            <Link to="/login" style={{ color: ACCENT }} className="font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
