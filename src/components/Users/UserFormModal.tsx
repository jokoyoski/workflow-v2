import React, { useState, useEffect, useRef } from 'react'
import { Modal, Button, Form, Row, Col, Alert, Spinner } from 'react-bootstrap'
import { Plus, Edit3, AlertTriangle, CheckCircle, User, Mail, Phone, Camera, X } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { User as UserType, CreateUserRequest, UpdateUserRequest, DropdownOption, PositionOption } from '../../config/api'

interface UserFormModalProps {
  show: boolean
  onHide: () => void
  onUserSaved: () => void
  user?: UserType | null
  isEdit?: boolean
}

interface FormData {
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  userType: string
  jobType: string
  positionId: string
  imageUrl: string
}

interface FormErrors {
  firstName?: string
  lastName?: string
  email?: string
  phoneNumber?: string
  userType?: string
  jobType?: string
  positionId?: string
}

const UserFormModal: React.FC<UserFormModalProps> = ({ 
  show, 
  onHide, 
  onUserSaved, 
  user, 
  isEdit = false 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    userType: '',
    jobType: '',
    positionId: '',
    imageUrl: ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  
  // Dropdown data
  const [userTypes, setUserTypes] = useState<DropdownOption[]>([])
  const [jobTypes, setJobTypes] = useState<DropdownOption[]>([])
  const [positions, setPositions] = useState<PositionOption[]>([])
  const [dropdownsLoading, setDropdownsLoading] = useState(true)
  
  // Image upload
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageUploading, setImageUploading] = useState(false)

  useEffect(() => {
    if (show) {
      loadDropdownData()
      if (isEdit && user) {
        console.log(user)
        // Populate form with user data for editing
        setFormData({
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          userType: user.userTypeId.toString(),
          jobType: user.jobType,
          positionId: user.positionId.toString(),
          imageUrl: user.imageUrl || ''
        })
        setImagePreview(user.imageUrl || null)
      } else {
        // Reset form for creation
        resetForm()
      }
    }
  }, [show, isEdit, user])

  const loadDropdownData = async () => {
    setDropdownsLoading(true)
    try {
      const [userTypesData, jobTypesData, positionsData] = await Promise.all([
        jobsService.getUserTypes(),
        jobsService.getJobTypes(),
        jobsService.getPositions()
      ])
      
      setUserTypes(userTypesData)
      setJobTypes(jobTypesData)
      setPositions(positionsData)
    } catch (err) {
      console.error('Failed to load dropdown data:', err)
      setSubmitError('Failed to load form data. Please refresh and try again.')
    } finally {
      setDropdownsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      userType: '',
      jobType: '',
      positionId: '',
      imageUrl: ''
    })
    setErrors({})
    setSubmitError(null)
    setSubmitSuccess(false)
    setImageFile(null)
    setImagePreview(null)
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))

    // Clear error for this field when user starts typing
    if (field !== 'imageUrl' && errors[field as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }
  }

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setSubmitError('Please select a valid image file')
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setSubmitError('Image size should be less than 5MB')
        return
      }

      setImageFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
      
      // Clear any previous errors
      setSubmitError(null)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setFormData(prev => ({ ...prev, imageUrl: '' }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const uploadImageToCloudinary = async (imageFile: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const bodyFormData = new FormData()
      bodyFormData.append("upload_preset", "jokoyoski")
      bodyFormData.append("file", imageFile)
      
      fetch('https://api.cloudinary.com/v1_1/jokoyoski/image/upload', {
        method: 'POST',
        body: bodyFormData,
      })
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }
          return response.json()
        })
        .then(data => {
          resolve(data.secure_url)
        })
        .catch(error => {
          console.error('Upload error:', error)
          reject(error)
        })
    })
  }

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) {
      // Return existing imageUrl or default image if no file selected
      return formData.imageUrl || "http://res.cloudinary.com/jokoyoski/image/upload/v1630879289/hzmqgaxlywlpx5n5lwfc.jpg"
    }

    try {
      setImageUploading(true)
      const imageUrl = await uploadImageToCloudinary(imageFile)
      return imageUrl
    } catch (error) {
      console.error('Image upload failed:', error)
      // Return default image if upload fails, don't fail the form submission
      return "http://res.cloudinary.com/jokoyoski/image/upload/v1630879289/hzmqgaxlywlpx5n5lwfc.jpg"
    } finally {
      setImageUploading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    // First Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required'
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters'
    }

    // Last Name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required'
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters'
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Phone validation
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required'
    } else if (!/^[+]?[\d\s\-()]+$/.test(formData.phoneNumber.trim())) {
      newErrors.phoneNumber = 'Please enter a valid phone number'
    }

    // User Type validation
    if (!formData.userType) {
      newErrors.userType = 'User type is required'
    }

    // Job Type validation
    if (!formData.jobType) {
      newErrors.jobType = 'Job type is required'
    }

    // Position validation
    if (!formData.positionId) {
      newErrors.positionId = 'Position is required'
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
      // Upload image (will handle existing image or upload new one)
      const imageUrl = await uploadImage()

      const cleanData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phoneNumber: formData.phoneNumber.trim(),
        userType: parseInt(formData.userType),
        jobType: formData.jobType,
        positionId: parseInt(formData.positionId),
        imageUrl: imageUrl // Always include imageUrl
      }

      let response

      if (isEdit && user) {
        // Update existing user
        const updateData: UpdateUserRequest = {
          id: user.id,
          ...cleanData
        }
        response = await jobsService.updateUser(updateData)
      } else {
        // Create new user
        const createData: CreateUserRequest = {
          ...cleanData,
          id: 0 // This will be set by the backend
        }
        response = await jobsService.createUser(createData)
      }
      
      if (response.code === '201') {
        setSubmitSuccess(true)
        setTimeout(() => {
          onUserSaved()
        }, 1500)
      } else {
        throw new Error(response.description || `Failed to ${isEdit ? 'update' : 'create'} user`)
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : `Failed to ${isEdit ? 'update' : 'create'} user`)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading && !imageUploading) {
      onHide()
    }
  }

  const modalTitle = isEdit ? 'Edit User' : 'Create New User'
  const modalIcon = isEdit ? Edit3 : Plus
  const submitButtonText = isEdit ? 'Update User' : 'Create User'

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered backdrop="static">
      <Modal.Header closeButton={!loading && !imageUploading} className={`${isEdit ? 'bg-warning' : 'bg-success'} text-white`}>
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
              User {isEdit ? 'Updated' : 'Created'} Successfully!
            </h5>
            <p className="text-muted">
              {isEdit ? 'The user information has been updated.' : 'The new user has been added to your system.'}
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

            {dropdownsLoading && (
              <Alert variant="info" className="mb-4">
                <Spinner animation="border" size="sm" className="me-2" />
                Loading form data...
              </Alert>
            )}

            {/* Profile Image Section */}
            <div className="text-center mb-4">
              <div className="mb-3">
                {imagePreview ? (
                  <div className="position-relative d-inline-block">
                    <img 
                      src={imagePreview} 
                      alt="Profile preview"
                      className="rounded-circle"
                      style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                    />
                    <Button
                      variant="danger"
                      size="sm"
                      className="position-absolute top-0 end-0 rounded-circle"
                      style={{ width: '30px', height: '30px', padding: '0' }}
                      onClick={removeImage}
                      disabled={loading || imageUploading}
                    >
                      <X size={16} />
                    </Button>
                  </div>
                ) : (
                  <div className="bg-light border rounded-circle d-flex align-items-center justify-content-center mx-auto" style={{ width: '100px', height: '100px' }}>
                    <User size={40} className="text-muted" />
                  </div>
                )}
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading || imageUploading}
                className="d-flex align-items-center mx-auto"
              >
                {imageUploading ? (
                  <Spinner animation="border" size="sm" className="me-2" />
                ) : (
                  <Camera size={16} className="me-2" />
                )}
                {imageUploading ? 'Uploading...' : 'Upload Photo'}
              </Button>
              
              <small className="text-muted d-block mt-1">
                Max 5MB • JPG, PNG, GIF
              </small>
            </div>

            <Row>
              {/* Left Column */}
              <Col md={6}>
                {/* First Name */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <User size={16} className="me-2" />
                    First Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    isInvalid={!!errors.firstName}
                    disabled={loading || dropdownsLoading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.firstName}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Last Name */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <User size={16} className="me-2" />
                    Last Name <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    isInvalid={!!errors.lastName}
                    disabled={loading || dropdownsLoading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.lastName}
                  </Form.Control.Feedback>
                </Form.Group>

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
                    disabled={loading || dropdownsLoading}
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
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    isInvalid={!!errors.phoneNumber}
                    disabled={loading || dropdownsLoading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.phoneNumber}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              {/* Right Column */}
              <Col md={6}>
                {/* User Type */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    User Type <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.userType}
                    onChange={(e) => handleInputChange('userType', e.target.value)}
                    isInvalid={!!errors.userType}
                    disabled={loading || dropdownsLoading}
                  >
                    <option value="">Select user type...</option>
                    {userTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.userType}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Job Type */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    Job Type <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.jobType}
                    onChange={(e) => handleInputChange('jobType', e.target.value)}
                    isInvalid={!!errors.jobType}
                    disabled={loading || dropdownsLoading}
                  >
                    <option value="">Select job type...</option>
                    {jobTypes.map((type) => (
                      <option key={type.value} value={type.label}>
                        {type.label}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.jobType}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Position */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    Position <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={formData.positionId}
                    onChange={(e) => handleInputChange('positionId', e.target.value)}
                    isInvalid={!!errors.positionId}
                    disabled={loading || dropdownsLoading}
                  >
                    <option value="">Select position...</option>
                    {positions.map((position) => (
                      <option key={position.value} value={position.value}>
                        {position.label}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.positionId}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            {/* Preview Section */}
            {(formData.firstName || formData.lastName || formData.email) && (
              <Row className="mt-3">
                <Col>
                  <div className="bg-light p-3 rounded border">
                    <h6 className="fw-bold text-primary mb-2">User Preview:</h6>
                    <div className="small">
                      {(formData.firstName || formData.lastName) && (
                        <div><strong>Name:</strong> {formData.firstName} {formData.lastName}</div>
                      )}
                      {formData.email && (
                        <div><strong>Email:</strong> {formData.email}</div>
                      )}
                      {formData.phoneNumber && (
                        <div><strong>Phone:</strong> {formData.phoneNumber}</div>
                      )}
                      {formData.userType && (
                        <div>
                          <strong>Role:</strong> {userTypes.find(t => t.value === formData.userType)?.label}
                        </div>
                      )}
                      {formData.jobType && (
                        <div><strong>Job Type:</strong> {formData.jobType}</div>
                      )}
                      {formData.positionId && (
                        <div>
                          <strong>Position:</strong> {positions.find(p => p.value.toString() === formData.positionId)?.label}
                        </div>
                      )}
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
            disabled={loading || imageUploading}
          >
            Cancel
          </Button>
          <Button 
            variant={isEdit ? "warning" : "success"}
            onClick={handleSubmit}
            disabled={loading || imageUploading || dropdownsLoading}
            className="d-flex align-items-center"
          >
            {(loading || imageUploading) && <Spinner animation="border" size="sm" className="me-2" />}
            {React.createElement(modalIcon, { size: 16, className: "me-2" })}
            {loading ? `${isEdit ? 'Updating' : 'Creating'}...` : 
             imageUploading ? 'Uploading Image...' : 
             submitButtonText}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default UserFormModal 