package com.taskflow.service;

import com.taskflow.dto.StatusUpdateRequest;
import com.taskflow.dto.TaskRequest;
import com.taskflow.dto.TaskResponse;
import com.taskflow.exception.ResourceNotFoundException;
import com.taskflow.model.Priority;
import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;
import com.taskflow.model.Team;
import com.taskflow.model.User;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.TeamRepository;
import com.taskflow.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TeamRepository teamRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository,
                       TeamRepository teamRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> findAll(TaskStatus status, Priority priority, Long assigneeId,
                                      Long teamId, LocalDate dueFrom, LocalDate dueTo, String search) {
        Specification<Task> spec = Specification
                .where(TaskSpecifications.hasStatus(status))
                .and(TaskSpecifications.hasPriority(priority))
                .and(TaskSpecifications.hasAssignee(assigneeId))
                .and(TaskSpecifications.hasTeam(teamId))
                .and(TaskSpecifications.dueAfter(dueFrom))
                .and(TaskSpecifications.dueBefore(dueTo))
                .and(TaskSpecifications.textSearch(search));
        Sort sort = Sort.by(Sort.Order.asc("status"), Sort.Order.asc("position"), Sort.Order.desc("createdAt"));
        return taskRepository.findAll(spec, sort).stream().map(TaskResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse findById(Long id) {
        return TaskResponse.fromEntity(getEntity(id));
    }

    @Transactional
    public TaskResponse create(TaskRequest request, Long creatorId) {
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", creatorId));
        Task task = new Task();
        task.setCreator(creator);
        apply(request, task);
        return TaskResponse.fromEntity(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse update(Long id, TaskRequest request) {
        Task task = getEntity(id);
        apply(request, task);
        return TaskResponse.fromEntity(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateStatus(Long id, StatusUpdateRequest request) {
        Task task = getEntity(id);
        task.setStatus(request.status());
        if (request.position() != null) {
            task.setPosition(request.position());
        }
        return TaskResponse.fromEntity(taskRepository.save(task));
    }

    @Transactional
    public void delete(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new ResourceNotFoundException("Task", id);
        }
        taskRepository.deleteById(id);
    }

    private Task getEntity(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task", id));
    }

    /** Copies request fields onto the entity, resolving assignee/team references. */
    private void apply(TaskRequest request, Task task) {
        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setPriority(request.priority() != null ? request.priority() : Priority.MEDIUM);
        task.setStatus(request.status() != null ? request.status() : TaskStatus.TODO);
        task.setDueDate(request.dueDate());

        if (request.assigneeId() != null) {
            User assignee = userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", request.assigneeId()));
            task.setAssignee(assignee);
        } else {
            task.setAssignee(null);
        }

        if (request.teamId() != null) {
            Team team = teamRepository.findById(request.teamId())
                    .orElseThrow(() -> new ResourceNotFoundException("Team", request.teamId()));
            task.setTeam(team);
        } else {
            task.setTeam(null);
        }
    }
}
