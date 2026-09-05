package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, String> {

    // Canlı haritada gösterilecek 5 günlük ve aktif PUBLIC kayıtlar
    @Query("SELECT r FROM Report r WHERE r.visibility = 'PUBLIC' AND r.status NOT IN ('RESOLVED', 'ARCHIVED') AND r.expiresAt > :now ORDER BY r.createdAt DESC")
    List<ListReportActiveMapProjection> findActivePublicReports(@Param("now") LocalDateTime now);

    List<Report> findByVisibilityAndExpiresAtAfterAndStatusNotInOrderByCreatedAtDesc(
            String visibility, LocalDateTime expiresAt, List<String> excludedStatuses);

    List<Report> findByUserIdOrderByCreatedAtDesc(String userId);

    List<Report> findByDepartmentNameOrderByCreatedAtDesc(String departmentName);

    // Interface projection for clean JSON DTO mapping
    interface ListReportActiveMapProjection {
        String getId();
        String getPublicDisplayName();
        String getCategoryCode();
        String getCategoryName();
        String getDepartmentName();
        String getTitle();
        String getDescription();
        String getPriority();
        String getStatus();
        Double getLatitude();
        Double getLongitude();
        String getAddressText();
        String getImageUrl();
        int getSupportCount();
        LocalDateTime getCreatedAt();
    }
}
