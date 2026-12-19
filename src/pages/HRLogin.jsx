
import { useState } from 'react'
import './HRLogin.css'

export default function HRLogin({
  onCreateAccount,
  onLoginSuccess
}) {

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)

      const response = await fetch(
        'http://https://aktwins-backend.onrender.com/api/hr/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(form)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Invalid login')
      }

      // Validate login response
      if (
        !data.token ||
        !data.hr_id ||
        !data.hr_category
      ) {
        throw new Error('Invalid HR login response')
      }

      // Store JWT token
      localStorage.setItem('hrToken', data.token)

      // Store HR details
      const hrUser = {
        hr_id: data.hr_id,
        username: data.username,
        email: data.email,
        hr_category: data.hr_category
      }

      localStorage.setItem(
        'hrUser',
        JSON.stringify(hrUser)
      )

      alert('Login Successful!')

      // Send complete details to App.jsx
      onLoginSuccess(hrUser)

    } catch (error) {

      console.error('Login Error:', error)

      alert(error.message || 'Server connection failed')

    } finally {

      setLoading(false)

    }
  }

  return (
    <div className="login-page">

      <div className="login-card">

        <h1>AKTWINS</h1>

        <p>Employee Management System</p>

        <h2>HR Admin Login</h2>

        <form onSubmit={handleSubmit}>

          <label>Email ID</label>

          <input
            type="email"
            placeholder="Enter email address"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value
              })
            }
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={(e) =>
              setForm({
                ...form,
                password: e.target.value
              })
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'VERIFYING...' : 'LOGIN'}
          </button>

        </form>

        <p className="create-account">

          Don't have an account?

          <button
            type="button"
            onClick={onCreateAccount}
          >
            Register here
          </button>

        </p>

        <p className="login-footer">
          Authorized HR Personnel Only
        </p>

      </div>

    </div>
  )
}
