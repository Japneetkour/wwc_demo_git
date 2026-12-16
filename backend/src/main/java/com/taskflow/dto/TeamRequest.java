package com.taskflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record TeamRequest(
        @NotBlank @Size(max = 100) String name,
        @Size(max = 255) String description,
        Set<Long> memberIds
) {
}
