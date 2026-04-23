package com.movieticket.backend.service;

import com.movieticket.backend.model.Theatre;
import com.movieticket.backend.repository.TheatreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TheatreService {

    @Autowired
    private TheatreRepository theatreRepository;

    public List<Theatre> getAllTheatres() {
        return theatreRepository.findAll();
    }

    public Theatre getTheatreById(Long id) {
        return theatreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Theatre not found"));
    }

    public Theatre createTheatre(Theatre theatre) {
        return theatreRepository.save(theatre);
    }

    public Theatre updateTheatre(Long id, Theatre updated) {
        Theatre theatre = getTheatreById(id);
        theatre.setName(updated.getName());
        theatre.setLocation(updated.getLocation());
        theatre.setDistance(updated.getDistance());
        theatre.setAmenities(updated.getAmenities());
        return theatreRepository.save(theatre);
    }

    public void deleteTheatre(Long id) {
        theatreRepository.deleteById(id);
    }
}
