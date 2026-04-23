import { useParams, Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import { normalizeBooking } from "../../utils/mergeData";
import { findMockBooking } from "../../utils/mockBookings";
import { useAuth } from "../../context/AuthContext";

const ACCENT = "#f59e0b";

// Mock — replace with: fetch(`/api/bookings/${bookingId}`)
const MOCK_BOOKING = {
  id: "BK-2025-001",
  movie: "Interstellar",
  theatre: "PVR IMAX Cinemas",
  hall: "Audi 1 — IMAX",
  date: "Fri, Apr 20 2025",
  time: "10:00 AM",
  format: "IMAX",
  seats: ["C4", "C5"],
  totalPaid: 929,
  paymentMethod: "UPI",
  bookedAt: "2025-04-19 21:30:00",
};

export default function BookingConfirmationPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    if (location.state?.booking) {
      setBooking(location.state.booking);
      setLoading(false);
      return;
    }

    const stored = findMockBooking(user?.email, bookingId);
    if (stored) {
      setBooking(stored);
      setLoading(false);
      return;
    }

    if (!/^\d+$/.test(String(bookingId || ""))) {
      setBooking(MOCK_BOOKING);
      setLoading(false);
      return;
    }

    api.get(`/bookings/${bookingId}`, { auth: true }).then((res) => {
      if (cancelled) return;
      setBooking(res.ok ? normalizeBooking(res.data) : MOCK_BOOKING);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [bookingId, location.state, user?.email]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0800] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#3d3200] animate-spin" style={{ borderTopColor: ACCENT }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0800] text-zinc-50 flex flex-col items-center justify-center px-4 py-16">

      {/* Success icon */}
      <div className="mb-8 text-center">
        <div
          className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4"
          style={{ background: "rgba(245,158,11,0.1)", border: `2px solid ${ACCENT}` }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M6 14.5L11.5 20L22 9" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-zinc-50">Booking Confirmed!</h1>
        <p className="text-zinc-400 mt-2">Your tickets are ready. See you at the movies!</p>
      </div>

      {/* Ticket card */}
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        style={{ border: "1px solid rgba(255,255,255,0.08)", background: "#111113" }}
      >
        {/* Ticket header */}
        <div className="px-6 py-5" style={{ background: "rgba(0,229,200,0.06)" }}>
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono mb-1">Your Ticket</p>
          <h2 className="text-xl font-bold text-zinc-50">{booking.movie}</h2>
          <p className="text-sm text-zinc-400 mt-0.5">{booking.format} · English</p>
        </div>

        {/* Details grid */}
        <div className="px-6 py-4 grid grid-cols-2 gap-4 border-b border-dashed border-[#3d3200]">
          {[
            { label: "Theatre", value: booking.theatre },
            { label: "Hall", value: booking.hall },
            { label: "Date", value: booking.date },
            { label: "Time", value: booking.time },
            { label: "Seats", value: booking.seats.join(", ") },
            { label: "Total Paid", value: `₹${booking.totalPaid}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-zinc-600">{label}</p>
              <p className="text-sm font-medium text-zinc-200 mt-0.5">{value}</p>
            </div>
          ))}
        </div>

        {/* Barcode area */}
        <div className="px-6 py-5 flex flex-col items-center gap-3">
          <div className="flex items-end gap-px h-10">
            {Array.from({ length: 44 }, (_, i) => (
              <div
                key={i}
                style={{
                  width: i % 5 === 0 ? 3 : 1.5,
                  height: `${i % 3 === 0 ? 100 : i % 2 === 0 ? 72 : 86}%`,
                  background: i % 7 === 0 ? ACCENT : "#3f3f46",
                  borderRadius: 1,
                }}
              />
            ))}
          </div>
          <p className="font-mono text-xs text-zinc-500 tracking-[0.18em]">{booking.id}</p>
          <p className="text-xs text-zinc-600">Show this at the entrance</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-8">
        <button
          className="px-6 py-2.5 rounded-xl border border-[#3d3200] text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
          // TODO: trigger PDF/image download of ticket
        >
          Download Ticket
        </button>
        <Link
          to="/dashboard"
          className="px-6 py-2.5 rounded-xl text-sm font-medium transition-colors"
          style={{ background: ACCENT, color: "#0a0800" }}
        >
          My Bookings
        </Link>
      </div>

      <Link to="/" className="mt-6 text-sm text-zinc-600 hover:text-zinc-400 transition-colors">
        Back to Home
      </Link>
    </div>
  );
}
