package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.FieldTeam;
import com.kentimdiyarbakir.model.QrVerification;
import com.kentimdiyarbakir.service.FieldTeamService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/field-teams")
@CrossOrigin(origins = "*")
public class FieldTeamController {

    private final FieldTeamService fieldTeamService;
    private final com.kentimdiyarbakir.repository.ReportRepository reportRepository;

    public FieldTeamController(FieldTeamService fieldTeamService, com.kentimdiyarbakir.repository.ReportRepository reportRepository) {
        this.fieldTeamService = fieldTeamService;
        this.reportRepository = reportRepository;
    }

    @GetMapping
    public ResponseEntity<List<FieldTeam>> getAllTeams() {
        return ResponseEntity.ok(fieldTeamService.getAllFieldTeams());
    }

    @GetMapping("/{teamCode}")
    public ResponseEntity<FieldTeam> getTeamByCode(@PathVariable String teamCode) {
        return fieldTeamService.getTeamByCode(teamCode)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{teamCode}/tasks")
    public ResponseEntity<List<com.kentimdiyarbakir.dto.FieldTeamTaskDTO>> getAssignedTasks(@PathVariable String teamCode) {
        List<com.kentimdiyarbakir.dto.FieldTeamTaskDTO> tasks = fieldTeamService.getAssignedTasksForTeam(teamCode, reportRepository);
        return ResponseEntity.ok(tasks);
    }

    @PostMapping("/{teamCode}/resolve-task")
    public ResponseEntity<com.kentimdiyarbakir.model.Report> resolveTask(
            @PathVariable String teamCode,
            @RequestBody com.kentimdiyarbakir.dto.ResolutionProofDTO proofDTO) {
        
        proofDTO.setTeamCode(teamCode);
        com.kentimdiyarbakir.model.Report resolvedReport = fieldTeamService.submitResolutionProof(proofDTO, reportRepository);
        return ResponseEntity.ok(resolvedReport);
    }

    @PostMapping("/{teamCode}/qr-verify")
    public ResponseEntity<QrVerification> verifyQrCode(
            @PathVariable String teamCode,
            @RequestBody Map<String, Object> payload) {
        
        String reportId = (String) payload.getOrDefault("reportId", "REP-UNKNOWN");
        String citizenId = (String) payload.getOrDefault("citizenId", "CITIZEN-ANON");
        Double lat = payload.containsKey("lat") ? Double.parseDouble(payload.get("lat").toString()) : 37.9150;
        Double lng = payload.containsKey("lng") ? Double.parseDouble(payload.get("lng").toString()) : 40.2100;

        QrVerification verification = fieldTeamService.verifyQrCode(teamCode, reportId, citizenId, lat, lng);
        return ResponseEntity.ok(verification);
    }

    @PostMapping("/{teamCode}/ping")
    public ResponseEntity<FieldTeam> updateLocation(
            @PathVariable String teamCode,
            @RequestBody Map<String, Object> payload) {
        
        Double lat = Double.parseDouble(payload.get("lat").toString());
        Double lng = Double.parseDouble(payload.get("lng").toString());
        String status = (String) payload.getOrDefault("status", "ON_ROUTE");

        FieldTeam updated = fieldTeamService.updateLocation(teamCode, lat, lng, status);
        return ResponseEntity.ok(updated);
    }
}
