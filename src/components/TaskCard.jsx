const PRIORITY_CLASS = {
  LOW: 'pill pill-low',
  MEDIUM: 'pill pill-medium',
  HIGH: 'pill pill-high',
  URGENT: 'pill pill-urgent',
}

function formatDate(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function TaskCard({ task, onClick, draggable, onDragStart }) {
  const initials = task.assignee
    ? (task.assignee.fullName || task.assignee.username)
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : null

  return (
    <div
      className="task-card"
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
    >
      <div className="task-card-top">
        <span className={PRIORITY_CLASS[task.priority]}>{task.priority}</span>
        {task.overdue && <span className="pill pill-overdue">Overdue</span>}
      </div>
      <div className="task-title">{task.title}</div>
      <div className="task-card-bottom">
        {task.dueDate && <span className="due">{formatDate(task.dueDate)}</span>}
        {initials ? (
          <span className="avatar avatar-sm" title={task.assignee.fullName}>{initials}</span>
        ) : (
          <span className="avatar avatar-sm avatar-empty" title="Unassigned">—</span>
        )}
      </div>
    </div>
  )
}
