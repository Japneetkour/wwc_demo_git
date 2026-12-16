package com.taskflow.dto;

import com.taskflow.model.Priority;
import com.taskflow.model.TaskStatus;

import java.util.Map;

/** Aggregated counts for the dashboard summary view. */
public record DashboardSummary(
        long totalTasks,
        long overdueTasks,
        long assignedToMe,
        Map<TaskStatus, Long> byStatus,
        Map<Priority, Long> byPriority
) {
}
