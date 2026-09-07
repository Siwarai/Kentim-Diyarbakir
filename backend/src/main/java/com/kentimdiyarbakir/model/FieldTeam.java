package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "field_teams")
public class FieldTeam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String teamCode;

    @Column(nullable = false)
    private String departmentCode;

    @Column(nullable = false)
    private String teamName;

    private String leaderName;
    private String vehiclePlate;
    private String vehicleType;

    private Double currentLatitude;
    private Double currentLongitude;

    @Column(nullable = false)
    private String status; // ON_ROUTE, ON_SITE, STANDBY

    private String qrSecretCode;
    private LocalDateTime lastPingTime;

    public FieldTeam() {
        this.lastPingTime = LocalDateTime.now();
    }

    public FieldTeam(String teamCode, String departmentCode, String teamName, String leaderName, String vehiclePlate, String vehicleType, Double currentLatitude, Double currentLongitude, String status, String qrSecretCode) {
        this.teamCode = teamCode;
        this.departmentCode = departmentCode;
        this.teamName = teamName;
        this.leaderName = leaderName;
        this.vehiclePlate = vehiclePlate;
        this.vehicleType = vehicleType;
        this.currentLatitude = currentLatitude;
        this.currentLongitude = currentLongitude;
        this.status = status;
        this.qrSecretCode = qrSecretCode;
        this.lastPingTime = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTeamCode() { return teamCode; }
    public void setTeamCode(String teamCode) { this.teamCode = teamCode; }

    public String getDepartmentCode() { return departmentCode; }
    public void setDepartmentCode(String departmentCode) { this.departmentCode = departmentCode; }

    public String getTeamName() { return teamName; }
    public void setTeamName(String teamName) { this.teamName = teamName; }

    public String getLeaderName() { return leaderName; }
    public void setLeaderName(String leaderName) { this.leaderName = leaderName; }

    public String getVehiclePlate() { return vehiclePlate; }
    public void setVehiclePlate(String vehiclePlate) { this.vehiclePlate = vehiclePlate; }

    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }

    public Double getCurrentLatitude() { return currentLatitude; }
    public void setCurrentLatitude(Double currentLatitude) { this.currentLatitude = currentLatitude; }

    public Double getCurrentLongitude() { return currentLongitude; }
    public void setCurrentLongitude(Double currentLongitude) { this.currentLongitude = currentLongitude; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getQrSecretCode() { return qrSecretCode; }
    public void setQrSecretCode(String qrSecretCode) { this.qrSecretCode = qrSecretCode; }

    public LocalDateTime getLastPingTime() { return lastPingTime; }
    public void setLastPingTime(LocalDateTime lastPingTime) { this.lastPingTime = lastPingTime; }
}
