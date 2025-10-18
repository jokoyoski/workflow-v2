import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Row, Col, Card, Form, Button, Badge, Spinner, Alert, Table, Pagination, InputGroup } from 'react-bootstrap'
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  Edit3, 
  Clock, 
  Users, 
  Calendar, 
  AlertTriangle,
  CheckCircle,
  Briefcase,
  History,
  Trash2,
  UserPlus
} from 'lucide-react'
import jobsService from '../../services/jobsService'
import { Job, DropdownOption, JobFilters } from '../../config/api'
import CreateJobModal from './CreateJobModal'
import DeleteJobModal from './DeleteJobModal'
import AddTaskModal from './AddTaskModal'
import EditJobModal from './EditJobModal'

const Jobs: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [clients, setClients] = useState<DropdownOption[]>([])
  const [jobTypes, setJobTypes] = useState<DropdownOption[]>([])
  const [statusOptions] = useState<DropdownOption[]>(jobsService.getStatusOptions())
  
  // Pagination and filtering state
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  
  // Filter state
  const [filters, setFilters] = useState<JobFilters>({
    pageNumber: 1,
    pageSize: 10,
    clientId: 0,
    statusId: 0,
    text: '',
    jobTypeId: 0
  })

  // UI state
  const [searchText, setSearchText] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showAddTaskModal, setShowAddTaskModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    fetchJobs()
  }, [filters])

  // Handle URL parameters for filtering
  useEffect(() => {
    const filterParam = searchParams.get('filter')
    if (filterParam) {
      // Map dashboard filter params to status IDs
      const filterMap: Record<string, number> = {
        'overdue': 4, // Assuming overdue status ID
        'ongoing': 2, // Assuming ongoing/active status ID  
        'pending': 1, // Assuming pending status ID
        'completed': 3 // Assuming completed status ID
      }
      
      const statusId = filterMap[filterParam]
      if (statusId) {
        handleFilterChange('statusId', statusId)
      }
    }
  }, [searchParams])

  const fetchInitialData = async () => {
    try {
      const [clientsData, jobTypesData] = await Promise.all([
        jobsService.getClientDropdown(),
        jobsService.getJobTypes()
      ])
      
      setClients(clientsData)
      setJobTypes(jobTypesData)
    } catch (err) {
      console.error('Failed to fetch initial data:', err)
    }
  }

  const fetchJobs = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await jobsService.getJobs(filters)
      
      if (response.response === 'OK') {
        setJobs(response.items)
        setTotalPages(response.totalPages)
        setTotalItems(parseInt(response.totalItems))
        setCurrentPage(parseInt(response.currentPage))
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch jobs')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key: keyof JobFilters, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      pageNumber: key !== 'pageNumber' ? 1 : (typeof value === 'string' ? parseInt(value) : value) // Reset to first page when filtering
    }))
  }

  const handleSearch = () => {
    handleFilterChange('text', searchText)
  }

  const handlePageChange = (page: number) => {
    handleFilterChange('pageNumber', page)
  }

  const clearFilters = () => {
    setFilters({
      pageNumber: 1,
      pageSize: 10,
      clientId: 0,
      statusId: 0,
      text: '',
      jobTypeId: 0
    })
    setSearchText('')
  }


  const handleJobCreated = () => {
    // Refresh the jobs list after creating a new job
    fetchJobs()
  }

  // Job action handlers
  const handleAddTask = (jobId: number) => {
    const job = jobs.find(j => j.id === jobId)
    if (job) {
      setSelectedJob(job)
      setShowAddTaskModal(true)
    }
  }

  const handleViewJob = (jobId: number) => {
    navigate(`/jobs/${jobId}`)
  }



  const handleEditJob = (jobId: number) => {
    const job = jobs.find(j => j.id === jobId)
    if (job) {
      setSelectedJob(job)
      setShowEditModal(true)
    }
  }

  const handleDeleteJob = (jobId: number) => {
    const job = jobs.find(j => j.id === jobId)
    if (job) {
      setSelectedJob(job)
      setShowDeleteModal(true)
    }
  }

  const handleJobDeleted = () => {
    // Refresh the jobs list after deleting a job
    fetchJobs()
    setSelectedJob(null)
  }

  const handleTaskAdded = () => {
    // Refresh the jobs list after adding a task
    fetchJobs()
    setSelectedJob(null)
  }

  const handleJobUpdated = () => {
    // Refresh the jobs list after updating a job
    fetchJobs()
    setSelectedJob(null)
  }

  if (loading && jobs.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Jobs...</h5>
            <p className="text-muted">Fetching job data</p>
          </div>
        </div>
      </div>
    )
 }

  return (
    <div style={{ 
      background: 'var(--background-primary)',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div className="bg-white border-bottom py-4 mb-4">
        <div className="px-4">
          <Row className="align-items-center">
            <Col xs={12} lg={8} className="mb-3 mb-lg-0">
              <h2 className="mb-0 fw-bold text-primary d-flex align-items-center">
                <Briefcase size={24} className="me-2" />
                Jobs Management
              </h2>
              <small className="text-muted">Manage and track all client jobs</small>
            </Col>
            <Col xs={12} lg={4} className="text-center text-lg-end">
              <Button 
                variant="primary" 
                className="me-2"
                onClick={() => setShowCreateModal(true)}
              >
                <Plus size={16} className="me-2" />
                Create New Job
              </Button>
              <Button 
                variant="outline-secondary" 
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={16} className="me-2" />
                Filters
              </Button>
            </Col>
          </Row>
        </div>
      </div>

      <div className="px-4">
        {/* Search and Filters */}
        <Row className="mb-4">
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Body>
                {/* Search Bar */}
                <Row className="mb-3">
                  <Col md={8}>
                    <InputGroup>
                      <Form.Control
                        type="text"
                        placeholder="Search jobs by name, description, or job number..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      />
                      <Button variant="primary" onClick={handleSearch}>
                        <Search size={16} />
                      </Button>
                    </InputGroup>
                  </Col>
                  <Col md={4} className="text-end">
                    <span className="text-muted">
                      Showing {jobs.length} of {totalItems} jobs
                    </span>
                  </Col>
                </Row>

                {/* Filters */}
                {showFilters && (
                  <Row>
                    <Col md={3} className="mb-3">
                      <Form.Label>Client</Form.Label>
                      <Form.Select
                        value={filters.clientId}
                        onChange={(e) => handleFilterChange('clientId', parseInt(e.target.value))}
                      >
                        <option value={0}>All Clients</option>
                        {clients.map((client) => (
                          <option key={client.value} value={client.value}>
                            {client.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col md={3} className="mb-3">
                      <Form.Label>Job Type</Form.Label>
                      <Form.Select
                        value={filters.jobTypeId}
                        onChange={(e) => handleFilterChange('jobTypeId', parseInt(e.target.value))}
                      >
                        <option value={0}>All Job Types</option>
                        {jobTypes.map((jobType) => (
                          <option key={jobType.value} value={jobType.value}>
                            {jobType.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col md={3} className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        value={filters.statusId}
                        onChange={(e) => handleFilterChange('statusId', parseInt(e.target.value))}
                      >
                        {statusOptions.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col md={3} className="mb-3 d-flex align-items-end">
                      <Button variant="outline-secondary" onClick={clearFilters} className="w-100">
                        Clear Filters
                      </Button>
                    </Col>
                  </Row>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {error && (
          <Row className="mb-4">
            <Col>
              <Alert variant="danger">
                <AlertTriangle size={16} className="me-2" />
                {error}
              </Alert>
            </Col>
          </Row>
        )}

        {/* Jobs Table */}
        <Row>
          <Col>
                            <Card className="border-0 shadow-sm">
                  <Card.Body className="p-0">
                    {jobs.length > 0 ? (
                      <div className="table-responsive">
                        <Table 
                          hover 
                          className="mb-0 jobs-table"
                        >
                      <thead className="bg-primary bg-gradient">
                        <tr>
                          <th className="border-0 text-white py-3 px-4 fw-bold">
                            <div className="d-flex align-items-center">
                              <Briefcase size={16} className="me-2" />
                              <span>Job Details</span>
                            </div>
                          </th>
                          <th className="border-0 text-white py-3 px-4 fw-bold">
                            <div className="d-flex align-items-center">
                              <Users size={16} className="me-2" />
                              <span>Client</span>
                            </div>
                          </th>
                          <th className="border-0 text-white py-3 px-4 fw-bold">
                            <div className="d-flex align-items-center">
                              <CheckCircle size={16} className="me-2" />
                              <span>Type & Status</span>
                            </div>
                          </th>
                          <th className="border-0 text-white py-3 px-4 fw-bold">
                            <div className="d-flex align-items-center">
                              <Calendar size={16} className="me-2" />
                              <span>Timeline</span>
                            </div>
                          </th>
                          <th className="border-0 text-white py-3 px-4 fw-bold">
                            <div className="d-flex align-items-center">
                              <Clock size={16} className="me-2" />
                              <span>Task Summary</span>
                            </div>
                          </th>
                          <th className="border-0 text-white py-3 px-4 fw-bold text-center">
                            <div className="d-flex align-items-center justify-content-center">
                              <History size={16} className="me-2" />
                              <span>Actions</span>
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {jobs.map((job) => (
                          <tr key={job.id}>
                            <td className="py-3">
                              <div>
                                <h6 className="mb-1 fw-semibold d-flex align-items-center">
                                  {jobsService.isJobUrgent(job) && (
                                    <AlertTriangle size={16} className="text-danger me-2" />
                                  )}
                                  {job.jobName}
                                  
                                </h6>
                                <p className="text-muted mb-0 small">
                                  {job.jobDescription}
                                </p>
                              </div>
                            </td>
                            <td className="py-3">
                              <div className="d-flex align-items-center">
                                <Users size={16} className="text-muted me-2" />
                                <span>{job.clientName}</span>
                              </div>
                            </td>
                            <td className="py-3">
                              <div>
                               
                                <br />
                                <Badge bg={jobsService.getStatusBadgeVariant(job.statusName)}>
                                  {job.statusName}
                                </Badge>
                              </div>
                            </td>
                            <td className="py-3">
                              <div className="small">
                                <div className="d-flex align-items-center mb-1">
                                  <Calendar size={14} className="text-muted me-1" />
                                  <span>In: {jobsService.formatDate(job.dateIn).split(',')[0]}</span>
                                </div>
                                <div className="d-flex align-items-center">
                                  <Clock size={14} className="text-muted me-1" />
                                  <span>Out: {jobsService.formatDate(job.dateOut).split(',')[0]}</span>
                                </div>
                                {job.isJobOverDue && (
                                  <Badge bg="danger" className="mt-1 small">
                                    Overdue
                                  </Badge>
                                )}
                              </div>
                            </td>
                            <td className="py-3">
                              <div className="small">
                                <div className="row g-0 mb-2">
                                  <div className="col-6">
                                    <div className="d-flex align-items-center">
                                      <CheckCircle size={14} className="text-success me-1" />
                                      <span className="fw-semibold">{job.taskCount}</span>
                                      <span className="text-muted ms-1">Total</span>
                                    </div>
                                  </div>
                                  <div className="col-6">
                                    <div className="d-flex align-items-center">
                                      <Users size={14} className="text-info me-1" />
                                      <span className="fw-semibold">{job.taskAssigned}</span>
                                      <span className="text-muted ms-1">Assigned</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="d-flex gap-1 flex-wrap">
                                  {job.isAssigned && (
                                    <Badge bg="success" className="small">
                                      <Users size={10} className="me-1" />
                                      Job Assigned
                                    </Badge>
                                  )}
                                  {job.taskCount > job.taskAssigned && (
                                    <Badge bg="warning" className="small">
                                      {job.taskCount - job.taskAssigned} Pending
                                    </Badge>
                                  )}
                                  {job.taskCount === job.taskAssigned && job.taskCount > 0 && (
                                    <Badge bg="info" className="small">
                                      Fully Assigned
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-3">
                              <div className="d-flex flex-column gap-2">
                                {/* Primary Actions Row */}
                                <div className="d-flex gap-1 justify-content-center">
                                  <Button 
                                    variant="outline-success" 
                                    size="sm"
                                    title="Add Task"
                                    onClick={() => handleAddTask(job.id)}
                                  >
                                    <UserPlus size={14} />
                                  </Button>
                                  <Button 
                                    variant="outline-primary" 
                                    size="sm"
                                    title="View Job Details"
                                    onClick={() => handleViewJob(job.id)}
                                  >
                                    <Eye size={14} />
                                  </Button>
                                  
                                </div>
                                {/* Secondary Actions Row */}
                                <div className="d-flex gap-1 justify-content-center">
                                  <Button 
                                    variant="outline-warning" 
                                    size="sm"
                                    title="Edit Job"
                                    onClick={() => handleEditJob(job.id)}
                                  >
                                    <Edit3 size={14} />
                                  </Button>
                                  <Button 
                                    variant="outline-danger" 
                                    size="sm"
                                    title="Delete Job"
                                    onClick={() => handleDeleteJob(job.id)}
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <Briefcase size={48} className="text-muted mb-3" />
                    <h5>No Jobs Found</h5>
                    <p className="text-muted">
                      {filters.text || filters.clientId > 0 || filters.statusId > 0 || filters.jobTypeId > 0
                        ? 'No jobs match your current filters.'
                        : 'No jobs available. Create your first job to get started.'}
                    </p>
                    {(filters.text || filters.clientId > 0 || filters.statusId > 0 || filters.jobTypeId > 0) && (
                      <Button variant="outline-primary" onClick={clearFilters}>
                        Clear Filters
                      </Button>
                    )}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Pagination */}
        {totalPages > 1 && (
          <Row className="mt-4">
            <Col className="d-flex justify-content-center">
              <Pagination>
                <Pagination.First 
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                />
                <Pagination.Prev 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                />
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i
                  return (
                    <Pagination.Item
                      key={page}
                      active={page === currentPage}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </Pagination.Item>
                  )
                })}

                <Pagination.Next 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                />
                <Pagination.Last 
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                />
              </Pagination>
            </Col>
          </Row>
                 )}
       </div>

       {/* Create Job Modal */}
       <CreateJobModal
         show={showCreateModal}
         onHide={() => setShowCreateModal(false)}
         onJobCreated={handleJobCreated}
       />

       {/* Delete Job Modal */}
       <DeleteJobModal
         show={showDeleteModal}
         onHide={() => setShowDeleteModal(false)}
         job={selectedJob}
         onJobDeleted={handleJobDeleted}
       />

       {/* Add Task Modal */}
       <AddTaskModal
         show={showAddTaskModal}
         onHide={() => setShowAddTaskModal(false)}
         job={selectedJob}
         onTaskAdded={handleTaskAdded}
       />

       {/* Edit Job Modal */}
       <EditJobModal
         show={showEditModal}
         onHide={() => setShowEditModal(false)}
         job={selectedJob}
         onJobUpdated={handleJobUpdated}
       />
     </div>
   )
 }

export default Jobs 