import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../utils/api";
import { normalizeBooking } from "../../utils/mergeData";
import { loadMockBookings } from "../../utils/mockBookings";
import MOCK_MOVIES from "../../utils/mockMovies";

function fillPoster(b) {
  if (b.poster) return b;
  const match = MOCK_MOVIES.find(
    (m) => m.title.toLowerCase() === String(b.movie || "").toLowerCase()
  );
  return match ? { ...b, poster: match.poster } : b;
}

const ACCENT = "#f59e0b";

const STATUS_STYLE = {
  upcoming: { color: ACCENT, bg: "rgba(0,229,200,0.08)", border: "rgba(245,158,11,0.25)", label: "Upcoming" },
  completed: { color: "#71717a", bg: "#18181b", border: "#27272a", label: "Completed" },
  cancelled: { color: "#fbbf24", bg: "rgba(248,113,113,0.08)", border: "rgba(248,113,113,0.25)", label: "Cancelled" },
};

const TABS = ["All", "Upcoming", "Completed", "Cancelled"];

export default function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const local = loadMockBookings(user?.email).map(fillPoster);
    setBookings(local);
    api.get("/user/bookings", { auth: true }).then((res) => {
      if (cancelled) return;
      const backend = res.ok ? (res.data || []).map(normalizeBooking).map(fillPoster) : [];
      setBookings([...local, ...backend]);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [user?.email]);

  const filtered = activeTab === "All"
    ? bookings
    : bookings.filter((b) => b.status === activeTab.toLowerCase());

  return (
    <div className="bg-[#0a0800] min-h-screen text-zinc-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-8">

        {/* Profile header */}
        <div className="flex items-center gap-5 mb-10">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold"
            style={{ background: "rgba(245,158,11,0.1)", color: ACCENT, border: `2px solid rgba(245,158,11,0.3)` }}
          >
            {user?.name?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-zinc-50">{user?.name ?? "User"}</h1>
            <p className="text-sm text-zinc-400">{user?.email}</p>
          </div>
          <Link
            to="/"
            className="ml-auto px-4 py-2 rounded-xl border border-[#3d3200] text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
          >
            Browse Movies
          </Link>
        </div>

        {/* Stats row */}
        {/* TODO: Fetch from GET /api/user/stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Bookings", value: bookings.length },
            { label: "Upcoming", value: bookings.filter((b) => b.status === "upcoming").length },
            { label: "Movies Watched", value: bookings.filter((b) => b.status === "completed").length },
            { label: "Total Spent", value: `₹${bookings.reduce((s, b) => s + b.total, 0)}` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#100d00] border border-[#292400] rounded-xl p-4">
              <p className="text-xs text-zinc-500 mb-1">{label}</p>
              <p className="text-2xl font-bold" style={{ color: ACCENT }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Bookings list */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-zinc-200">My Bookings</h2>
            <div className="flex gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    activeTab === tab ? "" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                  style={activeTab === tab ? { background: "rgba(245,158,11,0.1)", color: ACCENT, border: `1px solid rgba(245,158,11,0.3)` } : {}}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-7 h-7 rounded-full border-2 border-[#3d3200] animate-spin" style={{ borderTopColor: ACCENT }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-zinc-600">
              <p className="text-4xl mb-3">🎬</p>
              <p>No bookings found.</p>
              <Link to="/" className="mt-3 inline-block text-sm" style={{ color: ACCENT }}>Browse Movies</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((b) => {
                const st = STATUS_STYLE[b.status];
                return (
                  <div
                    key={b.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-4 p-4 rounded-xl border bg-[#100d00] border-[#292400]"
                  >
                    {b.poster ? (
                      <img
                        src={b.poster}
                        alt={b.movie}
                        className="w-12 h-16 rounded-lg object-cover flex-shrink-0 border border-[#292400]"
                      />
                    ) : (
                      <div className="w-12 h-16 rounded-lg bg-[#1c1700] flex-shrink-0" />
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-zinc-100">{b.movie}</p>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}
                        >
                          {st.label}
                        </span>
                      </div>
                      <p className="text-sm text-zinc-500 mt-1">
                        {b.theatre} · {b.date} · {b.time}
                      </p>
                      <p className="text-xs text-zinc-600 mt-0.5">
                        Seats: {b.seats.join(", ")} · Booking ID: {b.id}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <p className="font-semibold text-sm" style={{ color: ACCENT }}>₹{b.total}</p>
                      <Link
                        to={`/ticket/${b.id}`}
                        className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors border border-[#3d3200] px-3 py-1 rounded-lg hover:border-zinc-500"
                      >
                        View Ticket
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
