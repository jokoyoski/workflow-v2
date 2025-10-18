import React, { useState, useRef } from 'react'
import { Modal, Button, Form, Alert, Spinner, ListGroup, Badge } from 'react-bootstrap'
import { 
  Send, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  FileText,
  Trash2
} from 'lucide-react'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { UserPendingTask, SubmitTaskRequest, SubmitTaskFile } from '../../config/api'

interface SubmitTaskModalProps {
  show: boolean
  onHide: () => void
  task: UserPendingTask | null
  onTaskSubmitted: () => void
}

const SubmitTaskModal: React.FC<SubmitTaskModalProps> = ({ 
  show, 
  onHide, 
  task, 
  onTaskSubmitted 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [comment, setComment] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<SubmitTaskFile[]>([])
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || [])
    if (selectedFiles.length > 0) {
      console.log('Files selected:', selectedFiles.map(f => f.name))
      setFiles(prev => {
        const newFiles = [...prev, ...selectedFiles]
        console.log('Total pending files:', newFiles.length)
        return newFiles
      })
      // Clear the input so the same file can be selected again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const removeUploadedFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const uploadFiles = async () => {
    if (files.length === 0) return

    console.log('Starting file upload process with files:', files.map(f => f.name))
    setUploading(true)
    setError(null)

    try {
      const uploadPromises = files.map(file => jobsService.uploadFileToCloudinary(file))
      const uploadedResults = await Promise.all(uploadPromises)
      
      console.log('Files uploaded successfully:', uploadedResults)
      setUploadedFiles(prev => {
        const newUploadedFiles = [...prev, ...uploadedResults]
        console.log('Total uploaded files after upload:', newUploadedFiles.length)
        return newUploadedFiles
      })
      setFiles([]) // Clear the files list after successful upload
    } catch (err) {
      console.error('File upload error:', err)
      setError(err instanceof Error ? err.message : 'Failed to upload files')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async () => {
    if (!task) return

    // Basic validation
    if (!comment.trim()) {
      setError('Please enter a comment')
      return
    }

    const userData = authService.getUserData()
    if (!userData?.id) {
      setError('User data not found. Please log in again.')
      return
    }

    setSubmitting(true)
    setError(null)

    // Debug: Log current state before processing
    console.log('Submit button clicked - Current state:', {
      pendingFiles: files.length,
      uploadedFiles: uploadedFiles.length,
      pendingFileNames: files.map(f => f.name),
      uploadedFileNames: uploadedFiles.map(f => f.fileName)
    })

    try {
      // Upload any remaining files first and get the results
      let finalUploadedFiles = [...uploadedFiles]
      
      if (files.length > 0) {
        console.log('Uploading files before submission:', files.length)
        const uploadPromises = files.map(file => jobsService.uploadFileToCloudinary(file))
        const newUploadedResults = await Promise.all(uploadPromises)
        finalUploadedFiles = [...uploadedFiles, ...newUploadedResults]
        console.log('Files uploaded successfully:', newUploadedResults)
        
        // Update state to reflect the uploaded files
        setUploadedFiles(finalUploadedFiles)
        setFiles([]) // Clear the pending files
      }

      const submitRequest: SubmitTaskRequest = {
        comment: comment.trim(),
        taskId: task.id,
        userId: userData.id,
        taskFileList: finalUploadedFiles
      }

      // Debug: Log the submit request
      console.log('Submitting task with files:', submitRequest)
      console.log('Number of files being submitted:', submitRequest.taskFileList.length)

      const response = await jobsService.submitTask(submitRequest)

      // Debug: Log the response
      console.log('Submit task response:', response)

      if (response.responseCode === 'OK') {
        setSuccess(true)
        setTimeout(() => {
          handleClose()
          onTaskSubmitted()
        }, 2000)
      } else {
        throw new Error(response.responseDescription || 'Failed to submit task')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit task')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    if (submitting || uploading) return

    // Reset form state
    setComment('')
    setFiles([])
    setUploadedFiles([])
    setError(null)
    setSuccess(false)
    onHide()
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton={!submitting && !uploading} className="bg-success text-white">
        <Modal.Title className="d-flex align-items-center">
          <Send size={20} className="me-2" />
          Submit Task
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {success ? (
          <div className="text-center py-4">
            <CheckCircle size={48} className="text-success mb-3" />
            <h5 className="text-success">Task Submitted Successfully!</h5>
            <p className="text-muted">Your task has been submitted for review.</p>
          </div>
        ) : (
          <>
            {error && (
              <Alert variant="danger" className="mb-4">
                <AlertTriangle size={16} className="me-2" />
                {error}
              </Alert>
            )}

            {task && (
              <div className="mb-4">
                <h6 className="fw-bold mb-2">Task Details</h6>
                <div className="bg-light p-3 rounded">
                  <div className="fw-semibold">{task.taskName}</div>
                  <div className="text-muted small">{task.taskDescription}</div>
                  <div className="mt-2">
                    <Badge bg="secondary" className="small">{task.taskNumber}</Badge>
                    <Badge bg="info" className="small ms-2">{task.jobName}</Badge>
                  </div>
                </div>
              </div>
            )}

            {/* Comment Section */}
            <Form.Group className="mb-4">
              <Form.Label className="fw-semibold">
                <FileText size={16} className="me-2" />
                Comment <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Enter your completion comments, notes, or any relevant information..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={submitting || uploading}
              />
              <Form.Text className="text-muted">
                Describe what you completed, any issues encountered, or additional notes for the reviewer.
              </Form.Text>
            </Form.Group>

            {/* File Upload Section */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Form.Label className="fw-semibold mb-0">
                  <Upload size={16} className="me-2" />
                  File Attachments
                </Form.Label>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                    disabled={submitting || uploading}
                  />
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={submitting || uploading}
                  >
                    <Upload size={14} className="me-1" />
                    Add Files
                  </Button>
                </div>
              </div>

              {/* Pending Upload Files */}
              {files.length > 0 && (
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <small className="fw-semibold text-warning">Pending Upload ({files.length})</small>
                    <Button
                      variant="warning"
                      size="sm"
                      onClick={uploadFiles}
                      disabled={uploading || submitting}
                    >
                      {uploading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-1" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload size={14} className="me-1" />
                          Upload All
                        </>
                      )}
                    </Button>
                  </div>
                  <ListGroup variant="flush">
                    {files.map((file, index) => (
                      <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center py-2 px-0">
                        <div>
                          <div className="fw-medium">{file.name}</div>
                          <small className="text-muted">{formatFileSize(file.size)}</small>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeFile(index)}
                          disabled={uploading || submitting}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </div>
              )}

              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <div>
                  <small className="fw-semibold text-success">Uploaded Files ({uploadedFiles.length})</small>
                  <ListGroup variant="flush" className="mt-2">
                    {uploadedFiles.map((file, index) => (
                      <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center py-2 px-0">
                        <div>
                          <div className="fw-medium text-success">{file.fileName}</div>
                          <small className="text-muted">Ready for submission</small>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeUploadedFile(index)}
                          disabled={submitting}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </div>
              )}

              <Form.Text className="text-muted">
                Upload any relevant files, documents, screenshots, or deliverables related to this task.
              </Form.Text>
            </div>
          </>
        )}
      </Modal.Body>

      {!success && (
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={handleClose}
            disabled={submitting || uploading}
          >
            Cancel
          </Button>
          <Button 
            variant="success"
            onClick={handleSubmit}
            disabled={submitting || uploading || !comment.trim()}
            className="d-flex align-items-center"
          >
            {submitting && <Spinner animation="border" size="sm" className="me-2" />}
            <Send size={16} className="me-2" />
            {submitting ? 'Submitting...' : 'Submit Task'}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default SubmitTaskModal 