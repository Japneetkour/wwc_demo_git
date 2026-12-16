import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']
const STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']

const EMPTY = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  status: 'TODO',
  dueDate: '',
  assigneeId: '',
  teamId: '',
}

function toForm(task) {
  if (!task) return EMPTY
  return {
    title: task.title || '',
    description: task.description || '',
    priority: task.priority || 'MEDIUM',
    status: task.status || 'TODO',
    dueDate: task.dueDate || '',
    assigneeId: task.assignee ? String(task.assignee.id) : '',
    teamId: task.teamId ? String(task.teamId) : '',
  }
}

/**
 * Edit modal used for both create (task=null) and edit. Calls onSave(payload, id)
 * and onDelete(id). users/teams power the dropdowns.
 */
export default function TaskModal({ task, users, teams, onClose, onSave, onDelete }) {
  const { user } = useAuth()
  const [form, setForm] = useState(toForm(task))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isEdit = Boolean(task?.id)

  useEffect(() => {
    setForm(toForm(task))
  }, [task])

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        priority: form.priority,
        status: form.status,
        dueDate: form.dueDate || null,
        assigneeId: form.assigneeId ? Number(form.assigneeId) : null,
        teamId: form.teamId ? Number(form.teamId) : null,
      }
      await onSave(payload, task?.id)
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the task.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!window.confirm('Delete this task?')) return
    setError('')
    try {
      await onDelete(task.id)
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the task.')
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEdit ? 'Edit task' : 'New task'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form className="modal-body" onSubmit={submit}>
          {error && <div className="alert">{error}</div>}

          <label className="field">
            <span>Title</span>
            <input value={form.title} onChange={change('title')} required maxLength={150} autoFocus />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea value={form.description} onChange={change('description')} rows={3} maxLength={2000} />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Priority</span>
              <select value={form.priority} onChange={change('priority')}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={change('status')}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Due date</span>
              <input type="date" value={form.dueDate} onChange={change('dueDate')} />
            </label>
            <label className="field">
              <span>Assignee</span>
              <select value={form.assigneeId} onChange={change('assigneeId')}>
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.fullName}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span>Team</span>
            <select value={form.teamId} onChange={change('teamId')}>
              <option value="">None</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>

          <div className="modal-footer">
            {isEdit && user?.role === 'ADMIN' && (
              <button type="button" className="btn btn-danger" onClick={remove}>Delete</button>
            )}
            <div className="spacer" />
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
