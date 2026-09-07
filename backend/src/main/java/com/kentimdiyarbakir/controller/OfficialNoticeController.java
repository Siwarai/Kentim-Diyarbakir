package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.OfficialNotice;
import com.kentimdiyarbakir.repository.OfficialNoticeRepository;
import com.kentimdiyarbakir.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/official-notices")
@CrossOrigin(origins = "*")
public class OfficialNoticeController {

    @Autowired
    private OfficialNoticeRepository noticeRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Tüm Aktif Resmî Duyuruları Getirir
     */
    @GetMapping
    public ResponseEntity<List<OfficialNotice>> getPublishedNotices() {
        return ResponseEntity.ok(noticeRepository.findByStatusOrderByCreatedAtDesc("PUBLISHED"));
    }

    /**
     * Kategoriye Göre Duyuruları Getirir (WATER, ROAD, EMERGENCY, PEST, CULTURE, ZABITA)
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<List<OfficialNotice>> getNoticesByType(@PathVariable String type) {
        return ResponseEntity.ok(noticeRepository.findByNoticeTypeAndStatusOrderByCreatedAtDesc(type.toUpperCase(), "PUBLISHED"));
    }

    /**
     * Yeni Resmî Duyuru / Kesinti Yayınlama
     */
    @PostMapping
    public ResponseEntity<OfficialNotice> createNotice(@RequestBody OfficialNotice notice) {
        if (notice.getCreatedAt() == null) {
            notice.setCreatedAt(LocalDateTime.now());
        }
        if (notice.getStartAt() == null) {
            notice.setStartAt(LocalDateTime.now());
        }
        notice.setStatus("PUBLISHED");
        OfficialNotice saved = noticeRepository.save(notice);

        // Send Push / SMS Notification to all citizens in the district
        try {
            String symbol = "WATER".equalsIgnoreCase(saved.getNoticeType()) ? "💧" : "ROAD".equalsIgnoreCase(saved.getNoticeType()) ? "🚧" : "EMERGENCY".equalsIgnoreCase(saved.getNoticeType()) ? "🚨" : "📢";
            notificationService.sendNotification(
                null,
                null,
                saved.getId(),
                symbol + " [" + (saved.getDepartmentName() != null ? saved.getDepartmentName() : "Belediye Duyurusu") + "] " + saved.getTitle(),
                saved.getContent() + " (Etkilenen Bölge: " + (saved.getDistrictName() != null ? saved.getDistrictName() : "Diyarbakır Genel") + ")",
                "SMS",
                "OFFICIAL_NOTICE"
            );
        } catch (Exception e) {
            // Ignore error
        }

        return ResponseEntity.ok(saved);
    }

    /**
     * Duyuru Durumunu Güncelleme (PUBLISHED, ARCHIVED, CANCELLED)
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<OfficialNotice> updateStatus(@PathVariable String id, @RequestBody Map<String, String> payload) {
        Optional<OfficialNotice> optionalNotice = noticeRepository.findById(id);
        if (optionalNotice.isPresent()) {
            OfficialNotice notice = optionalNotice.get();
            String newStatus = payload.get("status");
            if (newStatus != null) {
                notice.setStatus(newStatus.toUpperCase());
            }
            OfficialNotice updated = noticeRepository.save(notice);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }
}
