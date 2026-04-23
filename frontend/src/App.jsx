import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { BackendStatusProvider, useBackendStatus } from "./context/BackendStatusContext";
import { registerBackendStatus } from "./utils/api";
import { ProtectedRoute, AdminRoute } from "./router/guards";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";

// Public pages
import HomePage from "./pages/public/HomePage";
import MovieDetailsPage from "./pages/public/MovieDetailsPage";
import TheatreSelectionPage from "./pages/public/TheatreSelectionPage";

// User pages
import LoginPage from "./pages/user/LoginPage";
import RegisterPage from "./pages/user/RegisterPage";
import SeatSelectionPage from "./pages/user/SeatSelectionPage";
import CheckoutPage from "./pages/user/CheckoutPage";
import BookingConfirmationPage from "./pages/user/BookingConfirmationPage";
import DashboardPage from "./pages/user/DashboardPage";

// Admin pages
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import MovieManagerPage from "./pages/admin/MovieManagerPage";
import ScreenLayoutPage from "./pages/admin/ScreenLayoutPage";
import ShowtimeSchedulerPage from "./pages/admin/ShowtimeSchedulerPage";
import TransactionLogsPage from "./pages/admin/TransactionLogsPage";

import "./index.css";

function StatusBridge() {
  const status = useBackendStatus();
  useEffect(() => {
    registerBackendStatus(status);
  }, [status]);
  return null;
}

export default function App() {
  return (
    <BackendStatusProvider>
      <StatusBridge />
      <AuthProvider>
        <BrowserRouter>
          <Routes>

          {/* ── Public routes (with Navbar + Footer) ─────────────────────── */}
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="movie/:id" element={<MovieDetailsPage />} />
            <Route path="movie/:id/theatres" element={<TheatreSelectionPage />} />

            {/* Auth pages — still use public layout for the shell */}
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          {/* ── Protected user routes (with Navbar + Footer) ─────────────── */}
          <Route element={<PublicLayout />}>
            <Route
              path="book/:showtimeId/seats"
              element={
                <ProtectedRoute>
                  <SeatSelectionPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="ticket/:bookingId"
              element={
                <ProtectedRoute>
                  <BookingConfirmationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* ── Admin routes (Sidebar layout, admin-only) ─────────────────── */}
          <Route
            path="admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="movies" element={<MovieManagerPage />} />
            <Route path="screens" element={<ScreenLayoutPage />} />
            <Route path="showtimes" element={<ShowtimeSchedulerPage />} />
            <Route path="transactions" element={<TransactionLogsPage />} />
          </Route>

          {/* ── Fallback ─────────────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </BackendStatusProvider>
  );
}
