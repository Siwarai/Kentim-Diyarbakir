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

@RestController
@RequestMapping("/api/polls")
@CrossOrigin(origins = "*")
public class CityPollController {

    @Autowired
    private CityPollRepository pollRepository;

    @Autowired
    private PollVoteRepository voteRepository;

    /**
     * Tüm Aktif Şehir Anketlerini ve Bütçe Projelerini Getirir
     */
    @GetMapping
    public ResponseEntity<List<CityPoll>> getActivePolls() {
        List<CityPoll> polls = pollRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(polls);
    }

    /**
     * Yeni Şehir Anketi / Katılımcı Bütçe Projesi Yayınlama (Belediye Admin)
     */
    @PostMapping
    public ResponseEntity<CityPoll> createPoll(@RequestBody CityPoll poll) {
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
