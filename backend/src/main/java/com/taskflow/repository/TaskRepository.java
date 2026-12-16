package com.taskflow.repository;

import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

/**
 * JpaSpecificationExecutor enables the dynamic, composable filters used by the task list
 * (status / priority / assignee / due-date range / text search) without hand-writing queries.
 */
public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {

    List<Task> findByStatus(TaskStatus status);

    long countByStatus(TaskStatus status);

    long countByAssigneeId(Long assigneeId);
}
