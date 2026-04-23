import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BackendStatusBanner from "../components/ui/BackendStatusBanner";

const ACCENT = "#f59e0b";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: "▪" },
  { to: "/admin/movies", label: "Movie Manager", icon: "▪" },
  { to: "/admin/screens", label: "Screen Layouts", icon: "▪" },
  { to: "/admin/showtimes", label: "Showtimes", icon: "▪" },
  { to: "/admin/transactions", label: "Transactions", icon: "▪" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0800] text-zinc-50">
      <BackendStatusBanner />
      <div className="flex flex-1 min-h-0">

      {/* ── Sidebar ── */}
      <aside className="w-60 flex-shrink-0 border-r border-[#292400] flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center px-5 border-b border-[#292400]">
          <span
            className="w-6 h-6 rounded flex items-center justify-center text-xs font-black mr-2"
            style={{ background: ACCENT, color: "#0a0800" }}
          >
            T
          </span>
          <span className="font-semibold text-sm tracking-tight">Ticket Wallah Admin</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "text-zinc-950 font-medium"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-[#1c1700]/60"
                }`
              }
              style={({ isActive }) =>
                isActive ? { background: ACCENT } : {}
              }
            >
              <span className="text-xs">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-[#292400]">
          <p className="text-xs text-zinc-500 truncate mb-1">{user?.email ?? "admin@cinebook.com"}</p>
          <button
            onClick={handleLogout}
            className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 border-b border-[#292400] flex items-center justify-between px-6">
          <h1 className="text-sm font-medium text-zinc-400">Admin Panel</h1>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2 py-1 rounded-full bg-[#1c1700] text-zinc-400">
              {user?.role ?? "admin"}
            </span>
          </div>
        </header>

        {/* Scrollable page area */}
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
      </div>
    </div>
  );
}
