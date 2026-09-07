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
