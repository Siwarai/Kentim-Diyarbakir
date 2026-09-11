package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.dto.AiClassificationResult;
import com.kentimdiyarbakir.service.AiClassifierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiClassifierController {

    @Autowired
    private AiClassifierService aiClassifierService;

    @Autowired
    private com.kentimdiyarbakir.repository.ReportRepository reportRepository;

    /**
     * Anlık AI Sınıflandırma Endpoint'i
     * Başlık, Açıklama ve/veya Görsel URL'ini analiz edip AI tahmini döndürür
     */
    @PostMapping("/classify")
    public ResponseEntity<AiClassificationResult> classifyReport(@RequestBody Map<String, String> payload) {
        String title = payload.getOrDefault("title", "");
        String description = payload.getOrDefault("description", "");
        String imageUrl = payload.getOrDefault("imageUrl", "");

        AiClassificationResult result = aiClassifierService.classifyReport(title, description, imageUrl);
        return ResponseEntity.ok(result);
    }

    /**
     * AI Mükerrer Bildirim Kontrol Endpoint'i
     */
    @PostMapping("/check-duplicates")
    public ResponseEntity<com.kentimdiyarbakir.dto.AiDuplicateCheckResultDTO> checkDuplicates(@RequestBody Map<String, Object> payload) {
        String title = (String) payload.getOrDefault("title", "");
        String description = (String) payload.getOrDefault("description", "");
        Double lat = payload.get("latitude") != null ? Double.parseDouble(payload.get("latitude").toString()) : null;
        Double lng = payload.get("longitude") != null ? Double.parseDouble(payload.get("longitude").toString()) : null;

        List<com.kentimdiyarbakir.model.Report> allReports = reportRepository.findAll();
        com.kentimdiyarbakir.dto.AiDuplicateCheckResultDTO dto = aiClassifierService.checkDuplicates(title, description, lat, lng, allReports);
        return ResponseEntity.ok(dto);
    }

    /**
     * AI Akıllı Öncelik ve Risk Puanlama Endpoint'i
     */
    @PostMapping("/priority-score")
    public ResponseEntity<com.kentimdiyarbakir.dto.AiPriorityScoreDTO> getPriorityScore(@RequestBody Map<String, String> payload) {
        String title = payload.getOrDefault("title", "");
        String description = payload.getOrDefault("description", "");
        String category = payload.getOrDefault("category", "NORMAL");

        com.kentimdiyarbakir.dto.AiPriorityScoreDTO scoreDTO = aiClassifierService.calculatePriorityScore(title, description, category);
        return ResponseEntity.ok(scoreDTO);
    }
}
