package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.dto.AiClassificationResult;
import com.kentimdiyarbakir.service.AiClassifierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiClassifierController {

    @Autowired
    private AiClassifierService aiClassifierService;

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
}
