package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.OfficialNotice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OfficialNoticeRepository extends JpaRepository<OfficialNotice, String> {
    List<OfficialNotice> findByStatusOrderByCreatedAtDesc(String status);
    List<OfficialNotice> findByNoticeTypeAndStatusOrderByCreatedAtDesc(String noticeType, String status);
}
