import React, { useState, useEffect } from 'react'
import { Modal, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap'
import { Plus, Edit3, AlertTriangle, CheckCircle, Users, Mail, Phone, MapPin, Building, User } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { Client, CreateClientRequest, UpdateClientRequest } from '../../config/api'

interface ClientFormModalProps {
  show: boolean
  onHide: () => void
  onClientSaved: () => void
  client?: Client | null
  isEdit?: boolean
}

interface FormData {
  clientName: string
  clientRepresentative: string
  industry: string
  designation: string
  services: string
  phone: string
  email: string
  address: string
}

interface FormErrors {
  clientName?: string
  clientRepresentative?: string
  industry?: string
  designation?: string
  services?: string
  phone?: string
  email?: string
  address?: string
}

const ClientFormModal: React.FC<ClientFormModalProps> = ({ 
  show, 
  onHide, 
  onClientSaved, 
  client, 
  isEdit = false 
}) => {
  const [formData, setFormData] = useState<FormData>({
    clientName: '',
    clientRepresentative: '',
    industry: '',
    designation: '',
    services: '',
    phone: '',
    email: '',
    address: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  useEffect(() => {
    if (show) {
      if (isEdit && client) {
        // Populate form with client data for editing
        setFormData({
          clientName: client.clientName,
          clientRepresentative: client.clientRepresentative,
          industry: client.industry,
          designation: client.designation,
          services: client.services,
          phone: client.phone,
          email: client.email,
          address: client.address
        })
      } else {
        // Reset form for creation
        resetForm()
      }
    }
  }, [show, isEdit, client])

  const resetForm = () => {
    setFormData({
      clientName: '',
      clientRepresentative: '',
      industry: '',
      designation: '',
      services: '',
      phone: '',
      email: '',
      address: ''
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

    // Client Name validation
    if (!formData.clientName.trim()) {
      newErrors.clientName = 'Client name is required'
    } else if (formData.clientName.trim().length < 2) {
      newErrors.clientName = 'Client name must be at least 2 characters'
    }

    // Client Representative validation
    if (!formData.clientRepresentative.trim()) {
      newErrors.clientRepresentative = 'Client representative is required'
    } else if (formData.clientRepresentative.trim().length < 2) {
      newErrors.clientRepresentative = 'Representative name must be at least 2 characters'
    }

    // Industry validation
    if (!formData.industry.trim()) {
      newErrors.industry = 'Industry is required'
    }

    // Designation validation
    if (!formData.designation.trim()) {
      newErrors.designation = 'Designation is required'
    }

    // Services validation
    if (!formData.services.trim()) {
      newErrors.services = 'Services description is required'
    }

    // Phone validation
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!/^[+]?[\d\s\-()]+$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number'
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Address validation
    if (!formData.address.trim()) {
      newErrors.address = 'Address is required'
    } else if (formData.address.trim().length < 10) {
      newErrors.address = 'Please provide a more complete address'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      const cleanData = {
        clientName: formData.clientName.trim(),
        clientRepresentative: formData.clientRepresentative.trim(),
        industry: formData.industry.trim(),
        designation: formData.designation.trim(),
        services: formData.services.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim().toLowerCase(),
        address: formData.address.trim()
      }

      let response

      if (isEdit && client) {
        // Update existing client
        const updateData: UpdateClientRequest = {
          id: client.id,
          ...cleanData
        }
        response = await jobsService.updateClient(updateData)
      } else {
        // Create new client
        const createData: CreateClientRequest = cleanData
        response = await jobsService.createClient(createData)
      }
      
      if (response.code === '201') {
        setSubmitSuccess(true)
        setTimeout(() => {
          onClientSaved()
        }, 1500)
      } else {
        throw new Error(response.description || `Failed to ${isEdit ? 'update' : 'create'} client`)
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : `Failed to ${isEdit ? 'update' : 'create'} client`)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      onHide()
    }
  }

  const modalTitle = isEdit ? 'Edit Client' : 'Create New Client'
  const modalIcon = isEdit ? Edit3 : Plus
  const submitButtonText = isEdit ? 'Update Client' : 'Create Client'

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton={!loading} className={`${isEdit ? 'bg-warning' : 'bg-success'} text-white`}>
        <Modal.Title className="d-flex align-items-center">
          {React.createElement(modalIcon, { size: 20, className: "me-2" })}
          {modalTitle}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        {submitSuccess ? (
          <div className="text-center py-4">
            <CheckCircle size={48} className="text-success mb-3" />
            <h5 className="text-success">
              Client {isEdit ? 'Updated' : 'Created'} Successfully!
            </h5>
            <p className="text-muted">
              {isEdit ? 'The client information has been updated.' : 'The new client has been added to your database.'}
            </p>
          </div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {submitError && (
              <Alert variant="danger" className="mb-4">
                <AlertTriangle size={16} className="me-2" />
                {submitError}
              </Alert>
            )}

            <Row>
              {/* Left Column */}
              <Col md={6}>
                {/* Client Name */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Building size={16} className="me-2" />
                    Client Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter client company name"
                    value={formData.clientName}
                    onChange={(e) => handleInputChange('clientName', e.target.value)}
                    isInvalid={!!errors.clientName}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.clientName}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Client Representative */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <User size={16} className="me-2" />
                    Client Representative <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter representative name"
                    value={formData.clientRepresentative}
                    onChange={(e) => handleInputChange('clientRepresentative', e.target.value)}
                    isInvalid={!!errors.clientRepresentative}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.clientRepresentative}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Industry */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Building size={16} className="me-2" />
                    Industry <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., Technology, Healthcare, Finance"
                    value={formData.industry}
                    onChange={(e) => handleInputChange('industry', e.target.value)}
                    isInvalid={!!errors.industry}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.industry}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Designation */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <User size={16} className="me-2" />
                    Designation <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="e.g., CEO, Manager, Director"
                    value={formData.designation}
                    onChange={(e) => handleInputChange('designation', e.target.value)}
                    isInvalid={!!errors.designation}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.designation}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              {/* Right Column */}
              <Col md={6}>
                {/* Email */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Mail size={16} className="me-2" />
                    Email Address <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    isInvalid={!!errors.email}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Phone */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Phone size={16} className="me-2" />
                    Phone Number <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="tel"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    isInvalid={!!errors.phone}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.phone}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Services */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Users size={16} className="me-2" />
                    Services <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Describe services required"
                    value={formData.services}
                    onChange={(e) => handleInputChange('services', e.target.value)}
                    isInvalid={!!errors.services}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.services}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Address */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <MapPin size={16} className="me-2" />
                    Address <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter complete address..."
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    isInvalid={!!errors.address}
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.address}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Include street, city, state/region, and country
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>

            {/* Preview Section */}
            {(formData.clientName || formData.clientRepresentative || formData.email) && (
              <Row className="mt-3">
                <Col>
                  <div className="bg-light p-3 rounded border">
                    <h6 className="fw-bold text-primary mb-2">Client Preview:</h6>
                    <div className="small">
                      {formData.clientName && <div><strong>Company:</strong> {formData.clientName}</div>}
                      {formData.clientRepresentative && <div><strong>Representative:</strong> {formData.clientRepresentative} ({formData.designation})</div>}
                      {formData.email && <div><strong>Contact:</strong> {formData.email} | {formData.phone}</div>}
                      {formData.industry && <div><strong>Industry:</strong> {formData.industry}</div>}
                      {formData.services && <div><strong>Services:</strong> {formData.services}</div>}
                    </div>
                  </div>
                </Col>
              </Row>
            )}
          </Form>
        )}
      </Modal.Body>

      {!submitSuccess && (
        <Modal.Footer className="border-top-0 pt-0">
          <Button 
            variant="outline-secondary" 
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant={isEdit ? "warning" : "success"}
            onClick={handleSubmit}
            disabled={loading}
            className="d-flex align-items-center"
          >
            {loading && <Spinner animation="border" size="sm" className="me-2" />}
            {React.createElement(modalIcon, { size: 16, className: "me-2" })}
            {loading ? `${isEdit ? 'Updating' : 'Creating'}...` : submitButtonText}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default ClientFormModal 