package com.kentimdiyarbakir.service;

import com.kentimdiyarbakir.model.FieldTeam;
import com.kentimdiyarbakir.model.QrVerification;
import com.kentimdiyarbakir.repository.FieldTeamRepository;
import com.kentimdiyarbakir.repository.QrVerificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class FieldTeamService {

    private final FieldTeamRepository fieldTeamRepository;
    private final QrVerificationRepository qrVerificationRepository;

    public FieldTeamService(FieldTeamRepository fieldTeamRepository, QrVerificationRepository qrVerificationRepository) {
        this.fieldTeamRepository = fieldTeamRepository;
        this.qrVerificationRepository = qrVerificationRepository;
    }

    public List<FieldTeam> getAllFieldTeams() {
        return fieldTeamRepository.findAll();
    }

    public Optional<FieldTeam> getTeamByCode(String teamCode) {
        return fieldTeamRepository.findByTeamCode(teamCode);
    }

    @Transactional
    public QrVerification verifyQrCode(String teamCode, String reportId, String citizenId, Double userLat, Double userLng) {
        Optional<FieldTeam> teamOpt = fieldTeamRepository.findByTeamCode(teamCode);
        
        String verificationStatus = "VERIFIED_ON_SITE";
        if (teamOpt.isPresent()) {
            FieldTeam team = teamOpt.get();
            team.setStatus("ON_SITE");
            fieldTeamRepository.save(team);
        } else {
            verificationStatus = "INVALID_TEAM_CODE";
        }

        QrVerification verification = new QrVerification(
                teamCode,
                reportId,
                citizenId,
                userLat != null ? userLat : 37.9150,
                userLng != null ? userLng : 40.2100,
                verificationStatus
        );

        return qrVerificationRepository.save(verification);
    }

    @Transactional
    public FieldTeam updateLocation(String teamCode, Double lat, Double lng, String status) {
        FieldTeam team = fieldTeamRepository.findByTeamCode(teamCode)
                .orElseThrow(() -> new IllegalArgumentException("Field team not found: " + teamCode));
        
        team.setCurrentLatitude(lat);
        team.setCurrentLongitude(lng);
        if (status != null && !status.isEmpty()) {
            team.setStatus(status);
        }
        team.setLastPingTime(LocalDateTime.now());
        return fieldTeamRepository.save(team);
    }

    /**
     * Saha ekibine atanmış iş listesini çekme
     */
    public List<com.kentimdiyarbakir.dto.FieldTeamTaskDTO> getAssignedTasksForTeam(String teamCode, com.kentimdiyarbakir.repository.ReportRepository reportRepository) {
        List<com.kentimdiyarbakir.model.Report> reports = reportRepository.findAll();
        List<com.kentimdiyarbakir.dto.FieldTeamTaskDTO> tasks = new java.util.ArrayList<>();

        for (com.kentimdiyarbakir.model.Report r : reports) {
            if (r.getAssignedTeamCode() != null && r.getAssignedTeamCode().equalsIgnoreCase(teamCode)) {
                tasks.add(new com.kentimdiyarbakir.dto.FieldTeamTaskDTO(
                    r.getId(), r.getTitle(), r.getDescription(), r.getCategoryName(),
                    r.getPriority(), r.getStatus(), r.getLatitude(), r.getLongitude(),
                    r.getAddressText(), r.getDepartmentName(), r.getAssignedTeamCode(),
                    r.getCreatedAt(), r.getProofImageUrl(), r.getResolutionNotes()
                ));
            }
        }
        return tasks;
    }

    /**
     * Saha ekibinin çözüldü kanıt fotoğrafı yükleyip işi tamamlaması
     */
    @Transactional
    public com.kentimdiyarbakir.model.Report submitResolutionProof(com.kentimdiyarbakir.dto.ResolutionProofDTO proofDTO, com.kentimdiyarbakir.repository.ReportRepository reportRepository) {
        com.kentimdiyarbakir.model.Report report = reportRepository.findById(proofDTO.getReportId())
                .orElseThrow(() -> new IllegalArgumentException("Report not found: " + proofDTO.getReportId()));

        report.setProofImageUrl(proofDTO.getProofImageUrl());
        report.setResolutionNotes(proofDTO.getResolutionNotes());
        report.setStatus("RESOLVED");
        report.setResolvedAt(LocalDateTime.now());
        if (proofDTO.getCompletedLat() != null && proofDTO.getCompletedLng() != null) {
            updateLocation(proofDTO.getTeamCode(), proofDTO.getCompletedLat(), proofDTO.getCompletedLng(), "AVAILABLE");
        }

        return reportRepository.save(report);
    }
}
