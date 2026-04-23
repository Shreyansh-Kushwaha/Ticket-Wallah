import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { api } from "../../utils/api";
import { merge, normalizeTheatre } from "../../utils/mergeData";

const ACCENT = "#f59e0b";

// Mock — replace with: fetch(`/api/movies/${id}/theatres`)
const MOCK_THEATRES = [
  {
    id: "t1",
    name: "PVR IMAX Cinemas",
    location: "Phoenix Mall, Whitefield",
    distance: "3.2 km",
    amenities: ["Parking", "Food Court", "Wheelchair Access"],
    formats: ["IMAX", "2D", "4DX"],
    showtimes: [
      { id: "st1", time: "10:00 AM", format: "IMAX", price: 450, availability: "available" },
      { id: "st2", time: "1:30 PM", format: "IMAX", price: 450, availability: "fast-filling" },
      { id: "st3", time: "6:00 PM", format: "2D", price: 220, availability: "available" },
      { id: "st4", time: "9:30 PM", format: "4DX", price: 600, availability: "available" },
    ],
  },
  {
    id: "t2",
    name: "INOX Multiplex",
    location: "Forum Mall, Koramangala",
    distance: "5.8 km",
    amenities: ["Parking", "Food Court"],
    formats: ["2D", "3D"],
    showtimes: [
      { id: "st5", time: "11:15 AM", format: "2D", price: 200, availability: "available" },
      { id: "st6", time: "3:00 PM", format: "3D", price: 280, availability: "fast-filling" },
      { id: "st7", time: "7:45 PM", format: "2D", price: 200, availability: "housefull" },
    ],
  },
  {
    id: "t3",
    name: "Cinepolis Gold",
    location: "Orion Mall, Rajajinagar",
    distance: "9.1 km",
    amenities: ["Parking", "Valet", "Lounge", "Wheelchair Access"],
    formats: ["2D", "Premium"],
    showtimes: [
      { id: "st8", time: "12:00 PM", format: "Premium", price: 700, availability: "available" },
      { id: "st9", time: "4:30 PM", format: "2D", price: 250, availability: "available" },
      { id: "st10", time: "8:15 PM", format: "Premium", price: 700, availability: "fast-filling" },
    ],
  },
];

const AVAILABILITY_STYLE = {
  available: { color: "#4ade80", label: "Available" },
  "fast-filling": { color: "#facc15", label: "Fast Filling" },
  housefull: { color: "#fbbf24", label: "Housefull" },
};

export default function TheatreSelectionPage() {
  const { id } = useParams();
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("distance");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get("/theatres").then((res) => {
      if (cancelled) return;
      const backend = res.ok ? (res.data || []).map(normalizeTheatre) : [];
      setTheatres(merge(MOCK_THEATRES, backend));
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [id]);

  const sorted = [...theatres].sort((a, b) =>
    sortBy === "distance"
      ? parseFloat(a.distance) - parseFloat(b.distance)
      : a.name.localeCompare(b.name)
  );

  return (
    <div className="bg-[#0a0800] min-h-screen text-zinc-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-10">

        {/* Header */}
        <div className="mb-8">
          <Link to={`/movie/${id}`} className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-4 inline-block">
            ← Back to Movie
          </Link>
          <h1 className="text-2xl font-bold text-zinc-50">Select a Theatre</h1>
          <p className="text-zinc-400 mt-1 text-sm">Showing theatres near your location</p>
        </div>

        {/* Filters row */}
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div className="flex gap-2">
            {["2D", "3D", "IMAX", "4DX", "Premium"].map((fmt) => (
              <button
                key={fmt}
                className="px-3 py-1.5 text-xs rounded-full border border-[#292400] text-zinc-400 hover:border-[#4a3d00] transition-colors"
              >
                {fmt}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#100d00] border border-[#3d3200] text-zinc-300 text-sm rounded-lg px-3 py-1.5 focus:outline-none"
          >
            <option value="distance">Sort: Nearest First</option>
            <option value="name">Sort: Name A–Z</option>
          </select>
        </div>

        {/* Theatre list */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-[#3d3200] animate-spin" style={{ borderTopColor: ACCENT }} />
          </div>
        ) : (
          <div className="space-y-4">
            {sorted.map((theatre) => (
              <div key={theatre.id} className="rounded-2xl border border-[#292400] bg-[#100d00] overflow-hidden">

                {/* Theatre header */}
                <div className="p-5 border-b border-[#292400]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="font-semibold text-zinc-100 text-base">{theatre.name}</h2>
                      <p className="text-sm text-zinc-500 mt-0.5">{theatre.location} · {theatre.distance}</p>

                      {/* Amenities */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {theatre.amenities.map((a) => (
                          <span key={a} className="text-xs px-2 py-0.5 rounded bg-[#1c1700] text-zinc-400">{a}</span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {theatre.formats.map((f) => (
                        <span
                          key={f}
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: "rgba(0,229,200,0.08)", color: ACCENT, border: "1px solid rgba(0,229,200,0.2)" }}
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Showtimes */}
                <div className="p-4 flex flex-wrap gap-3">
                  {theatre.showtimes.map((st) => {
                    const avail = AVAILABILITY_STYLE[st.availability];
                    const isHousefull = st.availability === "housefull";

                    return (
                      <Link
                        key={st.id}
                        to={isHousefull ? "#" : `/book/${st.id}/seats`}
                        className={`flex flex-col items-center px-4 py-3 rounded-xl border text-sm transition-all ${
                          isHousefull
                            ? "border-[#292400] opacity-40 cursor-not-allowed pointer-events-none"
                            : "border-[#3d3200] hover:border-zinc-500"
                        }`}
                      >
                        <span className="font-semibold text-zinc-100">{st.time}</span>
                        <span className="text-xs text-zinc-500">{st.format}</span>
                        <span className="text-xs font-medium mt-1">₹{st.price}</span>
                        <span className="text-xs mt-0.5" style={{ color: avail.color }}>
                          {avail.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
