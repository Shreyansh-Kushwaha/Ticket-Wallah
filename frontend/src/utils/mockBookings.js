const keyFor = (user) => `tw_mock_bookings:${user || "anon"}`;

export function loadMockBookings(user) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(user)) || "[]");
  } catch {
    return [];
  }
}

export function saveMockBooking(user, booking) {
  const list = loadMockBookings(user);
  list.unshift(booking);
  localStorage.setItem(keyFor(user), JSON.stringify(list));
}

export function findMockBooking(user, id) {
  return loadMockBookings(user).find((b) => b.id === id) || null;
}
