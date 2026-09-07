package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.CityPoll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CityPollRepository extends JpaRepository<CityPoll, Long> {
    List<CityPoll> findByStatusOrderByCreatedAtDesc(String status);
    List<CityPoll> findAllByOrderByCreatedAtDesc();
}
