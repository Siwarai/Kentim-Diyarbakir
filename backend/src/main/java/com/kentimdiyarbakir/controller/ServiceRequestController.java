package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.ServiceRequest;
import com.kentimdiyarbakir.repository.ServiceRequestRepository;
import com.kentimdiyarbakir.service.ModerationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/service-requests")
@CrossOrigin(origins = "*")
public class ServiceRequestController {

    @Autowired
    private ServiceRequestRepository serviceRequestRepository;

    @Autowired
    private ModerationService moderationService;

    /**
     * Vatandaşın Gizli Sosyal Hizmet Başvurusu Oluşturması (Kamu Haritasına Düşmez)
     */
    @PostMapping
    public ResponseEntity<ServiceRequest> createServiceRequest(@RequestBody ServiceRequest request) {
        request.setTitle(moderationService.sanitizeText(request.getTitle()));
        request.setDescription(moderationService.sanitizeText(request.getDescription()));

        if (request.getUserId() == null || request.getUserId().isEmpty()) {
            request.setUserId("vatandas-demo-user");
        }

        request.setCreatedAt(LocalDateTime.now());
        request.setUpdatedAt(LocalDateTime.now());
        request.setStatus("RECEIVED");

        ServiceRequest saved = serviceRequestRepository.save(request);
        return ResponseEntity.ok(saved);
    }

    /**
     * Vatandaşın Kendi Gizli Sosyal Hizmet Başvurularını Getirmesi
     */
    @GetMapping("/my")
    public ResponseEntity<List<ServiceRequest>> getMyServiceRequests(@RequestParam(name = "userId", required = false) String userId) {
        String targetUserId = (userId != null && !userId.isEmpty()) ? userId : "vatandas-demo-user";
        List<ServiceRequest> requests = serviceRequestRepository.findByUserIdOrderByCreatedAtDesc(targetUserId);
        return ResponseEntity.ok(requests);
    }

    /**
     * Sosyal Hizmetler Dairesi Personeli için Tüm Başvurular
     */
    @GetMapping("/all")
    public ResponseEntity<List<ServiceRequest>> getAllServiceRequests() {
        return ResponseEntity.ok(serviceRequestRepository.findAllByOrderByCreatedAtDesc());
    }

    /**
     * Sosyal Hizmet Başvuru Durumunu Güncelleme (Hizmet Planlandı, Tamamlandı vb.)
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<ServiceRequest> updateStatus(@PathVariable UUID id, @RequestBody Map<String, String> payload) {
        Optional<ServiceRequest> optionalRequest = serviceRequestRepository.findById(id);
        if (optionalRequest.isPresent()) {
            ServiceRequest request = optionalRequest.get();
            String newStatus = payload.get("status");
            if (newStatus != null) {
                request.setStatus(newStatus);
                request.setUpdatedAt(LocalDateTime.now());
                if ("COMPLETED".equalsIgnoreCase(newStatus)) {
                    request.setCompletedAt(LocalDateTime.now());
                }
            }
            ServiceRequest updated = serviceRequestRepository.save(request);
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }
}
