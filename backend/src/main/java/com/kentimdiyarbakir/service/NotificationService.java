package com.kentimdiyarbakir.service;

import com.kentimdiyarbakir.model.UserNotification;
import com.kentimdiyarbakir.repository.UserNotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    @Autowired
    private UserNotificationRepository notificationRepository;

    /**
     * Send notification (SMS + Mobile Push) & save log to database
     */
    public UserNotification sendNotification(Long userId, String reportId, String noticeId, String title, String message, String channel, String notificationType) {
        UserNotification notification = new UserNotification(userId, reportId, noticeId, title, message, channel, notificationType);
        
        // Log simulated SMS & Push gateway call
        logger.info("================================================================================");
        logger.info("📲 [DİYARBAKIR BB SMS & PUSH GATEWAY HUB]");
        logger.info("   -> Target User ID: {}", userId != null ? userId : "KENT SAKİNLERİ (TÜMİ)");
        logger.info("   -> Channel: {}", channel);
        logger.info("   -> Type: {}", notificationType);
        logger.info("   -> Title: {}", title);
        logger.info("   -> Content: {}", message);
        logger.info("================================================================================");

        return notificationRepository.save(notification);
    }

    /**
     * Firebase FCM / OneSignal Cihaz Token Kaydı
     */
    public boolean registerDeviceToken(com.kentimdiyarbakir.dto.PushTokenRegistrationDTO registrationDTO) {
        logger.info("📲 [PUSH TOKEN REGISTERED] User ID: {}, Provider: {}, OS: {}, Token: {}...",
                registrationDTO.getUserId(), registrationDTO.getPlatformProvider(),
                registrationDTO.getDeviceOs(),
                registrationDTO.getDeviceToken() != null && registrationDTO.getDeviceToken().length() > 10 ?
                        registrationDTO.getDeviceToken().substring(0, 10) : "N/A");
        return true;
    }

    /**
     * Canlı Push Notification Gönderimi (FCM / OneSignal Gateway)
     */
    public boolean sendPushNotificationPayload(com.kentimdiyarbakir.dto.PushPayloadDTO payloadDTO) {
        logger.info("================================================================================");
        logger.info("🔥 [FCM / ONESIGNAL PUSH DISPATCHER]");
        logger.info("   -> Topic / Target: {}", payloadDTO.getTopic() != null ? payloadDTO.getTopic() : payloadDTO.getTargetToken());
        logger.info("   -> Title: {}", payloadDTO.getTitle());
        logger.info("   -> Body: {}", payloadDTO.getBody());
        logger.info("   -> Data Payload: {}", payloadDTO.getDataPayload());
        logger.info("================================================================================");

        sendNotification(payloadDTO.getTargetUserId(), null, null, payloadDTO.getTitle(), payloadDTO.getBody(), "PUSH_NOTIFICATION", "STATUS_UPDATE");
        return true;
    }

    /**
     * Otomatik Şikayet Durum Değişikliği Push Bildirimi Tetikleyicisi
     */
    public void notifyReportStatusChange(String reportTitle, String newStatus, Long userId) {
        String title = "🔔 Bildiriminizin Durumu Güncellendi";
        String statusTr = "İŞLEME ALINDI";
        if ("RESOLVED".equalsIgnoreCase(newStatus)) statusTr = "ÇÖZÜLDÜ ✅";
        else if ("REJECTED".equalsIgnoreCase(newStatus)) statusTr = "REDDEDİLDİ ❌";

        String body = "'" + reportTitle + "' başlıklı bildiriminiz belediye ekiplerimizce '" + statusTr + "' durumuna getirildi.";
        
        com.kentimdiyarbakir.dto.PushPayloadDTO payload = new com.kentimdiyarbakir.dto.PushPayloadDTO(
            title, body, "DEVICE-TOKEN-MOCK", userId, "STATUS_UPDATES", java.util.Map.of("status", newStatus)
        );
        sendPushNotificationPayload(payload);
    }

    public List<UserNotification> getUserNotifications(Long userId) {
        if (userId != null) {
            return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        } else {
            return notificationRepository.findAllByOrderByCreatedAtDesc();
        }
    }

    public long getUnreadCount(Long userId) {
        if (userId != null) {
            return notificationRepository.countByUserIdAndIsReadFalse(userId);
        } else {
            return notificationRepository.countByIsReadFalse();
        }
    }

    public boolean markAsRead(Long notificationId) {
        return notificationRepository.findById(notificationId).map(n -> {
            n.setRead(true);
            notificationRepository.save(n);
            return true;
        }).orElse(false);
    }

    public void markAllAsRead(Long userId) {
        List<UserNotification> notifications = getUserNotifications(userId);
        for (UserNotification n : notifications) {
            if (!n.isRead()) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        }
    }
}
