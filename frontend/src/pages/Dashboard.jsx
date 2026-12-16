import { useEffect, useState } from 'react'
import { dashboardApi } from '../api/services'

const STATUS_LABELS = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Done',
}

const PRIORITY_ORDER = ['URGENT', 'HIGH', 'MEDIUM', 'LOW']

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardApi
      .summary()
      .then(({ data }) => setSummary(data))
      .catch(() => setError('Could not load dashboard.'))
  }, [])

  if (error) return <div className="alert">{error}</div>
  if (!summary) return <div className="muted">Loading…</div>

  const maxStatus = Math.max(1, ...Object.values(summary.byStatus))

  return (
    <div className="page">
      <h1 className="page-title">Dashboard</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{summary.totalTasks}</div>
          <div className="stat-label">Total tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{summary.byStatus.IN_PROGRESS ?? 0}</div>
          <div className="stat-label">In progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-value accent-danger">{summary.overdueTasks}</div>
          <div className="stat-label">Overdue</div>
        </div>
        <div className="stat-card">
          <div className="stat-value accent-primary">{summary.assignedToMe}</div>
          <div className="stat-label">Assigned to me</div>
        </div>
      </div>

      <div className="panel-grid">
        <section className="panel">
          <h2 className="panel-title">Tasks by status</h2>
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <div key={key} className="bar-row">
              <span className="bar-label">{label}</span>
              <div className="bar-track">
                <div
                  className={`bar-fill status-${key.toLowerCase()}`}
                  style={{ width: `${((summary.byStatus[key] ?? 0) / maxStatus) * 100}%` }}
                />
              </div>
              <span className="bar-count">{summary.byStatus[key] ?? 0}</span>
            </div>
          ))}
        </section>

        <section className="panel">
          <h2 className="panel-title">Tasks by priority</h2>
          {PRIORITY_ORDER.map((key) => (
            <div key={key} className="bar-row">
              <span className="bar-label">{key}</span>
              <div className="bar-track">
                <div
                  className={`bar-fill priority-${key.toLowerCase()}`}
                  style={{ width: `${((summary.byPriority[key] ?? 0) / Math.max(1, summary.totalTasks)) * 100}%` }}
                />
              </div>
              <span className="bar-count">{summary.byPriority[key] ?? 0}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
