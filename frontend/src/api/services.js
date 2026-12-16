import client from './client'

export const authApi = {
  login: (username, password) => client.post('/auth/login', { username, password }),
  register: (data) => client.post('/auth/register', data),
}

export const taskApi = {
  // filters: { status, priority, assigneeId, teamId, dueFrom, dueTo, search }
  list: (filters = {}) => {
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v != null)
    )
    return client.get('/tasks', { params })
  },
  get: (id) => client.get(`/tasks/${id}`),
  create: (data) => client.post('/tasks', data),
  update: (id, data) => client.put(`/tasks/${id}`, data),
  updateStatus: (id, status, position) =>
    client.patch(`/tasks/${id}/status`, { status, position }),
  remove: (id) => client.delete(`/tasks/${id}`),
}

export const userApi = {
  list: () => client.get('/users'),
  me: () => client.get('/users/me'),
}

export const teamApi = {
  list: () => client.get('/teams'),
}

export const dashboardApi = {
  summary: () => client.get('/dashboard/summary'),
}
