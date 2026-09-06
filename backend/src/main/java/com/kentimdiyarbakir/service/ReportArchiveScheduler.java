package com.kentimdiyarbakir.service;

import com.kentimdiyarbakir.model.Report;
import com.kentimdiyarbakir.model.ReportArchiveLog;
import com.kentimdiyarbakir.repository.ReportArchiveLogRepository;
import com.kentimdiyarbakir.repository.ReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class ReportArchiveScheduler {

    @Autowired
    private ReportRepository reportRepository;

    @Autowired
    private ReportArchiveLogRepository archiveLogRepository;

    /**
     * Her saat başı çalışarak süresi (5 gün) dolan bildirimleri otomatik arşive aktarır
     */
    @Scheduled(cron = "0 0 * * * *")
    public int processAutoArchive() {
        LocalDateTime now = LocalDateTime.now();
        List<String> finishedStatuses = Arrays.asList("EXPIRED", "ARCHIVED");
        List<Report> allReports = reportRepository.findAll();

        int archivedCount = 0;
        for (Report r : allReports) {
            if (!finishedStatuses.contains(r.getStatus())) {
                boolean isExpired = (r.getExpiresAt() != null && r.getExpiresAt().isBefore(now))
                        || (r.getCreatedAt() != null && r.getCreatedAt().plusDays(5).isBefore(now));

                if (isExpired) {
                    r.setStatus("EXPIRED");
                    r.setArchivedAt(now);
                    reportRepository.save(r);

                    ReportArchiveLog log = new ReportArchiveLog();
                    log.setReportId(r.getId());
                    log.setUserId(r.getUserId());
                    log.setReportTitle(r.getTitle());
                    log.setArchiveReason("5 günlük yasal işlem süresi içerisinde müdahale edilmediği için sistem tarafından otomatik olarak haritadan kaldırılmış ve arşive aktarılmıştır.");
                    log.setArchivedAt(now);
                    archiveLogRepository.save(log);

                    archivedCount++;
                }
            }
        }

        if (archivedCount > 0) {
            System.out.println(">>> KENTİM DİYARBAKIR SİSTEM UYARISI: " + archivedCount + " adet bildirim 5 günlük süre aşımı nedeniyle otomatik arşive aktarıldı.");
        }

        return archivedCount;
    }
}
