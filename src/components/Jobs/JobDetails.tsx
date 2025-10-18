import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Spinner, 
  Alert, 
  Collapse,
  Badge,
  ListGroup,
  ProgressBar,
  Modal,
  Form
} from 'react-bootstrap'
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  FileText, 
  Download, 
  Upload, 
  Trash2, 
  CheckCircle, 
  AlertTriangle,
  Eye,
  File,
  Users,
  Activity,
  RefreshCw,
  Edit3,
  UserPlus
} from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { JobDetail, TaskDetail, TaskFileItem } from '../../config/api'
import EditTaskModal from './EditTaskModal'
import ReassignTaskModal from './ReassignTaskModal'

const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  
  const [job, setJob] = useState<JobDetail | null>(null)
  const [tasks, setTasks] = useState<TaskDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // UI State
  const [showJobDetails, setShowJobDetails] = useState(false)
  const [expandedTasks, setExpandedTasks] = useState<Set<number>>(new Set())
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null)
  const [selectedFile, setSelectedFile] = useState<TaskFileItem | null>(null)
  
  // Edit and Delete modals
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteTaskModal, setShowDeleteTaskModal] = useState(false)
  const [showReassignModal, setShowReassignModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState<TaskDetail | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)
  
  // File upload state
  const [uploadFiles, setUploadFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Check if current user is admin
  const isAdmin = () => {
    const userData = authService.getUserData()
    return userData?.userType === 'Admin' || userData?.userType === 'Super Admin'
  }

  useEffect(() => {
    if (id) {
      fetchJobDetails(parseInt(id))
    }
  }, [id])

  const fetchJobDetails = async (jobId: number) => {
    setLoading(true)
    setError(null)

    try {
      const response = await jobsService.getJobDetails(jobId)
      
      if (response.responseCode === 'OK') {
        setJob(response.response.job)
        setTasks(response.response.taskList)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch job details')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load job details')
    } finally {
      setLoading(false)
    }
  }

  const toggleTaskExpansion = (taskId: number) => {
    const newExpanded = new Set(expandedTasks)
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId)
    } else {
      newExpanded.add(taskId)
    }
    setExpandedTasks(newExpanded)
  }

  const getDaysBetweenDates = (startDate: string, endDate: string): number => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getJobStatus = (dateFinished: string | null, endDate: string): string => {
    if (!dateFinished && new Date() > new Date(endDate)) {
      return 'Uncompleted Late Job'
    }
    if (!dateFinished && new Date() < new Date(endDate)) {
      return 'Ongoing Job'
    }
    if (dateFinished && new Date(dateFinished) > new Date(endDate)) {
      return 'Completed Late Job'
    } else if (dateFinished && new Date(dateFinished) < new Date(endDate)) {
      return 'Verified'
    }
    return 'Unknown Status'
  }

  const getTaskStatus = (task: TaskDetail): string => {
    const { dateFinished, endDate, statusName, dateVerified } = task
    
    if (dateVerified && endDate) {
      if (new Date(dateVerified) > new Date(endDate) && dateFinished && new Date(dateFinished) < new Date(endDate)) {
        return 'Completed Early But Late Approval'
      }
      if (new Date(dateVerified) < new Date(endDate) && dateFinished && new Date(dateFinished) < new Date(endDate)) {
        return statusName
      }
      if (new Date(dateVerified) > new Date(endDate) && dateFinished && new Date(dateFinished) > new Date(endDate)) {
        return 'Late Job'
      }
    }
    
    if (!dateVerified && endDate && new Date() > new Date(endDate)) {
      return 'Unfinished Late Task'
    }
    if (!dateVerified && endDate && new Date() < new Date(endDate)) {
      return statusName
    }
    if (!endDate) {
      return 'Unassigned'
    }
    
    return statusName
  }

  const getStatusVariant = (status: string): string => {
    const lowerStatus = status.toLowerCase()
    if (lowerStatus.includes('late') || lowerStatus.includes('overdue')) return 'danger'
    if (lowerStatus.includes('verified') || lowerStatus.includes('completed')) return 'success'
    if (lowerStatus.includes('ongoing') || lowerStatus.includes('active')) return 'primary'
    if (lowerStatus.includes('unassigned')) return 'secondary'
    return 'info'
  }

  const handleFileUpload = async () => {
    if (!selectedTaskId || uploadFiles.length === 0) return

    setUploading(true)
    setUploadProgress(0)

    try {
      // Upload files to Cloudinary (similar to AddTaskModal)
      const progressIncrement = 100 / uploadFiles.length
      const uploadedFiles = []

      for (let i = 0; i < uploadFiles.length; i++) {
        const file = uploadFiles[i]
        const formData = new FormData()
        formData.append('file', file)
        formData.append('upload_preset', 'jokoyoski')

        const response = await fetch('https://api.cloudinary.com/v1_1/jokoyoski/raw/upload', {
          method: 'POST',
          body: formData
        })

        if (!response.ok) {
          throw new Error('File upload failed')
        }

        const data = await response.json()
        uploadedFiles.push({
          url: data.url,
          fileName: data.original_filename,
          taskId: selectedTaskId
        })
        
        setUploadProgress(prev => prev + progressIncrement)
      }

      // Here you would typically call an API to associate uploaded files with the task
      console.log('Uploaded files:', uploadedFiles)
      
      // Refresh job details
      if (id) {
        await fetchJobDetails(parseInt(id))
      }
      
      setShowUploadModal(false)
      setUploadFiles([])
      setSelectedTaskId(null)
    } catch (error) {
      console.error('Upload error:', error)
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const handleDeleteFile = async () => {
    if (!selectedFile) return

    try {
      // Here you would call an API to delete the file
      console.log('Deleting file:', selectedFile)
      
      // Refresh job details
      if (id) {
        await fetchJobDetails(parseInt(id))
      }
      
      setShowDeleteModal(false)
      setSelectedFile(null)
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  const handleEditTask = (task: TaskDetail) => {
    setSelectedTask(task)
    setShowEditModal(true)
    setActionError(null)
    setActionSuccess(null)
  }

  const handleDeleteTask = (task: TaskDetail) => {
    setSelectedTask(task)
    setShowDeleteTaskModal(true)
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
        // Refresh the job details
        if (id) {
          await fetchJobDetails(parseInt(id))
        }
        setTimeout(() => {
          setShowDeleteTaskModal(false)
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
    // Refresh the job details after successful update
    if (id) {
      await fetchJobDetails(parseInt(id))
    }
  }

  const handleCloseEditModal = () => {
    setShowEditModal(false)
    setSelectedTask(null)
    setActionError(null)
    setActionSuccess(null)
  }

  const handleCloseDeleteTaskModal = () => {
    setShowDeleteTaskModal(false)
    setSelectedTask(null)
    setActionError(null)
    setActionSuccess(null)
  }

  const handleReassignTask = (task: TaskDetail) => {
    setSelectedTask(task)
    setShowReassignModal(true)
    setActionError(null)
    setActionSuccess(null)
  }

  const handleTaskReassigned = async () => {
    // Refresh the job details after successful reassignment
    if (id) {
      await fetchJobDetails(parseInt(id))
    }
  }

  const handleCloseReassignModal = () => {
    setShowReassignModal(false)
    setSelectedTask(null)
    setActionError(null)
    setActionSuccess(null)
  }

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Job Details...</h5>
            <p className="text-muted">Fetching job and task information</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <Alert variant="danger" className="text-center">
          <AlertTriangle size={24} className="mb-2" />
          <h5>Error Loading Job Details</h5>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => navigate('/jobs')}>
            Back to Jobs
          </Button>
        </Alert>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <Alert variant="warning" className="text-center">
          <AlertTriangle size={24} className="mb-2" />
          <h5>Job Not Found</h5>
          <p>The requested job could not be found.</p>
          <Button variant="outline-warning" onClick={() => navigate('/jobs')}>
            Back to Jobs
          </Button>
        </Alert>
      </div>
    )
  }

  return (
    <div style={{ background: 'var(--background-primary)', minHeight: '100vh', padding: '2rem 1rem' }}>
      {/* Header */}
      <div className="mb-4">
        <Button 
          variant="success" 
          className="mb-3 d-flex align-items-center"
          onClick={() => navigate('/jobs')}
        >
          <ArrowLeft size={16} className="me-2" />
          Back to Jobs
        </Button>
        
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <h2 className="mb-1 fw-bold text-primary">Job Details & History</h2>
            <p className="text-muted mb-0">Complete overview of job progress and tasks</p>
          </div>
          <Button 
            variant="outline-primary" 
            onClick={() => fetchJobDetails(parseInt(id!))}
            className="d-flex align-items-center"
          >
            <RefreshCw size={16} className="me-2" />
            Refresh
          </Button>
        </div>
      </div>

      <Row>
        {/* Job Details */}
        <Col xl={6} className="mb-4">
          <Card className="border-0 shadow-sm h-100">
            <Card.Header className="bg-primary text-white d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <FileText size={20} className="me-2" />
                <span className="fw-bold">Job Information</span>
              </div>
              <Button 
                variant="outline-light" 
                size="sm"
                onClick={() => setShowJobDetails(!showJobDetails)}
              >
                {showJobDetails ? 'Hide' : 'Show'} Details
              </Button>
            </Card.Header>
            
            <Collapse in={showJobDetails}>
              <Card.Body>
                <div className="job-details">
                  <div className="mb-3 pb-3 border-bottom">
                    <h6 className="fw-bold text-primary mb-2">Job Name</h6>
                    <p className="mb-0">{job.jobName}</p>
                  </div>
                  
                  <div className="mb-3 pb-3 border-bottom">
                    <h6 className="fw-bold text-primary mb-2">Description</h6>
                    <p className="mb-0">{job.jobDescription}</p>
                  </div>
                  
                  <div className="mb-3 pb-3 border-bottom">
                    <h6 className="fw-bold text-primary mb-2">Timeline</h6>
                    <div className="d-flex align-items-center mb-2">
                      <Calendar size={16} className="text-muted me-2" />
                      <span className="small">
                        <strong>Start:</strong> {moment(`${job.startDate}Z`).format('LLLL')}
                      </span>
                    </div>
                    <div className="d-flex align-items-center mb-2">
                      <Clock size={16} className="text-muted me-2" />
                      <span className="small">
                        <strong>End:</strong> {moment(`${job.endDate}Z`).format('LLLL')}
                      </span>
                    </div>
                    {job.dateFinished && (
                      <div className="d-flex align-items-center">
                        <CheckCircle size={16} className="text-success me-2" />
                        <span className="small">
                          <strong>Completed:</strong> {moment(job.dateFinished).format('LLLL')}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {job.dateFinished && (
                    <div className="mb-3 pb-3 border-bottom">
                      <h6 className="fw-bold text-primary mb-2">Duration</h6>
                      <div className="d-flex align-items-center">
                        <Activity size={16} className="text-info me-2" />
                        <span>{getDaysBetweenDates(job.startDate, job.dateFinished)} day(s)</span>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <h6 className="fw-bold text-primary mb-2">Status</h6>
                    <Badge bg={getStatusVariant(getJobStatus(job.dateFinished, job.endDate))} className="fs-6">
                      {getJobStatus(job.dateFinished, job.endDate)}
                    </Badge>
                  </div>
                </div>
              </Card.Body>
            </Collapse>
            
            <Card.Footer>
              <Button 
                variant="primary" 
                onClick={() => setShowJobDetails(!showJobDetails)}
                className="w-100"
              >
                {showJobDetails ? 'Hide' : 'Show'} Job Details
              </Button>
            </Card.Footer>
          </Card>
        </Col>

        {/* Tasks */}
        <Col xl={6}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-success text-white d-flex align-items-center">
              <Users size={20} className="me-2" />
              <span className="fw-bold">Tasks ({tasks.length})</span>
            </Card.Header>
            
            <Card.Body className="p-0">
              {tasks.length === 0 ? (
                <div className="text-center py-5">
                  <FileText size={48} className="text-muted mb-3" />
                  <h5>No Tasks Found</h5>
                  <p className="text-muted">No tasks have been created for this job yet.</p>
                </div>
              ) : (
                <div className="tasks-list">
                  {tasks.map((task, index) => (
                    <div key={task.id} className={`task-item ${index !== tasks.length - 1 ? 'border-bottom' : ''}`}>
                      {/* Task Header */}
                      <div className="p-3">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <div className="flex-grow-1">
                            <h6 className="mb-1 fw-bold">{task.taskName}</h6>
                            <div className="d-flex align-items-center gap-2 flex-wrap">
                              <Badge bg="outline-secondary" className="small">
                                {task.taskNumber}
                              </Badge>
                              <Badge bg={getStatusVariant(getTaskStatus(task))}>
                                {getTaskStatus(task)}
                              </Badge>
                              {task.isTaskOverdue && (
                                <Badge bg="danger">Overdue</Badge>
                              )}
                            </div>
                          </div>
                          <div className="d-flex gap-2">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => {
                                setSelectedTaskId(task.id)
                                setShowUploadModal(true)
                              }}
                              title="Upload Files"
                            >
                              <Upload size={14} />
                            </Button>
                            <Button
                              variant="outline-info"
                              size="sm"
                              onClick={() => toggleTaskExpansion(task.id)}
                              title="View Details"
                            >
                              <Eye size={14} />
                            </Button>
                            {isAdmin() && (
                              <>
                                <Button
                                  variant="outline-warning"
                                  size="sm"
                                  onClick={() => handleEditTask(task)}
                                  title="Edit Task"
                                >
                                  <Edit3 size={14} />
                                </Button>
                                <Button
                                  variant="outline-info"
                                  size="sm"
                                  onClick={() => handleReassignTask(task)}
                                  title="Reassign Task"
                                >
                                  <UserPlus size={14} />
                                </Button>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleDeleteTask(task)}
                                  title="Delete Task"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Task Files */}
                        {(() => {
                          // Debug: Log task file data
                          console.log(`JobDetails - Task ${task.id} (${task.taskName}) files:`, {
                            taskFileList: task.taskFileList,
                            fileCount: task.taskFileList?.length || 0,
                            hasFiles: task.taskFileList && task.taskFileList.length > 0
                          })
                          
                          return task.taskFileList && task.taskFileList.length > 0 ? (
                            <div className="mb-3">
                              <h6 className="small fw-bold text-muted mb-2">Attached Files ({task.taskFileList.length}):</h6>
                              <ListGroup variant="flush">
                                {task.taskFileList.map((file, fileIndex) => (
                                  <ListGroup.Item key={fileIndex} className="d-flex align-items-center justify-content-between py-2 px-0">
                                    <div className="d-flex align-items-center">
                                      <File size={16} className="text-muted me-2" />
                                      <span className="small">{file.fileName}</span>
                                    </div>
                                    <div className="d-flex gap-1">
                                      <Button
                                        variant="outline-success"
                                        size="sm"
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <Download size={12} />
                                      </Button>
                                      <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => {
                                          setSelectedFile(file)
                                          setShowDeleteModal(true)
                                        }}
                                      >
                                        <Trash2 size={12} />
                                      </Button>
                                    </div>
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

                        {/* Task Assignees */}
                        {task.userTasks.length > 0 && (
                          <div className="mb-2">
                            <span className="small fw-bold text-success">Assigned to: </span>
                            {task.userTasks.map((user, userIndex) => (
                              <Badge key={userIndex} bg="outline-success" className="small fw-bold text-primary">
                                {user.firstName} {user.lastName}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Expanded Task Details */}
                      <Collapse in={expandedTasks.has(task.id)}>
                        <div className="px-3 pb-3">
                          <Card className="border">
                            <Card.Body>
                              <div className="task-details">
                                <div className="mb-3">
                                  <strong>Description:</strong>
                                  <p className="mb-0 mt-1">{task.taskDescription}</p>
                                </div>

                                <div className="row">
                                  <div className="col-md-6 mb-3">
                                    <strong>Created By:</strong>
                                    <p className="mb-0">{task.createdByName || 'N/A'}</p>
                                  </div>
                                  <div className="col-md-6 mb-3">
                                    <strong>Created Date:</strong>
                                    <p className="mb-0">{moment(`${task.dateCreated}Z`).format('LLL')}</p>
                                  </div>
                                </div>

                                {task.isAssigned && (
                                  <div className="row">
                                    <div className="col-md-6 mb-3">
                                      <strong>Start Date:</strong>
                                      <p className="mb-0">{task.startDate ? moment(`${task.startDate}Z`).format('LLL') : 'N/A'}</p>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                      <strong>End Date:</strong>
                                      <p className="mb-0">{task.endDate ? moment(`${task.endDate}Z`).format('LLL') : 'N/A'}</p>
                                    </div>
                                  </div>
                                )}

                                {task.isVerified && (
                                  <>
                                    <div className="row">
                                      <div className="col-md-6 mb-3">
                                        <strong>Finished By:</strong>
                                        <p className="mb-0">{task.modifiedByName || 'N/A'}</p>
                                      </div>
                                      <div className="col-md-6 mb-3">
                                        <strong>Approved By:</strong>
                                        <p className="mb-0">{task.verifiedByName || 'N/A'}</p>
                                      </div>
                                    </div>

                                    {task.dateVerified && (
                                      <div className="row">
                                        <div className="col-md-6 mb-3">
                                          <strong>Approved Date:</strong>
                                          <p className="mb-0">{moment(`${task.dateVerified}Z`).format('LLL')}</p>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                          <strong>Task Duration:</strong>
                                          <p className="mb-0">
                                            {task.startDate && task.dateFinished 
                                              ? `${getDaysBetweenDates(task.startDate, task.dateFinished)} day(s)`
                                              : 'N/A'
                                            }
                                          </p>
                                        </div>
                                      </div>
                                    )}

                                    {task.dateFinished && (
                                      <div className="mb-3">
                                        <strong>Completion Date:</strong>
                                        <p className="mb-0">{moment(`${task.dateFinished}Z`).format('LLL')}</p>
                                      </div>
                                    )}
                                  </>
                                )}

                                <div className="row">
                                  <div className="col-md-6 mb-3">
                                    <strong>Rework Count:</strong>
                                    <Badge bg={task.reworkCount > 0 ? 'warning' : 'success'}>
                                      {task.reworkCount || 0}
                                    </Badge>
                                  </div>
                                  <div className="col-md-6 mb-3">
                                    <strong>Status:</strong>
                                    <Badge bg={getStatusVariant(getTaskStatus(task))}>
                                      {getTaskStatus(task)}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            </Card.Body>
                          </Card>
                        </div>
                      </Collapse>
                    </div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Upload Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Upload Files</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Select Files</Form.Label>
            <Form.Control
              type="file"
              multiple
              accept=".pdf,.pptx,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                if (e.target.files) {
                  setUploadFiles(Array.from(e.target.files))
                }
              }}
            />
            <Form.Text className="text-muted">
              Accepted formats: PDF, PPTX, DOC, DOCX, XLS, XLSX, TXT, JPG, PNG
            </Form.Text>
          </Form.Group>

          {uploadFiles.length > 0 && (
            <div className="mt-3">
              <h6>Selected Files:</h6>
              {uploadFiles.map((file, index) => (
                <div key={index} className="d-flex align-items-center mb-2">
                  <File size={16} className="me-2" />
                  <span className="small">{file.name}</span>
                </div>
              ))}
            </div>
          )}

          {uploading && (
            <div className="mt-3">
              <div className="d-flex align-items-center mb-2">
                <Upload size={16} className="me-2" />
                <span>Uploading files...</span>
              </div>
              <ProgressBar now={uploadProgress} label={`${Math.round(uploadProgress)}%`} />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUploadModal(false)} disabled={uploading}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleFileUpload} 
            disabled={uploadFiles.length === 0 || uploading}
          >
            {uploading ? 'Uploading...' : 'Upload Files'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete File</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this file?</p>
          {selectedFile && (
            <div className="bg-light p-3 rounded">
              <strong>File:</strong> {selectedFile.fileName}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteFile}>
            Delete File
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Task Modal */}
      <EditTaskModal
        show={showEditModal}
        onHide={handleCloseEditModal}
        task={selectedTask}
        onTaskUpdated={handleTaskUpdated}
      />

      {/* Reassign Task Modal */}
      <ReassignTaskModal
        show={showReassignModal}
        onHide={handleCloseReassignModal}
        task={selectedTask}
        onTaskReassigned={handleTaskReassigned}
      />

      {/* Delete Task Confirmation Modal */}
      <Modal show={showDeleteTaskModal} onHide={handleCloseDeleteTaskModal} centered>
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
            onClick={handleCloseDeleteTaskModal}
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
    </div>
  )
}

export default JobDetails 