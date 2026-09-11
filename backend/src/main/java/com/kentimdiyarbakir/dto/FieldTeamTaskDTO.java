package com.kentimdiyarbakir.dto;

import java.time.LocalDateTime;

public class FieldTeamTaskDTO {

    private String reportId;
    private String title;
    private String description;
    private String category;
    private String priority;
    private String status;
    private Double latitude;
    private Double longitude;
    private String address;
    private String assignedDepartment;
    private String assignedTeamCode;
    private LocalDateTime assignedAt;
    private String proofImageUrl;
    private String resolutionNotes;

    public FieldTeamTaskDTO() {}

    public FieldTeamTaskDTO(String reportId, String title, String description, String category, String priority, String status, Double latitude, Double longitude, String address, String assignedDepartment, String assignedTeamCode, LocalDateTime assignedAt, String proofImageUrl, String resolutionNotes) {
        this.reportId = reportId;
        this.title = title;
        this.description = description;
        this.category = category;
        this.priority = priority;
        this.status = status;
        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;
        this.assignedDepartment = assignedDepartment;
        this.assignedTeamCode = assignedTeamCode;
        this.assignedAt = assignedAt;
        this.proofImageUrl = proofImageUrl;
        this.resolutionNotes = resolutionNotes;
    }

    public String getReportId() { return reportId; }
    public void setReportId(String reportId) { this.reportId = reportId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getAssignedDepartment() { return assignedDepartment; }
    public void setAssignedDepartment(String assignedDepartment) { this.assignedDepartment = assignedDepartment; }

    public String getAssignedTeamCode() { return assignedTeamCode; }
    public void setAssignedTeamCode(String assignedTeamCode) { this.assignedTeamCode = assignedTeamCode; }

    public LocalDateTime getAssignedAt() { return assignedAt; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }

    public String getProofImageUrl() { return proofImageUrl; }
    public void setProofImageUrl(String proofImageUrl) { this.proofImageUrl = proofImageUrl; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
}
