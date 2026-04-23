import { Link, NavLink, useNavigate } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BackendStatusBanner from "../components/ui/BackendStatusBanner";

const ACCENT = "#f59e0b";

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0800] text-[#f0f0f0]">
      <BackendStatusBanner />

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 border-b-2 border-[#292400] bg-[#0a0800]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div
              className="w-12 h-9 flex items-center justify-center font-black text-lg tracking-tight border-2 transition-all duration-150 group-hover:-translate-x-px group-hover:-translate-y-px"
              style={{
                background: ACCENT,
                color: "#0a0800",
                borderColor: ACCENT,
                boxShadow: "2px 2px 0px rgba(245,158,11,0.35)",
              }}
            >
              TW
            </div>
            <span className="display text-xl tracking-[0.12em] uppercase">Ticket Wallah</span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-8 text-[10px] tracking-[0.28em] uppercase">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? "transition-colors" : "text-zinc-500 hover:text-zinc-200 transition-colors"
              }
              style={({ isActive }) => (isActive ? { color: ACCENT } : {})}
            >
              Movies
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                isActive ? "transition-colors" : "text-zinc-500 hover:text-zinc-200 transition-colors"
              }
              style={({ isActive }) => (isActive ? { color: ACCENT } : {})}
            >
              My Bookings
            </NavLink>
          </nav>

          {/* Auth */}
          <div className="flex items-center gap-3 text-[10px] tracking-[0.22em] uppercase">
            {user ? (
              <>
                <span className="text-zinc-600 hidden sm:block">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-1.5 border-2 border-[#3d3200] text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 transition-all"
                >
                  Exit
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-zinc-500 hover:text-zinc-200 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 border-2 font-bold transition-all hover:opacity-90"
                  style={{
                    background: ACCENT,
                    color: "#0a0800",
                    borderColor: ACCENT,
                    boxShadow: "2px 2px 0px rgba(245,158,11,0.3)",
                  }}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Page content ── */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ── Footer ── */}
      <footer className="relative z-10 bg-[#0a0800] border-t-2 border-[#292400] pt-10 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <span className="display text-3xl tracking-[0.1em] block" style={{ color: ACCENT }}>
                Ticket Wallah
              </span>
              <span className="text-[9px] tracking-[0.35em] uppercase text-zinc-700 block mt-0.5">
                Premium Film Experience
              </span>
            </div>
            <div className="flex gap-8 text-[9px] tracking-[0.3em] uppercase text-zinc-600">
              <a href="#" className="hover:text-zinc-300 transition-colors">Privacy</a>
              <a href="#" className="hover:text-zinc-300 transition-colors">Terms</a>
              <a href="#" className="hover:text-zinc-300 transition-colors">Support</a>
            </div>
            <span className="text-[9px] tracking-[0.3em] uppercase text-zinc-700">© 2026 Ticket Wallah</span>
          </div>
          <div className="mt-8 flex items-center gap-1 opacity-10 overflow-hidden">
            {Array.from({ length: 60 }).map((_, i) => (
              <div key={i} className="w-4 h-2.5 border border-[#4a3d00] flex-shrink-0" />
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
