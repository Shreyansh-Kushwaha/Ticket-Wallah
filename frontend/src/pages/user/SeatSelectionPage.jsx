import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { api } from "../../utils/api";

const ACCENT = "#f59e0b";

// Seat status: 0 = available, 1 = taken, 2 = selected, 3 = premium-available, 4 = premium-taken
const MOCK_SHOWTIME = {
  id: "st1",
  movie: "Interstellar",
  theatre: "PVR IMAX Cinemas",
  hall: "Audi 1 — IMAX",
  date: "Fri, Apr 20 2025",
  time: "10:00 AM",
  format: "IMAX",
  priceStandard: 300,
  pricePremium: 450,
};

// 10 rows × 12 seats layout — replace with API response
function generateMockLayout() {
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  return rows.map((row, ri) => ({
    row,
    isPremium: ri >= 7,
    seats: Array.from({ length: 12 }, (_, si) => ({
      id: `${row}${si + 1}`,
      status: Math.random() < 0.25 ? 1 : 0,
    })),
  }));
}

export default function SeatSelectionPage() {
  const { showtimeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const incoming = location.state ?? {};
  const [showtime, setShowtime] = useState(null);
  const [layout, setLayout] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const useMock = () => {
      setShowtime({
        ...MOCK_SHOWTIME,
        movie: incoming.movie || MOCK_SHOWTIME.movie,
        poster: incoming.poster || null,
        theatre: incoming.theatre || MOCK_SHOWTIME.theatre,
        format: incoming.format || MOCK_SHOWTIME.format,
        time: incoming.time || MOCK_SHOWTIME.time,
      });
      setLayout(generateMockLayout());
      setLoading(false);
    };

    if (!/^\d+$/.test(showtimeId)) {
      useMock();
      return;
    }

    api.get(`/showtimes/${showtimeId}/seats`).then((res) => {
      if (cancelled) return;
      if (!res.ok || !res.data?.layout) {
        useMock();
        return;
      }
      const d = res.data;
      const st = d.showtime || {};
      setShowtime({
        id: String(st.id || showtimeId),
        movie: st.movie?.title || "—",
        theatre: st.screen?.theatre?.name || "—",
        hall: st.screen?.name || "",
        date: st.date || "",
        time: st.time ? String(st.time).slice(0, 5) : "",
        format: st.format || "2D",
        priceStandard: d.ticketPrice || 0,
        pricePremium: d.premiumPrice || 0,
      });
      setLayout(d.layout.map((r) => ({
        row: r.row,
        isPremium: r.seats?.some((s) => s.isPremium) || false,
        seats: (r.seats || []).map((s) => ({
          id: String(s.id),
          label: `${r.row}${s.seatNumber}`,
          status: s.isBooked ? 1 : 0,
        })),
      })));
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, [showtimeId]);

  const toggleSeat = (seat, isPremium) => {
    if (seat.status === 1) return;
    setSelected((prev) => {
      const exists = prev.find((s) => s.id === seat.id);
      if (exists) return prev.filter((s) => s.id !== seat.id);
      if (prev.length >= 8) return prev; // max 8 seats
      return [...prev, { ...seat, isPremium }];
    });
  };

  const selectedIds = new Set(selected.map((s) => s.id));

  const totalPrice = selected.reduce(
    (sum, s) => sum + (s.isPremium ? showtime?.pricePremium : showtime?.priceStandard) ?? 0,
    0
  );

  const handleProceed = () => {
    if (selected.length === 0) return;
    navigate("/checkout", {
      state: {
        showtimeId,
        seats: selected,
        total: totalPrice,
        showtime,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0800] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#3d3200] animate-spin" style={{ borderTopColor: ACCENT }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0800] text-zinc-50 pb-32">

      {/* Showtime info bar */}
      <div className="border-b border-[#292400] bg-[#0a0800]/90 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div>
            <span className="font-semibold text-zinc-100">{showtime.movie}</span>
            <span className="text-zinc-500 mx-2">·</span>
            <span className="text-zinc-400">{showtime.theatre}</span>
          </div>
          <div className="flex gap-3 text-zinc-400 text-xs">
            <span>{showtime.date}</span>
            <span>{showtime.time}</span>
            <span
              className="px-2 py-0.5 rounded-full"
              style={{ background: "rgba(245,158,11,0.1)", color: ACCENT }}
            >
              {showtime.format}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Screen indicator */}
        <div className="flex flex-col items-center mb-10">
          <div
            className="w-3/4 h-px mb-1"
            style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }}
          />
          <p className="text-xs tracking-[0.25em] uppercase" style={{ color: ACCENT, opacity: 0.6 }}>
            Screen this side
          </p>
        </div>

        {/* Seat map */}
        {/* TODO: When WebSocket is added, poll this layout for real-time updates */}
        <div className="flex flex-col items-center gap-2 overflow-x-auto">
          {layout.map(({ row, seats, isPremium }) => (
            <div key={row} className="flex items-center gap-2">
              <span className="w-4 text-xs text-zinc-600 font-mono text-right">{row}</span>
              <div className="flex gap-1.5">
                {/* Aisle gap at seat 6 */}
                {seats.map((seat, si) => {
                  const isSelected = selectedIds.has(seat.id);
                  const isTaken = seat.status === 1;
                  let bg, border;
                  if (isTaken) { bg = "#18181b"; border = "#27272a"; }
                  else if (isSelected) { bg = ACCENT; border = ACCENT; }
                  else if (isPremium) { bg = "rgba(250,204,21,0.1)"; border = "rgba(250,204,21,0.4)"; }
                  else { bg = "rgba(0,229,200,0.08)"; border = "rgba(245,158,11,0.3)"; }

                  return (
                    <button
                      key={seat.id}
                      disabled={isTaken}
                      onClick={() => toggleSeat(seat, isPremium)}
                      title={seat.label || seat.id}
                      className="w-7 h-6 rounded-t-sm transition-all"
                      style={{
                        background: bg,
                        border: `1px solid ${border}`,
                        cursor: isTaken ? "not-allowed" : "pointer",
                        marginLeft: si === 6 ? 12 : 0,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-5 mt-8 text-xs text-zinc-400">
          {[
            { color: "rgba(0,229,200,0.08)", border: "rgba(245,158,11,0.3)", label: `Standard ₹${showtime.priceStandard}` },
            { color: "rgba(250,204,21,0.1)", border: "rgba(250,204,21,0.4)", label: `Premium ₹${showtime.pricePremium}` },
            { color: ACCENT, border: ACCENT, label: "Selected" },
            { color: "#18181b", border: "#27272a", label: "Taken" },
          ].map(({ color, border, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className="w-5 h-4 rounded-t-sm" style={{ background: color, border: `1px solid ${border}` }} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky bottom bar */}
      {selected.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#292400] bg-[#0a0800]/95 backdrop-blur-md">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-300">
                <span className="font-semibold text-zinc-50">{selected.length} seat(s)</span> selected:{" "}
                {selected.map((s) => s.label || s.id).join(", ")}
              </p>
              <p className="text-lg font-bold mt-0.5" style={{ color: ACCENT }}>₹{totalPrice}</p>
            </div>
            <button
              onClick={handleProceed}
              className="px-8 py-3 rounded-xl font-semibold text-sm"
              style={{ background: ACCENT, color: "#0a0800" }}
            >
              Proceed to Checkout →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
