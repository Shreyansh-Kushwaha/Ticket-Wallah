const MOCK_PREFIX = "m-";

export const mockId = (id) => `${MOCK_PREFIX}${id}`;
export const isMockId = (id) => typeof id === "string" && id.startsWith(MOCK_PREFIX);

function tagMock(list, idField = "id") {
  return list.map((item) => ({
    ...item,
    [idField]: mockId(item[idField]),
    _source: "mock",
  }));
}

function tagBackend(list) {
  return list.map((item) => ({ ...item, _source: "backend" }));
}

export function merge(mockList, backendList) {
  return [...tagMock(mockList || []), ...tagBackend(backendList || [])];
}

export function normalizeTheatre(t) {
  if (!t) return t;
  return {
    id: String(t.id),
    name: t.name,
    location: t.location || "",
    distance: t.distance || "—",
    amenities: Array.isArray(t.amenities) ? t.amenities : (t.amenities ? t.amenities.split(",").map((s) => s.trim()) : []),
    formats: Array.isArray(t.formats) ? t.formats : [],
    showtimes: Array.isArray(t.showtimes) ? t.showtimes : [],
  };
}

export function normalizeShowtime(s) {
  if (!s) return s;
  return {
    id: String(s.id),
    showtimeId: String(s.id),
    theatreId: s.screen?.theatre?.id ? String(s.screen.theatre.id) : "",
    theatreName: s.screen?.theatre?.name || "Backend Theatre",
    location: s.screen?.theatre?.location || "",
    formats: s.format ? [s.format] : [],
    format: s.format || "2D",
    time: s.time ? String(s.time).slice(0, 5) : "",
    date: s.date || "",
    price: s.ticketPrice || 0,
    premiumPrice: s.premiumPrice || 0,
    availability: "available",
  };
}

export function normalizeBooking(b) {
  if (!b) return b;
  const seatLabels = (b.seats || b.bookingSeats || []).map((bs) => {
    const seat = bs.seat || bs;
    return seat.row && seat.seatNumber ? `${seat.row}${seat.seatNumber}` : String(seat.id || "");
  });
  return {
    id: String(b.id),
    movie: b.showtime?.movie?.title || b.movie || "—",
    poster: b.showtime?.movie?.posterUrl || b.poster || null,
    theatre: b.showtime?.screen?.theatre?.name || b.theatre || "—",
    hall: b.showtime?.screen?.name || b.hall || "",
    date: b.showtime?.date || b.date || "",
    time: b.showtime?.time ? String(b.showtime.time).slice(0, 5) : (b.time || ""),
    format: b.showtime?.format || b.format || "2D",
    seats: seatLabels.length ? seatLabels : (b.seats || []),
    total: b.totalAmount || b.total || b.totalPaid || 0,
    totalPaid: b.totalAmount || b.totalPaid || b.total || 0,
    status: ({ CONFIRMED: "upcoming", COMPLETED: "completed", CANCELLED: "cancelled", PENDING: "upcoming" })[b.status] || (b.status || "upcoming").toLowerCase(),
    paymentMethod: b.paymentMethod || "",
    bookedAt: b.createdAt || b.bookedAt || "",
    user: b.user?.name || b.user || "—",
    email: b.user?.email || b.email || "",
  };
}

export function normalizeScreen(s) {
  if (!s) return s;
  const rows = s.rows || 0;
  const seatsPerRow = s.seatsPerRow || 0;
  return {
    id: String(s.id),
    name: s.name,
    theatre: s.theatre?.name || s.theatre || "—",
    type: s.type || "STANDARD",
    rows,
    seatsPerRow,
    total: rows * seatsPerRow,
    status: "active",
  };
}

export function normalizeMovie(m) {
  if (!m) return m;
  const year = m.releaseDate ? new Date(m.releaseDate).getFullYear() : undefined;
  const statusMap = { NOW_SHOWING: "now-showing", UPCOMING: "coming-soon", COMING_SOON: "coming-soon" };
  return {
    id: String(m.id),
    title: m.title,
    tagline: m.tagline || "",
    genre: Array.isArray(m.genre) ? m.genre : (m.genre ? m.genre.split(",").map((g) => g.trim()) : []),
    director: m.director || "",
    cast: Array.isArray(m.cast) ? m.cast : (m.cast ? m.cast.split(",").map((c) => c.trim()) : []),
    duration: m.duration || 0,
    language: m.language || "",
    rating: m.certificate || m.rating || "",
    imdb: typeof m.rating === "number" ? m.rating : (m.imdb || 0),
    year: year || m.year || new Date().getFullYear(),
    status: statusMap[m.status] || m.status || "now-showing",
    synopsis: m.synopsis || "",
    poster: m.posterUrl || m.poster || "",
    backdrop: m.backdrop || m.posterUrl || "",
  };
}
