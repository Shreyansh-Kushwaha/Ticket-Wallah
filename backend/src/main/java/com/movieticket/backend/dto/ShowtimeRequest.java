package com.movieticket.backend.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public class ShowtimeRequest {
    private Long movieId;
    private Long screenId;
    private LocalDate date;
    private LocalTime time;
    private String format;
    private Double ticketPrice;
    private Double premiumPrice;

    public Long getMovieId() { return movieId; }
    public void setMovieId(Long movieId) { this.movieId = movieId; }

    public Long getScreenId() { return screenId; }
    public void setScreenId(Long screenId) { this.screenId = screenId; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public LocalTime getTime() { return time; }
    public void setTime(LocalTime time) { this.time = time; }

    public String getFormat() { return format; }
    public void setFormat(String format) { this.format = format; }

    public Double getTicketPrice() { return ticketPrice; }
    public void setTicketPrice(Double ticketPrice) { this.ticketPrice = ticketPrice; }

    public Double getPremiumPrice() { return premiumPrice; }
    public void setPremiumPrice(Double premiumPrice) { this.premiumPrice = premiumPrice; }
}
