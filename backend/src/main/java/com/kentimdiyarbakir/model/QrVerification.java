package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "qr_verifications")
public class QrVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String teamCode;

    private String reportId;
    private String citizenId;

    private Double verifiedLatitude;
    private Double verifiedLongitude;

    @Column(nullable = false)
    private String verificationStatus; // VERIFIED_ON_SITE, INVALID_QR, LOCATION_MISMATCH

    private LocalDateTime verifiedAt;

    public QrVerification() {
        this.verifiedAt = LocalDateTime.now();
    }

    public QrVerification(String teamCode, String reportId, String citizenId, Double verifiedLatitude, Double verifiedLongitude, String verificationStatus) {
        this.teamCode = teamCode;
        this.reportId = reportId;
        this.citizenId = citizenId;
        this.verifiedLatitude = verifiedLatitude;
        this.verifiedLongitude = verifiedLongitude;
        this.verificationStatus = verificationStatus;
        this.verifiedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTeamCode() { return teamCode; }
    public void setTeamCode(String teamCode) { this.teamCode = teamCode; }

    public String getReportId() { return reportId; }
    public void setReportId(String reportId) { this.reportId = reportId; }

    public String getCitizenId() { return citizenId; }
    public void setCitizenId(String citizenId) { this.citizenId = citizenId; }

    public Double getVerifiedLatitude() { return verifiedLatitude; }
    public void setVerifiedLatitude(Double verifiedLatitude) { this.verifiedLatitude = verifiedLatitude; }

    public Double getVerifiedLongitude() { return verifiedLongitude; }
    public void setVerifiedLongitude(Double verifiedLongitude) { this.verifiedLongitude = verifiedLongitude; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }

    public LocalDateTime getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(LocalDateTime verifiedAt) { this.verifiedAt = verifiedAt; }
}
