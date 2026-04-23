import { useState, useEffect } from "react";
import { api } from "../../utils/api";
import { merge } from "../../utils/mergeData";

const ACCENT = "#f59e0b";

function normalizeTxn(b) {
  const statusMap = { CONFIRMED: "success", CANCELLED: "refunded", PENDING: "failed" };
  return {
    id: `TXN-${String(b.id).padStart(3, "0")}`,
    bookingId: String(b.id),
    user: b.user?.name || "—",
    email: b.user?.email || "",
    movie: b.showtime?.movie?.title || "—",
    seats: (b.bookedSeats || b.seats || []).length,
    amount: b.totalAmount || 0,
    method: b.paymentMethod || "—",
    status: statusMap[b.status] || "success",
    date: b.bookingDate ? new Date(b.bookingDate).toLocaleString() : "—",
  };
}

// Mock — replace with: fetch("/api/admin/transactions?page=1")
const MOCK_TRANSACTIONS = [
  { id: "TXN-001", bookingId: "BK-2025-001", user: "Shreyansh K.", email: "s@k.com", movie: "Interstellar", seats: 2, amount: 929, method: "UPI", status: "success", date: "Apr 19, 2025 · 9:30 PM" },
  { id: "TXN-002", bookingId: "BK-2025-002", user: "Ananya R.", email: "a@r.com", movie: "Dune: Part Two", seats: 3, amount: 1350, method: "Card", status: "success", date: "Apr 19, 2025 · 8:15 PM" },
  { id: "TXN-003", bookingId: "BK-2025-003", user: "Rohan M.", email: "r@m.com", movie: "Oppenheimer", seats: 1, amount: 280, method: "UPI", status: "failed", date: "Apr 19, 2025 · 7:00 PM" },
  { id: "TXN-004", bookingId: "BK-2025-004", user: "Priya S.", email: "p@s.com", movie: "The Batman", seats: 2, amount: 560, method: "Net Banking", status: "refunded", date: "Apr 18, 2025 · 6:45 PM" },
  { id: "TXN-005", bookingId: "BK-2025-005", user: "Vikram D.", email: "v@d.com", movie: "Interstellar", seats: 4, amount: 1800, method: "GPay", status: "success", date: "Apr 18, 2025 · 5:20 PM" },
];

const STATUS_STYLE = {
  success: { color: "#4ade80", bg: "rgba(74,222,128,0.08)", border: "rgba(74,222,128,0.3)" },
  failed: { color: "#fbbf24", bg: "rgba(248,113,113,0.08)", border: "rgba(248,113,113,0.3)" },
  refunded: { color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.3)" },
};

const STATS = [
  { label: "Total Revenue", value: "₹4,82,300" },
  { label: "Successful", value: "1,789" },
  { label: "Failed", value: "42" },
  { label: "Refunded", value: "10" },
];

export default function TransactionLogsPage() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get("/admin/transactions", { auth: true }).then((res) => {
      if (cancelled) return;
      const backend = res.ok ? (res.data || []).map(normalizeTxn) : [];
      setTransactions(merge(MOCK_TRANSACTIONS, backend));
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const filtered = transactions.filter((t) => {
    const matchSearch = t.user.toLowerCase().includes(search.toLowerCase()) || t.id.includes(search) || t.movie.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-xl font-bold text-zinc-50">Transaction Logs</h1>
        <p className="text-sm text-zinc-500 mt-0.5">Complete payment history across all bookings</p>
      </div>

      {/* Stats */}
      {/* TODO: Fetch from GET /api/admin/transactions/summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATS.map(({ label, value }) => (
          <div key={label} className="bg-[#100d00] border border-[#292400] rounded-xl p-4">
            <p className="text-xs text-zinc-500 mb-1">{label}</p>
            <p className="text-xl font-bold text-zinc-100">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by user, movie, or TXN ID…"
          className="flex-1 min-w-48 bg-[#100d00] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500 transition-colors"
        />
        <div className="flex gap-2">
          {["all", "success", "failed", "refunded"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all border ${
                statusFilter === s ? "" : "border-[#292400] text-zinc-400 hover:border-[#4a3d00]"
              }`}
              style={statusFilter === s ? { background: "rgba(0,229,200,0.08)", color: ACCENT, borderColor: "rgba(245,158,11,0.3)" } : {}}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Export button */}
        <button
          className="px-4 py-2 rounded-xl border border-[#3d3200] text-sm text-zinc-300 hover:border-zinc-500 transition-colors"
          // TODO: GET /api/admin/transactions/export?format=csv
        >
          Export CSV
        </button>
      </div>

      {/* Transactions table */}
      {/* TODO: Paginate with GET /api/admin/transactions?page=N&limit=20&status=...&search=... */}
      <div className="bg-[#100d00] border border-[#292400] rounded-xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="border-b border-[#292400]">
              {["TXN ID", "Customer", "Movie", "Seats", "Amount", "Method", "Status", "Date"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-zinc-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-zinc-600">Loading…</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-zinc-600">No transactions found.</td>
              </tr>
            ) : (
              filtered.map((t) => {
                const badge = STATUS_STYLE[t.status];
                return (
                  <tr key={t.id} className="border-b border-[#292400]/40 hover:bg-[#1c1700]/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs" style={{ color: ACCENT }}>{t.id}</td>
                    <td className="px-4 py-3">
                      <p className="text-zinc-200 font-medium">{t.user}</p>
                      <p className="text-xs text-zinc-600">{t.email}</p>
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{t.movie}</td>
                    <td className="px-4 py-3 text-zinc-400">{t.seats}</td>
                    <td className="px-4 py-3 font-semibold text-zinc-200">₹{t.amount}</td>
                    <td className="px-4 py-3 text-zinc-400">{t.method}</td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full capitalize"
                        style={{ color: badge.color, background: badge.bg, border: `1px solid ${badge.border}` }}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs">{t.date}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
