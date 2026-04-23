package com.movieticket.backend.service;

import com.movieticket.backend.dto.BookingRequest;
import com.movieticket.backend.model.*;
import com.movieticket.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ShowtimeRepository showtimeRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public Booking createBooking(String userEmail, BookingRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Showtime showtime = showtimeRepository.findById(request.getShowtimeId())
                .orElseThrow(() -> new RuntimeException("Showtime not found"));

        List<Long> alreadyBooked = seatRepository.findBookedSeatIdsByShowtimeId(request.getShowtimeId());
        for (Long seatId : request.getSeatIds()) {
            if (alreadyBooked.contains(seatId)) {
                throw new RuntimeException("Seat " + seatId + " is already taken");
            }
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setShowtime(showtime);
        booking.setPaymentMethod(request.getPaymentMethod());

        double total = 0;
        List<BookingSeat> bookedSeats = new ArrayList<>();
        for (Long seatId : request.getSeatIds()) {
            Seat seat = seatRepository.findById(seatId)
                    .orElseThrow(() -> new RuntimeException("Seat not found"));
            double price = seat.getIsPremium() ? showtime.getPremiumPrice() : showtime.getTicketPrice();
            total += price;

            BookingSeat bs = new BookingSeat();
            bs.setBooking(booking);
            bs.setSeat(seat);
            bs.setPrice(price);
            bookedSeats.add(bs);
        }

        booking.setTotalAmount(total);
        booking.setBookedSeats(bookedSeats);
        return bookingRepository.save(booking);
    }

    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    public List<Booking> getUserBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByUserId(user.getId());
    }
}
