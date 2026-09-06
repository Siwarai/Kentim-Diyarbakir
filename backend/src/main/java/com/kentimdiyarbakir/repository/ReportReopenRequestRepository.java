package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.ReportReopenRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReportReopenRequestRepository extends JpaRepository<ReportReopenRequest, UUID> {
    List<ReportReopenRequest> findByReportIdOrderByCreatedAtDesc(UUID reportId);
}
