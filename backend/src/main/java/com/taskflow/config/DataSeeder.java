package com.taskflow.config;

import com.taskflow.model.*;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.TeamRepository;
import com.taskflow.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Set;

/**
 * Seeds demo data for the in-memory H2 profile so the board has content on first run.
 * Credentials: admin/password123 (ADMIN), riya/password123 (MEMBER).
 */
@Component
@Profile("h2")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final TaskRepository taskRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, TeamRepository teamRepository,
                      TaskRepository taskRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.teamRepository = teamRepository;
        this.taskRepository = taskRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        User admin = userRepository.save(new User("admin", "admin@taskflow.dev",
                passwordEncoder.encode("password123"), "Admin User", Role.ADMIN));
        User riya = userRepository.save(new User("riya", "riya@taskflow.dev",
                passwordEncoder.encode("password123"), "Riya Sharma", Role.MEMBER));
        User dev = userRepository.save(new User("dev", "dev@taskflow.dev",
                passwordEncoder.encode("password123"), "Dev Kapoor", Role.MEMBER));

        Team team = new Team("Core Platform", "Backend & API squad", admin);
        team.setMembers(Set.of(admin, riya, dev));
        team = teamRepository.save(team);

        seedTask("Design REST API contract", "Define endpoints, DTOs and status codes.",
                Priority.HIGH, TaskStatus.DONE, LocalDate.now().minusDays(2), admin, riya, team, 0);
        seedTask("Implement JWT authentication", "Token provider, filter, and security config.",
                Priority.URGENT, TaskStatus.IN_PROGRESS, LocalDate.now().plusDays(1), admin, dev, team, 0);
        seedTask("Build Kanban board UI", "Drag-and-drop columns with optimistic updates.",
                Priority.MEDIUM, TaskStatus.IN_PROGRESS, LocalDate.now().plusDays(3), riya, riya, team, 1);
        seedTask("Add task filters", "Status, priority, assignee and text search.",
                Priority.MEDIUM, TaskStatus.TODO, LocalDate.now().plusDays(5), admin, dev, team, 0);
        seedTask("Write dashboard summary", "Aggregate counts by status and priority.",
                Priority.LOW, TaskStatus.TODO, LocalDate.now().plusDays(7), riya, null, team, 1);
        seedTask("Review pull request #42", "Code review for the security layer.",
                Priority.HIGH, TaskStatus.IN_REVIEW, LocalDate.now().minusDays(1), dev, admin, team, 0);
    }

    private void seedTask(String title, String desc, Priority priority, TaskStatus status,
                          LocalDate due, User creator, User assignee, Team team, int position) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(desc);
        task.setPriority(priority);
        task.setStatus(status);
        task.setDueDate(due);
        task.setCreator(creator);
        task.setAssignee(assignee);
        task.setTeam(team);
        task.setPosition(position);
        taskRepository.save(task);
    }
}
