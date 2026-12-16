import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      const fieldMsg = data?.fieldErrors ? Object.values(data.fieldErrors)[0] : null
      setError(fieldMsg || data?.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand brand-center">
          <span className="brand-mark">TF</span>
          <span className="brand-name">TaskFlow</span>
        </div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Start planning and tracking your work</p>

        <form onSubmit={submit}>
          {error && <div className="alert">{error}</div>}
          <label className="field">
            <span>Full name</span>
            <input value={form.fullName} onChange={change('fullName')} required autoFocus />
          </label>
          <label className="field">
            <span>Username</span>
            <input value={form.username} onChange={change('username')} required minLength={3} />
          </label>
          <label className="field">
            <span>Email</span>
            <input type="email" value={form.email} onChange={change('email')} required />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" value={form.password} onChange={change('password')} required minLength={6} />
          </label>
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
