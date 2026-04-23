package com.movieticket.backend.service;

import com.movieticket.backend.model.Booking;
import com.movieticket.backend.repository.BookingRepository;
import com.movieticket.backend.repository.MovieRepository;
import com.movieticket.backend.repository.TheatreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    public Map<String, Object> getDashboardStats() {
        List<Booking> allBookings = bookingRepository.findAll();
        double totalRevenue = allBookings.stream()
                .filter(b -> "CONFIRMED".equals(b.getStatus()))
                .mapToDouble(Booking::getTotalAmount)
                .sum();

        long ticketsSold = allBookings.stream()
                .filter(b -> "CONFIRMED".equals(b.getStatus()))
                .mapToLong(b -> b.getBookedSeats().size())
                .sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRevenue", totalRevenue);
        stats.put("ticketsSold", ticketsSold);
        stats.put("activeMovies", movieRepository.findByStatus("NOW_SHOWING").size());
        stats.put("activeTheatres", theatreRepository.count());
        return stats;
    }

    public List<Booking> getRecentBookings() {
        return bookingRepository.findTop10ByOrderByBookingDateDesc();
    }

    public List<Booking> getAllTransactions(String status) {
        if (status != null && !status.equalsIgnoreCase("ALL")) {
            return bookingRepository.findByStatus(status.toUpperCase());
        }
        return bookingRepository.findAll();
    }
}
