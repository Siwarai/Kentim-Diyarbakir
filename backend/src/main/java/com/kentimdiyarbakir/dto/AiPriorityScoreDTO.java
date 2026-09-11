package com.kentimdiyarbakir.dto;

import java.util.ArrayList;
import java.util.List;

public class AiPriorityScoreDTO {

    private String calculatedPriority; // LOW, NORMAL, HIGH, CRITICAL
    private int score; // 0 to 100
    private String rationale;
    private List<String> riskFactors = new ArrayList<>();

    public AiPriorityScoreDTO() {}

    public AiPriorityScoreDTO(String calculatedPriority, int score, String rationale, List<String> riskFactors) {
        this.calculatedPriority = calculatedPriority;
        this.score = score;
        this.rationale = rationale;
        this.riskFactors = riskFactors != null ? riskFactors : new ArrayList<>();
    }

    public String getCalculatedPriority() { return calculatedPriority; }
    public void setCalculatedPriority(String calculatedPriority) { this.calculatedPriority = calculatedPriority; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public String getRationale() { return rationale; }
    public void setRationale(String rationale) { this.rationale = rationale; }

    public List<String> getRiskFactors() { return riskFactors; }
    public void setRiskFactors(List<String> riskFactors) { this.riskFactors = riskFactors; }
}
