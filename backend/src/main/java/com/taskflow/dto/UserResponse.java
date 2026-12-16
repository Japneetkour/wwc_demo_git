package com.taskflow.dto;

import com.taskflow.model.Role;
import com.taskflow.model.User;

public record UserResponse(
        Long id,
        String username,
        String email,
        String fullName,
        Role role
) {
    public static UserResponse fromEntity(User user) {
        if (user == null) {
            return null;
        }
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(),
                user.getFullName(), user.getRole());
    }
}
