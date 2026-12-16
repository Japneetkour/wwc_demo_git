import { createContext, useContext, useState } from 'react'
import { authApi } from '../api/services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('taskflow_user')
    return raw ? JSON.parse(raw) : null
  })

  const persist = (data) => {
    // data = { token, userId, username, fullName, role }
    const u = {
      id: data.userId,
      username: data.username,
      fullName: data.fullName,
      role: data.role,
    }
    localStorage.setItem('taskflow_token', data.token)
    localStorage.setItem('taskflow_user', JSON.stringify(u))
    setUser(u)
    return u
  }

  const login = async (username, password) => {
    const { data } = await authApi.login(username, password)
    return persist(data)
  }

  const register = async (form) => {
    const { data } = await authApi.register(form)
    return persist(data)
  }

  const logout = () => {
    localStorage.removeItem('taskflow_token')
    localStorage.removeItem('taskflow_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
