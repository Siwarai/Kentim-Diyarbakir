package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.Report;
import com.kentimdiyarbakir.model.ReportComment;
import com.kentimdiyarbakir.model.ReportReopenRequest;
import com.kentimdiyarbakir.repository.ReportCommentRepository;
import com.kentimdiyarbakir.repository.ReportReopenRequestRepository;
import com.kentimdiyarbakir.repository.ReportRepository;
import com.kentimdiyarbakir.service.ModerationService;
import com.kentimdiyarbakir.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private ReportCommentRepository commentRepository;

    @Autowired
    private ReportReopenRequestRepository reopenRequestRepository;

    @Autowired
    private ModerationService moderationService;

    @Autowired
    private NotificationService notificationService;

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
                if (distance <= 100.0) {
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
        report.setTitle(moderationService.sanitizeText(report.getTitle()));
        report.setDescription(moderationService.sanitizeText(report.getDescription()));

        if (report.getPublicDisplayName() == null || report.getPublicDisplayName().trim().isEmpty()) {
            report.setPublicDisplayName("A.Y.");
        }
        if (report.getUserId() == null) {
            report.setUserId("vatandas-demo-id");
        }

        report.setCreatedAt(LocalDateTime.now());
        report.setExpiresAt(LocalDateTime.now().plusDays(8));

        if ("EMERGENCY".equalsIgnoreCase(report.getCategoryCode())) {
            report.setPriority("CRITICAL");
        }

        Report saved = reportRepository.save(report);

        // Send confirmation SMS & Push notification
        try {
            notificationService.sendNotification(
                1L,
                saved.getId(),
                null,
                "📲 [DBB Bildirim] Şikayetiniz Kaydedildi",
                "'" + saved.getTitle() + "' başlıklı kentsel bildiriminiz kayda alındı. 5 günlük yasal müdahale süresi başlamıştır.",
                "SMS",
                "STATUS_CHANGE"
            );
        } catch (Exception e) {
            // Ignore notification error to not break report creation
        }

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
     * Yorum Ekleme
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
     * Belediye İşlem Durumu Güncelleme ve Öncesi/Sonrası (After) Çözüm Fotoğrafı Yükleme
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
            if (beforeAfterImage != null && !beforeAfterImage.trim().isEmpty()) {
                report.setBeforeAfterImageUrl(beforeAfterImage);
            }

            Report updated = reportRepository.save(report);

            // Send Push / SMS Notification based on status
            try {
                if ("IN_PROGRESS".equalsIgnoreCase(newStatus)) {
                    notificationService.sendNotification(
                        1L,
                        updated.getId(),
                        null,
                        "👷 [DBB Saha Ekibi] Ekip Müdahaleye Başladı",
                        "'" + updated.getTitle() + "' şikayetiniz için " + (updated.getDepartmentName() != null ? updated.getDepartmentName() : "Belediye") + " ekiplerimiz sahaya sevk edildi.",
                        "PUSH",
                        "STATUS_CHANGE"
                    );
                } else if ("RESOLVED".equalsIgnoreCase(newStatus)) {
                    notificationService.sendNotification(
                        1L,
                        updated.getId(),
                        null,
                        "✅ [DBB Şikayet Çözüldü] Kanıt Fotoğrafı Yüklendi",
                        "'" + updated.getTitle() + "' şikayetiniz çözüldü! Çözüm sonrası kanıt fotoğrafını mobil uygulamanızdan inceleyebilirsiniz.",
                        "PUSH",
                        "RESOLVED_PROOF"
                    );
                }
            } catch (Exception e) {
                // Ignore error
            }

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
            report.setExpiresAt(LocalDateTime.now().plusDays(7)); // Haritada tekrar 7 gün aktifleşir
            
            String reason = payload != null ? payload.getOrDefault("reason", "Vatandaş çözümü yetersiz buldu.") : "Sorun devam ediyor.";
            String reopenImageUrl = payload != null ? payload.get("reopenImageUrl") : null;
            
            if (reopenImageUrl != null && !reopenImageUrl.trim().isEmpty()) {
                report.setImageUrl(reopenImageUrl);
            }

            Report updated = reportRepository.save(report);

            try {
                ReportReopenRequest reopenReq = new ReportReopenRequest();
                reopenReq.setReportId(UUID.fromString(id));
                reopenReq.setReason(reason);
                reopenReq.setStatus("PENDING");
                reopenReq.setCreatedAt(LocalDateTime.now());
                reopenRequestRepository.save(reopenReq);
            } catch (Exception ignored) {}

            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Vatandaş Kendi Bildirimini Güncelleme (Başlık, Açıklama, Görseller)
     */
    @PutMapping("/{id}")
    public ResponseEntity<Report> editReport(@PathVariable String id, @RequestBody Report updatedData) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            if (updatedData.getTitle() != null && !updatedData.getTitle().trim().isEmpty()) {
                report.setTitle(moderationService.sanitizeText(updatedData.getTitle()));
            }
            if (updatedData.getDescription() != null && !updatedData.getDescription().trim().isEmpty()) {
                report.setDescription(moderationService.sanitizeText(updatedData.getDescription()));
            }
            if (updatedData.getImageUrl() != null) {
                report.setImageUrl(updatedData.getImageUrl());
            }
            if (updatedData.getCategoryCode() != null) {
                report.setCategoryCode(updatedData.getCategoryCode());
            }
            if (updatedData.getCategoryName() != null) {
                report.setCategoryName(updatedData.getCategoryName());
            }
            if (updatedData.getAddressText() != null) {
                report.setAddressText(updatedData.getAddressText());
            }
            report.setUpdatedAt(LocalDateTime.now());
            Report saved = reportRepository.save(report);
            return ResponseEntity.ok(saved);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Vatandaş veya Yönetici Bildirim Silme (Her yerden tamamen kaldırma)
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReport(@PathVariable String id) {
        if (reportRepository.existsById(id)) {
            reportRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Bildirim başarıyla silindi", "id", id));
        }
        return ResponseEntity.notFound().build();
    }

    @Autowired
    private com.kentimdiyarbakir.service.ReportArchiveScheduler archiveScheduler;

    @Autowired
    private com.kentimdiyarbakir.repository.ReportArchiveLogRepository archiveLogRepository;

    /**
     * Otomatik Zaman Aşımı Taramasını Çalıştırır (5 Günü Dolanları Arşive Taşır)
     */
    @PostMapping("/process-auto-archive")
    public ResponseEntity<Map<String, Object>> processAutoArchive() {
        int archivedCount = archiveScheduler.processAutoArchive();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "archivedCount", archivedCount,
                "message", archivedCount + " adet bildirim 7 günlük süre aşımı nedeniyle arşive aktarıldı."
        ));
    }

    /**
     * Arşivlenmiş / Süresi Dolan Tüm Bildirimleri ve Arşiv Loglarını Getirir
     */
    @GetMapping("/archived")
    public ResponseEntity<List<Report>> getArchivedReports() {
        List<String> archivedStatuses = Arrays.asList("EXPIRED", "ARCHIVED");
        List<Report> reports = reportRepository.findAll().stream()
                .filter(r -> archivedStatuses.contains(r.getStatus()) || (r.getExpiresAt() != null && r.getExpiresAt().isBefore(LocalDateTime.now())))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .toList();
        return ResponseEntity.ok(reports);
    }

    /**
     * Belediyenin Zaman Aşımına Uğramış Bildirimi 7 Gün Uzatarak Haritaya Geri Alması
     */
    @PostMapping("/{id}/restore")
    public ResponseEntity<Report> restoreArchivedReport(@PathVariable String id) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            report.setStatus("REOPENED");
            report.setCreatedAt(LocalDateTime.now());
            report.setExpiresAt(LocalDateTime.now().plusDays(7));
            report.setArchivedAt(null);
            Report updated = reportRepository.save(report);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Admin Moderasyon Onay Kuyruğu: Onay Bekleyen Gelen Vatandaş Bildirimleri
     */
    @GetMapping("/pending")
    public ResponseEntity<List<Report>> getPendingReports() {
        List<Report> all = reportRepository.findAll();
        List<Report> pending = all.stream()
                .filter(r -> "RECEIVED".equalsIgnoreCase(r.getStatus()) || "PENDING".equalsIgnoreCase(r.getStatus()))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .toList();
        return ResponseEntity.ok(pending);
    }

    /**
     * Admin Bildirimi Onaylar ve İşleme Alır
     */
    @PostMapping("/{id}/approve")
    public ResponseEntity<Report> approveReport(@PathVariable String id) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            report.setStatus("IN_PROGRESS");
            report.setVisibility("PUBLIC");
            Report updated = reportRepository.save(report);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Admin Bildirimi Reddeder
     */
    @PostMapping("/{id}/reject")
    public ResponseEntity<Report> rejectReport(@PathVariable String id, @RequestBody(required = false) Map<String, String> payload) {
        Optional<Report> optionalReport = reportRepository.findById(id);
        if (optionalReport.isPresent()) {
            Report report = optionalReport.get();
            report.setStatus("REJECTED");
            report.setVisibility("PRIVATE");
            Report updated = reportRepository.save(report);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Şehir Genel Yoğunluk ve Isı Haritası (Heatmap) Analiz End-Point'i
     */
    @GetMapping("/heatmap-stats")
    public ResponseEntity<Map<String, Object>> getHeatmapStats() {
        List<Report> all = reportRepository.findAll();

        long total = all.size();
        long resolvedCount = all.stream().filter(r -> "RESOLVED".equalsIgnoreCase(r.getStatus())).count();
        long pendingCount = all.stream().filter(r -> "RECEIVED".equalsIgnoreCase(r.getStatus()) || "PENDING".equalsIgnoreCase(r.getStatus())).count();
        long activeCount = all.stream().filter(r -> "IN_PROGRESS".equalsIgnoreCase(r.getStatus()) || "PUBLIC".equalsIgnoreCase(r.getVisibility())).count();

        // District Breakdown
        Map<String, Long> districtCounts = new java.util.HashMap<>();
        districtCounts.put("Sur", 0L);
        districtCounts.put("Kayapınar", 0L);
        districtCounts.put("Bağlar", 0L);
        districtCounts.put("Yenişehir", 0L);

        for (Report r : all) {
            String addr = r.getAddressText();
            if (addr != null) {
                for (String key : districtCounts.keySet()) {
                    if (addr.toLowerCase().contains(key.toLowerCase())) {
                        districtCounts.put(key, districtCounts.get(key) + 1);
                    }
                }
            }
        }

        // Lat / Lng points for Leaflet Heatmap rendering
        List<Map<String, Object>> heatPoints = all.stream()
                .filter(r -> r.getLatitude() != null && r.getLongitude() != null)
                .map(r -> Map.<String, Object>of(
                        "id", r.getId(),
                        "lat", r.getLatitude(),
                        "lng", r.getLongitude(),
                        "title", r.getTitle(),
                        "district", r.getAddressText() != null ? r.getAddressText() : "Diyarbakır",
                        "status", r.getStatus(),
                        "weight", "CRITICAL".equalsIgnoreCase(r.getPriority()) ? 1.0 : 0.6
                ))
                .toList();

        int resolvedRate = total > 0 ? Math.round((float) resolvedCount / total * 100) : 0;

        return ResponseEntity.ok(Map.of(
                "totalReports", total,
                "resolvedCount", resolvedCount,
                "pendingCount", pendingCount,
                "activeCount", activeCount,
                "resolvedRate", resolvedRate,
                "districtCounts", districtCounts,
                "heatPoints", heatPoints
        ));
    }
}
