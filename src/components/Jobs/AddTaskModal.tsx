import React, { useState, useEffect } from 'react'
import { Modal, Button, Form, Row, Col, Alert, Spinner, ProgressBar } from 'react-bootstrap'
import { Plus, AlertTriangle, CheckCircle, Upload, File, X } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { Job, CreateTaskRequest, TaskFile } from '../../config/api'

interface AddTaskModalProps {
  show: boolean
  onHide: () => void
  job: Job | null
  onTaskAdded: () => void
}

interface FormData {
  taskName: string
  taskDescription: string
}

interface FormErrors {
  taskName?: string
  taskDescription?: string
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ show, onHide, job, onTaskAdded }) => {
  const [formData, setFormData] = useState<FormData>({
    taskName: '',
    taskDescription: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // File upload state
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [, setUploadedFiles] = useState<TaskFile[]>([])

  useEffect(() => {
    if (show) {
      resetForm()
    }
  }, [show])

  const resetForm = () => {
    setFormData({
      taskName: '',
      taskDescription: ''
    })
    setErrors({})
    setSubmitError(null)
    setSubmitSuccess(false)
    setFiles([])
    setUploadedFiles([])
    setUploadProgress(0)
    setUploading(false)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))

    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Task Name validation
    if (!formData.taskName.trim()) {
      newErrors.taskName = 'Task name is required'
    } else if (formData.taskName.trim().length < 3) {
      newErrors.taskName = 'Task name must be at least 3 characters'
    }

    // Task Description validation
    if (!formData.taskDescription.trim()) {
      newErrors.taskDescription = 'Task description is required'
    } else if (formData.taskDescription.trim().length < 10) {
      newErrors.taskDescription = 'Task description must be at least 10 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      setFiles(selectedFiles)
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const uploadFileToCloudinary = async (file: File): Promise<TaskFile> => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', 'jokoyoski')

    const response = await fetch('https://api.cloudinary.com/v1_1/jokoyoski/raw/upload', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`File upload failed: ${errorData.error?.message || 'Unknown error'}`)
    }

    const data = await response.json()
    return {
      url: data.url,
      fileName: data.original_filename
    }
  }

  const uploadFiles = async (): Promise<TaskFile[]> => {
    if (files.length === 0) return []

    setUploading(true)
    setUploadProgress(0)
    const uploadedFiles: TaskFile[] = []
    const progressIncrement = 100 / files.length

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const uploadedFile = await uploadFileToCloudinary(file)
        uploadedFiles.push(uploadedFile)
        setUploadProgress(prev => prev + progressIncrement)
      }
      return uploadedFiles
    } catch (error) {
      throw error
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !job) {
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      // Upload files first
      const taskFiles = await uploadFiles()
      setUploadedFiles(taskFiles)

      // Prepare task data
      const taskData: CreateTaskRequest = {
        taskName: formData.taskName.trim(),
        taskDescription: formData.taskDescription.trim(),
        startDate: null,
        endDate: null,
        userList: [],
        reviewerList: [],
        jobId: job.id,
        statusId: 1,
        defualt: "",
        taskFileList: taskFiles
      }

      const response = await jobsService.addTask(taskData)
      
      if (response.responseCode === 'OK' || response.responseCode === 'CREATED') {
        setSubmitSuccess(true)
        setTimeout(() => {
          onTaskAdded()
          onHide()
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to create task')
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading && !uploading) {
      onHide()
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton={!loading && !uploading} className="bg-success text-white">
        <Modal.Title className="d-flex align-items-center">
          <Plus size={20} className="me-2" />
          Add Task to Job
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        {submitSuccess ? (
          <div className="text-center py-4">
            <CheckCircle size={48} className="text-success mb-3" />
            <h5 className="text-success">Task Created Successfully!</h5>
            <p className="text-muted">The task has been added to the job.</p>
          </div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {submitError && (
              <Alert variant="danger" className="mb-4">
                <AlertTriangle size={16} className="me-2" />
                {submitError}
              </Alert>
            )}

            {/* Job Information */}
            {job && (
              <div className="bg-light p-3 rounded border mb-4">
                <h6 className="fw-semibold mb-2">Adding Task to:</h6>
                <div className="small">
                  <div><strong>Job:</strong> {job.jobName}</div>
                  <div><strong>Client:</strong> {job.clientName}</div>
                  <div><strong>Job Number:</strong> {job.jobNumber}</div>
                </div>
              </div>
            )}

            <Row>
              {/* Task Name */}
              <Col md={12} className="mb-3">
                <Form.Label className="fw-semibold">
                  Task Name <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter task name"
                  value={formData.taskName}
                  onChange={(e) => handleInputChange('taskName', e.target.value)}
                  isInvalid={!!errors.taskName}
                  disabled={loading || uploading}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.taskName}
                </Form.Control.Feedback>
              </Col>

              {/* Task Description */}
              <Col md={12} className="mb-3">
                <Form.Label className="fw-semibold">
                  Task Description <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  placeholder="Enter detailed task description..."
                  value={formData.taskDescription}
                  onChange={(e) => handleInputChange('taskDescription', e.target.value)}
                  isInvalid={!!errors.taskDescription}
                  disabled={loading || uploading}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.taskDescription}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Minimum 10 characters required
                </Form.Text>
              </Col>

              {/* File Upload */}
              <Col md={12} className="mb-3">
                <Form.Label className="fw-semibold">
                  Task Files <span className="text-muted">(Optional)</span>
                </Form.Label>
                <Form.Control
                  type="file"
                  multiple
                  accept=".pdf,.pptx,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  disabled={loading || uploading}
                />
                <Form.Text className="text-muted">
                  Accepted formats: PDF, PPTX, DOC, DOCX, XLS, XLSX, TXT, JPG, PNG
                </Form.Text>
              </Col>

              {/* File List */}
              {files.length > 0 && (
                <Col md={12} className="mb-3">
                  <div className="border rounded p-3">
                    <h6 className="fw-semibold mb-2">Selected Files:</h6>
                    {files.map((file, index) => (
                      <div key={index} className="d-flex align-items-center justify-content-between mb-2 p-2 bg-light rounded">
                        <div className="d-flex align-items-center">
                          <File size={16} className="text-muted me-2" />
                          <span className="small">
                            {file.name} ({formatFileSize(file.size)})
                          </span>
                        </div>
                        {!uploading && !loading && (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => removeFile(index)}
                          >
                            <X size={14} />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </Col>
              )}

              {/* Upload Progress */}
              {uploading && (
                <Col md={12} className="mb-3">
                  <div className="text-center">
                    <div className="d-flex align-items-center justify-content-center mb-2">
                      <Upload size={16} className="me-2" />
                      <span>Uploading files...</span>
                    </div>
                    <ProgressBar 
                      now={uploadProgress} 
                      label={`${Math.round(uploadProgress)}%`}
                      variant="success"
                    />
                  </div>
                </Col>
              )}
            </Row>
          </Form>
        )}
      </Modal.Body>

      {!submitSuccess && (
        <Modal.Footer className="border-top-0 pt-0">
          <Button 
            variant="outline-secondary" 
            onClick={handleClose}
            disabled={loading || uploading}
          >
            Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={handleSubmit}
            disabled={loading || uploading || !formData.taskName.trim() || !formData.taskDescription.trim()}
            className="d-flex align-items-center"
          >
            {(loading || uploading) && <Spinner animation="border" size="sm" className="me-2" />}
            {uploading ? 'Uploading Files...' : loading ? 'Creating Task...' : 'Create Task'}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default AddTaskModal 