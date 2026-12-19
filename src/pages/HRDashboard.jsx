
import { useState, useEffect } from 'react'
import './HRDashboard.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import Salary from './salary'
import Reports from './Reports'

export default function HRDashboard({
  username,
  hrId,
  hrCategory,
  onLogout
}) {

  const [activePage, setActivePage] = useState('dashboard')
  const [employees, setEmployees] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const emptyForm = {
    employee_code: '',
    employee_name: '',
    email: '',
    phone: '',
    gender: '',
    department: '',
    designation: '',
    joining_date: ''
  }

  const [form, setForm] = useState(emptyForm)

  // =====================================
  // FETCH EMPLOYEES FROM DATABASE
  // =====================================

  const fetchEmployees = async () => {
    try {
      setLoading(true)

      const response = await fetch(
        'http://https://aktwins-backend.onrender.com/api/hr/employees',
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('hrToken')}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Unable to load employees')
        return
      }

      setEmployees(data.employees || data)

    } catch (error) {
      console.error('Fetch employees error:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load employees when dashboard opens
  useEffect(() => {
    fetchEmployees()
  }, [])

  // =====================================
  // HANDLE INPUT CHANGES
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // =====================================
  // OPEN ADD EMPLOYEE PAGE
  // =====================================

  const openAddEmployee = () => {
    setForm(emptyForm)
    setEditingId(null)
    setActivePage('add-employee')
  }

  // =====================================
  // ADD / UPDATE EMPLOYEE IN DATABASE
  // =====================================

  const handleAddEmployee = async (e) => {
    e.preventDefault()

    const url = editingId
      ? `http://https://aktwins-backend.onrender.com/api/hr/employees/${editingId}`
      : 'http://https://aktwins-backend.onrender.com/api/hr/employees'

    try {
      setLoading(true)

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('hrToken')}`
        },
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Employee operation failed')
        return
      }

      alert(
        editingId
          ? 'Employee Updated Successfully!'
          : 'Employee Added Successfully!'
      )

      setForm(emptyForm)
      setEditingId(null)

      await fetchEmployees()
      setActivePage('employee-list')

    } catch (error) {
      console.error('Save employee error:', error)
      alert('Backend connection failed!')
    } finally {
      setLoading(false)
    }
  }

  // =====================================
  // EDIT EMPLOYEE
  // =====================================

  const handleEdit = (employee) => {
    setForm({
      employee_code: employee.employee_code || '',
      employee_name: employee.employee_name || '',
      email: employee.email || '',
      phone: employee.phone || '',
      gender: employee.gender || '',
      department: employee.department || '',
      designation: employee.designation || '',
      joining_date: employee.joining_date
        ? String(employee.joining_date).slice(0, 10)
        : ''
    })

    setEditingId(employee.id)
    setActivePage('add-employee')
  }

  // =====================================
  // DELETE EMPLOYEE FROM DATABASE
  // =====================================

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this employee?'
    )

    if (!confirmDelete) return

    try {
      const response = await fetch(
        `http://https://aktwins-backend.onrender.com/api/hr/employees/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('hrToken')}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Delete failed')
        return
      }

      alert('Employee Deleted Successfully!')

      await fetchEmployees()

    } catch (error) {
      console.error('Delete error:', error)
      alert('Backend connection failed!')
    }
  }

  // =====================================
  // SEARCH EMPLOYEES
  // =====================================

  const filteredEmployees = employees.filter(emp =>
    (emp.employee_name || '')
      .toLowerCase()
      .includes(search.toLowerCase()) ||

    (emp.employee_code || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // =====================================
  // UI
  // =====================================

  return (
    <div className="dashboard-page">

      {/* HEADER */}

      <header className="dashboard-header">

        <div>
          <h1>AKTWINS</h1>
          <span>HR Admin Dashboard</span>
        </div>

        <button
          className="logout-btn"
          onClick={onLogout}
        >
          Logout
        </button>

      </header>

      <main className="dashboard-content">

        {/* =====================================
            DASHBOARD PAGE
        ===================================== */}

        {activePage === 'dashboard' && (
          <>

            <h2>Welcome, {username}!</h2>

            <p>Employee Management System</p>

            <div className="hr-info-card">

              <h3>HR Account Details</h3>

              <p>
                <strong>Username:</strong> {username}
              </p>

              <p>
                <strong>HR Category:</strong>

                <span className="hr-category-badge">
                  {hrCategory}
                </span>
              </p>

            </div>

            <div className="dashboard-cards">

              <div
                className="dashboard-card"
                onClick={() => {
                  setActivePage('employees')
                  fetchEmployees()
                }}
              >
                <h3>Employees</h3>
                <p>Manage Employee Details</p>
              </div>

              <div
                className="dashboard-card"
                onClick={() => setActivePage('salary')}
              >
                <h3>Salary</h3>
                <p>Manage Employee Salary</p>
              </div>

              <div
                className="dashboard-card"
                onClick={() => setActivePage('reports')}
              >
                <h3>Reports</h3>
                <p>View Reports</p>
              </div>

            </div>

          </>
        )}

        {/* =====================================
            EMPLOYEE MANAGEMENT PAGE
        ===================================== */}

        {activePage === 'employees' && (
          <>

            <button
              className="back-btn"
              onClick={() => setActivePage('dashboard')}
            >
              ← Back to Dashboard
            </button>

            <h2>Employee Management</h2>

            <p>Manage Employee Details</p>

            <div className="dashboard-cards">

              <div
                className="dashboard-card"
                onClick={openAddEmployee}
              >
                <h3>+ Add Employee</h3>
                <p>Add New Employee Details</p>
              </div>

              <div
                className="dashboard-card"
                onClick={() => {
                  setActivePage('employee-list')
                  fetchEmployees()
                }}
              >
                <h3>Employee List</h3>
                <p>View All Employees</p>
              </div>

            </div>

          </>
        )}

        {/* =====================================
            ADD / EDIT EMPLOYEE PAGE
        ===================================== */}

        {activePage === 'add-employee' && (
          <>

            <button
              className="back-btn"
              onClick={() => setActivePage('employees')}
            >
              ← Back
            </button>

            <h2>
              {editingId ? 'Edit Employee' : 'Add New Employee'}
            </h2>

            <form
              className="employee-form"
              onSubmit={handleAddEmployee}
            >

              <div className="employee-form-grid">

                {/* EMPLOYEE ID */}

                <div>
                  <label>Employee ID</label>

                  <input
                    type="text"
                    name="employee_code"
                    value={form.employee_code}
                    onChange={handleChange}
                    placeholder="EMP001"
                    required
                  />
                </div>

                {/* EMPLOYEE NAME */}

                <div>
                  <label>Employee Name</label>

                  <input
                    type="text"
                    name="employee_name"
                    value={form.employee_name}
                    onChange={handleChange}
                    placeholder="Enter employee name"
                    required
                  />
                </div>

                {/* EMAIL */}

                <div>
                  <label>Email</label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="employee@gmail.com"
                    required
                  />
                </div>

                {/* PHONE */}

                <div>
                  <label>Phone</label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                {/* GENDER */}

                <div>
                  <label>Gender</label>

                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* DEPARTMENT */}

                <div>
                  <label>Department</label>

                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="HR">HR</option>
                    <option value="IT">IT</option>
                    <option value="Finance">Finance</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>

                {/* DESIGNATION */}

                <div>
                  <label>Designation</label>

                  <input
                    type="text"
                    name="designation"
                    value={form.designation}
                    onChange={handleChange}
                    placeholder="Enter designation"
                    required
                  />
                </div>

                {/* JOINING DATE */}

                <div>
                  <label>Joining Date</label>

                  <input
                    type="date"
                    name="joining_date"
                    value={form.joining_date}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <button
                type="submit"
                className="save-employee-btn"
                disabled={loading}
              >
                {loading
                  ? 'Please Wait...'
                  : editingId
                    ? 'Update Employee'
                    : 'Save Employee'
                }
              </button>

            </form>

          </>
        )}

        {/* =====================================
            EMPLOYEE LIST PAGE
        ===================================== */}

        {activePage === 'employee-list' && (
          <>

            <button
              className="back-btn"
              onClick={() => setActivePage('employees')}
            >
              ← Back
            </button>

            <h2>Employee List</h2>

            <div className="employee-list-header">

              <p>
                Total Employees: {employees.length}
              </p>

              <input
                type="text"
                placeholder="Search employee..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <button
                className="save-employee-btn"
                onClick={openAddEmployee}
              >
                + Add Employee
              </button>

            </div>

            {loading ? (

              <p>Loading employees...</p>

            ) : filteredEmployees.length === 0 ? (

              <p>No Employees Found</p>

            ) : (

              <div className="employee-table-wrapper">

                <table className="employee-table">

                  <thead>
                    <tr>
                      <th>Employee ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Department</th>
                      <th>Designation</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredEmployees.map(emp => (

                      <tr key={emp.id}>

                        <td>{emp.employee_code}</td>
                        <td>{emp.employee_name}</td>
                        <td>{emp.email}</td>
                        <td>{emp.phone}</td>
                        <td>{emp.department}</td>
                        <td>{emp.designation}</td>

                        <td className="employee-actions">

                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(emp)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(emp.id)}
                          >
                            Delete
                          </button>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </>
        )}

        {/* =====================================
            SALARY MANAGEMENT PAGE
        ===================================== */}

        {activePage === 'salary' && (
          <>

            <button
              className="back-btn"
              onClick={() => setActivePage('dashboard')}
            >
              ← Back to Dashboard
            </button>

            <Salary />

          </>
        )}

        {/* REPORTS PAGE */}
        {activePage === 'reports' && (
          <>
            <button
              className="back-btn"
              onClick={() => setActivePage('dashboard')}
            >
              ← Back to Dashboard
            </button>

            <Reports />
          </>
        )}

      </main>

    </div>
  )
}
