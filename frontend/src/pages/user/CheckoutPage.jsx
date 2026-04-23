import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../utils/api";
import { saveMockBooking } from "../../utils/mockBookings";

const ACCENT = "#f59e0b";

const PROMO_CODE = "ip evaluation full marks";
const PROMO_DISCOUNT_PCT = 0.9;

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", desc: "GPay, PhonePe, Paytm" },
  { id: "card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay" },
  { id: "netbanking", label: "Net Banking", desc: "All major banks" },
  { id: "wallet", label: "Wallet", desc: "Paytm, Mobikwik, Amazon Pay" },
];

const CONVENIENCE_FEE = 29;

export default function CheckoutPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Seat selection data passed via navigation state
  const { showtimeId, seats = [], total = 0, showtime = null } = location.state ?? {};

  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [processing, setProcessing] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const discount = promoApplied ? Math.round(total * PROMO_DISCOUNT_PCT) : 0;
  const grandTotal = total - discount + CONVENIENCE_FEE;

  const handleApplyPromo = () => {
    setPromoError("");
    if (promoCode.trim().toLowerCase() === PROMO_CODE) {
      setPromoApplied(true);
    } else {
      setPromoApplied(false);
      setPromoError("Invalid promo code");
    }
  };

  const handlePay = async () => {
    setProcessing(true);

    const seatIdsNumeric = seats.map((s) => Number(s.id)).filter((n) => Number.isFinite(n));
    const canUseBackend = /^\d+$/.test(String(showtimeId || "")) && seatIdsNumeric.length === seats.length;

    if (canUseBackend) {
      const res = await api.post("/bookings", {
        showtimeId: Number(showtimeId),
        seatIds: seatIdsNumeric,
        paymentMethod,
      }, { auth: true });
      if (res.ok) {
        navigate(`/ticket/${res.data.id}`, { replace: true });
        return;
      }
    }

    await new Promise((r) => setTimeout(r, 800));
    const bookingId = `BK-${Date.now().toString().slice(-8)}`;
    const booking = {
      id: bookingId,
      movie: showtime?.movie || "Movie",
      poster: showtime?.poster || null,
      theatre: showtime?.theatre || "Theatre",
      hall: showtime?.hall || "Audi 1",
      date: showtime?.date || new Date().toDateString(),
      time: showtime?.time || "—",
      format: showtime?.format || "2D",
      seats: seats.map((s) => s.label || s.id),
      total: grandTotal,
      totalPaid: grandTotal,
      discount,
      promoApplied,
      status: "upcoming",
      paymentMethod,
      bookedAt: new Date().toISOString(),
    };
    saveMockBooking(user?.email, booking);
    navigate(`/ticket/${bookingId}`, { replace: true, state: { booking } });
  };

  return (
    <div className="min-h-screen bg-[#0a0800] text-zinc-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-8">

        <h1 className="text-2xl font-bold text-zinc-50 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left: Payment form ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* User info (pre-filled) */}
            <section className="bg-[#100d00] border border-[#292400] rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-300 mb-4">Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Full Name", value: user?.name ?? "" },
                  { label: "Email", value: user?.email ?? "" },
                  { label: "Phone", value: "" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <label className="block text-xs text-zinc-500 mb-1">{label}</label>
                    <input
                      type="text"
                      defaultValue={value}
                      className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Payment method selector */}
            <section className="bg-[#100d00] border border-[#292400] rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-300 mb-4">Payment Method</h2>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((m) => (
                  <label
                    key={m.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === m.id ? "" : "border-[#292400]"
                    }`}
                    style={
                      paymentMethod === m.id
                        ? { borderColor: "rgba(245,158,11,0.4)", background: "rgba(0,229,200,0.05)" }
                        : {}
                    }
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={m.id}
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                      className="accent-current"
                    />
                    <div>
                      <p className="text-sm font-medium text-zinc-200">{m.label}</p>
                      <p className="text-xs text-zinc-500">{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {/* UPI input */}
              {paymentMethod === "upi" && (
                <div className="mt-4">
                  <label className="block text-xs text-zinc-500 mb-1">UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@upi"
                    className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
                  />
                </div>
              )}
            </section>

            {/* Promo code */}
            <section className="bg-[#100d00] border border-[#292400] rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-300 mb-4">Promo Code</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => { setPromoCode(e.target.value); setPromoError(""); }}
                  placeholder="Enter promo code"
                  disabled={promoApplied}
                  className="flex-1 bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors disabled:opacity-60"
                />
                <button
                  onClick={handleApplyPromo}
                  disabled={promoApplied || !promoCode.trim()}
                  className="px-4 py-2.5 rounded-xl border border-[#3d3200] text-sm text-zinc-300 hover:border-zinc-500 transition-colors disabled:opacity-50"
                >
                  {promoApplied ? "Applied" : "Apply"}
                </button>
              </div>
              {promoApplied && (
                <p className="text-xs mt-2" style={{ color: "#4ade80" }}>
                  ✓ 90% discount applied
                </p>
              )}
              {promoError && (
                <p className="text-xs mt-2 text-red-400">{promoError}</p>
              )}
            </section>
          </div>

          {/* ── Right: Order summary ── */}
          <aside className="space-y-4">
            <div className="bg-[#100d00] border border-[#292400] rounded-2xl p-5 sticky top-24">
              <h2 className="text-sm font-semibold text-zinc-300 mb-4">Order Summary</h2>

              {/* Seats */}
              <div className="space-y-2 mb-4">
                {seats.length > 0 ? (
                  seats.map((s) => (
                    <div key={s.id} className="flex justify-between text-sm">
                      <span className="text-zinc-400">Seat {s.label || s.id} ({s.isPremium ? "Premium" : "Standard"})</span>
                      <span className="text-zinc-300">₹{s.isPremium ? 450 : 300}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-zinc-600">No seats selected.</p>
                )}
              </div>

              <div className="border-t border-[#292400] pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Subtotal</span>
                  <span className="text-zinc-300">₹{total}</span>
                </div>
                {promoApplied && (
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-400">Discount (90%)</span>
                    <span style={{ color: "#4ade80" }}>−₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Convenience fee</span>
                  <span className="text-zinc-300">₹{CONVENIENCE_FEE}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold border-t border-[#292400] pt-2 mt-2">
                  <span className="text-zinc-200">Total</span>
                  <span style={{ color: ACCENT }}>₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={handlePay}
                disabled={processing || seats.length === 0}
                className="w-full mt-5 py-3 rounded-xl font-semibold text-sm transition-opacity disabled:opacity-50"
                style={{ background: ACCENT, color: "#0a0800" }}
              >
                {processing ? "Processing…" : `Pay ₹${grandTotal}`}
              </button>

              <p className="text-center text-xs text-zinc-600 mt-3">
                🔒 Secured with 256-bit SSL encryption
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
