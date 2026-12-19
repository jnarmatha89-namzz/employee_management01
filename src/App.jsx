
import { useState, useEffect } from 'react'
import LogoReveal from './components/LogoReveal.jsx'
import HRLogin from './pages/HRLogin.jsx'
import HRRegister from './pages/HRRegister.jsx'
import HRDashboard from './pages/HRDashboard.jsx'

export default function App() {

  const [done, setDone] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [hrUser, setHrUser] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)

  // Verify saved login session with backend
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem('hrToken')

      if (!token) {
        localStorage.removeItem('hrUser')
        setCheckingSession(false)
        return
      }

      try {
        const response = await fetch(
          'http://https://aktwins-backend.onrender.com/api/hr/profile',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!response.ok) {
          throw new Error('Session expired')
        }

        const data = await response.json()

        const user = {
          hr_id: data.hr_id,
          username: data.username,
          email: data.email,
          hr_category: data.hr_category
        }

        localStorage.setItem('hrUser', JSON.stringify(user))
        setHrUser(user)

      } catch (error) {
        console.error('Session verification failed:', error)
        localStorage.removeItem('hrToken')
        localStorage.removeItem('hrUser')
        setHrUser(null)
      } finally {
        setCheckingSession(false)
      }
    }

    verifySession()
  }, [])

  // HR Login success
  const handleLoginSuccess = (user) => {
    setHrUser(user)
  }

  // HR Logout
  const handleLogout = () => {
    localStorage.removeItem('hrToken')
    localStorage.removeItem('hrUser')
    setHrUser(null)
    setShowRegister(false)
  }

  return (
    <>
      {!done ? (

        <LogoReveal onComplete={() => setDone(true)} />

      ) : checkingSession ? (

        <div>Checking login session...</div>

      ) : hrUser ? (

        <HRDashboard
          username={hrUser.username}
          hrId={hrUser.hr_id}
          hrCategory={hrUser.hr_category}
          onLogout={handleLogout}
        />

      ) : showRegister ? (

        <HRRegister
          onRegisterSuccess={() => setShowRegister(false)}
        />

      ) : (

        <HRLogin
          onCreateAccount={() => setShowRegister(true)}
          onLoginSuccess={handleLoginSuccess}
        />

      )}
    </>
  )
}
