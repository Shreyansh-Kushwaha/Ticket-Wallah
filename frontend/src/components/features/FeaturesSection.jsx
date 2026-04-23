import { useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const ACCENT = "#f59e0b";
const ACCENT_LIGHT = "#fbbf24";
const ACCENT_DIM = "rgba(245,158,11,0.15)";
const ACCENT_BORDER = "rgba(245,158,11,0.3)";

// ─── Seat Map Visual ──────────────────────────────────────────────────────────
const SeatMapVisual = () => {
  const rows = [
    { row: "A", seats: [1, 1, 0, 1, 1, 1, 0, 1, 1] },
    { row: "B", seats: [1, 1, 1, 1, 0, 1, 1, 1, 1] },
    { row: "C", seats: [1, 0, 1, 2, 1, 2, 1, 0, 1] },
    { row: "D", seats: [0, 1, 1, 1, 1, 1, 1, 1, 0] },
    { row: "E", seats: [1, 1, 0, 1, 1, 1, 0, 1, 1] },
  ];

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-3 px-4 py-5">
      <div className="w-[82%] flex flex-col items-center gap-1">
        <div
          className="w-full h-px"
          style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }}
        />
        <span className="text-[9px] tracking-[0.3em] uppercase" style={{ color: ACCENT, opacity: 0.7 }}>
          Screen
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {rows.map(({ row, seats }, ri) => (
          <div key={row} className="flex items-center gap-1.5">
            <span className="text-[9px] text-zinc-600 font-mono w-3">{row}</span>
            <div className="flex gap-1">
              {seats.map((state, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 3 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: ri * 0.04 + i * 0.015, duration: 0.25 }}
                  className="w-5 h-4 rounded-t-[3px]"
                  style={{
                    background: state === 2 ? ACCENT : state === 0 ? "#18130a" : ACCENT_DIM,
                    border: `1px solid ${
                      state === 2 ? ACCENT : state === 0 ? "#2a2410" : ACCENT_BORDER
                    }`,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        className="flex items-center gap-2 px-3 py-1.5 mt-1"
        style={{ background: "rgba(245,158,11,0.06)", border: `1px solid ${ACCENT_BORDER}` }}
      >
        <motion.span
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{ background: ACCENT }}
        />
        <span className="text-[9px] tracking-[0.15em] text-zinc-400 uppercase">
          Live · 312 viewers
        </span>
      </div>
    </div>
  );
};

// ─── Checkout Visual ──────────────────────────────────────────────────────────
const CheckoutVisual = () => (
  <div className="flex flex-col items-center justify-center w-full h-full gap-3 px-4 py-5">
    <div
      className="w-full max-w-[240px] overflow-hidden"
      style={{ border: `1px solid #2a2410`, background: "#15100a" }}
    >
      <div className="px-4 py-3" style={{ background: "rgba(245,158,11,0.06)" }}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-[8px] text-zinc-600 uppercase tracking-[0.25em] font-mono">Now Showing</p>
            <p className="text-zinc-50 font-semibold text-sm mt-0.5">Interstellar</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">IMAX · 2D · EN</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] text-zinc-600 font-mono">C · 4,5</p>
            <p className="text-xs font-semibold mt-0.5" style={{ color: ACCENT }}>₹780</p>
          </div>
        </div>
      </div>

      <div className="relative h-px flex items-center">
        <div className="absolute -left-[6px] w-3 h-3 rounded-full bg-[#0a0800]" />
        <div className="absolute -right-[6px] w-3 h-3 rounded-full bg-[#0a0800]" />
        <div className="w-full" style={{ borderTop: "1.5px dashed #2a2410" }} />
      </div>

      <div className="px-4 py-3 flex flex-col items-center gap-2">
        <div className="flex items-end gap-px h-6">
          {Array.from({ length: 32 }, (_, i) => (
            <div
              key={i}
              style={{
                width: i % 5 === 0 ? 2 : 1.2,
                height: `${i % 3 === 0 ? 100 : i % 2 === 0 ? 70 : 85}%`,
                background: i % 7 === 0 ? ACCENT : "#3f3320",
              }}
            />
          ))}
        </div>
        <p className="font-mono text-[9px] text-zinc-600 tracking-[0.2em]">CTK-8821-XJ04</p>
      </div>
    </div>

    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.25, type: "spring", stiffness: 220, damping: 18 }}
      className="flex items-center gap-1.5 px-3 py-1.5"
      style={{ background: "rgba(245,158,11,0.08)", border: `1px solid ${ACCENT_BORDER}` }}
    >
      <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
        <circle cx="8" cy="8" r="7" stroke={ACCENT} strokeWidth="1.5" />
        <path d="M5 8.5L7 10.5L11 6" stroke={ACCENT} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[10px] font-medium tracking-[0.15em] uppercase" style={{ color: ACCENT }}>
        Paid · 0.8s
      </span>
    </motion.div>
  </div>
);

// ─── Recommendations Visual ───────────────────────────────────────────────────
const RecommendationsVisual = () => {
  const movies = [
    { title: "Dune: Part Two", genre: "Sci-Fi", match: 97, color: "#7c3aed" },
    { title: "Oppenheimer", genre: "Drama", match: 94, color: "#b45309" },
    { title: "The Batman", genre: "Action", match: 91, color: "#1d4ed8" },
  ];

  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-2 px-4 py-5">
      <div className="w-full max-w-[260px] flex items-center justify-between mb-0.5">
        <div className="flex items-center gap-1.5">
          <div className="w-0.5 h-3 rounded-full" style={{ background: ACCENT }} />
          <span className="text-[10px] font-medium text-zinc-300 tracking-wide uppercase">Curated</span>
        </div>
        <span
          className="text-[9px] px-1.5 py-0.5 font-mono tracking-widest"
          style={{ color: ACCENT, background: ACCENT_DIM, border: `1px solid ${ACCENT_BORDER}` }}
        >
          AI
        </span>
      </div>

      <div className="w-full max-w-[260px] flex flex-col gap-1.5">
        {movies.map((movie, i) => (
          <motion.div
            key={movie.title}
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.3, ease: "easeOut" }}
            className="flex items-center gap-2 p-2"
            style={{ background: "#15100a", border: "1px solid #2a2410" }}
          >
            <div
              className="w-6 h-8 flex-shrink-0"
              style={{
                background: `linear-gradient(160deg, ${movie.color}44 0%, #0a0800 100%)`,
                border: `1px solid ${movie.color}55`,
              }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-zinc-100 truncate">{movie.title}</p>
              <p className="text-[9px] text-zinc-500 mt-0.5 tracking-wide uppercase">{movie.genre}</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-[11px] font-semibold tabular-nums font-mono" style={{ color: ACCENT }}>
                {movie.match}%
              </p>
              <p className="text-[8px] text-zinc-600 uppercase tracking-wider">match</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1 justify-center mt-1 max-w-[260px]">
        {["Sci-Fi", "IMAX", "Nolan", "Thriller"].map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 text-[9px] tracking-wider uppercase"
            style={{ background: ACCENT_DIM, color: ACCENT, border: `1px solid ${ACCENT_BORDER}` }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── Feature data ─────────────────────────────────────────────────────────────
const FEATURES = [
  {
    id: "seats",
    tag: "Real-Time Sync",
    title: "Zero double\nbookings.",
    body: "Distributed locks sync seat state across every device in under 50ms. Tap, and it's yours.",
    detail: "WebSocket · 99.98% uptime",
    Visual: SeatMapVisual,
  },
  {
    id: "checkout",
    tag: "Checkout",
    title: "Instant,\nsecure pay.",
    body: "PCI-DSS Level 1 checkout. UPI, GPay, or saved card. E-ticket in under a second.",
    detail: "E2E encrypted · 256-bit SSL",
    Visual: CheckoutVisual,
  },
  {
    id: "recs",
    tag: "Discovery",
    title: "Films that\nget you.",
    body: "Collaborative filtering on your taste — no sponsored slots, no ads, only honest picks.",
    detail: "Zero ads · Updated live",
    Visual: RecommendationsVisual,
  },
];

// ─── Tilt Card ────────────────────────────────────────────────────────────────
function TiltCard({ feature, index, offsetClass }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smx = useSpring(mx, { stiffness: 220, damping: 22 });
  const smy = useSpring(my, { stiffness: 220, damping: 22 });
  const rotateX = useTransform(smy, [0, 1], [5, -5]);
  const rotateY = useTransform(smx, [0, 1], [-5, 5]);
  const glareX = useTransform(mx, [0, 1], [0, 100]);
  const glareY = useTransform(my, [0, 1], [0, 100]);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(280px circle at ${x}% ${y}%, rgba(245,158,11,0.14), transparent 65%)`
  );

  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [hover, setHover] = useState(false);

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
    setHover(false);
  };

  return (
    <motion.div
      ref={ref}
      data-cursor-target
      initial={{ opacity: 0, y: 48 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={onLeave}
      style={{ perspective: 1200 }}
      className={`relative ${offsetClass}`}
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{
          y: hover ? -6 : 0,
          boxShadow: hover ? `10px 10px 0 ${ACCENT}` : `6px 6px 0 #1c1700`,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative border-2 overflow-hidden"
        style={{
          background: "#100d00",
          borderColor: hover ? ACCENT : "#292400",
          transition: "border-color 0.25s ease",
        }}
      >
        {/* Glare follows cursor */}
        <motion.div
          className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-300"
          style={{ background: glare, opacity: hover ? 1 : 0 }}
        />

        {/* Scan line sweep */}
        <motion.div
          className="absolute inset-y-0 pointer-events-none z-0 w-[40%]"
          initial={{ x: "-120%" }}
          animate={{ x: hover ? "260%" : "-120%" }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
          style={{
            background: `linear-gradient(90deg, transparent, rgba(251,191,36,0.10), transparent)`,
          }}
        />

        {/* Header */}
        <div className="relative px-5 pt-5 pb-3 border-b-2 border-dashed border-[#292400] z-10">
          {/* Ticket-stub holes */}
          <div className="absolute -left-[11px] -bottom-[11px] w-5 h-5 rounded-full bg-[#0a0800] border-2 border-[#292400]" />
          <div className="absolute -right-[11px] -bottom-[11px] w-5 h-5 rounded-full bg-[#0a0800] border-2 border-[#292400]" />

          <div className="flex items-start justify-between gap-3">
            <motion.div
              className="display leading-none tracking-tight"
              style={{
                fontSize: "clamp(3.5rem, 7vw, 5rem)",
                color: ACCENT,
                textShadow: hover ? `3px 3px 0 ${ACCENT}22` : "none",
                transition: "text-shadow 0.25s",
              }}
              animate={{ x: hover ? 2 : 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              {String(index + 1).padStart(2, "0")}
            </motion.div>

            <div className="flex flex-col items-end gap-2 pt-2">
              <span className="text-[9px] tracking-[0.28em] uppercase text-zinc-500">
                {feature.tag}
              </span>
              <motion.div
                animate={{
                  opacity: hover ? 1 : 0,
                  x: hover ? 0 : 8,
                  rotate: hover ? 0 : -30,
                }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="flex items-center justify-center w-7 h-7 border-2"
                style={{ borderColor: ACCENT, color: ACCENT }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M3 9L9 3M9 3H4M9 3V8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="square"
                  />
                </svg>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Visual window */}
        <div
          className="relative h-[260px] border-b-2 border-[#292400] overflow-hidden z-10"
          style={{
            background:
              "radial-gradient(ellipse at center, #1a1400 0%, #0c0900 100%)",
          }}
        >
          {/* Vignette frame */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: "inset 0 0 40px rgba(0,0,0,0.6)",
            }}
          />
          <motion.div
            animate={{ scale: hover ? 1.03 : 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
            className="absolute inset-0"
          >
            <feature.Visual />
          </motion.div>
        </div>

        {/* Body */}
        <div className="px-5 py-5 relative z-10">
          <h3 className="display text-[1.75rem] text-zinc-100 leading-[1.05] tracking-tight mb-3 whitespace-pre-line">
            {feature.title}
          </h3>
          <p className="text-[11.5px] leading-relaxed text-zinc-500 mb-4 min-h-[52px]">
            {feature.body}
          </p>
          <div
            className="inline-flex items-center gap-2 px-2.5 py-1.5 text-[9px] tracking-[0.22em] uppercase font-mono"
            style={{
              borderLeft: `2px solid ${ACCENT}`,
              color: ACCENT,
              background: "rgba(245,158,11,0.05)",
            }}
          >
            <motion.span
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: ACCENT }}
            />
            {feature.detail}
          </div>
        </div>

        {/* Corner brackets */}
        <CornerBracket pos="tl" active={hover} />
        <CornerBracket pos="tr" active={hover} />
        <CornerBracket pos="bl" active={hover} />
        <CornerBracket pos="br" active={hover} />
      </motion.div>
    </motion.div>
  );
}

function CornerBracket({ pos, active }) {
  const positions = {
    tl: "top-1.5 left-1.5 border-t-2 border-l-2",
    tr: "top-1.5 right-1.5 border-t-2 border-r-2",
    bl: "bottom-1.5 left-1.5 border-b-2 border-l-2",
    br: "bottom-1.5 right-1.5 border-b-2 border-r-2",
  };
  return (
    <motion.div
      animate={{
        width: active ? 14 : 8,
        height: active ? 14 : 8,
        opacity: active ? 1 : 0.5,
      }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`absolute pointer-events-none z-20 ${positions[pos]}`}
      style={{ borderColor: active ? ACCENT_LIGHT : ACCENT_BORDER }}
    />
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function FeaturesSection() {
  return (
    <section
      className="relative py-28 overflow-hidden"
      style={{ background: "#0a0800" }}
    >
      {/* Background radial glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-[0.05]"
        style={{
          background: `radial-gradient(ellipse at center top, ${ACCENT} 0%, transparent 70%)`,
        }}
      />

      {/* Grid lines backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(${ACCENT} 1px, transparent 1px), linear-gradient(90deg, ${ACCENT} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-6 sm:px-10 lg:px-16">

        {/* ── Section Header ── */}
        <div className="text-center mb-20 max-w-2xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-xs font-mono tracking-[0.28em] uppercase mb-4"
            style={{ color: ACCENT }}
          >
            Platform Capabilities
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-4xl sm:text-5xl font-semibold text-zinc-50 tracking-tight leading-tight"
          >
            Built for the{" "}
            <span style={{ color: ACCENT }}>cinematic</span> experience.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-4 text-zinc-400 leading-relaxed"
          >
            Every feature is engineered to remove friction between you and the
            movie you want to see.
          </motion.p>

          {/* Interaction hint */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-6 inline-flex items-center gap-2 text-[9px] tracking-[0.35em] uppercase text-zinc-600"
          >
            <span className="w-6 h-px bg-zinc-700" />
            Hover to explore
            <span className="w-6 h-px bg-zinc-700" />
          </motion.div>
        </div>

        {/* ── Bento grid of tilt cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {FEATURES.map((feature, i) => (
            <TiltCard
              key={feature.id}
              feature={feature}
              index={i}
              offsetClass={i === 1 ? "md:translate-y-10" : i === 2 ? "md:translate-y-4" : ""}
            />
          ))}
        </div>

        {/* Bottom marquee strip */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-24 md:mt-28 border-y-2 border-[#292400] overflow-hidden py-2.5 bg-[#100d00]"
        >
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            className="flex gap-0 whitespace-nowrap"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="text-[8px] tracking-[0.45em] uppercase text-zinc-700 flex-shrink-0 px-6"
              >
                50ms Sync &nbsp;·&nbsp; PCI-DSS L1 &nbsp;·&nbsp; Zero Ads &nbsp;·&nbsp; Live Seat Maps &nbsp;·&nbsp;
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
