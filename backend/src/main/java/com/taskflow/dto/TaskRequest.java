package com.taskflow.dto;

import com.taskflow.model.Priority;
import com.taskflow.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Used for both create and update. priority/status fall back to sensible defaults when null.
 */
public record TaskRequest(
        @NotBlank @Size(max = 150) String title,
        @Size(max = 2000) String description,
        Priority priority,
        TaskStatus status,
        LocalDate dueDate,
        Long assigneeId,
        Long teamId
) {
}
