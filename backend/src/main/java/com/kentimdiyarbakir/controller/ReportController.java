package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.Report;
import com.kentimdiyarbakir.model.ReportComment;
import com.kentimdiyarbakir.repository.ReportCommentRepository;
import com.kentimdiyarbakir.repository.ReportRepository;
import com.kentimdiyarbakir.service.ModerationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private ReportCommentRepository commentRepository;

    @Autowired
    private ModerationService moderationService;

    /**
     * Canlı Harita Sorgusu: 5 günlük aktif kuralına uyan PUBLIC bildirimler
     */
    @GetMapping("/active")
    public ResponseEntity<List<Report>> getActivePublicReports() {
        LocalDateTime now = LocalDateTime.now();
        List<String> excludedStatuses = Arrays.asList("RESOLVED", "ARCHIVED");
        List<Report> reports = reportRepository.findByVisibilityAndExpiresAtAfterAndStatusNotInOrderByCreatedAtDesc(
                "PUBLIC", now, excludedStatuses);
        return ResponseEntity.ok(reports);
    }

    /**
     * Tüm bildirimler (Belediye Personeli Operasyon Ekranı için)
     */
    @GetMapping("/all")
    public ResponseEntity<List<Report>> getAllReports() {
        return ResponseEntity.ok(reportRepository.findAll());
    }

    /**
     * Yakın Konum Mükerrer (Duplicate) Bildirim Tespiti Kontrolü
     * (100 metre yarıçapında yakınlık uyarısı)
     */
    @PostMapping("/check-duplicate")
    public ResponseEntity<?> checkDuplicate(@RequestBody Map<String, Object> payload) {
        Double lat = payload.get("latitude") != null ? Double.valueOf(payload.get("latitude").toString()) : null;
        Double lng = payload.get("longitude") != null ? Double.valueOf(payload.get("longitude").toString()) : null;
        String categoryCode = payload.get("categoryCode") != null ? payload.get("categoryCode").toString() : null;

        if (lat == null || lng == null) {
            return ResponseEntity.ok(Map.of("duplicateFound", false));
        }

        List<Report> activeReports = reportRepository.findByVisibilityAndExpiresAtAfterAndStatusNotInOrderByCreatedAtDesc(
                "PUBLIC", LocalDateTime.now(), Arrays.asList("RESOLVED", "ARCHIVED"));

        for (Report r : activeReports) {
            if (r.getLatitude() != null && r.getLongitude() != null) {
                double distance = calculateDistanceMeters(lat, lng, r.getLatitude(), r.getLongitude());
                if (distance <= 100.0) { // 100 metre yarıçapında yakın bildirim tespiti
                    boolean sameCategory = (categoryCode != null && categoryCode.equalsIgnoreCase(r.getCategoryCode()));
                    return ResponseEntity.ok(Map.of(
                            "duplicateFound", true,
                            "distanceMeters", Math.round(distance),
                            "sameCategory", sameCategory,
                            "nearbyReport", r
                    ));
                }
            }
        }

        return ResponseEntity.ok(Map.of("duplicateFound", false));
    }

    private double calculateDistanceMeters(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371000;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Yeni Vatandaş Bildirimi Oluşturma
     */
    @PostMapping
    public ResponseEntity<Report> createReport(@RequestBody Report report) {
        // 1. Sansür ve Moderasyon Filtresi
        report.setTitle(moderationService.sanitizeText(report.getTitle()));
        report.setDescription(moderationService.sanitizeText(report.getDescription()));

        // 2. Varsayılan Ayarlar & 5 Günlük Harita Aktiflik Kuralı
        if (report.getPublicDisplayName() == null || report.getPublicDisplayName().trim().isEmpty()) {
            report.setPublicDisplayName("A.Y.");
        }
        if (report.getUserId() == null) {
            report.setUserId("vatandas-demo-id");
        }

        report.setCreatedAt(LocalDateTime.now());
        report.setExpiresAt(LocalDateTime.now().plusDays(5));

        // Acil durum öncelik ayarı
        if ("EMERGENCY".equalsIgnoreCase(report.getCategoryCode())) {
            report.setPriority("CRITICAL");
        }

        Report saved = reportRepository.save(report);
        return ResponseEntity.ok(saved);
    }

    /**
     * Vatandaş Destek Ver ("Ben de bu sorunu yaşıyorum")
     */
    @PostMapping("/{id}/support")
    public ResponseEntity<Report> supportReport(@PathVariable String id) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            report.setSupportCount(report.getSupportCount() + 1);
            Report updated = reportRepository.save(report);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Yorum Listesi
     */
    @GetMapping("/{id}/comments")
    public ResponseEntity<List<ReportComment>> getComments(@PathVariable String id) {
        List<ReportComment> comments = commentRepository.findByReportIdAndStatusOrderByCreatedAtAsc(id, "VISIBLE");
        return ResponseEntity.ok(comments);
    }

    /**
     * Yorum Ekleme (Küfür filtresi otomatik uygulanır)
     */
    @PostMapping("/{id}/comments")
    public ResponseEntity<ReportComment> addComment(@PathVariable String id, @RequestBody Map<String, String> payload) {
        String rawContent = payload.getOrDefault("content", "");
        String userDisplayName = payload.getOrDefault("userDisplayName", "Vatandaş A.Y.");

        ReportComment comment = new ReportComment();
        comment.setReportId(id);
        comment.setUserId("demo-user-id");
        comment.setUserDisplayName(userDisplayName);
        comment.setContent(moderationService.sanitizeText(rawContent));
        comment.setStatus("VISIBLE");

        ReportComment saved = commentRepository.save(comment);
        return ResponseEntity.ok(saved);
    }

    /**
     * Belediye İşlem Durumu Güncelleme (Yeni -> İnceleniyor -> Ekipe Atandı -> Çözüldü vb.)
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<Report> updateStatus(@PathVariable String id, @RequestBody Map<String, String> payload) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            String newStatus = payload.get("status");
            String department = payload.get("departmentName");
            String beforeAfterImage = payload.get("beforeAfterImageUrl");

            if (newStatus != null) {
                report.setStatus(newStatus);
                if ("RESOLVED".equalsIgnoreCase(newStatus)) {
                    report.setResolvedAt(LocalDateTime.now());
                }
            }
            if (department != null) {
                report.setDepartmentName(department);
            }
            if (beforeAfterImage != null) {
                report.setBeforeAfterImageUrl(beforeAfterImage);
            }

            Report updated = reportRepository.save(report);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Vatandaş Çözüme İtiraz Etme ("Sorun Devam Ediyor")
     */
    @PostMapping("/{id}/reopen")
    public ResponseEntity<Report> reopenReport(@PathVariable String id, @RequestBody Map<String, String> payload) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            report.setStatus("REOPENED");
            report.setExpiresAt(LocalDateTime.now().plusDays(5)); // Haritada tekrar 5 gün aktifleşir
            Report updated = reportRepository.save(report);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }
}
