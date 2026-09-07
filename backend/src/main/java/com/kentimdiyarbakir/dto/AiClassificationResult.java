package com.kentimdiyarbakir.dto;

import java.util.ArrayList;
import java.util.List;

public class AiClassificationResult {

    private String categoryCode;
    private String categoryName;
    private String departmentName;
    private int confidenceScore;
    private String analysisSummary;
    private List<String> detectedTags = new ArrayList<>();
    private boolean isSocialService;
    private String priority = "NORMAL";

    public AiClassificationResult() {}

    public AiClassificationResult(String categoryCode, String categoryName, String departmentName, int confidenceScore, String analysisSummary, List<String> detectedTags, boolean isSocialService, String priority) {
        this.categoryCode = categoryCode;
        this.categoryName = categoryName;
        this.departmentName = departmentName;
        this.confidenceScore = confidenceScore;
        this.analysisSummary = analysisSummary;
        this.detectedTags = detectedTags != null ? detectedTags : new ArrayList<>();
        this.isSocialService = isSocialService;
        this.priority = priority != null ? priority : "NORMAL";
    }

    public String getCategoryCode() {
        return categoryCode;
    }

    public void setCategoryCode(String categoryCode) {
        this.categoryCode = categoryCode;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public int getConfidenceScore() {
        return confidenceScore;
    }

    public void setConfidenceScore(int confidenceScore) {
        this.confidenceScore = confidenceScore;
    }

    public String getAnalysisSummary() {
        return analysisSummary;
    }

    public void setAnalysisSummary(String analysisSummary) {
        this.analysisSummary = analysisSummary;
    }

    public List<String> getDetectedTags() {
        return detectedTags;
    }

    public void setDetectedTags(List<String> detectedTags) {
        this.detectedTags = detectedTags;
    }

    public boolean isSocialService() {
        return isSocialService;
    }

    public void setSocialService(boolean socialService) {
        isSocialService = socialService;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }
}
