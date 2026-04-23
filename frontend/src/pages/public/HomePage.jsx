import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import FeaturesSection from "../../components/features/FeaturesSection";
import SectionCursor from "../../components/ui/SectionCursor";
import MOCK_MOVIES from "../../utils/mockMovies";
import { api } from "../../utils/api";
import { merge, normalizeMovie } from "../../utils/mergeData";

const ACCENT = "#f59e0b";
const ACCENT_LIGHT = "#fbbf24";

const GENRES = ["All", "Sci-Fi", "Action", "Drama", "Comedy", "Horror", "Romance"];

function MovieCard({ movie, index }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smx = useSpring(mx, { stiffness: 240, damping: 22 });
  const smy = useSpring(my, { stiffness: 240, damping: 22 });
  const rotateX = useTransform(smy, [0, 1], [6, -6]);
  const rotateY = useTransform(smx, [0, 1], [-6, 6]);
  const glareX = useTransform(mx, [0, 1], [0, 100]);
  const glareY = useTransform(my, [0, 1], [0, 100]);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(180px circle at ${x}% ${y}%, rgba(251,191,36,0.22), transparent 60%)`
  );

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
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: index * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
      onMouseMove={onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={onLeave}
      style={{ perspective: 900 }}
    >
      <Link to={`/movie/${movie.id}`} className="group block">
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          animate={{
            y: hover ? -4 : 0,
            boxShadow: hover ? `6px 6px 0 ${ACCENT}` : `0px 0px 0 transparent`,
          }}
          transition={{ type: "spring", stiffness: 280, damping: 22 }}
          className="card-brut border-2 relative"
          style={{ borderColor: hover ? ACCENT : "#292400", transition: "border-color 0.2s" }}
        >

          {/* Poster area */}
          <div className="aspect-[2/3] relative overflow-hidden bg-[#100d00]">
            <motion.img
              src={movie.poster}
              alt={movie.title}
              animate={{ scale: hover ? 1.06 : 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
            {/* Gradient overlay for badges */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

            {/* Cursor-tracked glare */}
            <motion.div
              className="absolute inset-0 pointer-events-none transition-opacity duration-200"
              style={{ background: glare, opacity: hover ? 1 : 0, mixBlendMode: "screen" }}
            />

            {/* Scan line sweep */}
            <motion.div
              className="absolute inset-y-0 pointer-events-none w-[45%]"
              initial={{ x: "-120%" }}
              animate={{ x: hover ? "240%" : "-120%" }}
              transition={{ duration: 0.95, ease: "easeInOut" }}
              style={{
                background: `linear-gradient(90deg, transparent, rgba(251,191,36,0.18), transparent)`,
              }}
            />

            {/* Rating badge — top right */}
            <span
              className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 border-2 z-10"
              style={{ background: ACCENT, color: "#0a0800", borderColor: ACCENT }}
            >
              {movie.rating}
            </span>

            {/* Coming soon badge — bottom left */}
            {movie.status === "coming-soon" && (
              <span
                className="absolute bottom-2 left-2 text-[8px] tracking-[0.2em] uppercase px-1.5 py-0.5 border z-10"
                style={{ color: "#ff4d4d", borderColor: "rgba(255,77,77,0.5)", background: "rgba(0,0,0,0.7)" }}
              >
                Soon
              </span>
            )}

            {/* Hover arrow */}
            <motion.div
              className="absolute top-2 left-2 flex items-center justify-center w-6 h-6 border-2 z-10"
              style={{ borderColor: ACCENT, color: ACCENT, background: "rgba(10,8,0,0.85)" }}
              initial={{ opacity: 0, rotate: -30, scale: 0.8 }}
              animate={
                hover
                  ? { opacity: 1, rotate: 0, scale: 1 }
                  : { opacity: 0, rotate: -30, scale: 0.8 }
              }
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
              </svg>
            </motion.div>

            {/* Corner brackets */}
            {["tl", "tr", "bl", "br"].map((pos) => {
              const map = {
                tl: "top-1 left-1 border-t-2 border-l-2",
                tr: "top-1 right-1 border-t-2 border-r-2",
                bl: "bottom-1 left-1 border-b-2 border-l-2",
                br: "bottom-1 right-1 border-b-2 border-r-2",
              };
              return (
                <motion.div
                  key={pos}
                  animate={{
                    width: hover ? 10 : 6,
                    height: hover ? 10 : 6,
                    opacity: hover ? 1 : 0,
                  }}
                  transition={{ duration: 0.22 }}
                  className={`absolute pointer-events-none z-10 ${map[pos]}`}
                  style={{ borderColor: ACCENT_LIGHT }}
                />
              );
            })}
          </div>

          {/* Perforated divider — ticket stub style */}
          <div className="relative border-t-2 border-dashed border-[#292400] group-hover:border-[#3d3200] transition-colors">
            <div className="absolute -left-[9px] top-1/2 -translate-y-1/2 w-[17px] h-[17px] rounded-full bg-[#0a0800] border-2 border-[#292400]" />
            <div className="absolute -right-[9px] top-1/2 -translate-y-1/2 w-[17px] h-[17px] rounded-full bg-[#0a0800] border-2 border-[#292400]" />
          </div>

          {/* Info stub */}
          <div className="p-2.5 bg-[#100d00] relative overflow-hidden">
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{ opacity: hover ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ background: "rgba(245,158,11,0.05)" }}
            />
            <h3 className="relative text-[10px] font-bold uppercase tracking-wider text-zinc-200 truncate group-hover:text-white transition-colors">
              {movie.title}
            </h3>
            <div className="relative flex items-center justify-between mt-1.5">
              <span className="text-[8px] tracking-widest uppercase text-zinc-600">{movie.year}</span>
              <motion.span
                animate={{ x: hover ? 2 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="text-[8px] tracking-widest uppercase"
                style={{ color: ACCENT }}
              >
                Book ▶
              </motion.span>
            </div>
          </div>

        </motion.div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("now-showing");
  const [movies, setMovies] = useState(() => merge(MOCK_MOVIES, []));
  const [search, setSearch] = useState("");
  const pageRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    api.get("/movies").then((res) => {
      if (cancelled || !res.ok) return;
      const backend = (res.data || []).map(normalizeMovie);
      setMovies(merge(MOCK_MOVIES, backend));
    });
    return () => { cancelled = true; };
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = movies.filter((m) => {
    if (q) {
      const hay = [
        m.title,
        m.director,
        ...(Array.isArray(m.genre) ? m.genre : [m.genre]),
        ...(Array.isArray(m.cast) ? m.cast : []),
      ].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    }
    return m.status === activeTab && (activeFilter === "All" || m.genre.some((g) => g.includes(activeFilter)));
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={pageRef} className="theme-amber bg-[#0a0800] relative">
      <SectionCursor sectionRef={pageRef} accent={ACCENT_LIGHT} />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden min-h-[88vh] flex flex-col justify-center px-4 sm:px-8 scanlines">

        {/* ── Animated poster wall ── */}
        <div className="pointer-events-none absolute inset-0 flex gap-2 overflow-hidden">
          {[
            { posters: [0,3,6,9,0,3,6,9],    dir: "up",   duration: 28 },
            { posters: [1,4,7,10,1,4,7,10],  dir: "down", duration: 34 },
            { posters: [2,5,8,11,2,5,8,11],  dir: "up",   duration: 24 },
            { posters: [3,6,9,0,3,6,9,0],    dir: "down", duration: 30 },
          ].map((strip, si) => (
            <div key={si} className="flex-1 relative overflow-hidden">
              <motion.div
                animate={{ y: strip.dir === "up" ? ["0%", "-50%"] : ["-50%", "0%"] }}
                transition={{ duration: strip.duration, repeat: Infinity, ease: "linear" }}
                className="flex flex-col gap-2"
              >
                {strip.posters.map((idx, i) => (
                  <div key={i} className="w-full flex-shrink-0" style={{ aspectRatio: "2/3" }}>
                    <img
                      src={MOCK_MOVIES[idx]?.poster}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </motion.div>
            </div>
          ))}
          {/* Multi-layer overlay */}
          <div className="absolute inset-0 bg-[#0a0800]/20" />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 40% 50%, rgba(245,158,11,0.04) 0%, rgba(10,8,0,0.75) 90%)" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0800]/85 via-[#0a0800]/15 to-[#0a0800]/30" />
        </div>

        {/* Teal accent glow */}
        <div
          className="pointer-events-none absolute top-0 left-0 w-[500px] h-[500px] opacity-[0.07]"
          style={{ background: ACCENT, filter: "blur(120px)", borderRadius: "50%" }}
        />

        {/* Vertical film strip — left rail */}
        <div className="absolute left-4 top-0 bottom-0 hidden lg:flex flex-col items-center gap-1 py-10 opacity-[0.15]">
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} className="w-5 h-3.5 border border-[#3d3200] flex-shrink-0" />
          ))}
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10 lg:pl-12">

          {/* Label bar */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="flex items-center gap-3 mb-8"
          >
            <div className="w-8 h-px" style={{ background: ACCENT }} />
            <span className="text-[9px] tracking-[0.38em] uppercase" style={{ color: ACCENT }}>
              Est. 2024 · Premium Booking
            </span>
          </motion.div>

          {/* Headline — slide-up per line */}
          <div className="mb-10 overflow-hidden">
            {["BOOK YOUR", "NEXT GREAT", "EXPERIENCE."].map((line, i) => (
              <div key={line} className="overflow-hidden">
                <motion.div
                  initial={{ y: "105%", skewY: 2 }}
                  animate={{ y: "0%", skewY: 0 }}
                  transition={{ duration: 0.65, delay: 0.1 + i * 0.13, ease: [0.22, 1, 0.36, 1] }}
                  className="display leading-[0.88] tracking-tight"
                  style={{
                    fontSize: "clamp(3.5rem, 10vw, 9rem)",
                    color: i === 2 ? ACCENT_LIGHT : "#f0f0f0",
                  }}
                >
                  {line}
                </motion.div>
              </div>
            ))}
          </div>

          {/* Sub + brutalist search */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.55 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-10"
          >
            <p className="text-[11px] tracking-wide text-zinc-500 leading-relaxed max-w-[200px]">
              Live seat maps.<br />Instant checkout.<br />Smart picks.
            </p>

            <form onSubmit={handleSearchSubmit} className="flex max-w-sm w-full" style={{ boxShadow: "4px 4px 0px #292400" }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SEARCH FILMS, VENUES…"
                className="flex-1 px-4 py-3 bg-[#100d00] border-2 border-r-0 border-[#292400] text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-[#f59e0b] text-[10px] tracking-widest uppercase"
              />
              <button
                type="submit"
                className="px-5 py-3 border-2 border-l-0 font-bold text-[10px] tracking-widest uppercase hover:opacity-90 transition-opacity"
                style={{ background: ACCENT, color: "#0a0800", borderColor: ACCENT }}
              >
                Go
              </button>
            </form>
          </motion.div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1, duration: 0.5 }}
            className="mt-14 flex items-center gap-2.5"
          >
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="w-3.5 h-3.5 border-b-2 border-r-2 border-[#3d3200] rotate-45"
            />
            <span className="text-[8px] tracking-[0.38em] uppercase text-zinc-600">Scroll to explore</span>
          </motion.div>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="border-y-2 border-[#292400] overflow-hidden py-2.5 bg-[#100d00]">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="flex gap-0 whitespace-nowrap"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="text-[8px] tracking-[0.45em] uppercase text-zinc-700 flex-shrink-0 px-6">
              Now Showing &nbsp;·&nbsp; Reserve Your Seat &nbsp;·&nbsp; Cinematic Experience &nbsp;·&nbsp; Live Seat Maps &nbsp;·&nbsp;
            </span>
          ))}
        </motion.div>
      </div>

      {/* ── Movie Grid ── */}
      <section ref={gridRef} className="max-w-7xl mx-auto px-4 sm:px-8 py-16 scroll-mt-16">

        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <p className="text-[9px] tracking-[0.38em] uppercase mb-2" style={{ color: ACCENT }}>— Programme</p>
          <h2 className="display text-5xl sm:text-6xl tracking-tight text-[#f0f0f0]">ON SCREEN NOW</h2>
        </motion.div>

        {/* Brutalist tabs */}
        <div className="flex w-fit border-2 border-[#292400] mb-8">
          {["now-showing", "coming-soon"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-5 py-2 text-[9px] tracking-[0.28em] uppercase font-bold transition-all"
              style={
                activeTab === tab
                  ? { background: ACCENT, color: "#0a0800" }
                  : { background: "transparent", color: "#555" }
              }
            >
              {tab.replace("-", " ")}
            </button>
          ))}
        </div>

        {/* Genre chips — hard-edged */}
        <div className="flex gap-2 flex-wrap mb-10">
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => setActiveFilter(g)}
              className="px-3 py-1.5 text-[8px] tracking-[0.3em] uppercase border-2 transition-all duration-150"
              style={
                activeFilter === g
                  ? { color: ACCENT_LIGHT, borderColor: ACCENT, background: "transparent", boxShadow: "3px 3px 0px #f59e0b" }
                  : { color: "#555", borderColor: "#292400", background: "transparent" }
              }
            >
              {g}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-5">
            {filtered.map((movie, i) => (
              <MovieCard key={movie.id} movie={movie} index={i} />
            ))}
          </div>
        ) : (
          <div className="py-20 border-2 border-dashed border-[#292400] text-center">
            <p className="text-[9px] tracking-[0.4em] uppercase text-zinc-600">No Films Found</p>
          </div>
        )}
      </section>

      {/* ── Features ── */}
      <FeaturesSection />
    </div>
  );
}
