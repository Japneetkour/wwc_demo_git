import { useEffect, useState } from 'react'
import { taskApi, userApi, teamApi } from '../api/services'
import TaskModal from '../components/TaskModal'

const STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

const PRIORITY_CLASS = {
  LOW: 'pill pill-low',
  MEDIUM: 'pill pill-medium',
  HIGH: 'pill pill-high',
  URGENT: 'pill pill-urgent',
}

export default function TaskList() {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [teams, setTeams] = useState([])
  const [filters, setFilters] = useState({ status: '', priority: '', assigneeId: '', search: '' })
  const [modalTask, setModalTask] = useState(null)

  const load = () => taskApi.list(filters).then(({ data }) => setTasks(data))

  useEffect(() => {
    userApi.list().then(({ data }) => setUsers(data))
    teamApi.list().then(({ data }) => setTeams(data))
  }, [])

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  const change = (field) => (e) => setFilters({ ...filters, [field]: e.target.value })

  const saveTask = async (payload, id) => {
    if (id) await taskApi.update(id, payload)
    else await taskApi.create(payload)
    await load()
  }

  const deleteTask = async (id) => {
    await taskApi.remove(id)
    await load()
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Tasks</h1>
        <button className="btn btn-primary" onClick={() => setModalTask({})}>+ New task</button>
      </div>

      <div className="filters">
        <input
          className="filter-search"
          placeholder="Search title or description…"
          value={filters.search}
          onChange={change('search')}
        />
        <select value={filters.status} onChange={change('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select value={filters.priority} onChange={change('priority')}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={filters.assigneeId} onChange={change('assigneeId')}>
          <option value="">All assignees</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.fullName}</option>)}
        </select>
      </div>

      <table className="task-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Assignee</th>
            <th>Due</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="task-row" onClick={() => setModalTask(task)}>
              <td>
                <div className="task-row-title">{task.title}</div>
                {task.overdue && <span className="pill pill-overdue">Overdue</span>}
              </td>
              <td><span className="status-chip">{task.status.replace('_', ' ')}</span></td>
              <td><span className={PRIORITY_CLASS[task.priority]}>{task.priority}</span></td>
              <td>{task.assignee ? task.assignee.fullName : <span className="muted">Unassigned</span>}</td>
              <td>{task.dueDate || <span className="muted">—</span>}</td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr><td colSpan={5} className="muted center">No tasks match your filters.</td></tr>
          )}
        </tbody>
      </table>

      {modalTask !== null && (
        <TaskModal
          task={modalTask.id ? modalTask : null}
          users={users}
          teams={teams}
          onClose={() => setModalTask(null)}
          onSave={saveTask}
          onDelete={deleteTask}
        />
      )}
    </div>
  )
}
