package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.PollVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PollVoteRepository extends JpaRepository<PollVote, Long> {
    Optional<PollVote> findByPollIdAndUserId(Long pollId, String userId);
    long countByPollIdAndVoteChoice(Long pollId, String voteChoice);
}
