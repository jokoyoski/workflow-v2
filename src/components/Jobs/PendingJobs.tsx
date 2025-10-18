import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Spinner, 
  Alert, 
  Pagination,
  Badge,
  ListGroup,
  Modal,
  Form
} from 'react-bootstrap'
import { 
  CheckSquare, 
  Calendar, 
  Clock, 
  Download, 
  MessageSquare, 
  AlertTriangle,
  File,
  CheckCircle,
  X
} from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { PendingTaskItem, PendingTasksFilters, ApproveTaskRequest, RejectTaskRequest } from '../../config/api'
import TaskCommentsModal from './TaskCommentsModal'

const PendingJobs: React.FC = () => {
  const [pendingTasks, setPendingTasks] = useState<PendingTaskItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize] = useState(10)
  
  // Modal state
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<PendingTaskItem | null>(null)
  const [submitAction, setSubmitAction] = useState<'approve' | 'reject' | null>(null)
  const [submitComment, setSubmitComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // Chat modal state
  const [showChatModal, setShowChatModal] = useState(false)
  const [chatTaskId, setChatTaskId] = useState<number | null>(null)
  const [chatTaskName, setChatTaskName] = useState('')

  useEffect(() => {
    fetchPendingTasks()
  }, [currentPage])

  const fetchPendingTasks = async () => {
    setLoading(true)
    setError(null)

    try {
      // Get current user data to get reviewer ID
      const userData = authService.getUserData()
      if (!userData?.id) {
        throw new Error('User ID not found. Please log in again.')
      }

      const filters: PendingTasksFilters = {
        reviewerId: userData.id,
        pageNumber: currentPage,
        pageSize: pageSize
      }

      const response = await jobsService.getPendingTasks(filters)
      
      if (response.response === 'OK') {
        setPendingTasks(response.items)
        setTotalPages(response.totalPages)
        setTotalItems(parseInt(response.totalItems))
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch pending tasks')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pending tasks')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleSubmitTask = (task: PendingTaskItem, action: 'approve' | 'reject') => {
    setSelectedTask(task)
    setSubmitAction(action)
    setShowSubmitModal(true)
  }

  const handleSubmitConfirm = async () => {
    if (!selectedTask || !submitAction) return

    setSubmitting(true)
    try {
      // Get current user data for userId
      const userData = authService.getUserData()
      if (!userData?.id) {
        throw new Error('User ID not found. Please log in again.')
      }

      if (submitAction === 'approve') {
        const approveData: ApproveTaskRequest = {
          comment: submitComment.trim(),
          taskFileList: [],
          taskId: selectedTask.taskId,
          userId: userData.id
        }

        const response = await jobsService.approveTask(approveData)
        
        if (response.responseCode === 'OK') {
          // Success - show success state
          setSubmitSuccess(true)
          setTimeout(async () => {
            await fetchPendingTasks()
            setShowSubmitModal(false)
            setSelectedTask(null)
            setSubmitAction(null)
            setSubmitComment('')
            setSubmitSuccess(false)
          }, 1500)
        } else {
          throw new Error(response.responseDescription || 'Failed to approve task')
        }
      } else if (submitAction === 'reject') {
        const rejectData: RejectTaskRequest = {
          comment: submitComment.trim(),
          taskId: selectedTask.taskId,
          userId: userData.id,
          isDateRework: false,
          reworkDate: null,
          taskFileList: []
        }

        const response = await jobsService.rejectTask(rejectData)
        
        if (response.responseCode === 'OK') {
          // Success - show success state
          setSubmitSuccess(true)
          setTimeout(async () => {
            await fetchPendingTasks()
            setShowSubmitModal(false)
            setSelectedTask(null)
            setSubmitAction(null)
            setSubmitComment('')
            setSubmitSuccess(false)
          }, 1500)
        } else {
          throw new Error(response.responseDescription || 'Failed to reject task')
        }
      }
    } catch (error) {
      console.error('Submit error:', error)
      // You could add a toast notification here for errors
      alert(`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`)
    } finally {
      setSubmitting(false)
    }
  }

  const getTaskStatusBadge = (task: PendingTaskItem) => {
    const now = new Date()
    const endDate = new Date(task.taskEndDate)
    
    if (now > endDate) {
      return <Badge bg="danger">Overdue</Badge>
    } else {
      return <Badge bg="warning">Pending Review</Badge>
    }
  }

  const formatDate = (dateString: string): string => {
    try {
      return moment(dateString).format('MMM DD, YYYY HH:mm')
    } catch {
      return dateString
    }
  }

  const handleShowComments = (task: PendingTaskItem) => {
    setChatTaskId(task.taskId)
    setChatTaskName(task.taskName)
    setShowChatModal(true)
  }

  if (loading && pendingTasks.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Pending Tasks...</h5>
            <p className="text-muted">Fetching tasks for review</p>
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
          <CheckSquare size={24} className="me-2" />
          Pending Jobs to Approve
        </h2>
        <p className="text-muted mb-0">Review and approve/reject submitted tasks</p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          <AlertTriangle size={16} className="me-2" />
          {error}
        </Alert>
      )}

      {/* Main Content */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-primary text-white d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <CheckSquare size={20} className="me-2" />
            <span className="fw-bold">
              {pendingTasks.length === 0 ? 'No Jobs Pending Approval' : `Pending Jobs (${totalItems})`}
            </span>
          </div>
          {pendingTasks.length > 0 && (
            <Button 
              variant="outline-light" 
              size="sm"
              onClick={fetchPendingTasks}
              disabled={loading}
            >
              {loading ? <Spinner animation="border" size="sm" /> : 'Refresh'}
            </Button>
          )}
        </Card.Header>

        <Card.Body>
          {pendingTasks.length === 0 ? (
            <div className="text-center py-5">
              <CheckCircle size={64} className="text-success mb-3" />
              <h4>All caught up!</h4>
              <p className="text-muted">No tasks are pending your approval at the moment.</p>
            </div>
          ) : (
            <>
              <Row>
                {pendingTasks.map((task) => (
                  <Col key={task.taskId} xs={12} sm={6} md={6} lg={4} className="mb-4">
                    <Card className="h-100 border task-card" style={{ transition: 'all 0.2s ease-in-out' }}>
                      <Card.Header className="bg-light d-flex align-items-center justify-content-between">
                        <h6 className="mb-0 fw-bold text-primary">{task.taskName}</h6>
                        {getTaskStatusBadge(task)}
                      </Card.Header>

                      <Card.Body className="d-flex flex-column">
                        <div className="mb-3">
                          <div className="mb-2">
                            <strong className="text-success small">Task Description:</strong>
                            <p className="mb-0 small">{task.taskDescription}</p>
                          </div>
                          
                          <hr className="my-2" />
                          
                          <div className="mb-2">
                            <strong className="text-success small">Job:</strong>
                            <p className="mb-0 small fw-semibold">{task.jobName}</p>
                            <p className="mb-0 small text-muted">{task.jobDescription}</p>
                          </div>
                          
                          <hr className="my-2" />
                          
                          <div className="small">
                            <div className="d-flex align-items-center mb-1">
                              <Calendar size={14} className="text-muted me-2" />
                              <span><strong>Job Start:</strong> {moment(`${task.jobStartDate}Z`).format('MMM DD, YYYY HH:mm')}</span>
                            </div>
                            <div className="d-flex align-items-center mb-1">
                              <Clock size={14} className="text-muted me-2" />
                              <span><strong>Job End:</strong> {moment(`${task.jobEndDate}`).format('MMM DD, YYYY HH:mm')}</span>
                            </div>
                            <div className="d-flex align-items-center mb-1">
                              <CheckCircle size={14} className="text-success me-2" />
                              <span><strong>Task Start:</strong> {moment(`${task.tStartDate}Z`).format('MMM DD, YYYY HH:mm')}</span>
                            </div>
                            <div className="d-flex align-items-center">
                              <AlertTriangle size={14} className="text-warning me-2" />
                              <span><strong>Task Deadline:</strong> {moment(`${task.taskEndDate}Z`).format('MMM DD, YYYY HH:mm')}</span>
                            </div>
                          </div>
                        </div>

                        {/* Files Section */}
                        {(() => {
                          // Debug: Log task data for this specific task
                          console.log(`Task ${task.id} (${task.taskName}) file data:`, {
                            taskFileList: task.taskFileList,
                            fileCount: task.taskFileList?.length || 0,
                            hasFiles: task.taskFileList && task.taskFileList.length > 0
                          })
                          
                          return task.taskFileList && task.taskFileList.length > 0 ? (
                            <div className="mb-3">
                              <strong className="small text-success">Attached Files ({task.taskFileList.length}):</strong>
                              <ListGroup variant="flush" className="border rounded mt-2">
                                {task.taskFileList.map((file, index) => (
                                  <ListGroup.Item key={index} className="d-flex align-items-center justify-content-between py-2 px-3">
                                    <div className="d-flex align-items-center">
                                      <File size={14} className="text-muted me-2" />
                                      <span className="small">{file.fileName}</span>
                                    </div>
                                    <Button
                                      variant="outline-success"
                                      size="sm"
                                      href={file.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <Download size={12} />
                                    </Button>
                                  </ListGroup.Item>
                                ))}
                              </ListGroup>
                            </div>
                          ) : (
                            <div className="mb-3">
                              <small className="text-muted">No files attached</small>
                            </div>
                          )
                        })()}

                        {/* Action Buttons */}
                        <div className="mt-auto">
                          <div className="d-flex gap-2 mb-2">
                            <Button
                              variant="success"
                              size="sm"
                              className="flex-fill"
                              onClick={() => handleSubmitTask(task, 'approve')}
                            >
                              <CheckCircle size={14} className="me-1" />
                              Approve
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              className="flex-fill"
                              onClick={() => handleSubmitTask(task, 'reject')}
                            >
                              <X size={14} className="me-1" />
                              Reject
                            </Button>
                          </div>
                          
                          <Button
                            variant="outline-info"
                            size="sm"
                            className="w-100"
                            onClick={() => handleShowComments(task)}
                          >
                            <MessageSquare size={14} className="me-1" />
                            Previous Chats
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4">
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
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Submit Task Modal */}
      <Modal show={showSubmitModal} onHide={() => setShowSubmitModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {submitAction === 'approve' ? 'Approve Task' : 'Reject Task'}
          </Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {submitSuccess ? (
            <div className="text-center py-4">
              <CheckCircle size={48} className="text-success mb-3" />
              <h5 className="text-success">
                Task {submitAction === 'approve' ? 'Approved' : 'Rejected'} Successfully!
              </h5>
              <p className="text-muted">
                The task has been {submitAction === 'approve' ? 'approved' : 'sent for rework'}.
              </p>
            </div>
          ) : selectedTask && (
            <>
              <div className="mb-3">
                <h6>Task: {selectedTask.taskName}</h6>
                <p className="text-muted small">Job: {selectedTask.jobName}</p>
              </div>
              
              <Form.Group>
                <Form.Label>
                  {submitAction === 'approve' ? 'Approval Comments' : 'Rejection Reason'} 
                  <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  placeholder={
                    submitAction === 'approve' 
                      ? 'Add comments about the approval...' 
                      : 'Explain why this task is being rejected...'
                  }
                  value={submitComment}
                  onChange={(e) => setSubmitComment(e.target.value)}
                  disabled={submitting}
                />
              </Form.Group>
              
              {submitAction === 'reject' && (
                <Alert variant="warning" className="mt-3">
                  <AlertTriangle size={16} className="me-2" />
                  <strong>Note:</strong> Rejecting this task will require the assignee to rework and resubmit.
                </Alert>
              )}
            </>
          )}
        </Modal.Body>
        
        {!submitSuccess && (
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={() => setShowSubmitModal(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button 
              variant={submitAction === 'approve' ? 'success' : 'danger'}
              onClick={handleSubmitConfirm}
              disabled={!submitComment.trim() || submitting}
            >
              {submitting && <Spinner animation="border" size="sm" className="me-2" />}
              {submitAction === 'approve' ? 'Approve Task' : 'Reject Task'}
            </Button>
          </Modal.Footer>
        )}
      </Modal>

      {/* Task Comments Modal */}
      <TaskCommentsModal
        show={showChatModal}
        onHide={() => setShowChatModal(false)}
        taskId={chatTaskId || 0}
        taskName={chatTaskName}
      />
    </div>
  )
}

export default PendingJobs 