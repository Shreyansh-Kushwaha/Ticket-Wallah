import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import { merge, normalizeScreen } from "../../utils/mergeData";

const ACCENT = "#f59e0b";

// Mock screens — replace with: fetch("/api/admin/screens")
const MOCK_SCREENS = [
  { id: "s1", name: "Audi 1", theatre: "PVR IMAX", type: "IMAX", rows: 10, seatsPerRow: 14, total: 140, status: "active" },
  { id: "s2", name: "Audi 2", theatre: "PVR IMAX", type: "Standard", rows: 8, seatsPerRow: 12, total: 96, status: "active" },
  { id: "s3", name: "Hall A", theatre: "INOX Forum", type: "3D", rows: 9, seatsPerRow: 12, total: 108, status: "maintenance" },
];

const SCREEN_TYPES = ["Standard", "IMAX", "3D", "4DX", "Premium"];

export default function ScreenLayoutPage() {
  const [screens, setScreens] = useState(() => merge(MOCK_SCREENS, []));
  const [selected, setSelected] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.get("/admin/screens", { auth: true }).then((res) => {
      if (cancelled || !res.ok) return;
      const backend = (res.data || []).map(normalizeScreen);
      setScreens(merge(MOCK_SCREENS, backend));
    });
    return () => { cancelled = true; };
  }, []);

  // Preview grid for the selected screen
  const selectedScreen = screens.find((s) => s.id === selected);

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-50">Screen / Layout Manager</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Configure seating layouts for each auditorium</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: ACCENT, color: "#0a0800" }}
        >
          + Add Screen
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Screen list */}
        <div className="space-y-3">
          {screens.map((screen) => (
            <button
              key={screen.id}
              onClick={() => setSelected(screen.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selected === screen.id
                  ? ""
                  : "border-[#292400] bg-[#100d00] hover:border-[#4a3d00]"
              }`}
              style={
                selected === screen.id
                  ? { borderColor: "rgba(245,158,11,0.4)", background: "rgba(0,229,200,0.04)" }
                  : {}
              }
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-zinc-100">{screen.name}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{screen.theatre} · {screen.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-zinc-300">{screen.total} seats</p>
                  <p className="text-xs text-zinc-500">{screen.rows}R × {screen.seatsPerRow}S</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={
                    screen.status === "active"
                      ? { color: "#4ade80", background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.3)" }
                      : { color: "#f59e0b", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.3)" }
                  }
                >
                  {screen.status}
                </span>
                <span className="text-xs text-zinc-600">{screen.type}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Layout preview */}
        <div className="bg-[#100d00] border border-[#292400] rounded-xl p-5">
          {selectedScreen ? (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-semibold text-zinc-100">{selectedScreen.name}</h2>
                  <p className="text-xs text-zinc-500">{selectedScreen.theatre}</p>
                </div>
                <button
                  className="text-xs px-3 py-1.5 rounded-lg border border-[#3d3200] text-zinc-300 hover:border-zinc-500 transition-colors"
                  // TODO: Open layout editor with drag-and-drop seat configuration
                >
                  Edit Layout
                </button>
              </div>

              {/* Screen indicator */}
              <div className="text-center mb-4">
                <div
                  className="w-3/4 h-px mx-auto mb-1"
                  style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }}
                />
                <p className="text-xs text-zinc-600 tracking-widest">SCREEN</p>
              </div>

              {/* Seat grid preview */}
              {/* TODO: Render actual layout from GET /api/admin/screens/:id/layout */}
              <div className="flex flex-col items-center gap-1.5 overflow-x-auto">
                {Array.from({ length: Math.min(selectedScreen.rows, 8) }, (_, ri) => {
                  const rowLabel = String.fromCharCode(65 + ri);
                  const isPremium = ri >= selectedScreen.rows - 3;
                  return (
                    <div key={rowLabel} className="flex items-center gap-1.5">
                      <span className="text-xs text-zinc-600 w-3 font-mono">{rowLabel}</span>
                      {Array.from({ length: Math.min(selectedScreen.seatsPerRow, 10) }, (_, si) => (
                        <div
                          key={si}
                          className="w-4 h-3.5 rounded-t-sm"
                          style={{
                            background: isPremium ? "rgba(250,204,21,0.1)" : "rgba(0,229,200,0.08)",
                            border: `1px solid ${isPremium ? "rgba(250,204,21,0.3)" : "rgba(0,229,200,0.2)"}`,
                          }}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex gap-4 justify-center">
                {[
                  { color: "rgba(0,229,200,0.08)", border: "rgba(0,229,200,0.2)", label: "Standard" },
                  { color: "rgba(250,204,21,0.1)", border: "rgba(250,204,21,0.3)", label: "Premium" },
                ].map(({ color, border, label }) => (
                  <div key={label} className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <div className="w-4 h-3 rounded-sm" style={{ background: color, border: `1px solid ${border}` }} />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-600 text-sm py-20">
              Select a screen to preview its layout
            </div>
          )}
        </div>
      </div>

      {/* Add screen form (inline) */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-md bg-[#100d00] border border-[#3d3200] rounded-2xl p-6">
            <h2 className="text-lg font-bold text-zinc-50 mb-5">Add New Screen</h2>
            {/* TODO: POST /api/admin/screens */}
            <div className="space-y-4">
              {["Screen Name", "Theatre", "Rows", "Seats Per Row"].map((label) => (
                <div key={label}>
                  <label className="block text-xs text-zinc-400 mb-1">{label}</label>
                  <input
                    type="text"
                    className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-zinc-500 transition-colors"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Screen Type</label>
                <select className="w-full bg-[#1c1700] border border-[#3d3200] rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none">
                  {SCREEN_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddForm(false)} className="flex-1 py-2.5 rounded-xl border border-[#3d3200] text-sm text-zinc-300">
                Cancel
              </button>
              <button className="flex-1 py-2.5 rounded-xl text-sm font-semibold" style={{ background: ACCENT, color: "#0a0800" }}>
                Save Screen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
