import React, { useState, useEffect } from 'react'
import { Modal, Button, Table, Badge, Spinner, Alert } from 'react-bootstrap'
import { X, AlertTriangle, Clock, CheckCircle, BarChart3, Briefcase, Calendar, User } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { DetailedReportData, DetailedReportJob } from '../../config/api'
import authService from '../../services/authService'

interface DashboardDetailModalProps {
  show: boolean
  onHide: () => void
  cardType: 'overdue' | 'ongoing' | 'in_review' | 'to_review'
  cardTitle: string
}

const DashboardDetailModal: React.FC<DashboardDetailModalProps> = ({
  show,
  onHide,
  cardType,
  cardTitle
}) => {
  const [data, setData] = useState<DetailedReportData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (show) {
      fetchDetailedData()
    }
  }, [show, cardType])

  const fetchDetailedData = async () => {
    setLoading(true)
    setError(null)

    try {
      const userId = authService.getCurrentUserId()
      if (!userId) {
        throw new Error('User ID not found')
      }

      const response = await jobsService.getDetailedReport(userId)
      
      if (response.responseCode === 'OK') {
        setData(response.response)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch detailed data')
      }
    } catch (err) {
      console.error('Detailed data fetch error:', err)
      setError(err instanceof Error ? err.message : 'Failed to load detailed data')
    } finally {
      setLoading(false)
    }
  }

  const getRelevantJobs = (): DetailedReportJob[] => {
    if (!data) return []
    
    switch (cardType) {
      case 'overdue':
        return data.overDuetasks || []
      case 'ongoing':
        return data.onGoingTasks || []
      case 'in_review':
        return data.tasksInReview || []
      case 'to_review':
        return data.tasksToReview || []
      default:
        return []
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'primary'
      case 'completed':
        return 'success'
      case 'verified':
        return 'success'
      case 'overdue':
        return 'danger'
      case 'pending':
        return 'warning'
      default:
        return 'secondary'
    }
  }

  const getCardIcon = () => {
    switch (cardType) {
      case 'overdue':
        return <AlertTriangle className="text-danger" size={20} />
      case 'ongoing':
        return <Clock className="text-warning" size={20} />
      case 'in_review':
        return <BarChart3 className="text-info" size={20} />
      case 'to_review':
        return <CheckCircle className="text-success" size={20} />
      default:
        return <Briefcase size={20} />
    }
  }

  const jobs = getRelevantJobs()

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header className="bg-light border-0">
        <Modal.Title className="d-flex align-items-center">
          {getCardIcon()}
          <span className="ms-2">{cardTitle}</span>
          {!loading && jobs.length > 0 && (
            <Badge bg="primary" className="ms-2">{jobs.length} items</Badge>
          )}
        </Modal.Title>
        <Button variant="outline-secondary" onClick={onHide} className="btn-sm">
          <X size={16} />
        </Button>
      </Modal.Header>

      <Modal.Body className="p-0">
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <div className="mt-3">
              <h6>Loading detailed data...</h6>
              <small className="text-muted">Please wait while we fetch the information</small>
            </div>
          </div>
        ) : error ? (
          <div className="p-4">
            <Alert variant="danger">
              <AlertTriangle size={16} className="me-2" />
              {error}
            </Alert>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-5">
            {getCardIcon()}
            <h5 className="mt-3">No Data Found</h5>
            <p className="text-muted">No {cardTitle.toLowerCase()} items at the moment.</p>
          </div>
        ) : (
          <div className="p-0">
            {/* Summary Bar */}
            <div className="bg-light px-4 py-3 border-bottom">
              <div className="row text-center">
                <div className="col-md-3">
                  <div className="fw-bold text-primary">{jobs.length}</div>
                  <small className="text-muted">Total Items</small>
                </div>
                <div className="col-md-3">
                  <div className="fw-bold text-success">
                    {jobs.filter(job => job.statusName.toLowerCase() === 'completed' || job.statusName.toLowerCase() === 'verified').length}
                  </div>
                  <small className="text-muted">Completed</small>
                </div>
                <div className="col-md-3">
                  <div className="fw-bold text-warning">
                    {jobs.filter(job => job.statusName.toLowerCase() === 'active' || job.statusName.toLowerCase() === 'pending').length}
                  </div>
                  <small className="text-muted">Active</small>
                </div>
                <div className="col-md-3">
                  <div className="fw-bold text-info">{jobs.reduce((total, job) => total + job.taskCount, 0)}</div>
                  <small className="text-muted">Total Tasks</small>
                </div>
              </div>
            </div>

            {/* Jobs Table */}
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-white border-bottom">
                  <tr>
                    <th className="border-0 fw-semibold ps-4">Job Details</th>
                    <th className="border-0 fw-semibold">Client & Status</th>
                    <th className="border-0 fw-semibold">Tasks & Progress</th>
                    <th className="border-0 fw-semibold">Timeline</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job, index) => (
                    <tr key={`${job.id}-${index}`}>
                      <td className="ps-4 py-3">
                        <div>
                          <h6 className="fw-bold mb-1 d-flex align-items-center">
                            <Briefcase size={16} className="me-2 text-primary" />
                            {job.jobName}
                          </h6>
                          <p className="text-muted mb-1 small">{job.jobDescription}</p>
                          {job.jobNumber && (
                            <Badge bg="outline-secondary" className="small">
                              {job.jobNumber}
                            </Badge>
                          )}
                          {job.jobTypeName && (
                            <Badge bg="info" className="small ms-1">
                              {job.jobTypeName}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <div>
                          <div className="d-flex align-items-center mb-2">
                            <User size={14} className="me-2 text-muted" />
                            <strong className="small">{job.clientName}</strong>
                          </div>
                          <Badge bg={getStatusBadgeVariant(job.statusName)}>
                            {job.statusName}
                          </Badge>
                          {job.isJobOverDue && (
                            <Badge bg="danger" className="ms-1 small">Overdue</Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="text-center">
                          <div className="fw-bold text-primary mb-1">{job.taskCount}</div>
                          <small className="text-muted d-block">Total Tasks</small>
                          {job.taskAssigned > 0 && (
                            <div className="mt-1">
                              <Badge bg="warning" className="small">
                                {job.taskAssigned} Assigned
                              </Badge>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="small">
                          {job.dateCreated && (
                            <div className="d-flex align-items-center mb-1">
                              <Calendar size={12} className="me-1 text-muted" />
                              <span>
                                <strong>Created:</strong> {new Date(job.dateCreated).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                          {job.dateIn && (
                            <div className="mb-1">
                              <strong>Start:</strong> {new Date(job.dateIn).toLocaleDateString()}
                            </div>
                          )}
                          {job.dateOut && (
                            <div className="mb-1">
                              <strong>Due:</strong> {new Date(job.dateOut).toLocaleDateString()}
                            </div>
                          )}
                          {job.dateFinished && (
                            <div className="text-success">
                              <strong>Finished:</strong> {new Date(job.dateFinished).toLocaleDateString()}
                            </div>
                          )}
                          {job.lastModifiedByName && (
                            <div className="text-muted mt-1">
                              <small>Modified by: {job.lastModifiedByName}</small>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer className="border-0 bg-light">
        <div className="d-flex justify-content-between align-items-center w-100">
          <small className="text-muted">
            {jobs.length > 0 && `Showing ${jobs.length} ${cardTitle.toLowerCase()} items`}
          </small>
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  )
}

export default DashboardDetailModal