package com.movieticket.backend.dto;

public class ScreenRequest {
    private String name;
    private Long theatreId;
    private Integer rows;
    private Integer seatsPerRow;
    private String type;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getTheatreId() { return theatreId; }
    public void setTheatreId(Long theatreId) { this.theatreId = theatreId; }

    public Integer getRows() { return rows; }
    public void setRows(Integer rows) { this.rows = rows; }

    public Integer getSeatsPerRow() { return seatsPerRow; }
    public void setSeatsPerRow(Integer seatsPerRow) { this.seatsPerRow = seatsPerRow; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
