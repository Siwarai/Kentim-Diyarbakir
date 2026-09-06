package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.ReportArchiveLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportArchiveLogRepository extends JpaRepository<ReportArchiveLog, String> {
    List<ReportArchiveLog> findByUserIdOrderByArchivedAtDesc(String userId);
    List<ReportArchiveLog> findAllByOrderByArchivedAtDesc();
}
