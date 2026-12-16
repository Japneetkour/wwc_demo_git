package com.taskflow.dto;

import com.taskflow.model.Priority;
import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;

import java.time.Instant;
import java.time.LocalDate;

public record TaskResponse(
        Long id,
        String title,
        String description,
        Priority priority,
        TaskStatus status,
        LocalDate dueDate,
        int position,
        UserResponse creator,
        UserResponse assignee,
        Long teamId,
        String teamName,
        boolean overdue,
        Instant createdAt,
        Instant updatedAt
) {
    public static TaskResponse fromEntity(Task task) {
        boolean overdue = task.getDueDate() != null
                && task.getStatus() != TaskStatus.DONE
                && task.getDueDate().isBefore(LocalDate.now());
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getPriority(),
                task.getStatus(),
                task.getDueDate(),
                task.getPosition(),
                UserResponse.fromEntity(task.getCreator()),
                UserResponse.fromEntity(task.getAssignee()),
                task.getTeam() != null ? task.getTeam().getId() : null,
                task.getTeam() != null ? task.getTeam().getName() : null,
                overdue,
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
