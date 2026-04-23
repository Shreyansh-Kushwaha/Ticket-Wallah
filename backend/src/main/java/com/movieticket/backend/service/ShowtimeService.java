package com.movieticket.backend.service;

import com.movieticket.backend.dto.ShowtimeRequest;
import com.movieticket.backend.model.Movie;
import com.movieticket.backend.model.Screen;
import com.movieticket.backend.model.Showtime;
import com.movieticket.backend.repository.MovieRepository;
import com.movieticket.backend.repository.ScreenRepository;
import com.movieticket.backend.repository.ShowtimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ShowtimeService {

    @Autowired
    private ShowtimeRepository showtimeRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private ScreenRepository screenRepository;

    public List<Showtime> getShowtimesByMovieAndDate(Long movieId, LocalDate date) {
        if (date != null) return showtimeRepository.findByMovieIdAndDate(movieId, date);
        return showtimeRepository.findByMovieId(movieId);
    }

    public Showtime getShowtimeById(Long id) {
        return showtimeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Showtime not found"));
    }

    public List<Showtime> getAllShowtimes() {
        return showtimeRepository.findAll();
    }

    public Showtime createShowtime(ShowtimeRequest request) {
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new RuntimeException("Movie not found"));
        Screen screen = screenRepository.findById(request.getScreenId())
                .orElseThrow(() -> new RuntimeException("Screen not found"));

        Showtime showtime = new Showtime();
        showtime.setMovie(movie);
        showtime.setScreen(screen);
        showtime.setDate(request.getDate());
        showtime.setTime(request.getTime());
        showtime.setFormat(request.getFormat());
        showtime.setTicketPrice(request.getTicketPrice());
        showtime.setPremiumPrice(request.getPremiumPrice());
        return showtimeRepository.save(showtime);
    }

    public Showtime updateShowtime(Long id, ShowtimeRequest request) {
        Showtime showtime = getShowtimeById(id);
        showtime.setDate(request.getDate());
        showtime.setTime(request.getTime());
        showtime.setFormat(request.getFormat());
        showtime.setTicketPrice(request.getTicketPrice());
        showtime.setPremiumPrice(request.getPremiumPrice());
        return showtimeRepository.save(showtime);
    }

    public void deleteShowtime(Long id) {
        showtimeRepository.deleteById(id);
    }
}
