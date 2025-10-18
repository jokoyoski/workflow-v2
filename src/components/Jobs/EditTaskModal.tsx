import React, { useState, useEffect } from 'react'
import { Modal, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap'
import { Edit3, Save, X, CheckCircle } from 'lucide-react'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { TaskDetail, ApiResponse } from '../../config/api'

interface EditTaskModalProps {
  show: boolean
  onHide: () => void
  task: TaskDetail | null
  onTaskUpdated: () => void
}

interface EditTaskRequest {
  id: number
  taskName: string
  taskDescription: string
  startDate: string
  endDate: string
  statusId: number
  jobId: number
  userId: number
  lastModifiedBy: number
  createdBy: number
  reviewerList: Array<{id: number, name: string}>
  userList: Array<{id: number, name: string}>
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({ show, onHide, task, onTaskUpdated }) => {
  const [formData, setFormData] = useState<EditTaskRequest>({
    id: 0,
    taskName: '',
    taskDescription: '',
    startDate: '',
    endDate: '',
    statusId: 1,
    jobId: 0,
    userId: 0,
    lastModifiedBy: 0,
    createdBy: 0,
    reviewerList: [],
    userList: []
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Status options
  const statusOptions = [
    { value: 1, label: 'Active' },
    { value: 2, label: 'Pending' },
    { value: 3, label: 'Completed' },
    { value: 4, label: 'Cancelled' }
  ]

  useEffect(() => {
    if (task && show) {
      const currentUserId = authService.getCurrentUserId()
      
      const formData = {
        id: task.id,
        taskName: task.taskName,
        taskDescription: task.taskDescription,
        startDate: task.startDate ? new Date(task.startDate).toISOString().slice(0, 16) : '',
        endDate: task.endDate ? new Date(task.endDate).toISOString().slice(0, 16) : '',
        statusId: task.statusId,
        jobId: task.jobId,
        userId: task.userId || 0, // Original user assigned to the task
        lastModifiedBy: currentUserId || 0, // Current user updating the task
        createdBy: task.createdBy || currentUserId || 0, // Creator of the task
        reviewerList: task.reviewerList || [], // List of reviewers
        userList: task.userList || [] // List of users assigned to the task
      }
      
      console.log('EditTaskModal - Task data:', {
        taskUserId: task.userId,
        currentUserId: currentUserId,
        formData: formData
      })
      
      setFormData(formData)
      setError(null)
      setSuccess(null)
    }
  }, [task, show])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'statusId' ? parseInt(value) : value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      // Check if user is admin
      const userData = authService.getUserData()
      const isAdmin = userData?.userType === 'Admin' || userData?.userType === 'Super Admin'
      
      if (!isAdmin) {
        throw new Error('Only administrators can edit tasks')
      }

      // Validate required fields
      if (!formData.taskName.trim()) {
        throw new Error('Task name is required')
      }
      if (!formData.taskDescription.trim()) {
        throw new Error('Task description is required')
      }
      if (!formData.startDate) {
        throw new Error('Start date is required')
      }
      if (!formData.endDate) {
        throw new Error('End date is required')
      }

      // Validate dates
      const startDate = new Date(formData.startDate)
      const endDate = new Date(formData.endDate)
      
      if (startDate >= endDate) {
        throw new Error('End date must be after start date')
      }

      const response: ApiResponse<any> = await jobsService.updateTask(formData)
      
      if (response.responseCode === 'OK' || response.responseCode === '200' || response.responseCode === '201') {
        setSuccess('Task updated successfully')
        setTimeout(() => {
          onTaskUpdated()
          onHide()
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to update task')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setFormData({
      id: 0,
      taskName: '',
      taskDescription: '',
      startDate: '',
      endDate: '',
      statusId: 1,
      jobId: 0,
      userId: 0,
      lastModifiedBy: 0,
      createdBy: 0,
      reviewerList: [],
      userList: []
    })
    setError(null)
    setSuccess(null)
    onHide()
  }

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton className="bg-warning text-white">
        <Modal.Title className="d-flex align-items-center">
          <Edit3 size={20} className="me-2" />
          Edit Task
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {success && (
          <Alert variant="success" className="mb-3">
            <div className="d-flex align-items-center">
              <CheckCircle size={16} className="me-2" />
              {success}
            </div>
          </Alert>
        )}

        {error && (
          <Alert variant="danger" className="mb-3">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row>
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label>Task Name <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  name="taskName"
                  value={formData.taskName}
                  onChange={handleInputChange}
                  placeholder="Enter task name"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label>Task Description <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="taskDescription"
                  value={formData.taskDescription}
                  onChange={handleInputChange}
                  placeholder="Enter task description"
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Start Date <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>End Date <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="statusId"
                  value={formData.statusId}
                  onChange={handleInputChange}
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Task ID</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.id}
                  disabled
                  className="bg-light"
                />
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          <X size={16} className="me-2" />
          Cancel
        </Button>
        <Button 
          variant="warning" 
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Updating...
            </>
          ) : (
            <>
              <Save size={16} className="me-2" />
              Update Task
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default EditTaskModal
