
import { useEffect, useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import './Reports.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'

// Correct deployed backend URL
const API = 'https://aktwins-backend.onrender.com/api/hr'

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`

const formatMonth = (month) => {
  if (!month) return ''

  const [year, monthNumber] = String(month).slice(0, 7).split('-')

  return new Date(Number(year), Number(monthNumber) - 1)
    .toLocaleString('en-IN', {
      month: 'long',
      year: 'numeric'
    })
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export default function Reports() {
  const [months, setMonths] = useState([])
  const [selectedYear, setSelectedYear] = useState('')
  const [selectedMonth, setSelectedMonth] = useState('')
  const [report, setReport] = useState(null)
  const [monthlySummary, setMonthlySummary] = useState([])
  const [loading, setLoading] = useState(true)
  const [reportLoading, setReportLoading] = useState(false)
  const [error, setError] = useState('')

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('hrToken')}`
  })

  const years = useMemo(
    () => [
      ...new Set(months.map((month) => month.slice(0, 4)))
    ].sort((a, b) => b.localeCompare(a)),
    [months]
  )

  // Filter months based on selected year
  const monthsForYear = months.filter(
    (month) => month.startsWith(`${selectedYear}-`)
  )

  const chartData = useMemo(() => {
    if (!selectedYear) return []

    return monthNames.map((name, index) => {
      const monthKey = `${selectedYear}-${String(index + 1).padStart(2, '0')}`

      const summary = monthlySummary.find(
        (item) => item.salary_month === monthKey
      )

      return {
        key: monthKey,
        name: name.slice(0, 3),
        totalSalary: Number(summary?.total_salary || 0)
      }
    })
  }, [monthlySummary, selectedYear])

  const maxSalary = Math.max(
    1,
    ...chartData.map((item) => item.totalSalary)
  )

  const formatCompactCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString('en-IN', {
      notation: 'compact',
      maximumFractionDigits: 1
    })}`

  // Load initial report data
  const loadInitialData = async () => {
    try {
      setLoading(true)
      setError('')

      const [monthsResponse, summaryResponse] = await Promise.all([
        fetch(`${API}/salary/months`, {
          headers: getHeaders()
        }),
        fetch(`${API}/salary/monthly-summary`, {
          headers: getHeaders()
        })
      ])

      const monthsData = await monthsResponse.json()
      const summaryData = await summaryResponse.json()

      if (!monthsResponse.ok || !summaryResponse.ok) {
        throw new Error(
          monthsData.message ||
          summaryData.message ||
          'Unable to load report information'
        )
      }

      const availableMonths = monthsData.months || []

      setMonths(availableMonths)
      setMonthlySummary(summaryData.monthly_summary || [])

      if (availableMonths.length > 0) {
        const latestMonth = availableMonths[0]

        setSelectedYear(latestMonth.slice(0, 4))
        setSelectedMonth(latestMonth)
      } else {
        setSelectedYear('')
        setSelectedMonth('')
        setReport(null)
      }

    } catch (err) {
      console.error('Reports loading error:', err)
      setError(err.message || 'Unable to connect to backend')
    } finally {
      setLoading(false)
    }
  }

  // Load selected month report
  const loadReport = async (month) => {
    if (!month) {
      setReport(null)
      return
    }

    try {
      setReportLoading(true)
      setError('')

      const response = await fetch(
        `${API}/salary/reports?month=${encodeURIComponent(month)}`,
        {
          headers: getHeaders()
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to load monthly report'
        )
      }

      setReport(data)

    } catch (err) {
      console.error('Monthly report error:', err)
      setReport(null)
      setError(err.message || 'Unable to load report')
    } finally {
      setReportLoading(false)
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (selectedMonth) {
      loadReport(selectedMonth)
    } else {
      setReport(null)
    }
  }, [selectedMonth])

  // Handle year selection
  const handleYearChange = (year) => {
    setSelectedYear(year)

    const firstMonthForYear = months.find(
      (month) => month.startsWith(`${year}-`)
    )

    setSelectedMonth(firstMonthForYear || '')
  }

  // Download Excel
  const downloadExcel = () => {
    if (!report?.records?.length) {
      alert('No salary records available for Excel download')
      return
    }

    const rows = [
      ['AKTWINS - Company Salary Report'],
      ['Month', formatMonth(report.month)],
      ['Total Employees', report.total_employees],
      ['Total Salary', Number(report.total_salary)],
      ['Highest Salary', Number(report.highest_salary)],
      ['Lowest Salary', Number(report.lowest_salary)],
      ['Average Salary', Number(report.average_salary)],
      [],
      ['S.No', 'Employee ID', 'Employee Name', 'Salary']
    ]

    report.records.forEach((item, index) => {
      rows.push([
        index + 1,
        item.employee_id,
        item.employee_name,
        Number(item.salary)
      ])
    })

    const worksheet = XLSX.utils.aoa_to_sheet(rows)

    worksheet['!cols'] = [
      { wch: 8 },
      { wch: 16 },
      { wch: 28 },
      { wch: 18 }
    ]

    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Salary Report'
    )

    XLSX.writeFile(
      workbook,
      `AKTWINS_Salary_Report_${report.month}.xlsx`
    )
  }

  // Download PDF
  const downloadPDF = () => {
    if (!report?.records?.length) {
      alert('No salary records available for PDF download')
      return
    }

    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.text('AKTWINS - Company Salary Report', 14, 18)

    doc.setFontSize(11)
    doc.text(`Month: ${formatMonth(report.month)}`, 14, 28)
    doc.text(`Total Employees: ${report.total_employees}`, 14, 36)
    doc.text(`Total Salary: ${formatCurrency(report.total_salary)}`, 14, 44)
    doc.text(`Highest Salary: ${formatCurrency(report.highest_salary)}`, 14, 52)
    doc.text(`Lowest Salary: ${formatCurrency(report.lowest_salary)}`, 14, 60)
    doc.text(`Average Salary: ${formatCurrency(report.average_salary)}`, 14, 68)

    autoTable(doc, {
      startY: 78,
      head: [
        ['S.No', 'Employee ID', 'Employee Name', 'Salary']
      ],
      body: report.records.map((item, index) => [
        index + 1,
        item.employee_id ?? '-',
        item.employee_name || '-',
        formatCurrency(item.salary)
      ]),
      styles: {
        fontSize: 9,
        cellPadding: 4
      },
      headStyles: {
        fillColor: [30, 64, 100]
      }
    })

    doc.save(
      `AKTWINS_Salary_Report_${report.month}.pdf`
    )
  }

  if (loading) {
    return (
      <div className="reports-page">
        <p className="reports-loading">
          Loading company reports...
        </p>
      </div>
    )
  }

  return (
    <div className="reports-page">

      <div className="reports-header">

        <div>
          <h2>Company Salary Reports</h2>
          <p>View and download monthly employee salary reports</p>
        </div>

        <div className="reports-filters">

          <div className="reports-filter">
            <label htmlFor="report-year">Select Year</label>

            <select
              id="report-year"
              value={selectedYear}
              onChange={(e) => handleYearChange(e.target.value)}
              disabled={years.length === 0}
            >
              {years.length === 0 ? (
                <option value="">No years available</option>
              ) : (
                years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="reports-filter">
            <label htmlFor="report-month">Select Month</label>

            <select
              id="report-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              disabled={monthsForYear.length === 0}
            >
              {monthsForYear.length === 0 ? (
                <option value="">No salary data</option>
              ) : (
                monthsForYear.map((month) => (
                  <option key={month} value={month}>
                    {formatMonth(month)}
                  </option>
                ))
              )}
            </select>
          </div>

        </div>
      </div>

      {error && (
        <div className="reports-error">
          {error}
        </div>
      )}

      <div className="reports-summary-grid">

        <div className="report-card">
          <div className="report-card-icon">👥</div>
          <p>Total Employees</p>
          <h3>{report ? report.total_employees : 0}</h3>
          <span>Employees with salary records</span>
        </div>

        <div className="report-card">
          <div className="report-card-icon">₹</div>
          <p>Total Salary</p>
          <h3>{formatCurrency(report?.total_salary)}</h3>
          <span>Selected month total</span>
        </div>

        <div className="report-card">
          <div className="report-card-icon">📈</div>
          <p>Highest Salary</p>
          <h3>{formatCurrency(report?.highest_salary)}</h3>
          <span>Highest individual salary</span>
        </div>

        <div className="report-card">
          <div className="report-card-icon">📊</div>
          <p>Average Salary</p>
          <h3>{formatCurrency(report?.average_salary)}</h3>
          <span>Average per employee record</span>
        </div>

      </div>

      {/* MONTHLY SALARY CHART */}

      <section className="reports-chart-card">

        <div className="reports-section-heading">
          <div>
            <h3>
              {selectedYear || 'Year'} - Month-wise Total Salary
            </h3>
            <p>Total salary paid to all employees in each month</p>
          </div>
        </div>

        {!selectedYear ? (
          <p className="reports-empty">
            No monthly salary data available.
          </p>
        ) : (

          <div className="employee-column-chart">

            <div className="chart-y-axis">
              {[...Array(5)].map((_, index) => {
                const value = (maxSalary * (4 - index)) / 4

                return (
                  <span key={index}>
                    {formatCompactCurrency(value)}
                  </span>
                )
              })}
            </div>

            <div className="chart-plot">

              <div className="chart-grid-lines">
                {[0, 1, 2, 3, 4].map((line) => (
                  <span key={line} />
                ))}
              </div>

              <div className="chart-columns">

                {chartData.map((item) => {
                  const height = item.totalSalary > 0
                    ? Math.max(
                        2,
                        (item.totalSalary / maxSalary) * 100
                      )
                    : 0

                  return (
                    <div className="chart-column" key={item.key}>

                      <div className="chart-bar-area">

                        {item.totalSalary > 0 && (
                          <span
                            className="chart-value"
                            style={{ bottom: `${height}%` }}
                          >
                            {formatCompactCurrency(item.totalSalary)}
                          </span>
                        )}

                        <div
                          className="chart-column-bar"
                          style={{ height: `${height}%` }}
                          title={`${formatMonth(item.key)}: ${formatCurrency(item.totalSalary)}`}
                        />

                      </div>

                      <span className="chart-month-label">
                        {item.name}
                      </span>

                    </div>
                  )
                })}

              </div>
            </div>
          </div>
        )}

      </section>

      {/* SALARY REPORT TABLE */}

      <section className="reports-table-card">

        <div className="reports-table-heading">

          <div>
            <h3>
              {selectedMonth
                ? `${formatMonth(selectedMonth)} Salary Details`
                : 'Salary Details'}
            </h3>

            <p>
              Salary records fetched directly from Salary Management
            </p>
          </div>

          <div className="reports-download-actions">

            <button
              type="button"
              onClick={downloadPDF}
              disabled={!report?.records?.length || reportLoading}
              className="report-pdf-btn"
            >
              Download PDF
            </button>

            <button
              type="button"
              onClick={downloadExcel}
              disabled={!report?.records?.length || reportLoading}
              className="report-excel-btn"
            >
              Download Excel
            </button>

          </div>
        </div>

        {reportLoading ? (
          <p className="reports-loading">
            Loading selected month report...
          </p>
        ) : !report?.records?.length ? (
          <p className="reports-empty">
            No salary records found for this month.
          </p>
        ) : (

          <div className="reports-table-wrapper">

            <table className="reports-table">

              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Salary</th>
                  <th>Month</th>
                </tr>
              </thead>

              <tbody>
                {report.records.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.employee_id ?? '-'}</td>
                    <td>{item.employee_name}</td>
                    <td>{formatCurrency(item.salary)}</td>
                    <td>{formatMonth(item.salary_month)}</td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

      <div className="reports-note">
        <strong>Note:</strong> All report values are calculated from saved Salary Management records.
        Adding, editing, or deleting a salary record will be reflected when the report data is refreshed.
      </div>

    </div>
  )
}
