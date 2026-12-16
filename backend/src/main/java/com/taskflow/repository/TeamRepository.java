package com.taskflow.repository;

import com.taskflow.model.Team;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TeamRepository extends JpaRepository<Team, Long> {

    List<Team> findByOwnerId(Long ownerId);

    List<Team> findByMembersId(Long userId);
}
