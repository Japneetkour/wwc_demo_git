package com.taskflow.model;

/**
 * Kanban / workflow states. The frontend board renders one column per value, in this order.
 */
public enum TaskStatus {
    TODO,
    IN_PROGRESS,
    IN_REVIEW,
    DONE
}
