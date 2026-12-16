import { useEffect, useState } from 'react'
import { taskApi, userApi, teamApi } from '../api/services'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'

const COLUMNS = [
  { key: 'TODO', label: 'To Do' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'IN_REVIEW', label: 'In Review' },
  { key: 'DONE', label: 'Done' },
]

export default function Board() {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [teams, setTeams] = useState([])
  const [modalTask, setModalTask] = useState(null) // task object, {} for new, null = closed
  const [dragId, setDragId] = useState(null)

  const load = () => taskApi.list().then(({ data }) => setTasks(data))

  useEffect(() => {
    load()
    userApi.list().then(({ data }) => setUsers(data))
    teamApi.list().then(({ data }) => setTeams(data))
  }, [])

  const onDrop = async (status) => {
    const id = dragId
    setDragId(null)
    if (id == null) return
    const task = tasks.find((t) => t.id === id)
    if (!task || task.status === status) return
    // Optimistic update, then persist.
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
    try {
      await taskApi.updateStatus(id, status, null)
    } catch {
      load() // revert by reloading on failure
    }
  }

  const saveTask = async (payload, id) => {
    if (id) {
      await taskApi.update(id, payload)
    } else {
      await taskApi.create(payload)
    }
    await load()
  }

  const deleteTask = async (id) => {
    await taskApi.remove(id)
    await load()
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Board</h1>
        <button className="btn btn-primary" onClick={() => setModalTask({})}>+ New task</button>
      </div>

      <div className="board">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key)
          return (
            <div
              key={col.key}
              className="board-column"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(col.key)}
            >
              <div className="column-header">
                <span>{col.label}</span>
                <span className="column-count">{colTasks.length}</span>
              </div>
              <div className="column-body">
                {colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    draggable
                    onDragStart={() => setDragId(task.id)}
                    onClick={() => setModalTask(task)}
                  />
                ))}
                {colTasks.length === 0 && <div className="column-empty">No tasks</div>}
              </div>
            </div>
          )
        })}
      </div>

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
