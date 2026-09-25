import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Spinner, 
  Alert, 
  Badge
} from 'react-bootstrap'
import { 
  CheckSquare, 
  Calendar, 
  Clock, 
  MessageSquare, 
  AlertTriangle,
  User,
  Briefcase,
  CheckCircle,
  Send
} from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import { UserPendingTask } from '../../config/api'
import TaskCommentsModal from './TaskCommentsModal'
import SubmitTaskModal from './SubmitTaskModal'

const PendingJobsToFinish: React.FC = () => {
  const [pendingTasks, setPendingTasks] = useState<UserPendingTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Chat modal state
  const [showChatModal, setShowChatModal] = useState(false)
  const [chatTaskId, setChatTaskId] = useState<number | null>(null)
  const [chatTaskName, setChatTaskName] = useState('')
  
  // Submit task modal state
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<UserPendingTask | null>(null)

  useEffect(() => {
    fetchPendingTasks()
  }, [])

  const fetchPendingTasks = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await jobsService.getUserPendingTasks()
      
      if (response.responseCode === 'OK') {
        setPendingTasks(response.response)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch pending tasks')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load pending tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleViewComments = (task: UserPendingTask) => {
    setChatTaskId(task.id)
    setChatTaskName(task.taskName)
    setShowChatModal(true)
  }

  const handleSubmitTask = (task: UserPendingTask) => {
    setSelectedTask(task)
    setShowSubmitModal(true)
  }

  const handleTaskSubmitted = () => {
    // Refresh the tasks list after successful submission
    fetchPendingTasks()
    setSelectedTask(null)
  }

  const getStatusBadgeVariant = (statusName: string) => {
    switch (statusName.toLowerCase()) {
      case 'active':
        return 'primary'
      case 'pending':
        return 'warning'
      case 'verified':
        return 'success'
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
      case 'pending':
        return <AlertTriangle size={14} className="me-1" />
      case 'verified':
        return <CheckCircle size={14} className="me-1" />
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return moment(dateString).format('MMM DD, YYYY HH:mm')
  }

  const isTaskOverdue = (endDate: string) => {
    if (!endDate) return false
    return moment().isAfter(moment(`${endDate}Z`))
  }

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Pending Tasks...</h5>
            <p className="text-muted">Fetching your pending tasks</p>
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
                <Clock size={24} className="me-2" />
                Pending Jobs to Finish
              </h2>
              <small className="text-muted">Tasks assigned to you that need completion</small>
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

        {/* Summary Cards */}
        <Row className="mb-4">
          <Col md={4}>
            <Card className="border-0 shadow-sm bg-primary text-white">
              <Card.Body className="text-center">
                <CheckSquare size={32} className="mb-2" />
                <h4 className="mb-1">{pendingTasks.length}</h4>
                <small>Total Pending Tasks</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="border-0 shadow-sm bg-warning text-white">
              <Card.Body className="text-center">
                <AlertTriangle size={32} className="mb-2" />
                <h4 className="mb-1">
                  {pendingTasks.filter(task => isTaskOverdue(task.endDate)).length}
                </h4>
                <small>Overdue Tasks</small>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="border-0 shadow-sm bg-success text-white">
              <Card.Body className="text-center">
                <Clock size={32} className="mb-2" />
                <h4 className="mb-1">
                  {pendingTasks.filter(task => !isTaskOverdue(task.endDate)).length}
                </h4>
                <small>On Time Tasks</small>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Task Cards */}
        {pendingTasks.length === 0 ? (
          <Card className="shadow-sm">
            <Card.Body className="text-center py-5">
              <CheckSquare size={48} className="text-muted mb-3" />
              <h5 className="text-muted">No pending tasks</h5>
              <p className="text-muted mb-0">You don't have any pending tasks to complete at the moment.</p>
            </Card.Body>
          </Card>
        ) : (
          <Row>
            {pendingTasks.map((task) => (
              <Col lg={6} xl={4} key={task.id} className="mb-4">
                <Card className={`shadow-sm h-100 ${isTaskOverdue(task.endDate) ? 'border-warning' : ''}`}>
                  <Card.Header className="bg-light border-0">
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <h6 className="mb-1 fw-bold text-dark">{task.taskName}</h6>
                        <small className="text-muted">Task #{task.taskNumber}</small>
                      </div>
                      <Badge 
                        bg={getStatusBadgeVariant(task.statusName)}
                        className="d-flex align-items-center"
                      >
                        {getStatusIcon(task.statusName)}
                        {task.statusName}
                      </Badge>
                    </div>
                  </Card.Header>

                  <Card.Body className="d-flex flex-column">
                    <div className="flex-grow-1">
                      <p className="text-muted small mb-3">
                        {task.taskDescription}
                      </p>

                      {/* Job Information */}
                      <div className="mb-3">
                        <div className="d-flex align-items-center mb-2">
                          <Briefcase size={14} className="me-2 text-muted" />
                          <small className="fw-semibold text-dark">{task.jobName}</small>
                        </div>
                        {task.CreatedByName && (
                          <div className="d-flex align-items-center mb-2">
                            <User size={14} className="me-2 text-muted" />
                            <small className="text-muted">Created by: {task.CreatedByName}</small>
                          </div>
                        )}
                      </div>

                      {/* Dates */}
                      <div className="mb-3">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <div className="d-flex align-items-center">
                            <Calendar size={12} className="me-1 text-muted" />
                            <small className="text-muted">Start:</small>
                          </div>
                          <small className="text-dark">{formatDate(new Date(`${task.startDate}Z`))}</small>
                        </div>
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <div className="d-flex align-items-center">
                            <Calendar size={12} className="me-1 text-muted" />
                            <small className="text-muted">Due:</small>
                          </div>
                          <small className={isTaskOverdue(task.endDate) ? 'text-danger fw-bold' : 'text-dark'}>
                            {formatDate(new Date(`${task.endDate}Z`))}
                            {isTaskOverdue(task.endDate) && ' (Overdue)'}
                          </small>
                        </div>
                        
                      </div>

                      {/* Rework Count */}
                      {task.userTaskRework > 0 && (
                        <div className="mb-3">
                          <Badge bg="warning" className="w-100">
                            Rework Count: {task.userTaskRework}
                          </Badge>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="d-grid gap-2">
                      <Button 
                        variant="success" 
                        onClick={() => handleSubmitTask(task)}
                        className="d-flex align-items-center justify-content-center"
                      >
                        <Send size={16} className="me-2" />
                        Submit Task
                      </Button>
                      <Button 
                        variant="outline-info" 
                        onClick={() => handleViewComments(task)}
                        className="d-flex align-items-center justify-content-center"
                      >
                        <MessageSquare size={16} className="me-2" />
                        View Chats
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {/* Task Comments Modal */}
        <TaskCommentsModal
          show={showChatModal}
          onHide={() => setShowChatModal(false)}
          taskId={chatTaskId || 0}
          taskName={chatTaskName}
        />

        {/* Submit Task Modal */}
        <SubmitTaskModal
          show={showSubmitModal}
          onHide={() => setShowSubmitModal(false)}
          task={selectedTask}
          onTaskSubmitted={handleTaskSubmitted}
        />
      </div>
    </div>
  )
}

export default PendingJobsToFinish 