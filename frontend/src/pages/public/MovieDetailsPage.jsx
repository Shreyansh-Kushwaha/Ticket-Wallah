import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import MOCK_MOVIES from "../../utils/mockMovies";
import { api } from "../../utils/api";
import { isMockId, normalizeMovie, normalizeShowtime } from "../../utils/mergeData";

const ACCENT = "#f59e0b";

const MOCK_SHOWTIMES = [
  { theatreId: "t1", theatreName: "PVR IMAX Cinemas", location: "Phoenix Mall", formats: ["IMAX", "2D"], showtimeId: "st1", time: "10:00 AM" },
  { theatreId: "t1", theatreName: "PVR IMAX Cinemas", location: "Phoenix Mall", formats: ["IMAX"], showtimeId: "st2", time: "1:30 PM" },
  { theatreId: "t2", theatreName: "INOX Multiplex", location: "Forum Mall", formats: ["2D", "3D"], showtimeId: "st3", time: "11:15 AM" },
  { theatreId: "t2", theatreName: "INOX Multiplex", location: "Forum Mall", formats: ["3D"], showtimeId: "st4", time: "3:00 PM" },
];

const DATES = ["Today", "Fri 19", "Sat 20", "Sun 21", "Mon 22"];

export default function MovieDetailsPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState(MOCK_SHOWTIMES);
  const [selectedDate, setSelectedDate] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    if (isMockId(id)) {
      const rawId = id.replace(/^m-/, "");
      setMovie(MOCK_MOVIES.find((m) => m.id === rawId) ?? MOCK_MOVIES[0]);
      setShowtimes(MOCK_SHOWTIMES);
      setLoading(false);
      return;
    }

    api.get(`/movies/${id}`).then((res) => {
      if (cancelled) return;
      if (res.ok) {
        setMovie(normalizeMovie(res.data));
        api.get(`/movies/${id}/showtimes`).then((r2) => {
          if (cancelled) return;
          const list = r2.ok ? (r2.data || []).map(normalizeShowtime) : [];
          setShowtimes(list.length ? list : MOCK_SHOWTIMES);
        });
      } else {
        setMovie(MOCK_MOVIES[0]);
        setShowtimes(MOCK_SHOWTIMES);
      }
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#0a0800]">
        <div
          className="w-8 h-8 border-2 border-[#3d3200] animate-spin"
          style={{ borderTopColor: ACCENT }}
        />
      </div>
    );
  }

  return (
    <div className="bg-[#0a0800] text-[#f0f0f0]">

      {/* ── Cinematic backdrop hero ── */}
      <div className="relative h-72 sm:h-[420px] overflow-hidden">
        {/* Backdrop image */}
        <img
          src={movie.backdrop}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Dark overlay + gradient fade to page bg */}
        <div className="absolute inset-0 bg-black/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/60 to-transparent" />

        {/* Scan lines */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.15) 3px, rgba(0,0,0,0.15) 4px)" }}
        />

        {/* Hero content */}
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-8 pb-8 flex gap-5 items-end">
          {/* Poster thumbnail */}
          <div className="hidden sm:block flex-shrink-0 w-28 h-40 border-2 border-[#3d3200] overflow-hidden card-brut">
            <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
          </div>

          <div>
            {/* Genre tags */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {movie.genre.map((g) => (
                <span
                  key={g}
                  className="text-[8px] tracking-[0.25em] uppercase px-2 py-0.5 border"
                  style={{ color: ACCENT, borderColor: "rgba(245,158,11,0.35)", background: "rgba(0,0,0,0.6)" }}
                >
                  {g}
                </span>
              ))}
            </div>
            <h1 className="display text-4xl sm:text-6xl tracking-tight leading-none text-white">
              {movie.title}
            </h1>
            <p className="text-zinc-400 mt-2 text-sm italic">"{movie.tagline}"</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* ── Left: info ── */}
        <div className="lg:col-span-2 space-y-10">

          {/* Stats row */}
          <div className="flex flex-wrap gap-0 border-2 border-[#292400] w-fit">
            {[
              { label: "IMDb", value: `★ ${movie.imdb}`, accent: true },
              { label: "Runtime", value: `${movie.duration} min` },
              { label: "Cert", value: movie.rating },
              { label: "Language", value: movie.language },
            ].map((stat, i) => (
              <div key={stat.label} className={`px-5 py-3 ${i > 0 ? "border-l-2 border-[#292400]" : ""}`}>
                <p className="text-[8px] tracking-[0.3em] uppercase text-zinc-600 mb-1">{stat.label}</p>
                <p className="text-base font-bold" style={stat.accent ? { color: ACCENT } : { color: "#f0f0f0" }}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Synopsis */}
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase mb-3" style={{ color: ACCENT }}>— Synopsis</p>
            <p className="text-zinc-400 leading-relaxed text-sm">{movie.synopsis}</p>
          </div>

          {/* Cast & crew */}
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase mb-3" style={{ color: ACCENT }}>— Cast & Crew</p>
            <p className="text-[10px] tracking-widest uppercase text-zinc-500 mb-3">
              Dir. <span className="text-zinc-300">{movie.director}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {movie.cast.map((name) => (
                <span
                  key={name}
                  className="text-[9px] tracking-wider uppercase px-3 py-1.5 border-2 border-[#292400] text-zinc-400"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          {/* Showtimes */}
          <div>
            <p className="text-[9px] tracking-[0.35em] uppercase mb-5" style={{ color: ACCENT }}>— Book Tickets</p>

            {/* Date selector */}
            <div className="flex gap-0 mb-6 border-2 border-[#292400] w-fit overflow-x-auto">
              {DATES.map((date, i) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(i)}
                  className="flex-shrink-0 px-4 py-2 text-[9px] tracking-[0.25em] uppercase font-bold transition-all border-r-2 border-[#292400] last:border-r-0"
                  style={
                    selectedDate === i
                      ? { background: ACCENT, color: "#0a0800" }
                      : { background: "transparent", color: "#555" }
                  }
                >
                  {date}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {showtimes.map((st) => (
                <div
                  key={st.showtimeId}
                  className="p-4 border-2 border-[#292400] hover:border-[#3d3200] transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-bold uppercase tracking-wider text-zinc-100">{st.theatreName}</p>
                      <p className="text-[9px] tracking-widest uppercase text-zinc-600 mt-0.5">{st.location}</p>
                    </div>
                    <div className="flex gap-1.5">
                      {st.formats.map((f) => (
                        <span
                          key={f}
                          className="text-[8px] tracking-widest uppercase px-2 py-0.5 border border-[#3d3200] text-zinc-500"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    to={`/book/${st.showtimeId}/seats`}
                    state={{
                      movie: movie.title,
                      poster: movie.poster,
                      theatre: st.theatreName,
                      location: st.location,
                      format: st.formats?.[0] || st.format || "2D",
                      time: st.time,
                    }}
                    className="inline-block px-5 py-2 border-2 text-[9px] tracking-[0.25em] uppercase font-bold transition-all hover:opacity-90"
                    style={{ background: ACCENT, color: "#0a0800", borderColor: ACCENT, boxShadow: "3px 3px 0px rgba(245,158,11,0.25)" }}
                  >
                    {st.time} — Select Seats
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: sidebar ── */}
        <aside className="space-y-4">
          {/* Large poster */}
          <div className="border-2 border-[#292400] overflow-hidden card-brut">
            <img src={movie.poster} alt={movie.title} className="w-full object-cover" />
          </div>

          <div className="border-2 border-[#292400] p-4">
            <p className="text-[9px] tracking-[0.3em] uppercase text-zinc-600 mb-3">Details</p>
            <dl className="space-y-2">
              {[
                ["Year", movie.year],
                ["Runtime", `${movie.duration} min`],
                ["Language", movie.language],
                ["Certificate", movie.rating],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center border-b border-zinc-900 pb-2 last:border-0 last:pb-0">
                  <dt className="text-[9px] tracking-widest uppercase text-zinc-600">{label}</dt>
                  <dd className="text-[10px] tracking-wider text-zinc-300">{val}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Link
            to={`/movie/${id}/theatres`}
            className="block w-full text-center px-5 py-3 border-2 border-[#3d3200] text-[9px] tracking-[0.3em] uppercase text-zinc-400 hover:border-zinc-500 hover:text-zinc-200 transition-all"
          >
            Browse All Theatres →
          </Link>
        </aside>
      </div>
    </div>
  );
}
