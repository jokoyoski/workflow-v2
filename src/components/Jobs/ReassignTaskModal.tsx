import React, { useState, useEffect } from 'react'
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap'
import { Users, Save, X } from 'lucide-react'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { TaskDetail, ApiResponse, DropdownOption } from '../../config/api'

interface ReassignTaskModalProps {
  show: boolean
  onHide: () => void
  task: TaskDetail | null
  onTaskReassigned: () => void
}

const ReassignTaskModal: React.FC<ReassignTaskModalProps> = ({ show, onHide, task, onTaskReassigned }) => {
  const [selectedUserId, setSelectedUserId] = useState<number>(0)
  const [users, setUsers] = useState<DropdownOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    if (show) {
      fetchUsers()
      setError(null)
      setSuccess(null)
    }
  }, [show])

  useEffect(() => {
    if (task && show) {
      // Set current assigned user as default selection
      setSelectedUserId(task.userId || 0)
    }
  }, [task, show])

  const fetchUsers = async () => {
    try {
      const usersList = await jobsService.getUsers()
      setUsers(usersList)
    } catch (err) {
      setError('Failed to load users')
    }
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
        throw new Error('Only administrators can reassign tasks')
      }

      if (!task) {
        throw new Error('No task selected')
      }

      if (!selectedUserId || selectedUserId === 0) {
        throw new Error('Please select a user to assign the task to')
      }

      const response: ApiResponse<any> = await jobsService.reassignTask(selectedUserId, task.id, task.userId || 0)
      
      if (response.responseCode === 'OK' || response.responseCode === '200' || response.responseCode === '201') {
        setSuccess('Task reassigned successfully')
        setTimeout(() => {
          onTaskReassigned()
          onHide()
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to reassign task')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reassign task')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setSelectedUserId(0)
    setError(null)
    setSuccess(null)
    onHide()
  }

  return (
    <Modal show={show} onHide={handleClose} centered backdrop="static">
      <Modal.Header closeButton className="bg-info text-white">
        <Modal.Title className="d-flex align-items-center">
          <Users size={20} className="me-2" />
          Reassign Task
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {success && (
          <Alert variant="success" className="mb-3">
            <div className="d-flex align-items-center">
              <Users size={16} className="me-2" />
              {success}
            </div>
          </Alert>
        )}

        {error && (
          <Alert variant="danger" className="mb-3">
            {error}
          </Alert>
        )}

        {task && (
          <div className="mb-3">
            <h6 className="text-primary mb-2">Task Details:</h6>
            <div className="bg-light p-3 rounded">
              <div><strong>Task Name:</strong> {task.taskName}</div>
              <div><strong>Task Number:</strong> {task.taskNumber}</div>
              <div><strong>Current Assignee:</strong> <span className="text-primary fw-bold">{
                task.userTasks && task.userTasks.length > 0 
                  ? (task.userTasks[0].email || `${task.userTasks[0].firstName} ${task.userTasks[0].lastName}`)
                  : (task.email || 'Unassigned')
              }</span></div>
              {/* Debug info - remove this later */}
              <div className="mt-2 small text-muted">
                <div>Debug - userTasks: {task.userTasks ? task.userTasks.length : 'null'}</div>
                <div>Debug - email: {task.email || 'null'}</div>
                <div>Debug - userId: {task.userId || 'null'}</div>
              </div>
            </div>
          </div>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Assign to User <span className="text-danger">*</span></Form.Label>
            <Form.Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(parseInt(e.target.value))}
              required
            >
              <option value={0}>Select a user...</option>
              {users.map((user) => (
                <option key={user.value} value={user.value}>
                  {user.label}
                </option>
              ))}
            </Form.Select>
            <Form.Text className="text-muted">
              Select the user you want to assign this task to.
            </Form.Text>
          </Form.Group>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          <X size={16} className="me-2" />
          Cancel
        </Button>
        <Button 
          variant="info" 
          onClick={handleSubmit}
          disabled={loading || !selectedUserId || selectedUserId === 0}
        >
          {loading ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Reassigning...
            </>
          ) : (
            <>
              <Save size={16} className="me-2" />
              Reassign Task
            </>
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ReassignTaskModal
