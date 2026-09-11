package com.kentimdiyarbakir.dto;

import java.util.ArrayList;
import java.util.List;

public class AiDuplicateCheckResultDTO {

    private boolean duplicateDetected;
    private double maxSimilarityScore;
    private String matchedReportId;
    private String matchedReportTitle;
    private String suggestionMessage;
    private List<DuplicateMatch> potentialMatches = new ArrayList<>();

    public static class DuplicateMatch {
        private String reportId;
        private String title;
        private double distanceMeters;
        private double textSimilarityScore;
        private double overallMatchScore;
        private String status;

        public DuplicateMatch() {}

        public DuplicateMatch(String reportId, String title, double distanceMeters, double textSimilarityScore, double overallMatchScore, String status) {
            this.reportId = reportId;
            this.title = title;
            this.distanceMeters = distanceMeters;
            this.textSimilarityScore = textSimilarityScore;
            this.overallMatchScore = overallMatchScore;
            this.status = status;
        }

        public String getReportId() { return reportId; }
        public void setReportId(String reportId) { this.reportId = reportId; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public double getDistanceMeters() { return distanceMeters; }
        public void setDistanceMeters(double distanceMeters) { this.distanceMeters = distanceMeters; }

        public double getTextSimilarityScore() { return textSimilarityScore; }
        public void setTextSimilarityScore(double textSimilarityScore) { this.textSimilarityScore = textSimilarityScore; }

        public double getOverallMatchScore() { return overallMatchScore; }
        public void setOverallMatchScore(double overallMatchScore) { this.overallMatchScore = overallMatchScore; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public AiDuplicateCheckResultDTO() {}

    public boolean isDuplicateDetected() { return duplicateDetected; }
    public void setDuplicateDetected(boolean duplicateDetected) { this.duplicateDetected = duplicateDetected; }

    public double getMaxSimilarityScore() { return maxSimilarityScore; }
    public void setMaxSimilarityScore(double maxSimilarityScore) { this.maxSimilarityScore = maxSimilarityScore; }

    public String getMatchedReportId() { return matchedReportId; }
    public void setMatchedReportId(String matchedReportId) { this.matchedReportId = matchedReportId; }

    public String getMatchedReportTitle() { return matchedReportTitle; }
    public void setMatchedReportTitle(String matchedReportTitle) { this.matchedReportTitle = matchedReportTitle; }

    public String getSuggestionMessage() { return suggestionMessage; }
    public void setSuggestionMessage(String suggestionMessage) { this.suggestionMessage = suggestionMessage; }

    public List<DuplicateMatch> getPotentialMatches() { return potentialMatches; }
    public void setPotentialMatches(List<DuplicateMatch> potentialMatches) { this.potentialMatches = potentialMatches; }
}
