import React, { useState } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Form,
  Alert,
  Spinner,
  Table,
  Badge
} from 'react-bootstrap'
import {
  Download,
  Calendar,
  FileSpreadsheet,
  Eye,
  AlertTriangle,
  CheckCircle,
  Filter,
  Clock,
  User,
  Briefcase
} from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import { ReportItem, DownloadReportsRequest } from '../../config/api'

const DownloadReports: React.FC = () => {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reportsData, setReportsData] = useState<ReportItem[]>([])
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [previewLoaded, setPreviewLoaded] = useState(false)

  // Set default dates (last 30 days)
  React.useEffect(() => {
    const today = new Date()
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    
    setStartDate(jobsService.formatDateForAPI(thirtyDaysAgo))
    setEndDate(jobsService.formatDateForAPI(today))
  }, [])

  const handlePreviewReports = async () => {
    if (!startDate || !endDate) {
      setError('Please select both start and end dates')
      return
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError('Start date cannot be after end date')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const filters: DownloadReportsRequest = {
        startDate,
        endDate
      }

      const response = await jobsService.getReportsData(filters)
      
      if (response.responseCode === 'OK') {
        setReportsData(response.response)
        setPreviewLoaded(true)
        setSuccess(`Found ${response.response.length} reports for the selected date range`)
        setTimeout(() => setSuccess(null), 3000)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch reports')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports')
      setReportsData([])
      setPreviewLoaded(false)
    } finally {
      setLoading(false)
    }
  }

  const convertToCSV = (data: ReportItem[]): string => {
    if (data.length === 0) return ''

    // Define CSV headers
    const headers = [
      'Task Name',
      'Job Name',
      'Client Name',
      'Assigned To',
      'Creator',
      'Verifier',
      'Task Status',
      'Job Status',
      'Rework Count',
      'Is Overdue',
      'HOD Overdue Days',
      'Start Date',
      'End Date',
      'Date Assigned',
      'Date Finished',
      'Date Approved',
      'Job Start Date',
      'Job End Date',
      'Job Finished Date'
    ]

    // Create CSV content
    const csvContent = [
      headers.join(','), // Header row
      ...data.map(item => [
        `"${item.taskName || ''}"`,
        `"${item.jobName || ''}"`,
        `"${item.clientName || ''}"`,
        `"${item.assignedTo || ''}"`,
        `"${item.creator || ''}"`,
        `"${item.verifier || 'N/A'}"`,
        `"${item.taskStatus || ''}"`,
        `"${item.jobStatus || ''}"`,
        item.reworkCount || 0,
        item.isTaskOverdue ? 'Yes' : 'No',
        item.hodOverdueDays ?? 0,
        `"${item.jobStartDate ? formatDate(item.jobStartDate) : 'N/A'}"`,
        `"${item.endDate ? formatDate(item.endDate) : 'N/A'}"`,
        `"${item.dateAssigned ? formatDate(item.dateAssigned) : 'N/A'}"`,
        `"${item.dateFinished ? formatDate(item.dateFinished) : 'N/A'}"`,
        `"${item.dateAproved ? formatDate(item.dateAproved) : 'N/A'}"`,
        `"${item.jobStartDate ? formatDate(item.jobStartDate) : 'N/A'}"`,
        `"${item.jobEndDate ? formatDate(item.jobEndDate) : 'N/A'}"`,
        `"${item.jobFinishedDate ? formatDate(item.jobFinishedDate) : 'N/A'}"`
      ].join(','))
    ].join('\n')

    return csvContent
  }

  const downloadAsExcel = (csvContent: string, filename: string) => {
    // Create a Blob with CSV content that Excel can open
    const blob = new Blob(['\uFEFF' + csvContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    })
    
    // Create download link
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', filename)
    link.style.visibility = 'hidden'
    
    // Trigger download
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleDownloadExcel = () => {
    if (!startDate || !endDate) {
      setError('Please select both start and end dates')
      return
    }

    if (reportsData.length === 0) {
      setError('No data available to download. Please preview reports first.')
      return
    }

    setDownloading(true)
    setError(null)

    try {
      // Convert existing data to CSV format
      const csvContent = convertToCSV(reportsData)
      
      if (!csvContent) {
        throw new Error('No data to export')
      }

      // Generate filename with date range and timestamp
      const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss')
      const filename = `reports_${startDate}_to_${endDate}_${timestamp}.csv`
      
      // Download the file
      downloadAsExcel(csvContent, filename)
      
      setSuccess(`Excel file exported successfully! ${reportsData.length} records from ${moment(startDate).format('MMM DD, YYYY')} to ${moment(endDate).format('MMM DD, YYYY')}`)
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export Excel file')
    } finally {
      setDownloading(false)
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
    return moment(dateString).format('MMM DD, YYYY HH:mm')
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
          <Download size={24} className="me-2" />
          Download Reports
        </h2>
        <p className="text-muted mb-0">Generate and download comprehensive task and job reports</p>
      </div>

      {success && (
        <Alert variant="success" className="mb-4">
          <CheckCircle size={16} className="me-2" />
          {success}
        </Alert>
      )}

      {error && (
        <Alert variant="danger" className="mb-4">
          <AlertTriangle size={16} className="me-2" />
          {error}
        </Alert>
      )}

      {/* Date Filter Card */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <h5 className="mb-3 d-flex align-items-center">
            <Filter size={18} className="me-2" />
            Report Filters
          </h5>
          
          <Row className="align-items-end">
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">
                  <Calendar size={16} className="me-2" />
                  Start Date
                </Form.Label>
                <Form.Control
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={loading || downloading}
                />
              </Form.Group>
            </Col>
            
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">
                  <Calendar size={16} className="me-2" />
                  End Date
                </Form.Label>
                <Form.Control
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={loading || downloading}
                />
              </Form.Group>
            </Col>
            
            <Col md={4}>
              <div className="d-flex gap-2 mb-3">
                <Button
                  variant="primary"
                  onClick={handlePreviewReports}
                  disabled={loading || downloading}
                  className="d-flex align-items-center"
                >
                  {loading ? (
                    <Spinner animation="border" size="sm" className="me-2" />
                  ) : (
                    <Eye size={16} className="me-2" />
                  )}
                  {loading ? 'Loading...' : 'Preview Reports'}
                </Button>
                
                {previewLoaded && (
                  <Button
                    variant="success"
                    onClick={handleDownloadExcel}
                    disabled={loading || downloading || reportsData.length === 0}
                    className="d-flex align-items-center"
                  >
                    {downloading ? (
                      <Spinner animation="border" size="sm" className="me-2" />
                    ) : (
                      <FileSpreadsheet size={16} className="me-2" />
                    )}
                    {downloading 
                      ? 'Exporting...' 
                      : `Export to Excel (${reportsData.length} records)`
                    }
                  </Button>
                )}
              </div>
            </Col>
          </Row>

          {startDate && endDate && (
            <div className="mt-2">
              <small className="text-muted">
                Report period: <strong>{moment(startDate).format('MMM DD, YYYY')}</strong> to <strong>{moment(endDate).format('MMM DD, YYYY')}</strong>
                ({moment(endDate).diff(moment(startDate), 'days') + 1} days)
              </small>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Reports Preview */}
      {previewLoaded && (
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-light border-0">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0 d-flex align-items-center">
                <FileSpreadsheet size={18} className="me-2" />
                Reports Preview ({reportsData.length} records)
              </h5>
              {reportsData.length > 0 && (
                <Badge bg="primary" className="fs-6">
                  Ready for Download
                </Badge>
              )}
            </div>
          </Card.Header>
          
          <Card.Body className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <div className="mt-3">
                  <h6>Loading reports...</h6>
                </div>
              </div>
            ) : reportsData.length > 0 ? (
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th className="border-0 fw-semibold">Task & Job Details</th>
                      <th className="border-0 fw-semibold">Client</th>
                      <th className="border-0 fw-semibold">Status & Progress</th>
                      <th className="border-0 fw-semibold">Overdue</th>
                      <th className="border-0 fw-semibold">People Involved</th>
                      <th className="border-0 fw-semibold">Timeline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportsData.slice(0, 10).map((report, index) => (
                      <tr key={index}>
                        <td className="py-3">
                          <div>
                            <h6 className="mb-1 fw-semibold">{report.taskName}</h6>
                            <div className="d-flex align-items-center text-muted small">
                              <Briefcase size={14} className="me-1" />
                              <span>{report.jobName}</span>
                            </div>
                            {report.reworkCount > 0 && (
                              <Badge bg="warning" className="small mt-1">
                                Rework: {report.reworkCount}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3">
                          <small className="fw-semibold">{report.clientName || 'N/A'}</small>
                        </td>
                        <td className="py-3">
                          <div className="small">
                            <div className="mb-1">
                              <Badge bg={getStatusBadgeVariant(report.taskStatus)}>
                                {report.taskStatus}
                              </Badge>
                            </div>
                            <div>
                              <strong>Job:</strong>
                              <Badge bg={getStatusBadgeVariant(report.jobStatus)} className="ms-1">
                                {report.jobStatus}
                              </Badge>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          {report.isTaskOverdue ? (
                            <div>
                              <Badge bg="danger" className="d-flex align-items-center" style={{ width: 'fit-content' }}>
                                <AlertTriangle size={12} className="me-1" />
                                Overdue
                              </Badge>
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
                          <div className="small">
                            <div className="d-flex align-items-center mb-1">
                              <User size={14} className="text-muted me-1" />
                              <span><strong>Assigned:</strong> {report.assignedTo}</span>
                            </div>
                            <div className="mb-1">
                              <strong>Creator:</strong> {report.creator}
                            </div>
                            {report.verifier && (
                              <div>
                                <strong>Verifier:</strong> {report.verifier}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="small">
                            <div className="d-flex align-items-center mb-1">
                              <Clock size={14} className="text-muted me-1" />
                              <span><strong>Assigned:</strong> {formatDate(report.dateAssigned)}</span>
                            </div>
                            {report.dateFinished && (
                              <div className="mb-1">
                                <strong>Finished:</strong> {formatDate(report.dateFinished)}
                              </div>
                            )}
                            {report.dateAproved && (
                              <div>
                                <strong>Approved:</strong> {formatDate(report.dateAproved)}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                
                {reportsData.length > 10 && (
                  <div className="p-3 bg-light text-center">
                    <small className="text-muted">
                      Showing first 10 of {reportsData.length} records. 
                      <strong> Export to Excel to view all filtered data.</strong>
                    </small>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-5">
                <FileSpreadsheet size={64} className="text-muted mb-3" />
                <h4>No Reports Found</h4>
                <p className="text-muted">
                  No reports were found for the selected date range. 
                  Try adjusting your date filters.
                </p>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Instructions Card */}
      {!previewLoaded && (
        <Card className="border-0 shadow-sm bg-light">
          <Card.Body className="text-center py-5">
            <FileSpreadsheet size={64} className="text-muted mb-3" />
            <h4>Generate Reports</h4>
            <p className="text-muted mb-4">
              Select a date range and click "Preview Reports" to see available data, 
              then download as Excel spreadsheet.
            </p>
            <div className="row g-3 justify-content-center">
              <div className="col-auto">
                <div className="d-flex align-items-center text-muted small">
                  <CheckCircle size={16} className="text-success me-2" />
                  Task details and status
                </div>
              </div>
              <div className="col-auto">
                <div className="d-flex align-items-center text-muted small">
                  <CheckCircle size={16} className="text-success me-2" />
                  Job progress tracking
                </div>
              </div>
              <div className="col-auto">
                <div className="d-flex align-items-center text-muted small">
                  <CheckCircle size={16} className="text-success me-2" />
                  User assignments and verification
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  )
}

export default DownloadReports 