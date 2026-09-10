package com.kentimdiyarbakir.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "city_polls")
public class CityPoll {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    private String districtName; // Kayapınar, Sur, Bağlar, Yenişehir, Diyarbakır Genel

    private String category; // PARK, TRANSPORTATION, CULTURE, YOUTH, ENVIRONMENT

    private String estimatedBudget; // Örn: 15.000.000 TL

    private String imageUrl;

    private long yesCount = 0;

    private long noCount = 0;

    private String status = "ACTIVE"; // ACTIVE, COMPLETED, CANCELLED

    private String createdByRole = "MANAGER"; // MANAGER (Yönetici) yetkisiyle açılır

    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime endsAt = LocalDateTime.now().plusDays(30);

    public CityPoll() {}

    public CityPoll(String title, String description, String districtName, String category, String estimatedBudget, String imageUrl) {
        this.title = title;
        this.description = description;
        this.districtName = districtName;
        this.category = category;
        this.estimatedBudget = estimatedBudget;
        this.imageUrl = imageUrl;
        this.createdAt = LocalDateTime.now();
        this.endsAt = LocalDateTime.now().plusDays(30);
        this.status = "ACTIVE";
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDistrictName() {
        return districtName;
    }

    public void setDistrictName(String districtName) {
        this.districtName = districtName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getEstimatedBudget() {
        return estimatedBudget;
    }

    public void setEstimatedBudget(String estimatedBudget) {
        this.estimatedBudget = estimatedBudget;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public long getYesCount() {
        return yesCount;
    }

    public void setYesCount(long yesCount) {
        this.yesCount = yesCount;
    }

    public long getNoCount() {
        return noCount;
    }

    public void setNoCount(long noCount) {
        this.noCount = noCount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getEndsAt() {
        return endsAt;
    }

    public void setEndsAt(LocalDateTime endsAt) {
        this.endsAt = endsAt;
    }

    public String getCreatedByRole() {
        return createdByRole;
    }

    public void setCreatedByRole(String createdByRole) {
        this.createdByRole = createdByRole;
    }
}
