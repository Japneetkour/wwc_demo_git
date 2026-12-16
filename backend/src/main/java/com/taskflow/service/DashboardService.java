package com.taskflow.service;

import com.taskflow.dto.DashboardSummary;
import com.taskflow.model.Priority;
import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;
import com.taskflow.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final TaskRepository taskRepository;

    public DashboardService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummary summary(Long currentUserId) {
        List<Task> tasks = taskRepository.findAll();
        LocalDate today = LocalDate.now();

        Map<TaskStatus, Long> byStatus = new EnumMap<>(TaskStatus.class);
        for (TaskStatus status : TaskStatus.values()) {
            byStatus.put(status, 0L);
        }
        Map<Priority, Long> byPriority = new EnumMap<>(Priority.class);
        for (Priority priority : Priority.values()) {
            byPriority.put(priority, 0L);
        }

        long overdue = 0;
        long assignedToMe = 0;
        for (Task task : tasks) {
            byStatus.merge(task.getStatus(), 1L, Long::sum);
            byPriority.merge(task.getPriority(), 1L, Long::sum);
            if (task.getDueDate() != null && task.getStatus() != TaskStatus.DONE
                    && task.getDueDate().isBefore(today)) {
                overdue++;
            }
            if (task.getAssignee() != null && task.getAssignee().getId().equals(currentUserId)) {
                assignedToMe++;
            }
        }

        return new DashboardSummary(tasks.size(), overdue, assignedToMe, byStatus, byPriority);
    }
}
