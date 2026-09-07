package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.UserNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserNotificationRepository extends JpaRepository<UserNotification, Long> {
    List<UserNotification> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<UserNotification> findAllByOrderByCreatedAtDesc();
    long countByUserIdAndIsReadFalse(Long userId);
    long countByIsReadFalse();
}
