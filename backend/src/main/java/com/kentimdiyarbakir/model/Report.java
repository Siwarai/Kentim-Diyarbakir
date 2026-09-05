package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    private String id;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Column(name = "public_display_name")
    private String publicDisplayName; // Örn: A.Y.

    @Column(name = "category_code", nullable = false)
    private String categoryCode; // ROAD_DAMAGE, WASTE, WATER, ZABITA, EMERGENCY, etc.

    @Column(name = "category_name")
    private String categoryName;

    @Column(name = "department_name")
    private String departmentName; // Fen İşleri, Çevre Koruma, DİSKİ, Zabıta

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(nullable = false)
    private String visibility = "PUBLIC"; // PUBLIC, LIMITED, PRIVATE

    @Column(nullable = false)
    private String priority = "NORMAL"; // LOW, NORMAL, HIGH, CRITICAL

    @Column(nullable = false)
    private String status = "NEW"; // NEW, REVIEWING, ASSIGNED, IN_PROGRESS, RESOLVED, REOPENED, ARCHIVED

    private Double latitude;
    private Double longitude;

    @Column(name = "address_text")
    private String addressText;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "before_after_image_url")
    private String beforeAfterImageUrl;

    @Column(name = "support_count")
    private int supportCount = 0;

    @Column(name = "duplicate_of_report_id")
    private String duplicateOfReportId;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt; // 5 günlük aktiflik kuralı

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    public Report() {
        this.id = UUID.randomUUID().toString();
        this.createdAt = LocalDateTime.now();
        this.expiresAt = this.createdAt.plusDays(5);
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getPublicDisplayName() { return publicDisplayName; }
    public void setPublicDisplayName(String publicDisplayName) { this.publicDisplayName = publicDisplayName; }

    public String getCategoryCode() { return categoryCode; }
    public void setCategoryCode(String categoryCode) { this.categoryCode = categoryCode; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddressText() { return addressText; }
    public void setAddressText(String addressText) { this.addressText = addressText; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getBeforeAfterImageUrl() { return beforeAfterImageUrl; }
    public void setBeforeAfterImageUrl(String beforeAfterImageUrl) { this.beforeAfterImageUrl = beforeAfterImageUrl; }

    public int getSupportCount() { return supportCount; }
    public void setSupportCount(int supportCount) { this.supportCount = supportCount; }

    public String getDuplicateOfReportId() { return duplicateOfReportId; }
    public void setDuplicateOfReportId(String duplicateOfReportId) { this.duplicateOfReportId = duplicateOfReportId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }

    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
}
