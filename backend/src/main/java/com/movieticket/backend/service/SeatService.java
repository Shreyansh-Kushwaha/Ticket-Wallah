package com.movieticket.backend.service;

import com.movieticket.backend.model.Seat;
import com.movieticket.backend.model.Showtime;
import com.movieticket.backend.repository.SeatRepository;
import com.movieticket.backend.repository.ShowtimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SeatService {

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private ShowtimeRepository showtimeRepository;

    public Map<String, Object> getSeatLayoutForShowtime(Long showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new RuntimeException("Showtime not found"));

        Long screenId = showtime.getScreen().getId();
        List<Seat> allSeats = seatRepository.findByScreenId(screenId);
        List<Long> bookedSeatIds = seatRepository.findBookedSeatIdsByShowtimeId(showtimeId);

        Map<String, List<Map<String, Object>>> rowMap = new LinkedHashMap<>();
        for (Seat seat : allSeats) {
            String row = seat.getRow();
            rowMap.computeIfAbsent(row, k -> new ArrayList<>());

            Map<String, Object> seatInfo = new LinkedHashMap<>();
            seatInfo.put("id", seat.getId());
            seatInfo.put("seatNumber", seat.getSeatNumber());
            seatInfo.put("isPremium", seat.getIsPremium());
            seatInfo.put("isBooked", bookedSeatIds.contains(seat.getId()));
            rowMap.get(row).add(seatInfo);
        }

        List<Map<String, Object>> layout = new ArrayList<>();
        for (Map.Entry<String, List<Map<String, Object>>> entry : rowMap.entrySet()) {
            Map<String, Object> rowData = new LinkedHashMap<>();
            rowData.put("row", entry.getKey());
            rowData.put("seats", entry.getValue());
            layout.add(rowData);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("showtime", showtime);
        result.put("layout", layout);
        result.put("ticketPrice", showtime.getTicketPrice());
        result.put("premiumPrice", showtime.getPremiumPrice());
        return result;
    }
}
