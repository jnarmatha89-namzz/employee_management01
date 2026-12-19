
import { useState } from 'react'
import './HRRegister.css'

export default function HRRegister({ onRegisterSuccess }) {

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    hrCategory: ''
  })

  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.hrCategory) {
      alert('Please select HR category!')
      return
    }

    if (form.password !== form.confirmPassword) {
      alert('Password does not match!')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'https://aktwins-backend.onrender.com/api/hr/register',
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
        throw new Error(data.message || 'Registration failed')
      }

      alert('Registration Successful! Please Login.')

      // Clear form
      setForm({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        hrCategory: ''
      })

      // Navigate to Login page
      onRegisterSuccess()

    } catch (error) {
      console.error('Registration Error:', error)
      alert(error.message)

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">

        <h1>AKTWINS</h1>
        <p>Employee Management System</p>

        <h2>HR Admin Registration</h2>

        <form onSubmit={handleSubmit}>

          <label>Username</label>
          <input
            type="text"
            placeholder="Enter username"
            value={form.username}
            onChange={(e) =>
              setForm({...form, username: e.target.value})
            }
            required
          />

          <label>Email ID</label>
          <input
            type="email"
            placeholder="Enter email address"
            value={form.email}
            onChange={(e) =>
              setForm({...form, email: e.target.value})
            }
            required
          />

          <label>Select HR Category</label>
          <select
            value={form.hrCategory}
            onChange={(e) =>
              setForm({...form, hrCategory: e.target.value})
            }
            required
          >
            <option value="">-- Select HR --</option>
            <option value="HR1">HR 1</option>
            <option value="HR2">HR 2</option>
          </select>

          <label>Password</label>
          <input
            type="password"
            placeholder="Create password"
            value={form.password}
            onChange={(e) =>
              setForm({...form, password: e.target.value})
            }
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={(e) =>
              setForm({...form, confirmPassword: e.target.value})
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'REGISTERING...' : 'REGISTER'}
          </button>

        </form>

        <p className="register-footer">
          Authorized HR Personnel Only
        </p>

      </div>
    </div>
  )
}
