package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.ReportComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportCommentRepository extends JpaRepository<ReportComment, String> {
    List<ReportComment> findByReportIdAndStatusOrderByCreatedAtAsc(String reportId, String status);
}
