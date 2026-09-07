package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.QrVerification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QrVerificationRepository extends JpaRepository<QrVerification, Long> {
    List<QrVerification> findByTeamCode(String teamCode);
    List<QrVerification> findByReportId(String reportId);
}
