package com.movieticket.backend.service;

import com.movieticket.backend.dto.ScreenRequest;
import com.movieticket.backend.model.Screen;
import com.movieticket.backend.model.Seat;
import com.movieticket.backend.model.Theatre;
import com.movieticket.backend.repository.ScreenRepository;
import com.movieticket.backend.repository.SeatRepository;
import com.movieticket.backend.repository.TheatreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ScreenService {

    @Autowired
    private ScreenRepository screenRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    public List<Screen> getAllScreens() {
        return screenRepository.findAll();
    }

    public Screen getScreenById(Long id) {
        return screenRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Screen not found"));
    }

    public Screen createScreen(ScreenRequest request) {
        Theatre theatre = theatreRepository.findById(request.getTheatreId())
                .orElseThrow(() -> new RuntimeException("Theatre not found"));

        Screen screen = new Screen();
        screen.setName(request.getName());
        screen.setTheatre(theatre);
        screen.setRows(request.getRows());
        screen.setSeatsPerRow(request.getSeatsPerRow());
        screen.setType(request.getType() != null ? request.getType() : "STANDARD");
        screen = screenRepository.save(screen);

        generateSeats(screen);
        return screen;
    }

    public void deleteScreen(Long id) {
        screenRepository.deleteById(id);
    }

    public List<Seat> getSeatsForScreen(Long screenId) {
        return seatRepository.findByScreenId(screenId);
    }

    private void generateSeats(Screen screen) {
        List<Seat> seats = new ArrayList<>();
        String[] rowLabels = {"A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P"};
        int lastTwoRows = screen.getRows() - 2;

        for (int r = 0; r < screen.getRows(); r++) {
            String rowLabel = rowLabels[r];
            boolean isPremium = r >= lastTwoRows;
            for (int s = 1; s <= screen.getSeatsPerRow(); s++) {
                Seat seat = new Seat();
                seat.setRow(rowLabel);
                seat.setSeatNumber(s);
                seat.setIsPremium(isPremium);
                seat.setScreen(screen);
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }
}
