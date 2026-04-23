package com.movieticket.backend.repository;

import com.movieticket.backend.model.Showtime;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {
    List<Showtime> findByMovieIdAndDate(Long movieId, LocalDate date);
    List<Showtime> findByScreenTheatreIdAndDate(Long theatreId, LocalDate date);
    List<Showtime> findByMovieId(Long movieId);
}
