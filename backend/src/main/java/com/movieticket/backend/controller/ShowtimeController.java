package com.movieticket.backend.controller;

import com.movieticket.backend.service.SeatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimeController {

    @Autowired
    private SeatService seatService;

    @GetMapping("/{id}/seats")
    public ResponseEntity<?> getSeats(@PathVariable Long id) {
        try {
            Map<String, Object> layout = seatService.getSeatLayoutForShowtime(id);
            return ResponseEntity.ok(layout);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
