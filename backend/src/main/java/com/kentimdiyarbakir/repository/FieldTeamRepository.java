package com.kentimdiyarbakir.repository;

import com.kentimdiyarbakir.model.FieldTeam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FieldTeamRepository extends JpaRepository<FieldTeam, Long> {
    Optional<FieldTeam> findByTeamCode(String teamCode);
    List<FieldTeam> findByDepartmentCode(String departmentCode);
    List<FieldTeam> findByStatus(String status);
}
