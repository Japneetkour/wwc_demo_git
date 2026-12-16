package com.taskflow.dto;

import com.taskflow.model.TaskStatus;
import jakarta.validation.constraints.NotNull;

/** Board moves: change a task's column and optionally its position within it. */
public record StatusUpdateRequest(
        @NotNull TaskStatus status,
        Integer position
) {
}
