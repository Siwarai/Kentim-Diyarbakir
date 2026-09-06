package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.ReportCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReportCategoryRepository extends JpaRepository<ReportCategory, UUID> {
    Optional<ReportCategory> findByCode(String code);
}
