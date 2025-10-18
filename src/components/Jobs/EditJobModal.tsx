import React, { useState, useEffect } from 'react'
import { Modal, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap'
import { Edit3, AlertTriangle, CheckCircle, Calendar, User, FileText } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { Job, DropdownOption, UpdateJobRequest } from '../../config/api'

interface EditJobModalProps {
  show: boolean
  onHide: () => void
  job: Job | null
  onJobUpdated: () => void
}

interface FormData {
  jobName: string
  jobDescription: string
  dateIn: string
  dateOut: string
  clientId: string
  jobTypeId: string
  statusId: string
}

interface FormErrors {
  jobName?: string
  jobDescription?: string
  dateIn?: string
  dateOut?: string
  clientId?: string
  jobTypeId?: string
}

const EditJobModal: React.FC<EditJobModalProps> = ({ show, onHide, job, onJobUpdated }) => {
  const [formData, setFormData] = useState<FormData>({
    jobName: '',
    jobDescription: '',
    dateIn: '',
    dateOut: '',
    clientId: '',
    jobTypeId: '',
    statusId: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // Dropdown data
  const [clients, setClients] = useState<DropdownOption[]>([])
  const [jobTypes, setJobTypes] = useState<DropdownOption[]>([])
  const [dropdownsLoading, setDropdownsLoading] = useState(true)

  // User role for end date editing (simplified - you may want to implement proper role checking)
  const [canEditEndDate] = useState(true) // TODO: Implement role-based permissions

  useEffect(() => {
    if (show && job) {
      fetchDropdownData()
      populateForm()
    }
  }, [show, job])

  const fetchDropdownData = async () => {
    setDropdownsLoading(true)
    try {
      const [clientsData, jobTypesData] = await Promise.all([
        jobsService.getClientDropdown(),
        jobsService.getJobTypes()
      ])
      
      setClients(clientsData)
      setJobTypes(jobTypesData)
    } catch (err) {
      console.error('Failed to fetch dropdown data:', err)
    } finally {
      setDropdownsLoading(false)
    }
  }

  const populateForm = () => {
    if (!job) return

    // Format dates for datetime-local input
    const formatDateForInput = (dateString: string) => {
      try {
        const date = new Date(dateString)
        return date.toISOString().slice(0, 16)
      } catch {
        return ''
      }
    }

    setFormData({
      jobName: job.jobName,
      jobDescription: job.jobDescription,
      dateIn: formatDateForInput(job.dateIn),
      dateOut: formatDateForInput(job.dateOut),
      clientId: job.clientId,
      jobTypeId: job.jobTypeId.toString(),
      statusId: job.statusId
    })
    setErrors({})
    setSubmitError(null)
    setSubmitSuccess(false)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))

    // Clear error for this field when user starts typing (only for fields that can have errors)
    if (field in errors && errors[field as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [field as keyof FormErrors]: undefined
      }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // Job Name validation
    if (!formData.jobName.trim()) {
      newErrors.jobName = 'Job name is required'
    } else if (formData.jobName.trim().length < 3) {
      newErrors.jobName = 'Job name must be at least 3 characters'
    }

    // Job Description validation
    if (!formData.jobDescription.trim()) {
      newErrors.jobDescription = 'Job description is required'
    } else if (formData.jobDescription.trim().length < 10) {
      newErrors.jobDescription = 'Job description must be at least 10 characters'
    }

    // Client validation
    if (!formData.clientId) {
      newErrors.clientId = 'Please select a client'
    }

    // Job Type validation
    if (!formData.jobTypeId) {
      newErrors.jobTypeId = 'Please select a job type'
    }

    // Start Date validation
    if (!formData.dateIn) {
      newErrors.dateIn = 'Start date is required'
    }

    // End Date validation
    if (!formData.dateOut) {
      newErrors.dateOut = 'End date is required'
    } else if (formData.dateIn && new Date(formData.dateOut) <= new Date(formData.dateIn)) {
      newErrors.dateOut = 'End date must be after start date'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const formatDateForAPI = (dateString: string): string => {
    // Convert local datetime to ISO string format expected by API
    const date = new Date(dateString)
    return date.toISOString()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !job) {
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      const jobRequest: UpdateJobRequest = {
        id: job.id,
        jobName: formData.jobName.trim(),
        jobDescription: formData.jobDescription.trim(),
        clientId: formData.clientId,
        jobTypeId: parseInt(formData.jobTypeId),
        statusId: formData.statusId,
        dateIn: formatDateForAPI(formData.dateIn),
        dateOut: formatDateForAPI(formData.dateOut)
      }

      const response = await jobsService.updateJob(jobRequest)
      
      if (response.responseCode === 'OK') {
        setSubmitSuccess(true)
        setTimeout(() => {
          onJobUpdated()
          onHide()
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to update job')
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to update job')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onHide()
    }
  }


  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton={!loading} className="bg-warning text-dark">
        <Modal.Title className="d-flex align-items-center">
          <Edit3 size={20} className="me-2" />
          Edit Job
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        {submitSuccess ? (
          <div className="text-center py-4">
            <CheckCircle size={48} className="text-success mb-3" />
            <h5 className="text-success">Job Updated Successfully!</h5>
            <p className="text-muted">The job details have been saved.</p>
          </div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {submitError && (
              <Alert variant="danger" className="mb-4">
                <AlertTriangle size={16} className="me-2" />
                {submitError}
              </Alert>
            )}

            {dropdownsLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2 text-muted">Loading form data...</p>
              </div>
            ) : (
              <Row>
                {/* Job Type */}
                <Col md={6} className="mb-3">
                  <Form.Label className="fw-semibold">
                    Job Type <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.jobTypeId}
                    onChange={(e) => handleInputChange('jobTypeId', e.target.value)}
                    isInvalid={!!errors.jobTypeId}
                    disabled={loading}
                  >
                    <option value="">Select job type</option>
                    {jobTypes.map((jobType) => (
                      <option key={jobType.value} value={jobType.value}>
                        {jobType.label}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.jobTypeId}
                  </Form.Control.Feedback>
                </Col>

                {/* Client Selection */}
                <Col md={6} className="mb-3">
                  <Form.Label className="fw-semibold">
                    Client <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.clientId}
                    onChange={(e) => handleInputChange('clientId', e.target.value)}
                    isInvalid={!!errors.clientId}
                    disabled={loading}
                  >
                    <option value="">Select a client</option>
                    {clients.map((client) => (
                      <option key={client.value} value={client.value}>
                        {client.label}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.clientId}
                  </Form.Control.Feedback>
                </Col>

                {/* Job Name */}
                <Col md={12} className="mb-3">
                  <Form.Label className="fw-semibold">
                    Job Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter job name"
                    value={formData.jobName}
                    onChange={(e) => handleInputChange('jobName', e.target.value)}
                    isInvalid={!!errors.jobName}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.jobName}
                  </Form.Control.Feedback>
                </Col>

                {/* Job Status (Read-only display) */}
                <Col md={12} className="mb-3">
                  <Form.Label className="fw-semibold">Job Status</Form.Label>
                  <Form.Control
                    type="text"
                    value={job?.statusName || ''}
                    disabled
                    className="bg-light"
                  />
                  <Form.Text className="text-muted">
                    Job status cannot be changed from this form
                  </Form.Text>
                </Col>

                {/* Start Date */}
                <Col md={6} className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Calendar size={16} className="me-1" />
                    Start Date <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.dateIn}
                    onChange={(e) => handleInputChange('dateIn', e.target.value)}
                    isInvalid={!!errors.dateIn}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.dateIn}
                  </Form.Control.Feedback>
                </Col>

                {/* End Date */}
                <Col md={6} className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Calendar size={16} className="me-1" />
                    End Date <span className="text-danger">*</span>
                    {!canEditEndDate && <span className="text-muted"> (Read-only)</span>}
                  </Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.dateOut}
                    onChange={(e) => handleInputChange('dateOut', e.target.value)}
                    isInvalid={!!errors.dateOut}
                    disabled={loading || !canEditEndDate}
                    min={formData.dateIn}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.dateOut}
                  </Form.Control.Feedback>
                  {!canEditEndDate && (
                    <Form.Text className="text-muted">
                      You don't have permission to modify the end date
                    </Form.Text>
                  )}
                </Col>

                {/* Job Description */}
                <Col md={12} className="mb-3">
                  <Form.Label className="fw-semibold">
                    <FileText size={16} className="me-1" />
                    Job Description <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    placeholder="Enter detailed job description..."
                    value={formData.jobDescription}
                    onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                    isInvalid={!!errors.jobDescription}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.jobDescription}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Minimum 10 characters required
                  </Form.Text>
                </Col>

                {/* Summary Preview */}
                {job && (
                  <Col md={12}>
                    <div className="bg-light p-3 rounded border">
                      <h6 className="fw-semibold mb-2">
                        <User size={16} className="me-1" />
                        Update Summary:
                      </h6>
                      <div className="small">
                        <div><strong>Job ID:</strong> {job.id}</div>
                        <div><strong>Job Number:</strong> {job.jobNumber}</div>
                        <div><strong>Current Status:</strong> {job.statusName}</div>
                        <div><strong>Tasks:</strong> {job.taskCount} total, {job.taskAssigned} assigned</div>
                      </div>
                    </div>
                  </Col>
                )}
              </Row>
            )}
          </Form>
        )}
      </Modal.Body>

      {!submitSuccess && !dropdownsLoading && (
        <Modal.Footer className="border-top-0 pt-0">
          <Button 
            variant="outline-secondary" 
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant="warning" 
            onClick={handleSubmit}
            disabled={loading}
            className="d-flex align-items-center text-dark"
          >
            {loading && <Spinner animation="border" size="sm" className="me-2" />}
            <Edit3 size={16} className="me-2" />
            {loading ? 'Updating Job...' : 'Update Job'}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default EditJobModal 