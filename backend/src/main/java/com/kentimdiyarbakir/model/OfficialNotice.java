package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "official_announcements")
public class OfficialNotice {

    @Id
    private String id;

    @Column(name = "department_name", nullable = false, length = 150)
    private String departmentName;

    @Column(name = "notice_type", nullable = false, length = 40)
    private String noticeType = "GENERAL";

    @Column(nullable = false, length = 250)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(nullable = false, length = 20)
    private String priority = "NORMAL";

    private Double latitude;
    private Double longitude;

    @Column(name = "start_at")
    private LocalDateTime startAt;

    @Column(name = "end_at")
    private LocalDateTime endAt;

    @Column(nullable = false, length = 20)
    private String status = "PUBLISHED";

    @Column(name = "district_name", length = 100)
    private String districtName = "Diyarbakır Genel";

    @Column(name = "affected_radius_meters")
    private Integer affectedRadiusMeters = 500;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public OfficialNotice() {
        this.id = UUID.randomUUID().toString();
        this.createdAt = LocalDateTime.now();
        this.startAt = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getNoticeType() { return noticeType; }
    public void setNoticeType(String noticeType) { this.noticeType = noticeType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getDistrictName() { return districtName; }
    public void setDistrictName(String districtName) { this.districtName = districtName; }

    public Integer getAffectedRadiusMeters() { return affectedRadiusMeters; }
    public void setAffectedRadiusMeters(Integer affectedRadiusMeters) { this.affectedRadiusMeters = affectedRadiusMeters; }

    public LocalDateTime getStartAt() { return startAt; }
    public void setStartAt(LocalDateTime startAt) { this.startAt = startAt; }

    public LocalDateTime getEndAt() { return endAt; }
    public void setEndAt(LocalDateTime endAt) { this.endAt = endAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
