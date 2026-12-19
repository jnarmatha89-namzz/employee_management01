
import { useEffect, useState } from 'react'
import './salary.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
const API = 'http://https://aktwins-backend.onrender.com/api/hr'

const getCurrentMonth = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const formatMonth = (month) => {
  if (!month) return 'Not assigned'

  const [year, monthNumber] = String(month).slice(0, 7).split('-')

  return new Date(Number(year), Number(monthNumber) - 1)
    .toLocaleString('en-IN', {
      month: 'long',
      year: 'numeric'
    })
}

const formatSalary = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

export default function Salary() {
  const [employees, setEmployees] = useState([])
  const [salaries, setSalaries] = useState([])
  const [employeeId, setEmployeeId] = useState('')
  const [salary, setSalary] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const currentMonth = getCurrentMonth()

  const headers = {
    Authorization: `Bearer ${localStorage.getItem('hrToken')}`
  }

  // Load employees and salary records
  const loadData = async () => {
    try {
      setLoading(true)

      const [employeeResponse, salaryResponse] = await Promise.all([
        fetch(`${API}/employees`, { headers }),
        fetch(`${API}/salary`, { headers })
      ])

      const employeeData = await employeeResponse.json()
      const salaryData = await salaryResponse.json()

      if (!employeeResponse.ok || !salaryResponse.ok) {
        throw new Error(
          employeeData.message ||
          salaryData.message ||
          'Unable to load data. Please login again.'
        )
      }

      setEmployees(employeeData.employees || [])
      setSalaries(salaryData.salaries || [])

    } catch (error) {
      console.error('Load error:', error)
      alert(error.message || 'Backend connection failed!')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Add or update salary
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!employeeId || salary === '') {
      alert('Please fill all fields')
      return
    }

    const salaryValue = Number(salary)

    if (!Number.isFinite(salaryValue) || salaryValue <= 0) {
      alert('Please enter a valid salary')
      return
    }

    const selectedEmployee = employees.find(
      emp => String(emp.id) === String(employeeId)
    )

    if (!selectedEmployee) {
      alert('Please select a valid employee')
      return
    }

    try {
      setSaving(true)

      const url = editingId
        ? `${API}/salary/${editingId}`
        : `${API}/salary`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          employee_id: Number(employeeId),
          employee_name: selectedEmployee.employee_name,
          salary: salaryValue,
          salary_month: currentMonth
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Salary save failed')
        return
      }

      alert(
        editingId
          ? 'Salary updated successfully!'
          : 'Salary added successfully!'
      )

      resetForm()
      await loadData()

    } catch (error) {
      console.error('Save error:', error)
      alert('Backend connection failed!')
    } finally {
      setSaving(false)
    }
  }

  // Edit salary (all saved months)
  const handleEdit = (item) => {
    setEmployeeId(String(item.employee_id))
    setSalary(String(item.salary))
    setEditingId(item.id)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Delete salary (all saved months)
  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${item.employee_name}'s salary?`
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API}/salary/${item.id}`, {
        method: 'DELETE',
        headers
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Delete failed')
        return
      }

      alert('Salary deleted successfully!')

      if (Number(editingId) === Number(item.id)) {
        resetForm()
      }

      await loadData()

    } catch (error) {
      console.error('Delete error:', error)
      alert('Backend connection failed!')
    }
  }

  // Reset form
  const resetForm = () => {
    setEmployeeId('')
    setSalary('')
    setEditingId(null)
  }

  // Search employee
  const filteredSalaries = salaries.filter(item =>
    (item.employee_name || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="salary-page">

      {/* HEADER */}

      <div className="salary-heading">
        <div>
          <h2>Salary Management</h2>
          <p>Manage employee salary details</p>
        </div>

        <div className="salary-count">
          Total Records: {salaries.length}
        </div>
      </div>

      {/* ADD / EDIT FORM */}

      <form className="salary-form" onSubmit={handleSubmit}>

        <h3>{editingId ? 'Edit Salary' : 'Add Salary'}</h3>

        <div className="salary-form-grid">

          <div>
            <label>Employee Name</label>

            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
              disabled={Boolean(editingId)}
            >
              <option value="">Select Employee</option>

              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.employee_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Salary</label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter salary amount"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Salary Month</label>

            <input
              type="text"
              value={formatMonth(currentMonth)}
              readOnly
            />

            <small>Salary will be saved for the current month.</small>
          </div>

        </div>

        <div className="salary-form-actions">

          <button
            type="submit"
            className="salary-save-btn"
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Salary'
                : 'Save Salary'}
          </button>

          {editingId && (
            <button
              type="button"
              className="salary-cancel-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </div>

      </form>

      {/* SALARY LIST */}

      <div className="salary-list">

        <div className="salary-list-heading">
          <h3>Employee Salary List</h3>

          <input
            type="text"
            placeholder="Search employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading salary details...</p>
        ) : filteredSalaries.length === 0 ? (
          <p className="salary-empty">
            No Salary Records Found
          </p>
        ) : (

          <div className="salary-table-wrapper">

            <table className="salary-table">

              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Employee Name</th>
                  <th>Salary</th>
                  <th>Salary Month</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredSalaries.map((item, index) => {
                  return (
                    <tr key={item.id}>

                      <td>{index + 1}</td>

                      <td>{item.employee_name}</td>

                      <td>{formatSalary(item.salary)}</td>

                      <td>{formatMonth(item.salary_month)}</td>

                      <td className="salary-actions">

                        <button
                          type="button"
                          className="salary-edit-btn"
                          onClick={() => handleEdit(item)}
                          disabled={saving}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="salary-delete-btn"
                          onClick={() => handleDelete(item)}
                          disabled={saving}
                        >
                          Delete
                        </button>

                      </td>

                    </tr>
                  )
                })}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  )
}
