package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.UserNotification;
import com.kentimdiyarbakir.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<UserNotification>> getNotifications(@RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(notificationService.getUserNotifications(userId));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Object>> getUnreadCount(@RequestParam(required = false) Long userId) {
        long count = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(Map.of("unreadCount", count));
    }

    @PostMapping("/{id}/read")
    public ResponseEntity<Map<String, Object>> markAsRead(@PathVariable Long id) {
        boolean updated = notificationService.markAsRead(id);
        return ResponseEntity.ok(Map.of("success", updated));
    }

    @PostMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsRead(@RequestParam(required = false) Long userId) {
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/send-test")
    public ResponseEntity<UserNotification> sendTestNotification(@RequestBody Map<String, Object> body) {
        Long userId = body.containsKey("userId") && body.get("userId") != null ? Long.valueOf(body.get("userId").toString()) : 1L;
        String title = body.getOrDefault("title", "📲 [DİSKİ SMS] Test Su Kesintisi Uyarısı").toString();
        String message = body.getOrDefault("message", "Kayapınar bölgesindeki bakım çalışması sebebiyle su kesintisi planlanmıştır.").toString();
        String channel = body.getOrDefault("channel", "SMS").toString();
        String type = body.getOrDefault("type", "OFFICIAL_NOTICE").toString();

        UserNotification notif = notificationService.sendNotification(userId, null, null, title, message, channel, type);
        return ResponseEntity.ok(notif);
    }

    @PostMapping("/register-token")
    public ResponseEntity<Map<String, Object>> registerToken(@RequestBody com.kentimdiyarbakir.dto.PushTokenRegistrationDTO registrationDTO) {
        boolean success = notificationService.registerDeviceToken(registrationDTO);
        return ResponseEntity.ok(Map.of("success", success, "message", "Cihaz Push Notification token'ı başarıyla kaydedildi."));
    }

    @PostMapping("/send-push")
    public ResponseEntity<Map<String, Object>> sendPushPayload(@RequestBody com.kentimdiyarbakir.dto.PushPayloadDTO payloadDTO) {
        boolean dispatched = notificationService.sendPushNotificationPayload(payloadDTO);
        return ResponseEntity.ok(Map.of("success", dispatched, "message", "FCM / OneSignal Push bildirimi başarıyla iletildi."));
    }
}
