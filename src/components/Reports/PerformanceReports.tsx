import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Spinner, 
  Alert, 
  Table,
  Pagination,
  Badge,
  Form
} from 'react-bootstrap'
import { 
  TrendingUp, 
  Calendar, 
  RefreshCw,
  Trophy,
  Star,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  BarChart3
} from 'lucide-react'
import jobsService from '../../services/jobsService'
import { PerformanceItem, PerformanceReportRequest } from '../../config/api'

const PerformanceReports: React.FC = () => {
  const [performanceData, setPerformanceData] = useState<PerformanceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize] = useState(10)
  
  // Date range state
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [dateError, setDateError] = useState<string | null>(null)

  useEffect(() => {
    // Set default date range to current year
    const currentYear = new Date().getFullYear()
    const defaultStartDate = `${currentYear}-01-01`
    const defaultEndDate = `${currentYear}-12-31`
    
    setStartDate(defaultStartDate)
    setEndDate(defaultEndDate)
    
    // Fetch data with default dates
    fetchPerformanceData(defaultStartDate, defaultEndDate, 1)
  }, [])

  const fetchPerformanceData = async (start: string, end: string, page: number) => {
    setLoading(true)
    setError(null)
    setDateError(null)

    try {
      const request: PerformanceReportRequest = {
        startDate: start,
        endDate: end,
        pageNumber: page,
        pageSize: pageSize
      }

      const response = await jobsService.getPerformanceReport(request)
      
      if (response.response === 'OK' || response.responseCode === 'OK') {
        setPerformanceData(response.items || [])
        setTotalPages(response.totalPages || 0)
        setTotalItems(parseInt(response.totalItems || '0'))
        setCurrentPage(page)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch performance data')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load performance data')
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    if (field === 'startDate') {
      setStartDate(value)
    } else {
      setEndDate(value)
    }
    setDateError(null)
  }

  const handleSearch = () => {
    if (!startDate || !endDate) {
      setDateError('Please select both start and end dates')
      return
    }

    if (new Date(startDate) > new Date(endDate)) {
      setDateError('Start date cannot be after end date')
      return
    }

    fetchPerformanceData(startDate, endDate, 1)
  }

  const handlePageChange = (page: number) => {
    if (startDate && endDate) {
      fetchPerformanceData(startDate, endDate, page)
    }
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return <Badge bg="warning" className="d-flex align-items-center"><Trophy size={14} className="me-1" />1st</Badge>
    } else if (rank === 2) {
      return <Badge bg="secondary" className="d-flex align-items-center"><Star size={14} className="me-1" />2nd</Badge>
    } else if (rank === 3) {
      return <Badge bg="success" className="d-flex align-items-center"><Star size={14} className="me-1" />3rd</Badge>
    } else {
      return <Badge bg="light" text="dark">#{rank}</Badge>
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 400) return 'text-success'
    if (score >= 300) return 'text-warning'
    if (score >= 200) return 'text-info'
    return 'text-danger'
  }

  const getCompletionTimeColor = (time: number) => {
    if (time <= 2) return 'text-success'
    if (time <= 4) return 'text-warning'
    return 'text-danger'
  }

  if (loading && performanceData.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Performance Data...</h5>
            <p className="text-muted">Fetching team performance metrics</p>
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
          <TrendingUp size={24} className="me-2" />
          Performance Reports
        </h2>
        <p className="text-muted mb-0">Track team performance metrics and rankings</p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          <AlertTriangle size={16} className="me-2" />
          {error}
        </Alert>
      )}

      {performanceData.length > 0 && !loading && (
        <Alert variant="success" className="mb-4">
          <CheckCircle size={16} className="me-2" />
          Performance data loaded successfully! Showing {performanceData.length} team members.
        </Alert>
      )}

      {/* Date Range Filter */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Header className="bg-primary text-white">
          <div className="d-flex align-items-center">
            <Calendar size={20} className="me-2" />
            <span className="fw-bold">Filter by Date Range</span>
          </div>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group>
                <Form.Label className="fw-semibold">Start Date</Form.Label>
                <Form.Control
                  type="date"
                  value={startDate}
                  onChange={(e) => handleDateChange('startDate', e.target.value)}
                  isInvalid={!!dateError}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label className="fw-semibold">End Date</Form.Label>
                <Form.Control
                  type="date"
                  value={endDate}
                  onChange={(e) => handleDateChange('endDate', e.target.value)}
                  isInvalid={!!dateError}
                />
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <Button 
                variant="primary" 
                onClick={handleSearch}
                disabled={loading}
                className="d-flex align-items-center"
              >
                {loading ? <Spinner animation="border" size="sm" className="me-2" /> : <BarChart3 size={16} className="me-2" />}
                {loading ? 'Loading...' : 'View Report'}
              </Button>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <Button 
                variant="outline-secondary" 
                onClick={() => fetchPerformanceData(startDate, endDate, currentPage)}
                disabled={loading}
                className="d-flex align-items-center"
              >
                <RefreshCw size={16} className="me-2" />
                Refresh
              </Button>
            </Col>
          </Row>
          {dateError && (
            <Alert variant="danger" className="mt-3 mb-0">
              {dateError}
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Summary Statistics */}
      {performanceData.length > 0 && (
        <Row className="mb-4">
          <Col md={3}>
            <Card className="border-0 shadow-sm text-center">
              <Card.Body className="py-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <Users size={24} className="text-primary me-2" />
                  <h4 className="mb-0 fw-bold text-primary">{totalItems}</h4>
                </div>
                <p className="text-muted mb-0 small">Total Members</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm text-center">
              <Card.Body className="py-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <CheckCircle size={24} className="text-success me-2" />
                  <h4 className="mb-0 fw-bold text-success">
                    {performanceData.reduce((sum, item) => sum + item.completedTasks, 0)}
                  </h4>
                </div>
                <p className="text-muted mb-0 small">Total Tasks Completed</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm text-center">
              <Card.Body className="py-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <Star size={24} className="text-warning me-2" />
                  <h4 className="mb-0 fw-bold text-warning">
                    {performanceData.reduce((sum, item) => sum + item.verifiedTasks, 0)}
                  </h4>
                </div>
                <p className="text-muted mb-0 small">Total Tasks Verified</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="border-0 shadow-sm text-center">
              <Card.Body className="py-3">
                <div className="d-flex align-items-center justify-content-center mb-2">
                  <Trophy size={24} className="text-info me-2" />
                  <h4 className="mb-0 fw-bold text-info">
                    {performanceData.length > 0 ? Math.round(performanceData.reduce((sum, item) => sum + item.totalScore, 0) / performanceData.length) : 0}
                  </h4>
                </div>
                <p className="text-muted mb-0 small">Average Score</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Performance Table */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-primary text-white d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <Users size={20} className="me-2" />
            <span className="fw-bold">
              {performanceData.length === 0 ? 'No Performance Data' : `Team Performance (${totalItems} members)`}
            </span>
          </div>
          {performanceData.length > 0 && (
            <Button 
              variant="outline-light" 
              size="sm"
              onClick={() => fetchPerformanceData(startDate, endDate, currentPage)}
              disabled={loading}
            >
              {loading ? <Spinner animation="border" size="sm" /> : 'Refresh'}
            </Button>
          )}
        </Card.Header>

        <Card.Body className="p-0">
          {performanceData.length === 0 ? (
            <div className="text-center py-5">
              <BarChart3 size={64} className="text-muted mb-3" />
              <h4>No Performance Data</h4>
              <p className="text-muted">No performance data found for the selected date range.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="border-0 fw-bold text-primary">Rank</th>
                    <th className="border-0 fw-bold text-primary">Team Member</th>
                    <th className="border-0 fw-bold text-primary">Position</th>
                    <th className="border-0 fw-bold text-primary text-center">Completed</th>
                    <th className="border-0 fw-bold text-primary text-center">Verified</th>
                    <th className="border-0 fw-bold text-primary text-center">Rework</th>
                    <th className="border-0 fw-bold text-primary text-center">Score</th>
                    <th className="border-0 fw-bold text-primary text-center">Avg. Time</th>
                  </tr>
                </thead>
                <tbody>
                  {performanceData.map((item, index) => (
                    <tr key={item.userId} className={index % 2 === 0 ? 'table-light' : ''}>
                      <td className="align-middle">
                        {getRankBadge(item.rank)}
                      </td>
                      <td className="align-middle">
                        <div className="d-flex align-items-center">
                          <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}>
                            <span className="fw-bold text-white">{item.firstName.charAt(0)}{item.lastName.charAt(0)}</span>
                          </div>
                          <div>
                            <div className="fw-semibold text-dark">{item.firstName} {item.lastName}</div>
                            <small className="text-muted">{item.email}</small>
                          </div>
                        </div>
                      </td>
                      <td className="align-middle">
                        <Badge bg="info" className="px-3 py-2">{item.positionName}</Badge>
                      </td>
                      <td className="align-middle text-center">
                        <div className="d-flex align-items-center justify-content-center">
                          <CheckCircle size={16} className="text-success me-1" />
                          <span className="fw-semibold">{item.completedTasks}</span>
                        </div>
                      </td>
                      <td className="align-middle text-center">
                        <div className="d-flex align-items-center justify-content-center">
                          <Star size={16} className="text-warning me-1" />
                          <span className="fw-semibold">{item.verifiedTasks}</span>
                        </div>
                      </td>
                      <td className="align-middle text-center">
                        <div className="d-flex align-items-center justify-content-center">
                          <AlertTriangle size={16} className="text-danger me-1" />
                          <span className="fw-semibold">{item.totalReworkCount}</span>
                        </div>
                      </td>
                      <td className="align-middle text-center">
                        <span className={`fw-bold ${getScoreColor(item.totalScore)}`}>
                          {item.totalScore}
                        </span>
                      </td>
                      <td className="align-middle text-center">
                        <div className="d-flex align-items-center justify-content-center">
                          <Clock size={16} className={`me-1 ${item.averageCompletionTime !== null ? getCompletionTimeColor(item.averageCompletionTime) : 'text-muted'}`} />
                          <span className={`fw-semibold ${item.averageCompletionTime !== null ? getCompletionTimeColor(item.averageCompletionTime) : 'text-muted'}`}>
                            {item.averageCompletionTime !== null ? `${item.averageCompletionTime} days` : 'N/A'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>

        {/* Pagination */}
        {totalPages > 1 && (
          <Card.Footer className="bg-light">
            <div className="d-flex justify-content-center">
              <Pagination>
                <Pagination.First 
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                />
                <Pagination.Prev 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                />
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i
                  return (
                    <Pagination.Item
                      key={page}
                      active={page === currentPage}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Pagination.Item>
                  )
                })}

                <Pagination.Next 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                />
                <Pagination.Last 
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                />
              </Pagination>
            </div>
          </Card.Footer>
        )}
      </Card>
    </div>
  )
}

export default PerformanceReports
