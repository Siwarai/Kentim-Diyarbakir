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
}
