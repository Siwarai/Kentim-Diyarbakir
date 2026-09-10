package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.model.CityPoll;
import com.kentimdiyarbakir.model.PollVote;
import com.kentimdiyarbakir.repository.CityPollRepository;
import com.kentimdiyarbakir.repository.PollVoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.kentimdiyarbakir.model.UserNotification;
import com.kentimdiyarbakir.repository.UserNotificationRepository;

@RestController
@RequestMapping("/api/polls")
@CrossOrigin(origins = "*")
public class CityPollController {

    @Autowired
    private CityPollRepository pollRepository;

    @Autowired
    private PollVoteRepository voteRepository;

    @Autowired
    private UserNotificationRepository notificationRepository;

    /**
     * Tüm Aktif Şehir Anketlerini ve Bütçe Projelerini Getirir
     */
    @GetMapping
    public ResponseEntity<List<CityPoll>> getActivePolls() {
        List<CityPoll> polls = pollRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(polls);
    }

    /**
     * Yeni Şehir Anketi / Katılımcı Bütçe Projesi Yayınlama (Yalnızca Belediye Yöneticisi / MANAGER)
     */
    @PostMapping
    public ResponseEntity<?> createPoll(@RequestBody CityPoll poll, @RequestParam(required = false) String role) {
        String effectiveRole = (role != null && !role.isEmpty()) ? role : poll.getCreatedByRole();
        if (effectiveRole == null) {
            effectiveRole = "MANAGER";
        }
        
        // Sadece Yönetici (MANAGER veya YONETICI) anket açabilir. Admin tek başına açamaz.
        if ("ADMIN".equalsIgnoreCase(effectiveRole)) {
            return ResponseEntity.status(403).body(Map.of(
                "error", "Anket açma yetkisi yalnızca Belediye Yöneticisine (Yönetici / MANAGER) aittir. Sistem Yöneticisi (Admin) anket oluşturamaz."
            ));
        }

        poll.setCreatedByRole("MANAGER");
        if (poll.getCreatedAt() == null) {
            poll.setCreatedAt(LocalDateTime.now());
        }
        if (poll.getEndsAt() == null) {
            poll.setEndsAt(LocalDateTime.now().plusDays(30));
        }
        if (poll.getStatus() == null) {
            poll.setStatus("ACTIVE");
        }

        CityPoll saved = pollRepository.save(poll);

        // Tüm vatandaşlara anket bildirimi yayını (Broadcast notification)
        try {
            UserNotification broadcastNotif = new UserNotification(
                null,
                null,
                String.valueOf(saved.getId()),
                "🏛️ Yeni Belediye Anketi: " + saved.getTitle(),
                "Yönetici tarafından yeni bir kamuoyu anketi başlatıldı: \"" + saved.getTitle() + "\". Görüşünüzü bildirmek için ankete katılın!",
                "PUSH",
                "CITY_POLL"
            );
            notificationRepository.save(broadcastNotif);
        } catch (Exception e) {
            System.err.println("Broadcast notification error: " + e.getMessage());
        }

        return ResponseEntity.ok(saved);
    }

    /**
     * Vatandaş Şehir Projesine Oy Verir ("Evet / Destekliyorum" veya "Hayır")
     */
    @PostMapping("/{id}/vote")
    public ResponseEntity<Map<String, Object>> votePoll(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<CityPoll> optionalPoll = pollRepository.findById(id);
        if (!optionalPoll.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        CityPoll poll = optionalPoll.get();
        String userId = payload.getOrDefault("userId", "vatandas-demo-user");
        String choice = payload.getOrDefault("choice", "YES").toUpperCase();

        // Check if user already voted
        Optional<PollVote> existingVote = voteRepository.findByPollIdAndUserId(id, userId);
        if (existingVote.isPresent()) {
            PollVote vote = existingVote.get();
            if (!vote.getVoteChoice().equalsIgnoreCase(choice)) {
                // Change vote choice
                if ("YES".equalsIgnoreCase(choice)) {
                    poll.setYesCount(poll.getYesCount() + 1);
                    poll.setNoCount(Math.max(0, poll.getNoCount() - 1));
                } else {
                    poll.setNoCount(poll.getNoCount() + 1);
                    poll.setYesCount(Math.max(0, poll.getYesCount() - 1));
                }
                vote.setVoteChoice(choice);
                voteRepository.save(vote);
            }
        } else {
            // New Vote
            PollVote newVote = new PollVote(id, userId, choice);
            voteRepository.save(newVote);

            if ("YES".equalsIgnoreCase(choice)) {
                poll.setYesCount(poll.getYesCount() + 1);
            } else {
                poll.setNoCount(poll.getNoCount() + 1);
            }
        }

        CityPoll updatedPoll = pollRepository.save(poll);

        long totalVotes = updatedPoll.getYesCount() + updatedPoll.getNoCount();
        int yesPercentage = totalVotes > 0 ? Math.round((float) updatedPoll.getYesCount() / totalVotes * 100) : 0;

        return ResponseEntity.ok(Map.of(
            "success", true,
            "poll", updatedPoll,
            "userVote", choice,
            "yesPercentage", yesPercentage,
            "totalVotes", totalVotes
        ));
    }

    /**
     * Kullanıcının Anketteki Mevcut Oyunu Kontrol Etme
     */
    @GetMapping("/{id}/my-vote")
    public ResponseEntity<Map<String, Object>> getUserVote(@PathVariable Long id, @RequestParam String userId) {
        Optional<PollVote> vote = voteRepository.findByPollIdAndUserId(id, userId);
        if (vote.isPresent()) {
            return ResponseEntity.ok(Map.of("hasVoted", true, "choice", vote.get().getVoteChoice()));
        } else {
            return ResponseEntity.ok(Map.of("hasVoted", false));
        }
    }
}
