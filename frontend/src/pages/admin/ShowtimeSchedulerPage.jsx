import { useEffect, useState } from "react";
import { api } from "../../utils/api";

const ACCENT = "#f59e0b";

const DAYS = ["Mon Apr 19", "Tue Apr 20", "Wed Apr 21", "Thu Apr 22", "Fri Apr 23", "Sat Apr 24", "Sun Apr 25"];
const THEATRES = ["PVR IMAX Cinemas", "INOX Forum", "Cinepolis Gold", "Backend Showtimes"];

// Mock showtimes grid — replace with: fetch("/api/admin/showtimes?week=...")
const MOCK_SHOWTIMES = {
  "PVR IMAX Cinemas": {
    "Mon Apr 19": [
      { id: "st1", movie: "Interstellar", time: "10:00 AM", format: "IMAX", seats: 140, booked: 98 },
      { id: "st2", movie: "Interstellar", time: "2:00 PM", format: "IMAX", seats: 140, booked: 72 },
      { id: "st3", movie: "Dune: Part Two", time: "6:30 PM", format: "2D", seats: 96, booked: 45 },
    ],
    "Tue Apr 20": [
      { id: "st4", movie: "Interstellar", time: "10:00 AM", format: "IMAX", seats: 140, booked: 120 },
    ],
  },
  "INOX Forum": {
    "Mon Apr 19": [
      { id: "st5", movie: "Oppenheimer", time: "11:00 AM", format: "3D", seats: 108, booked: 60 },
    ],
  },
};

function ShowtimeBlock({ showtime, onDelete }) {
  const pct = Math.round((showtime.booked / showtime.seats) * 100);
  return (
    <div
      className="p-2.5 rounded-lg border text-xs mb-2"
      style={{ borderColor: "rgba(0,229,200,0.2)", background: "rgba(0,229,200,0.04)" }}
    >
      <p className="font-semibold text-zinc-200 truncate">{showtime.movie}</p>
      <p className="text-zinc-500 mt-0.5">{showtime.time} · {showtime.format}</p>
      <div className="flex items-center gap-2 mt-1.5">
        <div className="flex-1 h-1 rounded-full bg-[#1c1700] overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: `${pct}%`, background: pct > 80 ? "#fbbf24" : ACCENT }}
          />
        </div>
        <span className="text-zinc-600">{pct}%</span>
      </div>
      <div className="flex gap-1.5 mt-2">
        <button className="flex-1 py-1 rounded bg-[#1c1700] text-zinc-400 hover:text-zinc-200 transition-colors text-center">
          Edit
        </button>
        <button
          onClick={() => onDelete(showtime.id)}
          className="flex-1 py-1 rounded bg-[#1c1700] text-red-400 hover:text-red-300 transition-colors text-center"
        >
          Del
        </button>
      </div>
    </div>
  );
}

export default function ShowtimeSchedulerPage() {
  const [selectedTheatre, setSelectedTheatre] = useState(THEATRES[0]);
  const [showModal, setShowModal] = useState(false);
  const [showtimes, setShowtimes] = useState(MOCK_SHOWTIMES);

  useEffect(() => {
    let cancelled = false;
    api.get("/admin/showtimes", { auth: true }).then((res) => {
      if (cancelled || !res.ok) return;
      const grouped = {};
      (res.data || []).forEach((s) => {
        const day = DAYS[0];
        grouped[day] = grouped[day] || [];
        grouped[day].push({
          id: String(s.id),
          movie: s.movie?.title || "—",
          time: s.time ? String(s.time).slice(0, 5) : "—",
          format: s.format || "2D",
          seats: (s.screen?.rows || 0) * (s.screen?.seatsPerRow || 0) || 100,
          booked: 0,
        });
      });
      setShowtimes((prev) => ({ ...prev, "Backend Showtimes": grouped }));
    });
    return () => { cancelled = true; };
  }, []);

  const theatreSchedule = showtimes[selectedTheatre] ?? {};

  const handleDelete = async (id) => {
    if (/^\d+$/.test(id)) {
      await api.del(`/admin/showtimes/${id}`, { auth: true });
    }
    setShowtimes((prev) => {
      const updated = { ...prev };
      for (const day in updated[selectedTheatre]) {
        updated[selectedTheatre][day] = updated[selectedTheatre][day].filter((s) => s.id !== id);
      }
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-50">Showtime Scheduler</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Weekly schedule view</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: ACCENT, color: "#0a0800" }}
        >
          + Add Showtime
        </button>
      </div>

      {/* Theatre selector */}
      <div className="flex gap-2 flex-wrap">
        {THEATRES.map((t) => (
          <button
            key={t}
            onClick={() => setSelectedTheatre(t)}
            className={`px-4 py-2 rounded-xl text-sm border transition-all ${
              selectedTheatre === t ? "" : "border-[#292400] text-zinc-400 hover:border-[#4a3d00]"
            }`}
            style={selectedTheatre === t ? { borderColor: "rgba(245,158,11,0.4)", background: "rgba(0,229,200,0.06)", color: ACCENT } : {}}
          >
            {t}
          </button>
        ))}
      </div>

      {/* 7-day schedule grid */}
      {/* TODO: Fetch weekly schedule from GET /api/admin/showtimes?theatreId=...&week=... */}
      <div className="overflow-x-auto">
        <div className="grid gap-3 min-w-max" style={{ gridTemplateColumns: `repeat(${DAYS.length}, minmax(140px, 1fr))` }}>
          {DAYS.map((day) => (
            <div key={day} className="bg-[#100d00] border border-[#292400] rounded-xl p-3">
              <p className="text-xs font-semibold text-zinc-400 mb-3">{day}</p>
              {(theatreSchedule[day] ?? []).map((st) => (
                <ShowtimeBlock key={st.id} showtime={st} onDelete={handleDelete} />
              ))}
              <button
                onClick={() => setShowModal(true)}
                className="w-full text-center py-1.5 text-xs text-zinc-600 border border-dashed border-[#292400] rounded-lg hover:border-[#4a3d00] hover:text-zinc-400 transition-colors mt-1"
              >
                + Add
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Showtime Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-[#100d00] border border-[#3d3200] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-zinc-50 mb-5">Add Showtime</h2>
            {/* TODO: POST /api/admin/showtimes */}
            <div className="space-y-4">
              {[
                { label: "Movie", type: "select", options: ["Interstellar", "Dune: Part Two", "Oppenheimer"] },
                { label: "Theatre", type: "select", options: THEATRES },
                { label: "Screen", type: "select", options: ["Audi 1", "Audi 2", "Hall A"] },
                { label: "Date", type: "date" },
                { label: "Time", type: "time" },
                { label: "Format", type: "select", options: ["IMAX", "2D", "3D", "4DX"] },
                { label: "Ticket Price (₹)", type: "number" },
              ].map(({ label, type, options }) => (
                <div key={label}>
                  <label className="block text-xs text-zinc-400 mb-1">{label}</label>
                  {type === "select" ? (
                    <select className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none">
                      {options?.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={type}
                      className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors"
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-[#3d3200] text-sm text-zinc-300">Cancel</button>
              <button className="flex-1 py-2.5 rounded-xl text-sm font-semibold" style={{ background: ACCENT, color: "#0a0800" }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
