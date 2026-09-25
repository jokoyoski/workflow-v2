import React, { useState, useEffect } from 'react'
import { Modal, Button, Table, Badge, Spinner, Alert, Tabs, Tab, Card, Row, Col } from 'react-bootstrap'
import { 
  Briefcase, 
  Clock, 
  CheckCircle, 
  AlertTriangle,  
  Calendar, 
  FileText, 
  Download,
  Activity,
  Edit3,
  Trash2
} from 'lucide-react'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { JobDetail, TaskDetail, JobDetailsResponse, TaskFileItem } from '../../config/api'
import EditTaskModal from './EditTaskModal'

interface JobHistoryModalProps {
  show: boolean
  onHide: () => void
  jobId: number | null
}

const JobHistoryModal: React.FC<JobHistoryModalProps> = ({ show, onHide, jobId }) => {
  const [jobDetails, setJobDetails] = useState<JobDetail | null>(null)
  const [taskList, setTaskList] = useState<TaskDetail[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Edit and Delete modals
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<TaskDetail | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  // Check if current user is admin
  const isAdmin = () => {
    const userData = authService.getUserData()
    return userData?.userType === 'Admin' || userData?.userType === 'Super Admin'
  }

  useEffect(() => {
    if (show && jobId) {
      fetchJobHistory()
    }
  }, [show, jobId])

  const fetchJobHistory = async () => {
    if (!jobId) return

    setLoading(true)
    setError(null)

    try {
      const response: JobDetailsResponse = await jobsService.getJobDetails(jobId)
      
      if (response.responseCode === 'OK') {
        setJobDetails(response.response.job)
        setTaskList(response.response.taskList)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch job history')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load job history')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setJobDetails(null)
    setTaskList([])
    setError(null)
    onHide()
  }

  const getStatusBadgeVariant = (statusName: string) => {
    switch (statusName.toLowerCase()) {
      case 'active':
        return 'primary'
      case 'verified':
        return 'success'
      case 'pending':
        return 'warning'
      case 'ongoing not done by user':
        return 'info'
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
      case 'ongoing not done by user':
        return <AlertTriangle size={14} className="me-1" />
      default:
        return null
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    const date = new Date(`${dateString}Z`)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDownloadFile = (file: TaskFileItem) => {
    window.open(file.url, '_blank')
  }

  const handleEditTask = (task: TaskDetail) => {
    setSelectedTask(task)
    setShowEditModal(true)
    setActionError(null)
    setActionSuccess(null)
  }

  const handleDeleteTask = (task: TaskDetail) => {
    setSelectedTask(task)
    setShowDeleteModal(true)
    setActionError(null)
    setActionSuccess(null)
  }

  const confirmDeleteTask = async () => {
    if (!selectedTask) return

    setActionLoading(true)
    setActionError(null)

    try {
      // Check if user is admin
      if (!isAdmin()) {
        throw new Error('Only administrators can delete tasks')
      }

      const response = await jobsService.deleteTask(selectedTask.id)
      
      if (response.responseCode === 'OK' || response.responseCode === '200' || response.responseCode === '201') {
        setActionSuccess('Task deleted successfully')
        // Refresh the task list
        await fetchJobHistory()
        setTimeout(() => {
          setShowDeleteModal(false)
          setSelectedTask(null)
          setActionSuccess(null)
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to delete task')
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete task')
    } finally {
      setActionLoading(false)
    }
  }

  const handleTaskUpdated = async () => {
    // Refresh the task list after successful update
    await fetchJobHistory()
  }

  const handleCloseEditModal = () => {
    setShowEditModal(false)
    setSelectedTask(null)
    setActionError(null)
    setActionSuccess(null)
  }

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false)
    setSelectedTask(null)
    setActionError(null)
    setActionSuccess(null)
  }

  return (
    <Modal show={show} onHide={handleClose} size="xl" centered backdrop="static">
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center">
          <Activity size={20} className="me-2" />
          Job History
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-0" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
            <div className="mt-3">
              <h5>Loading Job History...</h5>
              <p className="text-muted">Fetching job details and tasks</p>
            </div>
          </div>
        ) : error ? (
          <Alert variant="danger" className="m-4">
            <AlertTriangle size={16} className="me-2" />
            {error}
          </Alert>
        ) : jobDetails ? (
          <div className="p-4">
            {/* Job Details Section */}
            <Card className="mb-4 shadow-sm">
              <Card.Header className="bg-light">
                <h5 className="mb-0 d-flex align-items-center">
                  <Briefcase size={18} className="me-2 text-primary" />
                  Job Information
                </h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={8}>
                    <h4 className="text-primary mb-3">{jobDetails.jobName}</h4>
                    <p className="text-muted mb-3">{jobDetails.jobDescription}</p>
                    
                    <div className="mb-2">
                      <Badge 
                        bg={getStatusBadgeVariant(jobDetails.statusName)} 
                        className="d-flex align-items-center w-fit-content"
                        style={{ width: 'fit-content' }}
                      >
                        {getStatusIcon(jobDetails.statusName)}
                        {jobDetails.statusName}
                      </Badge>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="border-start ps-3">
                      <div className="mb-3">
                        <div className="d-flex align-items-center mb-1">
                          <Calendar size={16} className="me-2 text-muted" />
                          <strong>Start Date:</strong>
                        </div>
                        <div className="ms-4">{formatDate(jobDetails.startDate)}</div>
                      </div>
                      
                      <div className="mb-3">
                        <div className="d-flex align-items-center mb-1">
                          <Calendar size={16} className="me-2 text-muted" />
                          <strong>End Date:</strong>
                        </div>
                        <div className="ms-4">{formatDate(jobDetails.endDate)}</div>
                      </div>
                      
                      {jobDetails.dateFinished && (
                        <div className="mb-3">
                          <div className="d-flex align-items-center mb-1">
                            <CheckCircle size={16} className="me-2 text-success" />
                            <strong>Finished:</strong>
                          </div>
                          <div className="ms-4 text-success">{formatDate(jobDetails.dateFinished)}</div>
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Tasks Section */}
            <Card className="shadow-sm">
              <Card.Header className="bg-light">
                <h5 className="mb-0 d-flex align-items-center justify-content-between">
                  <span>
                    <FileText size={18} className="me-2 text-primary" />
                    Tasks ({taskList.length})
                  </span>
                  <Badge bg="light" text="dark">
                    Total: {taskList.length} task{taskList.length !== 1 ? 's' : ''}
                  </Badge>
                </h5>
              </Card.Header>
              <Card.Body className="p-0">
                {taskList.length === 0 ? (
                  <div className="text-center py-4">
                    <FileText size={48} className="text-muted mb-3" />
                    <h6 className="text-muted">No tasks found</h6>
                    <p className="text-muted mb-0">This job doesn't have any tasks yet.</p>
                  </div>
                ) : (
                  <Tabs defaultActiveKey="list" className="px-3 pt-3">
                    {/* Tasks List Tab */}
                    <Tab eventKey="list" title="Tasks List">
                      <div className="table-responsive" style={{ minWidth: '100%' }}>
                        <Table hover className="mb-0" style={{ minWidth: '800px' }}>
                          <thead className="table-light">
                            <tr>
                              <th style={{ minWidth: '200px' }}>Task Details</th>
                              <th style={{ minWidth: '100px' }}>Status</th>
                              <th style={{ minWidth: '150px' }}>Dates</th>
                              <th style={{ minWidth: '150px' }}>Assignment</th>
                              <th style={{ minWidth: '120px' }}>Files</th>
                              <th style={{ minWidth: '120px', width: '120px', backgroundColor: '#e9ecef' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {taskList.map((task) => (
                              <tr key={task.id}>
                                <td className="py-3">
                                  <div>
                                    <h6 className="mb-1 fw-semibold text-dark">
                                      {task.taskName}
                                    </h6>
                                    <p className="mb-1 small text-muted">
                                      {task.taskDescription}
                                    </p>
                                    <Badge bg="light" text="dark" className="small">
                                      {task.taskNumber}
                                    </Badge>
                                    {task.reworkCount > 0 && (
                                      <Badge bg="warning" className="small ms-1">
                                        Rework: {task.reworkCount}
                                      </Badge>
                                    )}
                                    {task.isTaskOverdue && (
                                      <Badge bg="danger" className="small ms-1 d-inline-flex align-items-center">
                                        <AlertTriangle size={12} className="me-1" />
                                        Overdue{task.hodOverdueDays && task.hodOverdueDays > 0
                                          ? ` (HOD ${task.hodOverdueDays} ${task.hodOverdueDays === 1 ? 'day' : 'days'})`
                                          : ''}
                                      </Badge>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3">
                                  <Badge 
                                    bg={getStatusBadgeVariant(task.statusName)}
                                    className="d-flex align-items-center"
                                    style={{ width: 'fit-content' }}
                                  >
                                    {getStatusIcon(task.statusName)}
                                    {task.statusName}
                                  </Badge>
                                </td>
                                <td className="py-3">
                                  <div className="small">
                                    <div className="mb-1">
                                      <strong>Created:</strong><br />
                                      {formatDate(task.dateCreated)}
                                    </div>
                                    {task.startDate && (
                                      <div className="mb-1">
                                        <strong>Start:</strong><br />
                                        {formatDate(task.startDate)}
                                      </div>
                                    )}
                                    {task.endDate && (
                                      <div className="mb-1">
                                        <strong>End:</strong><br />
                                        {formatDate(task.endDate)}
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3">
                                  <div className="small">
                                    {task.CreatedByName && (
                                      <div className="mb-1">
                                        <strong>Created by:</strong><br />
                                        {task.CreatedByName}
                                      </div>
                                    )}
                                    {task.userTasks && task.userTasks.length > 0 && (
                                      <div>
                                        <strong>Assigned to:</strong><br />
                                        {task.userTasks.map((user, index) => (
                                          <div key={user.id}>
                                            {user.firstName} {user.lastName}
                                            {index < task.userTasks.length - 1 && ', '}
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                    {task.verifiedByName && task.verifiedByName !== ' ' && (
                                      <div className="mt-1">
                                        <strong>Verified by:</strong><br />
                                        {task.verifiedByName}
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3">
                                  {task.taskFileList && task.taskFileList.length > 0 ? (
                                    <div>
                                      {task.taskFileList.map((file) => (
                                        <Button
                                          key={file.id}
                                          variant="outline-primary"
                                          size="sm"
                                          className="d-block mb-1"
                                          onClick={() => handleDownloadFile(file)}
                                          title={`Download ${file.fileName}`}
                                        >
                                          <Download size={12} className="me-1" />
                                          {file.fileName.length > 15 
                                            ? `${file.fileName.substring(0, 15)}...` 
                                            : file.fileName}
                                        </Button>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-muted small">No files</span>
                                  )}
                                </td>
                                <td className="py-3" style={{ minWidth: '120px', width: '120px', backgroundColor: '#f8f9fa' }}>
                                  {isAdmin() ? (
                                    <div className="d-flex gap-1 justify-content-center">
                                      <Button
                                        variant="outline-warning"
                                        size="sm"
                                        onClick={() => {
                                          console.log('Edit task clicked:', task.id);
                                          handleEditTask(task);
                                        }}
                                        title="Edit Task"
                                        className="d-flex align-items-center justify-content-center"
                                        style={{ minWidth: '32px', height: '32px' }}
                                      >
                                        <Edit3 size={14} />
                                      </Button>
                                      <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => {
                                          console.log('Delete task clicked:', task.id);
                                          handleDeleteTask(task);
                                        }}
                                        title="Delete Task"
                                        className="d-flex align-items-center justify-content-center"
                                        style={{ minWidth: '32px', height: '32px' }}
                                      >
                                        <Trash2 size={14} />
                                      </Button>
                                    </div>
                                  ) : (
                                    <div className="text-center text-muted small">
                                      <div>Admin Only</div>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </Tab>

                    {/* Summary Tab */}
                    <Tab eventKey="summary" title="Summary">
                      <div className="p-3">
                        <Row>
                          <Col md={6}>
                            <Card className="border-0 bg-light h-100">
                              <Card.Body>
                                <h6 className="fw-bold mb-3">Task Status Summary</h6>
                                <div className="small">
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Total Tasks:</span>
                                    <Badge bg="secondary">{taskList.length}</Badge>
                                  </div>
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Active Tasks:</span>
                                    <Badge bg="primary">{taskList.filter(t => t.statusName === 'Active').length}</Badge>
                                  </div>
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Completed Tasks:</span>
                                    <Badge bg="success">{taskList.filter(t => t.statusName === 'Verified').length}</Badge>
                                  </div>
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Assigned Tasks:</span>
                                    <Badge bg="info">{taskList.filter(t => t.isAssigned).length}</Badge>
                                  </div>
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Overdue Tasks:</span>
                                    <Badge bg="danger">{taskList.filter(t => t.isTaskOverdue).length}</Badge>
                                  </div>
                                  <div className="d-flex justify-content-between">
                                    <span>Total HOD Overdue Days:</span>
                                    <Badge bg="danger">
                                      {taskList.reduce((sum, task) => sum + (task.hodOverdueDays ?? 0), 0)}
                                    </Badge>
                                  </div>
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                          <Col md={6}>
                            <Card className="border-0 bg-light h-100">
                              <Card.Body>
                                <h6 className="fw-bold mb-3">File Attachments</h6>
                                <div className="small">
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Total Files:</span>
                                    <Badge bg="secondary">
                                      {taskList.reduce((sum, task) => sum + (task.taskFileList?.length || 0), 0)}
                                    </Badge>
                                  </div>
                                  <div className="d-flex justify-content-between mb-2">
                                    <span>Tasks with Files:</span>
                                    <Badge bg="info">
                                      {taskList.filter(t => t.taskFileList && t.taskFileList.length > 0).length}
                                    </Badge>
                                  </div>
                                  <div className="d-flex justify-content-between">
                                    <span>Total Rework Count:</span>
                                    <Badge bg="warning">
                                      {taskList.reduce((sum, task) => sum + task.reworkCount, 0)}
                                    </Badge>
                                  </div>
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                        </Row>
                      </div>
                    </Tab>
                  </Tabs>
                )}
              </Card.Body>
            </Card>
          </div>
        ) : null}
      </Modal.Body>

      <Modal.Footer className="border-top-0">
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>

      {/* Edit Task Modal */}
      <EditTaskModal
        show={showEditModal}
        onHide={handleCloseEditModal}
        task={selectedTask}
        onTaskUpdated={handleTaskUpdated}
      />

      {/* Delete Task Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={handleCloseDeleteModal} centered>
        <Modal.Header closeButton className="bg-danger text-white">
          <Modal.Title className="d-flex align-items-center">
            <Trash2 size={20} className="me-2" />
            Delete Task
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedTask && (
            <div>
              <div className="text-center mb-3">
                <Trash2 size={48} className="text-danger mb-2" />
                <h5>Are you sure you want to delete this task?</h5>
              </div>
              
              <div className="bg-light p-3 rounded">
                <div><strong>Task Name:</strong> {selectedTask.taskName}</div>
                <div><strong>Task Number:</strong> {selectedTask.taskNumber}</div>
                <div><strong>Status:</strong> {selectedTask.statusName}</div>
                <div><strong>Description:</strong> {selectedTask.taskDescription}</div>
              </div>
              
              <Alert variant="warning" className="mt-3 small">
                <AlertTriangle size={16} className="me-2" />
                This action cannot be undone. The task will be permanently deleted.
              </Alert>

              {actionSuccess && (
                <Alert variant="success" className="mt-3">
                  {actionSuccess}
                </Alert>
              )}

              {actionError && (
                <Alert variant="danger" className="mt-3">
                  {actionError}
                </Alert>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={handleCloseDeleteModal}
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmDeleteTask}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} className="me-2" />
                Delete Task
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Modal>
  )
}

export default JobHistoryModal 