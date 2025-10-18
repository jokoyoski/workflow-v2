import React, { useState, useEffect } from 'react'
import { Modal, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap'
import { Plus, AlertTriangle, CheckCircle } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { DropdownOption, CreateJobRequest } from '../../config/api'

interface CreateJobModalProps {
  show: boolean
  onHide: () => void
  onJobCreated: () => void
}

interface FormData {
  jobName: string
  jobDescription: string
  clientId: string
  jobTypeId: string
  dateIn: string
  dateOut: string
}

interface FormErrors {
  jobName?: string
  jobDescription?: string
  clientId?: string
  jobTypeId?: string
  dateIn?: string
  dateOut?: string
}

const CreateJobModal: React.FC<CreateJobModalProps> = ({ show, onHide, onJobCreated }) => {
  const [formData, setFormData] = useState<FormData>({
    jobName: '',
    jobDescription: '',
    clientId: '',
    jobTypeId: '',
    dateIn: '',
    dateOut: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // Dropdown data
  const [clients, setClients] = useState<DropdownOption[]>([])
  const [jobTypes, setJobTypes] = useState<DropdownOption[]>([])
  const [dropdownsLoading, setDropdownsLoading] = useState(true)

  useEffect(() => {
    if (show) {
      fetchDropdownData()
      resetForm()
    }
  }, [show])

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

  const resetForm = () => {
    setFormData({
      jobName: '',
      jobDescription: '',
      clientId: '',
      jobTypeId: '',
      dateIn: '',
      dateOut: ''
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
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      const jobRequest: CreateJobRequest = {
        jobName: formData.jobName.trim(),
        jobDescription: formData.jobDescription.trim(),
        clientId: formData.clientId,
        jobTypeId: formData.jobTypeId,
        dateIn: formatDateForAPI(formData.dateIn),
        dateOut: formatDateForAPI(formData.dateOut)
      }

      const response = await jobsService.createJob(jobRequest)
      
      if (response.responseCode === 'CREATED') {
        setSubmitSuccess(true)
        // Refresh the jobs list immediately
        onJobCreated()
        setTimeout(() => {
          onHide()
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to create job')
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create job')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onHide()
    }
  }

  const getClientLabel = (clientId: string): string => {
    const client = clients.find(c => c.value === clientId)
    return client ? client.label : 'Unknown Client'
  }

  const getJobTypeLabel = (jobTypeId: string): string => {
    const jobType = jobTypes.find(jt => jt.value === jobTypeId)
    return jobType ? jobType.label : 'Unknown Job Type'
  }

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton={!loading} className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center">
          <Plus size={20} className="me-2" />
          Create New Job
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        {submitSuccess ? (
          <div className="text-center py-4">
            <CheckCircle size={48} className="text-success mb-3" />
            <h5 className="text-success">Job Created Successfully!</h5>
            <p className="text-muted">Redirecting...</p>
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
                {/* Job Name */}
                <Col md={6} className="mb-3">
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

                {/* Start Date */}
                <Col md={3} className="mb-3">
                  <Form.Label className="fw-semibold">
                    Start Date <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.dateIn}
                    onChange={(e) => handleInputChange('dateIn', e.target.value)}
                    isInvalid={!!errors.dateIn}
                    disabled={loading}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.dateIn}
                  </Form.Control.Feedback>
                </Col>

                {/* End Date */}
                <Col md={3} className="mb-3">
                  <Form.Label className="fw-semibold">
                    End Date <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="datetime-local"
                    value={formData.dateOut}
                    onChange={(e) => handleInputChange('dateOut', e.target.value)}
                    isInvalid={!!errors.dateOut}
                    disabled={loading}
                    min={formData.dateIn || new Date().toISOString().slice(0, 16)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.dateOut}
                  </Form.Control.Feedback>
                </Col>

                {/* Job Description */}
                <Col md={12} className="mb-3">
                  <Form.Label className="fw-semibold">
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

                {/* Preview Section */}
                {(formData.jobName || formData.clientId || formData.jobTypeId) && (
                  <Col md={12}>
                    <div className="bg-light p-3 rounded border">
                      <h6 className="fw-semibold mb-2">Job Preview:</h6>
                      <div className="small">
                        {formData.jobName && <div><strong>Name:</strong> {formData.jobName}</div>}
                        {formData.clientId && <div><strong>Client:</strong> {getClientLabel(formData.clientId)}</div>}
                        {formData.jobTypeId && <div><strong>Type:</strong> {getJobTypeLabel(formData.jobTypeId)}</div>}
                        {formData.dateIn && formData.dateOut && (
                          <div>
                            <strong>Duration:</strong> {' '}
                            {new Date(formData.dateIn).toLocaleDateString()} - {' '}
                            {new Date(formData.dateOut).toLocaleDateString()}
                          </div>
                        )}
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
            variant="primary" 
            onClick={handleSubmit}
            disabled={loading}
            className="d-flex align-items-center"
          >
            {loading && <Spinner animation="border" size="sm" className="me-2" />}
            {loading ? 'Creating Job...' : 'Create Job'}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default CreateJobModal 