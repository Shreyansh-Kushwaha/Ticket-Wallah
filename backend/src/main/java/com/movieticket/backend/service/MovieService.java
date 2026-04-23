package com.movieticket.backend.service;

import com.movieticket.backend.dto.MovieRequest;
import com.movieticket.backend.model.Movie;
import com.movieticket.backend.repository.MovieRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MovieService {

    @Autowired
    private MovieRepository movieRepository;

    public List<Movie> getAllMovies(String status, String genre) {
        if (status != null) return movieRepository.findByStatus(status.toUpperCase());
        if (genre != null) return movieRepository.findByGenreIgnoreCase(genre);
        return movieRepository.findAll();
    }

    public Movie getMovieById(Long id) {
        return movieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Movie not found"));
    }

    public Movie createMovie(MovieRequest request) {
        Movie movie = new Movie();
        applyFields(movie, request);
        return movieRepository.save(movie);
    }

    public Movie updateMovie(Long id, MovieRequest request) {
        Movie movie = getMovieById(id);
        applyFields(movie, request);
        return movieRepository.save(movie);
    }

    public void deleteMovie(Long id) {
        movieRepository.deleteById(id);
    }

    private void applyFields(Movie movie, MovieRequest r) {
        movie.setTitle(r.getTitle());
        movie.setGenre(r.getGenre());
        movie.setDirector(r.getDirector());
        movie.setDuration(r.getDuration());
        movie.setRating(r.getRating());
        movie.setCertificate(r.getCertificate());
        movie.setLanguage(r.getLanguage());
        movie.setReleaseDate(r.getReleaseDate());
        movie.setPosterUrl(r.getPosterUrl());
        movie.setStatus(r.getStatus() != null ? r.getStatus().toUpperCase() : "NOW_SHOWING");
        movie.setSynopsis(r.getSynopsis());
        movie.setCast(r.getCast());
    }
}
