import { useState, useEffect } from "react";
import { api } from "../../utils/api";
import { merge, isMockId } from "../../utils/mergeData";

const ACCENT = "#f59e0b";

function normalizeAdminMovie(m) {
  const statusMap = { NOW_SHOWING: "active", UPCOMING: "coming-soon", COMING_SOON: "coming-soon" };
  return {
    id: String(m.id),
    title: m.title,
    genre: m.genre || "—",
    duration: m.duration || 0,
    rating: m.certificate || "U/A",
    status: statusMap[m.status] || "inactive",
    showtimes: m.showtimes?.length || 0,
  };
}

// Mock — replace with: fetch("/api/admin/movies")
const MOCK_MOVIES = [
  { id: "1", title: "Interstellar", genre: "Sci-Fi", duration: 169, rating: "U/A", status: "active", showtimes: 12 },
  { id: "2", title: "Dune: Part Two", genre: "Epic Sci-Fi", duration: 166, rating: "U/A", status: "active", showtimes: 8 },
  { id: "3", title: "Oppenheimer", genre: "Drama", duration: 180, rating: "A", status: "active", showtimes: 5 },
  { id: "4", title: "Furiosa", genre: "Action", duration: 148, rating: "A", status: "coming-soon", showtimes: 0 },
];

const STATUS_BADGE = {
  active: { color: "#4ade80", bg: "rgba(74,222,128,0.08)", border: "rgba(74,222,128,0.3)" },
  "coming-soon": { color: ACCENT, bg: "rgba(0,229,200,0.08)", border: "rgba(245,158,11,0.3)" },
  inactive: { color: "#71717a", bg: "#18181b", border: "#27272a" },
};

export default function MovieManagerPage() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setMovies(merge(MOCK_MOVIES, []));
    api.get("/admin/movies", { auth: true }).then((res) => {
      if (cancelled || !res.ok) return;
      const backend = (res.data || []).map(normalizeAdminMovie);
      setMovies(merge(MOCK_MOVIES, backend));
    });
    return () => { cancelled = true; };
  }, []);

  const filtered = movies.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!isMockId(id)) {
      await api.del(`/admin/movies/${id}`, { auth: true });
    }
    setMovies((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-zinc-50">Movie Manager</h1>
          <p className="text-sm text-zinc-500 mt-0.5">{movies.length} movies in catalogue</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: ACCENT, color: "#0a0800" }}
        >
          + Add Movie
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search movies…"
        className="w-full max-w-sm bg-[#100d00] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
      />

      {/* Table */}
      {/* TODO: Paginate with GET /api/admin/movies?page=1&limit=20 */}
      <div className="bg-[#100d00] border border-[#292400] rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#292400]">
              {["Title", "Genre", "Duration", "Rating", "Showtimes", "Status", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-zinc-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => {
              const badge = STATUS_BADGE[m.status] ?? STATUS_BADGE.inactive;
              return (
                <tr key={m.id} className="border-b border-[#292400]/40 hover:bg-[#1c1700]/20 transition-colors">
                  <td className="px-4 py-3 font-medium text-zinc-200">{m.title}</td>
                  <td className="px-4 py-3 text-zinc-400">{m.genre}</td>
                  <td className="px-4 py-3 text-zinc-400">{m.duration} min</td>
                  <td className="px-4 py-3 text-zinc-400">{m.rating}</td>
                  <td className="px-4 py-3 text-zinc-400">{m.showtimes}</td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded-full capitalize"
                      style={{ color: badge.color, background: badge.bg, border: `1px solid ${badge.border}` }}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        className="text-xs text-zinc-400 hover:text-zinc-200 border border-[#3d3200] hover:border-zinc-500 px-3 py-1 rounded-lg transition-colors"
                        // TODO: Open edit modal with movie data
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(m.id)}
                        className="text-xs text-red-400 hover:text-red-300 border border-red-900/40 hover:border-red-700 px-3 py-1 rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="text-center py-10 text-zinc-600 text-sm">No movies found.</p>
        )}
      </div>

      {/* Add Movie Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-[#100d00] border border-[#3d3200] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-zinc-50 mb-5">Add New Movie</h2>

            {/* TODO: Wire up to POST /api/admin/movies */}
            <div className="space-y-4">
              {["Title", "Genre", "Director", "Duration (min)", "Certificate Rating", "Release Date"].map((label) => (
                <div key={label}>
                  <label className="block text-xs text-zinc-400 mb-1">{label}</label>
                  <input
                    type="text"
                    className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors"
                  />
                </div>
              ))}

              {/* Poster upload placeholder */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Poster Image</label>
                <div className="border-2 border-dashed border-[#3d3200] rounded-xl p-6 text-center text-zinc-600 text-sm hover:border-zinc-500 transition-colors cursor-pointer">
                  {/* TODO: File upload handler → upload to CDN/S3 */}
                  Click to upload poster
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#3d3200] text-sm text-zinc-300"
              >
                Cancel
              </button>
              <button
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: ACCENT, color: "#0a0800" }}
              >
                Save Movie
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
