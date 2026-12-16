package com.taskflow.dto;

import com.taskflow.model.Team;

import java.util.List;

public record TeamResponse(
        Long id,
        String name,
        String description,
        UserResponse owner,
        List<UserResponse> members
) {
    public static TeamResponse fromEntity(Team team) {
        return new TeamResponse(
                team.getId(),
                team.getName(),
                team.getDescription(),
                UserResponse.fromEntity(team.getOwner()),
                team.getMembers().stream().map(UserResponse::fromEntity).toList()
        );
    }
}
