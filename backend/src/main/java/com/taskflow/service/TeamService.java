package com.taskflow.service;

import com.taskflow.dto.TeamRequest;
import com.taskflow.dto.TeamResponse;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.model.Team;
import com.taskflow.model.User;
import com.taskflow.repository.TeamRepository;
import com.taskflow.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public TeamService(TeamRepository teamRepository, UserRepository userRepository) {
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> findAll() {
        return teamRepository.findAll().stream().map(TeamResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public TeamResponse findById(Long id) {
        return TeamResponse.fromEntity(getEntity(id));
    }

    @Transactional
    public TeamResponse create(TeamRequest request, Long ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", ownerId));
        Team team = new Team(request.name(), request.description(), owner);
        team.setMembers(resolveMembers(request, owner));
        return TeamResponse.fromEntity(teamRepository.save(team));
    }

    @Transactional
    public TeamResponse update(Long id, TeamRequest request) {
        Team team = getEntity(id);
        team.setName(request.name());
        team.setDescription(request.description());
        team.setMembers(resolveMembers(request, team.getOwner()));
        return TeamResponse.fromEntity(teamRepository.save(team));
    }

    @Transactional
    public void delete(Long id) {
        if (!teamRepository.existsById(id)) {
            throw new ResourceNotFoundException("Team", id);
        }
        teamRepository.deleteById(id);
    }

    private Set<User> resolveMembers(TeamRequest request, User owner) {
        Set<User> members = new HashSet<>();
        members.add(owner); // owner is always a member
        if (request.memberIds() != null) {
            for (Long memberId : request.memberIds()) {
                members.add(userRepository.findById(memberId)
                        .orElseThrow(() -> new ResourceNotFoundException("User", memberId)));
            }
        }
        return members;
    }

    private Team getEntity(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Team", id));
    }
}
