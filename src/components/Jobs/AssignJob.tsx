import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Form, 
  Button, 
  Spinner, 
  Alert,
} from 'react-bootstrap'
import { 
  UserPlus, 
  Calendar, 
  Clock, 
  User, 
  Users, 
  Briefcase, 
  CheckCircle, 
  AlertTriangle,
  Target
} from 'lucide-react'
import Select from 'react-select'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import authService from '../../services/authService'
import { 
  DropdownOption, 
  JobTypeJobOption, 
  TaskOption, 
  ReviewerOption, 
  AssignmentPayload,
  JobsByTypeAndDateRequest,
  TasksByJobRequest,
  UserData
} from '../../config/api'

const AssignJob: React.FC = () => {
  // Loading states
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Dropdown options
  const [jobTypes, setJobTypes] = useState<DropdownOption[]>([])
  const [userTypes, setUserTypes] = useState<DropdownOption[]>([])
  const [, setAllUsers] = useState<DropdownOption[]>([])
  const [allUsersData, setAllUsersData] = useState<UserData[]>([])
  const [jobTypeJobs, setJobTypeJobs] = useState<JobTypeJobOption[]>([])
  const [jobTasks, setJobTasks] = useState<TaskOption[]>([])

  // Form state
  const [selectedJobType, setSelectedJobType] = useState<DropdownOption | null>(null)
  const [selectedUserType, setSelectedUserType] = useState<DropdownOption | null>(null)
  const [selectedJob, setSelectedJob] = useState<JobTypeJobOption | null>(null)
  const [selectedTask, setSelectedTask] = useState<TaskOption | null>(null)
  const [selectedUser, setSelectedUser] = useState<DropdownOption | null>(null)
  const [selectedReviewers, setSelectedReviewers] = useState<ReviewerOption[]>([])
  
  // Date ranges
  const [searchDates, setSearchDates] = useState({
    startDate: '',
    endDate: ''
  })
  
  const [taskDates, setTaskDates] = useState({
    startDate: '',
    endDate: ''
  })

  // Get current user data
  const [currentUser, setCurrentUser] = useState<any>(null)

  useEffect(() => {
    fetchInitialData()
    const userData = authService.getUserData()
    setCurrentUser(userData)
  }, [])

  useEffect(() => {
    // Check if assignment details are valid to enable search
    if (searchDates.startDate && searchDates.endDate && selectedJobType) {
      fetchJobsByTypeAndDate()
    }
  }, [searchDates, selectedJobType])

  useEffect(() => {
    // Clear jobs and tasks when job type changes
    if (selectedJob) {
      fetchTasksByJob()
    }
  }, [selectedJob])

  const fetchInitialData = async () => {
    setLoading(true)
    try {
      const [jobTypesData, userTypesData, usersData, usersRawData] = await Promise.all([
        jobsService.getJobTypes(),
        jobsService.getUserTypes(),
        jobsService.getUsers(),
        jobsService.getUsersData()
      ])
      
      setJobTypes(jobTypesData)
      setUserTypes(userTypesData)
      setAllUsers(usersData)
      setAllUsersData(usersRawData)
    } catch (err) {
      setError('Failed to load initial data')
      console.error('Initial data fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchJobsByTypeAndDate = async () => {
    if (!selectedJobType || !searchDates.startDate || !searchDates.endDate) return

    try {
      const request: JobsByTypeAndDateRequest = {
        startDate: searchDates.startDate,
        endDate: searchDates.endDate,
        jobTypeId: parseInt(selectedJobType.value)
      }

      const jobs = await jobsService.getJobsByTypeAndDate(request)
      setJobTypeJobs(jobs)
      setSelectedJob(null) // Reset selected job
      setJobTasks([]) // Clear tasks
      setSelectedTask(null) // Reset selected task
    } catch (err) {
      console.error('Fetch jobs error:', err)
      setJobTypeJobs([])
    }
  }

  const fetchTasksByJob = async () => {
    if (!selectedJob) return

    try {
      const request: TasksByJobRequest = {
        jobId: selectedJob.value
      }

      const tasks = await jobsService.getTasksByJob(request)
      setJobTasks(tasks)
      setSelectedTask(null) // Reset selected task
    } catch (err) {
      console.error('Fetch tasks error:', err)
      setJobTasks([])
    }
  }

  const handleJobTypeChange = (option: DropdownOption | null) => {
    setSelectedJobType(option)
    setJobTypeJobs([])
    setSelectedJob(null)
    setJobTasks([])
    setSelectedTask(null)
  }

  const handleSearchDateChange = (field: 'startDate' | 'endDate', value: string) => {
    setSearchDates(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleTaskDateChange = (field: 'startDate' | 'endDate', value: string) => {
    // Validate task dates against job dates
    if (selectedJob) {
      const jobStartDate = new Date(`${selectedJob.dateIn}Z`)
      const jobEndDate = new Date(`${selectedJob.dateOut}Z`)
      const newDate = new Date(`${value}`)
      console.log(`new date`,newDate)
      console.log(jobEndDate)
      console.log(jobStartDate)
      if (field === 'startDate' && newDate < jobStartDate) {
        alert('Selected Date cannot be Before the Job Start Date')
        return
      }

      if (field === 'endDate' && newDate > jobEndDate) {
        alert('Selected Date cannot be After the Job End Date')
        return
      }
    }
    setTaskDates(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const getFilteredUsers = (): DropdownOption[] => {
    if (!selectedUserType) return []
    console.log(allUsersData)
    // Filter users based on the original CoreUI logic
    const filteredUsers = allUsersData.filter(user => {
      // Super Admin (userType === "3") can be assigned to any job
      if (user.userType === "3") {
        return true
      }
      
      // Admin (userType === "1") can only be assigned to jobs matching their jobType
      if (user.userType === "1" && selectedJobType) {
        return user.jobType === selectedJobType.label
      }
      
      // Staff and others: filter by selected user type
      return user.userType === selectedUserType.value
    })
   
    // Transform to DropdownOption format
    return filteredUsers.map(user => ({
      value: user.id.toString(),
      label: user.name
    }))
  }

  const getReviewerOptions = (): ReviewerOption[] => {
    // Get available users who can be reviewers (from the filtered list, excluding selected user)
    const availableUsers = getFilteredUsers()
    
    return availableUsers
      .filter(user => !selectedUser || user.value !== selectedUser.value)
      .map(user => ({
        value: parseInt(user.value),
        label: user.label
      }))
  }

  const validateForm = (): boolean => {
    if (!selectedTask) {
      alert("Do you know what you are doing? You didn't add a task.")
      return false
    }

    if (!taskDates.startDate || !taskDates.endDate) {
      alert("Please select both start and end dates for the task.")
      return false
    }

    if (new Date(`${taskDates.startDate}Z`)> new Date(`${taskDates.endDate}Z`)) {
      alert("Think about it! Start Date cannot be greater than the end date.")
      return false
    }

    if (!selectedUser) {
      alert("You need to assign someone to the task.")
      return false
    }

    if (selectedReviewers.length === 0) {
      alert("We need at least one reviewer for the task.")
      return false
    }
    console.log(new Date(`${taskDates.endDate}Z`))
    console.log( new Date())
    if (new Date(`${taskDates.endDate}`) < new Date()) {
      alert("End date cannot be in the past.")
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !currentUser) return

    setSubmitting(true)
    setError(null)

    try {
      const payload: AssignmentPayload = {
        id: selectedTask!.value,
        jobId: selectedJob!.value,
        startDate: new Date(taskDates.startDate).toISOString(),
        createdBy: currentUser.id,
        endDate: new Date(taskDates.endDate).toISOString(),
        userList: [{ 
          id: parseInt(selectedUser!.value), 
          name: selectedUser!.label 
        }],
        reviewerList: selectedReviewers.map(reviewer => ({
          id: reviewer.value,
          name: reviewer.label
        })),
        taskName: selectedTask!.label,
        taskDescription: '', // Task description not available in TaskOption
        statusId: 1, // Default status for new assignments
        userId: parseInt(selectedUser!.value),
        lastModifiedBy: currentUser.id
      }

      console.log('Assignment payload:', payload) // Debug log
      const response = await jobsService.assignTask(payload)
      
      if (response.responseCode === 'OK') {
        setSuccess(true)
        // Reset form after success
        setTimeout(() => {
          resetForm()
          setSuccess(false)
        }, 3000)
      } else {
        throw new Error(response.responseDescription || 'Failed to assign task')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign task')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setSelectedJobType(null)
    setSelectedUserType(null)
    setSelectedJob(null)
    setSelectedTask(null)
    setSelectedUser(null)
    setSelectedReviewers([])
    setSearchDates({ startDate: '', endDate: '' })
    setTaskDates({ startDate: '', endDate: '' })
    setJobTypeJobs([])
    setJobTasks([])
  }

  const isFormValid = () => {
    return selectedTask && 
           selectedJob && 
           taskDates.startDate && 
           taskDates.endDate && 
           selectedUser && 
           selectedReviewers.length > 0
  }

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Assignment Data...</h5>
            <p className="text-muted">Fetching job types, users and options</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      background: 'var(--background-primary)',
      minHeight: '100vh',
      padding: '2rem 1rem'
    }}>
      {/* Header */}
      <div className="mb-4">
        <h2 className="mb-1 fw-bold text-primary d-flex align-items-center">
          <UserPlus size={24} className="me-2" />
          Assign Job Task
        </h2>
        <p className="text-muted mb-0">Assign tasks to team members with reviewers and deadlines</p>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          <AlertTriangle size={16} className="me-2" />
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" className="mb-4">
          <CheckCircle size={16} className="me-2" />
          Task assigned successfully! The assignee and reviewers will be notified.
        </Alert>
      )}

      {/* Main Assignment Form */}
      <Card className="border-0 shadow-sm">
        <Card.Header className="bg-primary text-white d-flex align-items-center">
          <Target size={20} className="me-2" />
          <span className="fw-bold">Task Assignment Form</span>
        </Card.Header>

        <Card.Body className="p-4">
          <Form onSubmit={handleSubmit}>
            <Row>
              {/* Left Column */}
              <Col md={6}>
                {/* Job Type Selection */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Briefcase size={16} className="me-2" />
                    Select Job Type (Job Unit)
                  </Form.Label>
                  <Select
                    options={jobTypes}
                    value={selectedJobType}
                    onChange={handleJobTypeChange}
                    placeholder="Select Job Type"
                    isClearable
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </Form.Group>

                {/* User Type Selection */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <User size={16} className="me-2" />
                    Role of the person doing the Task
                  </Form.Label>
                  <Select
                    options={userTypes}
                    value={selectedUserType}
                    onChange={setSelectedUserType}
                    placeholder="Select User Type"
                    isClearable
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                </Form.Group>

                {/* Date Range for Job Search */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Calendar size={16} className="me-2" />
                    Select date range to search for job
                  </Form.Label>
                  <Row>
                    <Col>
                      <Form.Control
                        type="datetime-local"
                        placeholder="Start Date"
                        value={searchDates.startDate}
                        onChange={(e) => handleSearchDateChange('startDate', e.target.value)}
                      />
                    </Col>
                    <Col>
                      <Form.Control
                        type="datetime-local"
                        placeholder="End Date"
                        value={searchDates.endDate}
                        onChange={(e) => handleSearchDateChange('endDate', e.target.value)}
                      />
                    </Col>
                  </Row>
                </Form.Group>

                {/* Job Selection */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Briefcase size={16} className="me-2" />
                    Select Job
                  </Form.Label>
                  <Select
                    options={jobTypeJobs.map(job => ({
                      value: job.value,
                      label: job.label
                    }))}
                    value={selectedJob ? { value: selectedJob.value, label: selectedJob.label } : null}
                    onChange={(option: { value: number; label: string } | null) => {
                      const job = jobTypeJobs.find(j => j.value === option?.value)
                      setSelectedJob(job || null)
                    }}
                    placeholder="Select Job"
                    isClearable
                    isDisabled={jobTypeJobs.length === 0}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                  {jobTypeJobs.length === 0 && searchDates.startDate && searchDates.endDate && selectedJobType && (
                    <Form.Text className="text-muted">
                      No jobs found for the selected criteria. Try adjusting the date range.
                    </Form.Text>
                  )}
                </Form.Group>

                {/* Task Selection */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Target size={16} className="me-2" />
                    Select Task
                  </Form.Label>
                  <Select
                    options={jobTasks}
                    value={selectedTask}
                    onChange={setSelectedTask}
                    placeholder="Select Task"
                    isClearable
                    isDisabled={jobTasks.length === 0}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                  {jobTasks.length === 0 && selectedJob && (
                    <Form.Text className="text-muted">
                      No available tasks found for this job.
                    </Form.Text>
                  )}
                </Form.Group>
              </Col>

              {/* Right Column */}
              <Col md={6}>
                {/* User Selection */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <User size={16} className="me-2" />
                    Select User
                  </Form.Label>
                  <Select
                    options={getFilteredUsers()}
                    value={selectedUser}
                    onChange={setSelectedUser}
                    placeholder="Select User"
                    isClearable
                    isDisabled={!selectedUserType}
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                  {!selectedUserType && (
                    <Form.Text className="text-muted">
                      Please select a user type first.
                    </Form.Text>
                  )}
                </Form.Group>

                {/* Reviewer Selection */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Users size={16} className="me-2" />
                    Select Reviewer(s)
                  </Form.Label>
                  <Select
                    options={getReviewerOptions()}
                    value={selectedReviewers}
                    onChange={(selectedOptions) => setSelectedReviewers([...selectedOptions])}
                    placeholder="Select Reviewers"
                    isMulti
                    isClearable
                    className="react-select-container"
                    classNamePrefix="react-select"
                  />
                  <Form.Text className="text-muted">
                    You can select multiple reviewers for this task.
                  </Form.Text>
                </Form.Group>

                {/* Task Timeline */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold">
                    <Clock size={16} className="me-2" />
                    Select timeline for task "start" and "end"
                  </Form.Label>
                  <Row>
                    <Col>
                      <Form.Control
                        type="datetime-local"
                        placeholder="Start Date"
                        value={taskDates.startDate}
                        onChange={(e) => handleTaskDateChange('startDate', e.target.value)}
                        min={selectedJob ? moment(`${selectedJob.dateIn}Z`).format('YYYY-MM-DDTHH:mm') : undefined}
                        max={selectedJob ? moment(`${selectedJob.dateOut}Z`).format('YYYY-MM-DDTHH:mm') : undefined}
                      />
                    </Col>
                    <Col>
                      <Form.Control
                        type="datetime-local"
                        placeholder="End Date"
                        value={taskDates.endDate}
                        onChange={(e) => handleTaskDateChange('endDate', e.target.value)}
                        min={taskDates.startDate || (selectedJob ? moment(selectedJob.dateIn).format('YYYY-MM-DDTHH:mm') : undefined)}
                        max={selectedJob ? moment(selectedJob.dateOut).format('YYYY-MM-DDTHH:mm') : undefined}
                      />
                    </Col>
                  </Row>
                  {selectedJob && (
                    <Form.Text className="text-muted">
                      Task dates must be within job timeline: {' '}
                      {moment(selectedJob.dateIn).format('MMM DD, YYYY')} - {' '}
                      {moment(selectedJob.dateOut).format('MMM DD, YYYY')}
                    </Form.Text>
                  )}
                </Form.Group>

                {/* Assignment Summary */}
                {isFormValid() && (
                  <div className="bg-light p-3 rounded border">
                    <h6 className="fw-bold text-primary mb-2">Assignment Summary</h6>
                    <div className="small">
                      <div><strong>Task:</strong> {selectedTask?.label}</div>
                      <div><strong>Assignee:</strong> {selectedUser?.label}</div>
                      <div><strong>Reviewers:</strong> {selectedReviewers.map(r => r.label).join(', ')}</div>
                      <div><strong>Timeline:</strong> {moment(taskDates.startDate).format('MMM DD')} - {moment(taskDates.endDate).format('MMM DD, YYYY')}</div>
                    </div>
                  </div>
                )}
              </Col>
            </Row>

            {/* Submit Button */}
            <Row className="mt-4">
              <Col>
                <div className="d-flex gap-3">
                  <Button
                    variant="success"
                    type="submit"
                    disabled={!isFormValid() || submitting}
                    className="d-flex align-items-center"
                  >
                    {submitting && <Spinner animation="border" size="sm" className="me-2" />}
                    <UserPlus size={16} className="me-2" />
                    {submitting ? 'Assigning Task...' : 'Assign Task'}
                  </Button>
                  
                  <Button
                    variant="outline-secondary"
                    type="button"
                    onClick={resetForm}
                    disabled={submitting}
                  >
                    Reset Form
                  </Button>
                </div>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>
    </div>
  )
}

export default AssignJob 