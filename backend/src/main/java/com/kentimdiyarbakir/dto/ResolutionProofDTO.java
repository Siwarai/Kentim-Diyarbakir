package com.kentimdiyarbakir.dto;

public class ResolutionProofDTO {

    private String reportId;
    private String teamCode;
    private String proofImageUrl;
    private String resolutionNotes;
    private String newStatus; // e.g. "RESOLVED"
    private Double completedLat;
    private Double completedLng;

    public ResolutionProofDTO() {}

    public ResolutionProofDTO(String reportId, String teamCode, String proofImageUrl, String resolutionNotes, String newStatus, Double completedLat, Double completedLng) {
        this.reportId = reportId;
        this.teamCode = teamCode;
        this.proofImageUrl = proofImageUrl;
        this.resolutionNotes = resolutionNotes;
        this.newStatus = newStatus;
        this.completedLat = completedLat;
        this.completedLng = completedLng;
    }

    public String getReportId() { return reportId; }
    public void setReportId(String reportId) { this.reportId = reportId; }

    public String getTeamCode() { return teamCode; }
    public void setTeamCode(String teamCode) { this.teamCode = teamCode; }

    public String getProofImageUrl() { return proofImageUrl; }
    public void setProofImageUrl(String proofImageUrl) { this.proofImageUrl = proofImageUrl; }

    public String getResolutionNotes() { return resolutionNotes; }
    public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }

    public String getNewStatus() { return newStatus; }
    public void setNewStatus(String newStatus) { this.newStatus = newStatus; }

    public Double getCompletedLat() { return completedLat; }
    public void setCompletedLat(Double completedLat) { this.completedLat = completedLat; }

    public Double getCompletedLng() { return completedLng; }
    public void setCompletedLng(Double completedLng) { this.completedLng = completedLng; }
}
