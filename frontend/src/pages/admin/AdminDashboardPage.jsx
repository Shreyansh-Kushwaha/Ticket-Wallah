import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../utils/api";
import { merge } from "../../utils/mergeData";

const ACCENT = "#f59e0b";

// Mock — replace with: fetch("/api/admin/stats")
const MOCK_STATS = [
  { label: "Total Revenue", value: "₹4,82,300", delta: "+12% this month" },
  { label: "Tickets Sold", value: "1,841", delta: "+8% this week" },
  { label: "Active Movies", value: "14", delta: "3 added this week" },
  { label: "Active Theatres", value: "6", delta: "All operational" },
];

const MOCK_RECENT = [
  { id: "BK-2025-001", user: "Shreyansh K.", movie: "Interstellar", seats: 2, total: 929, time: "10 min ago" },
  { id: "BK-2025-002", user: "Ananya R.", movie: "Dune: Part Two", seats: 3, total: 1350, time: "22 min ago" },
  { id: "BK-2025-003", user: "Rohan M.", movie: "The Batman", seats: 1, total: 280, time: "45 min ago" },
  { id: "BK-2025-004", user: "Priya S.", movie: "Oppenheimer", seats: 2, total: 660, time: "1 hr ago" },
];

const QUICK_LINKS = [
  { label: "Add Movie", to: "/admin/movies" },
  { label: "Schedule Showtime", to: "/admin/showtimes" },
  { label: "Manage Screens", to: "/admin/screens" },
  { label: "View Transactions", to: "/admin/transactions" },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    let cancelled = false;
    setStats(MOCK_STATS);
    setRecent(MOCK_RECENT);

    api.get("/admin/stats", { auth: true }).then((res) => {
      if (cancelled || !res.ok) return;
      const s = res.data || {};
      setStats([
        { label: "Total Revenue", value: `₹${Math.round(s.totalRevenue || 0).toLocaleString()}`, delta: "live" },
        { label: "Tickets Sold", value: String(s.ticketsSold || 0), delta: "live" },
        { label: "Active Movies", value: String(s.activeMovies || 0), delta: "live" },
        { label: "Active Theatres", value: String(s.activeTheatres || 0), delta: "live" },
      ]);
    });

    api.get("/admin/bookings", { auth: true }).then((res) => {
      if (cancelled || !res.ok) return;
      const backend = (res.data || []).map((b) => ({
        id: String(b.id),
        user: b.user?.name || "—",
        movie: b.showtime?.movie?.title || "—",
        seats: (b.bookedSeats || b.seats || []).length,
        total: b.totalAmount || 0,
        time: b.bookingDate || "recent",
      }));
      setRecent(merge(MOCK_RECENT, backend));
    });

    return () => { cancelled = true; };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold text-zinc-50">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, delta }) => (
          <div key={label} className="bg-[#100d00] border border-[#292400] rounded-xl p-5">
            <p className="text-xs text-zinc-500 mb-2">{label}</p>
            <p className="text-2xl font-bold text-zinc-50">{value}</p>
            <p className="text-xs mt-1" style={{ color: ACCENT }}>{delta}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-semibold text-zinc-400 mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {QUICK_LINKS.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className="px-4 py-2 rounded-xl text-sm border border-[#3d3200] text-zinc-300 hover:border-zinc-500 transition-colors"
            >
              {label} →
            </Link>
          ))}
        </div>
      </div>

      {/* Recent bookings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-zinc-400">Recent Bookings</h2>
          <Link to="/admin/transactions" className="text-xs hover:underline" style={{ color: ACCENT }}>
            View all →
          </Link>
        </div>

        {/* TODO: Fetch latest 10 from GET /api/admin/bookings?limit=10&sort=recent */}
        <div className="bg-[#100d00] border border-[#292400] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#292400] text-left">
                {["Booking ID", "Customer", "Movie", "Seats", "Total", "Time"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-zinc-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.id} className="border-b border-[#292400]/50 hover:bg-[#1c1700]/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: ACCENT }}>{b.id}</td>
                  <td className="px-4 py-3 text-zinc-300">{b.user}</td>
                  <td className="px-4 py-3 text-zinc-300">{b.movie}</td>
                  <td className="px-4 py-3 text-zinc-400">{b.seats}</td>
                  <td className="px-4 py-3 text-zinc-300">₹{b.total}</td>
                  <td className="px-4 py-3 text-zinc-500">{b.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
