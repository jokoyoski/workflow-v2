import React, { useState, useEffect } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Alert,
  Spinner,
  Badge,
  Table
} from 'react-bootstrap'
import {
  FileText,
  Download,
  TrendingUp,
  TrendingDown,
  Calendar,
  Users,
  Briefcase,
  CheckCircle,
  Clock,
  AlertTriangle,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import { ReportItem } from '../../config/api'

interface ReportSummary {
  totalTasks: number
  completedTasks: number
  verifiedTasks: number
  reworkTasks: number
  activeTasks: number
  completionRate: number
  averageReworkCount: number
}

const Reports: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [recentReports, setRecentReports] = useState<ReportItem[]>([])
  const [summary, setSummary] = useState<ReportSummary | null>(null)

  useEffect(() => {
    fetchReportsSummary()
  }, [])

  const fetchReportsSummary = async () => {
    setLoading(true)
    setError(null)

    try {
      // Get last 30 days of data for summary
      const endDate = new Date()
      const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000)
      
      const response = await jobsService.getReportsData({
        startDate: jobsService.formatDateForAPI(startDate),
        endDate: jobsService.formatDateForAPI(endDate)
      })

      if (response.responseCode === 'OK') {
        const data = response.response
        setRecentReports(data.slice(0, 5)) // Show only recent 5

        // Calculate summary statistics
        const totalTasks = data.length
        const completedTasks = data.filter(task => 
          task.taskStatus.toLowerCase().includes('completed') || 
          task.taskStatus.toLowerCase().includes('verified')
        ).length
        const verifiedTasks = data.filter(task => 
          task.taskStatus.toLowerCase().includes('verified')
        ).length
        const reworkTasks = data.filter(task => task.reworkCount > 0).length
        const activeTasks = data.filter(task => 
          task.taskStatus.toLowerCase().includes('active') || 
          task.taskStatus.toLowerCase().includes('ongoing')
        ).length

        const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
        const averageReworkCount = totalTasks > 0 
          ? data.reduce((sum, task) => sum + task.reworkCount, 0) / totalTasks 
          : 0

        setSummary({
          totalTasks,
          completedTasks,
          verifiedTasks,
          reworkTasks,
          activeTasks,
          completionRate,
          averageReworkCount
        })
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch reports')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports summary')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'verified':
        return 'success'
      case 'active':
        return 'primary'
      case 'ongoing not done by user':
        return 'warning'
      case 'completed':
        return 'info'
      default:
        return 'secondary'
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return moment(dateString).format('MMM DD, YYYY')
  }


  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Reports...</h5>
            <p className="text-muted">Fetching analytics data</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      background: 'var(--background-primary)',
      minHeight: '100vh',
      padding: '2rem 1rem'
    }}>
      {/* Header */}
      <div className="mb-4">
        <h2 className="mb-1 fw-bold text-primary d-flex align-items-center">
          <FileText size={24} className="me-2" />
          Reports & Analytics
        </h2>
        <p className="text-muted mb-0">Comprehensive overview of tasks, jobs, and performance metrics</p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          <AlertTriangle size={16} className="me-2" />
          {error}
        </Alert>
      )}

      {/* Quick Actions */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <h5 className="mb-3 d-flex align-items-center">
            <Activity size={18} className="me-2" />
            Quick Actions
          </h5>
          <Row>
            <Col md={6} lg={3} className="mb-3">
              <Button
                variant="primary"
                size="lg"
                className="w-100 d-flex align-items-center justify-content-center"
                onClick={() => navigate('/download-reports')}
              >
                <Download size={20} className="me-2" />
                Download Reports
              </Button>
            </Col>
            <Col md={6} lg={3} className="mb-3">
              <Button
                variant="outline-primary"
                size="lg"
                className="w-100 d-flex align-items-center justify-content-center"
                onClick={() => window.location.reload()}
              >
                <BarChart3 size={20} className="me-2" />
                Refresh Analytics
              </Button>
            </Col>
            <Col md={6} lg={3} className="mb-3">
              <Button
                variant="outline-secondary"
                size="lg"
                className="w-100 d-flex align-items-center justify-content-center"
                onClick={() => navigate('/jobs')}
              >
                <Briefcase size={20} className="me-2" />
                View All Jobs
              </Button>
            </Col>
            <Col md={6} lg={3} className="mb-3">
              <Button
                variant="outline-info"
                size="lg"
                className="w-100 d-flex align-items-center justify-content-center"
                onClick={() => navigate('/clients')}
              >
                <Users size={20} className="me-2" />
                Manage Clients
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Summary Statistics */}
      {summary && (
        <Row className="mb-4">
          <Col md={6} lg={3} className="mb-3">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="mb-2">
                  <Briefcase size={32} className="text-primary" />
                </div>
                <h3 className="fw-bold text-primary">{summary.totalTasks}</h3>
                <p className="mb-0 text-muted">Total Tasks (30 days)</p>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3} className="mb-3">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="mb-2">
                  <CheckCircle size={32} className="text-success" />
                </div>
                <h3 className="fw-bold text-success">{summary.completionRate.toFixed(1)}%</h3>
                <p className="mb-0 text-muted">Completion Rate</p>
                <small className="text-muted">{summary.completedTasks} completed</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3} className="mb-3">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="mb-2">
                  <Clock size={32} className="text-warning" />
                </div>
                <h3 className="fw-bold text-warning">{summary.activeTasks}</h3>
                <p className="mb-0 text-muted">Active Tasks</p>
                <small className="text-muted">In progress</small>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6} lg={3} className="mb-3">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="text-center">
                <div className="mb-2">
                  {summary.averageReworkCount < 1 ? (
                    <TrendingUp size={32} className="text-success" />
                  ) : (
                    <TrendingDown size={32} className="text-danger" />
                  )}
                </div>
                <h3 className={`fw-bold ${summary.averageReworkCount < 1 ? 'text-success' : 'text-danger'}`}>
                  {summary.averageReworkCount.toFixed(1)}
                </h3>
                <p className="mb-0 text-muted">Avg. Rework Count</p>
                <small className="text-muted">{summary.reworkTasks} tasks need rework</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Additional Statistics */}
      {summary && (
        <Row className="mb-4">
          <Col md={6}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body>
                <h6 className="mb-3 d-flex align-items-center">
                  <PieChart size={16} className="me-2" />
                  Task Status Breakdown
                </h6>
                <div className="mb-2 d-flex justify-content-between align-items-center">
                  <span>Verified Tasks</span>
                  <Badge bg="success">{summary.verifiedTasks}</Badge>
                </div>
                <div className="mb-2 d-flex justify-content-between align-items-center">
                  <span>Completed Tasks</span>
                  <Badge bg="info">{summary.completedTasks}</Badge>
                </div>
                <div className="mb-2 d-flex justify-content-between align-items-center">
                  <span>Active Tasks</span>
                  <Badge bg="warning">{summary.activeTasks}</Badge>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span>Rework Tasks</span>
                  <Badge bg="danger">{summary.reworkTasks}</Badge>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body>
                <h6 className="mb-3 d-flex align-items-center">
                  <Calendar size={16} className="me-2" />
                  Report Period
                </h6>
                <div className="mb-2">
                  <strong>Period:</strong> Last 30 days
                </div>
                <div className="mb-2">
                  <strong>Data Range:</strong> {moment().subtract(30, 'days').format('MMM DD')} - {moment().format('MMM DD, YYYY')}
                </div>
                <div className="mb-2">
                  <strong>Last Updated:</strong> {moment().format('LLLL')}
                </div>
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={fetchReportsSummary}
                  className="mt-2"
                >
                  Refresh Data
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Recent Reports Preview */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-light border-0">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="mb-0 d-flex align-items-center">
              <FileText size={18} className="me-2" />
              Recent Reports Preview
            </h5>
            <Button 
              variant="primary" 
              size="sm"
              onClick={() => navigate('/download-reports')}
            >
              View All Reports
            </Button>
          </div>
        </Card.Header>
        
        <Card.Body className="p-0">
          {recentReports.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="border-0 fw-semibold">Task & Job</th>
                    <th className="border-0 fw-semibold">Client</th>
                    <th className="border-0 fw-semibold">Status</th>
                    <th className="border-0 fw-semibold">Overdue</th>
                    <th className="border-0 fw-semibold">Assigned To</th>
                    <th className="border-0 fw-semibold">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((report, index) => (
                    <tr key={index}>
                      <td className="py-3">
                        <div>
                          <h6 className="mb-1 fw-semibold">{report.taskName}</h6>
                          <small className="text-muted">{report.jobName}</small>
                          {report.reworkCount > 0 && (
                            <Badge bg="warning" className="ms-2 small">
                              Rework: {report.reworkCount}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <small className="fw-semibold">{report.clientName || 'N/A'}</small>
                      </td>
                      <td className="py-3">
                        <Badge bg={getStatusBadgeVariant(report.taskStatus)}>
                          {report.taskStatus}
                        </Badge>
                      </td>
                      <td className="py-3">
                        {report.isTaskOverdue ? (
                          <div>
                            <Badge bg="danger">Overdue</Badge>
                            {report.hodOverdueDays != null && report.hodOverdueDays > 0 && (
                              <small className="text-danger d-block mt-1">
                                HOD: {report.hodOverdueDays} {report.hodOverdueDays === 1 ? 'day' : 'days'}
                              </small>
                            )}
                          </div>
                        ) : (
                          <Badge bg="secondary">On time</Badge>
                        )}
                      </td>
                      <td className="py-3">
                        <small>{report.assignedTo}</small>
                      </td>
                      <td className="py-3">
                        <small>{formatDate(report.dateAssigned)}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <FileText size={64} className="text-muted mb-3" />
              <h4>No Recent Reports</h4>
              <p className="text-muted mb-3">
                No reports available for the last 30 days.
              </p>
              <Button 
                variant="primary"
                onClick={() => navigate('/download-reports')}
              >
                Generate Reports
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  )
}

export default Reports 