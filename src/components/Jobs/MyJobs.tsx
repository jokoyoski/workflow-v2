import React, { useState, useEffect } from 'react'
import { Row, Col, Card, Badge, Spinner, Alert, Table, Pagination, Button } from 'react-bootstrap'
import { 
  Briefcase, 
  Calendar, 
  User, 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  History
} from 'lucide-react'
import jobsService from '../../services/jobsService'
import { Job, JobsResponse } from '../../config/api'
import JobHistoryModal from './JobHistoryModal'

const MyJobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize] = useState(10)
  
  // Modal state
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null)

  useEffect(() => {
    fetchMyJobs()
  }, [currentPage])

  const fetchMyJobs = async () => {
    setLoading(true)
    setError(null)

    try {
      const response: JobsResponse = await jobsService.getMyJobs(currentPage, pageSize)
      
      if (response.response === 'OK' || response.responseDescription === 'SUCCESSFUL') {
        setJobs(response.items)
        setTotalPages(response.totalPages)
        setTotalItems(parseInt(response.totalItems))
        setCurrentPage(parseInt(response.currentPage))
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch my jobs')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load my jobs')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleViewHistory = (jobId: number) => {
    setSelectedJobId(jobId)
    setShowHistoryModal(true)
  }

  const handleCloseHistoryModal = () => {
    setShowHistoryModal(false)
    setSelectedJobId(null)
  }

  const getStatusBadgeVariant = (statusName: string) => {
    switch (statusName.toLowerCase()) {
      case 'active':
        return 'primary'
      case 'verified':
        return 'success'
      case 'pending':
        return 'warning'
      case 'cancelled':
        return 'danger'
      default:
        return 'secondary'
    }
  }

  const getStatusIcon = (statusName: string) => {
    switch (statusName.toLowerCase()) {
      case 'active':
        return <Clock size={14} className="me-1" />
      case 'verified':
        return <CheckCircle size={14} className="me-1" />
      case 'pending':
        return <AlertTriangle size={14} className="me-1" />
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Generate pagination items
  const getPaginationItems = () => {
    const items = []
    const startPage = Math.max(1, currentPage - 2)
    const endPage = Math.min(totalPages, currentPage + 2)

    // Previous button
    items.push(
      <Pagination.Prev
        key="prev"
        disabled={currentPage === 1}
        onClick={() => handlePageChange(currentPage - 1)}
      />
    )

    // First page and ellipsis
    if (startPage > 1) {
      items.push(
        <Pagination.Item key={1} onClick={() => handlePageChange(1)}>
          1
        </Pagination.Item>
      )
      if (startPage > 2) {
        items.push(<Pagination.Ellipsis key="start-ellipsis" />)
      }
    }

    // Page numbers
    for (let page = startPage; page <= endPage; page++) {
      items.push(
        <Pagination.Item
          key={page}
          active={page === currentPage}
          onClick={() => handlePageChange(page)}
        >
          {page}
        </Pagination.Item>
      )
    }

    // Last page and ellipsis
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(<Pagination.Ellipsis key="end-ellipsis" />)
      }
      items.push(
        <Pagination.Item key={totalPages} onClick={() => handlePageChange(totalPages)}>
          {totalPages}
        </Pagination.Item>
      )
    }

    // Next button
    items.push(
      <Pagination.Next
        key="next"
        disabled={currentPage === totalPages}
        onClick={() => handlePageChange(currentPage + 1)}
      />
    )

    return items
  }

  if (loading && jobs.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading My Jobs...</h5>
            <p className="text-muted">Fetching your assigned jobs</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      background: 'var(--background-primary)',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div className="bg-white border-bottom py-4 mb-4">
        <div className="px-4">
          <Row className="align-items-center">
            <Col xs={12}>
              <h2 className="mb-0 fw-bold text-primary d-flex align-items-center">
                <User size={24} className="me-2" />
                My Jobs
              </h2>
              <small className="text-muted">Jobs assigned to me</small>
            </Col>
          </Row>
        </div>
      </div>

      <div className="px-4">
        {error && (
          <Alert variant="danger" className="mb-4">
            <AlertTriangle size={16} className="me-2" />
            {error}
          </Alert>
        )}

        {/* Jobs Table */}
        <Card className="shadow-sm">
          <Card.Header className="bg-white py-3">
            <div className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0 fw-semibold text-dark">
                <Briefcase size={16} className="me-2" />
                My Jobs List
              </h6>
              <Badge bg="light" text="dark" className="px-3 py-2">
                {totalItems} Total Jobs
              </Badge>
            </div>
          </Card.Header>

          <Card.Body className="p-0">
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <div className="mt-2">Loading jobs...</div>
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-5">
                <Briefcase size={48} className="text-muted mb-3" />
                <h6 className="text-muted">No jobs found</h6>
                <p className="text-muted mb-0">You don't have any assigned jobs yet.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="border-0 fw-semibold">Job Details</th>
                      <th className="border-0 fw-semibold">Client</th>
                      <th className="border-0 fw-semibold">Status</th>
                      <th className="border-0 fw-semibold">Dates</th>
                      <th className="border-0 fw-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.id}>
                        <td className="py-3">
                          <div>
                            <h6 className="mb-1 fw-semibold text-dark">
                              {job.jobName}
                            </h6>
                            <p className="mb-1 small text-muted" style={{ fontSize: '0.85rem' }}>
                              {job.jobDescription}
                            </p>
                            <Badge bg="light" text="dark" className="small">
                              {job.jobNumber}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="text-dark fw-medium">
                            {job.clientName}
                          </div>
                        </td>
                        <td className="py-3">
                          <Badge 
                            bg={getStatusBadgeVariant(job.statusName)} 
                            className="d-flex align-items-center justify-content-center"
                            style={{ width: 'fit-content' }}
                          >
                            {getStatusIcon(job.statusName)}
                            {job.statusName}
                          </Badge>
                        </td>
                        <td className="py-3">
                          <div className="small">
                            <div className="d-flex align-items-center mb-1">
                              <Calendar size={12} className="me-1 text-muted" />
                              <span className="text-muted">Start:</span>
                              <span className="ms-1 text-dark">{formatDate(job.dateIn)}</span>
                            </div>
                            <div className="d-flex align-items-center">
                              <Calendar size={12} className="me-1 text-muted" />
                              <span className="text-muted">Due:</span>
                              <span className="ms-1 text-dark">{formatDate(job.dateOut)}</span>
                            </div>
                            {job.dateFinished && (
                              <div className="d-flex align-items-center mt-1">
                                <CheckCircle size={12} className="me-1 text-success" />
                                <span className="text-muted">Finished:</span>
                                <span className="ms-1 text-success">{formatDate(job.dateFinished)}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 text-center">
                          <Button 
                            variant="outline-info" 
                            size="sm"
                            title="View Job History"
                            onClick={() => handleViewHistory(job.id)}
                            className="d-flex align-items-center"
                          >
                            <History size={14} className="me-1" />
                            History
                          </Button>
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
            <Card.Footer className="bg-white py-3">
              <div className="d-flex justify-content-between align-items-center">
                <div className="text-muted small">
                  Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} jobs
                </div>
                <Pagination size="sm" className="mb-0">
                  {getPaginationItems()}
                </Pagination>
              </div>
            </Card.Footer>
          )}
        </Card>

        {/* Job History Modal */}
        <JobHistoryModal
          show={showHistoryModal}
          onHide={handleCloseHistoryModal}
          jobId={selectedJobId}
        />
      </div>
    </div>
  )
}

export default MyJobs 