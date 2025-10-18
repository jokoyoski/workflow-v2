import React, { useState, useEffect } from 'react'
import { 
  Row, 
  Col, 
  Card, 
  Button, 
  Table, 
  Form, 
  InputGroup,
  Badge, 
  Spinner, 
  Alert, 
  Pagination,
  Modal
} from 'react-bootstrap'
import { 
  Users as UsersIcon, 
  Search, 
  Plus, 
  Edit3,  
  Eye, 
  Mail,
  Phone,
  User,
  AlertTriangle,
  CheckCircle,
  Lock,
  Unlock,
  UserX
} from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import { User as UserType } from '../../config/api'
import UserFormModal from './UserFormModal'

const Users: React.FC = () => {
  const [users, setUsers] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showLockModal, setShowLockModal] = useState(false)
  const [showUnlockModal, setShowUnlockModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null)
  const [actionType, setActionType] = useState<'lock' | 'unlock' | 'deactivate' | null>(null)

  // Form states
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [currentPage])

  useEffect(() => {
    // Debounced search
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim() !== '') {
        handleSearch()
      } else {
        setCurrentPage(1)
        fetchUsers()
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  const fetchUsers = async (search?: string) => {
    setLoading(true)
    setError(null)

    try {
      const response = await jobsService.getUsersList(currentPage, search)
      setUsers(response.items)
      setTotalPages(response.totalPages)
      setTotalItems(parseInt(response.totalItems))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    setSearchLoading(true)
    setCurrentPage(1) // Reset to first page when searching
    
    try {
      if (searchQuery.trim()) {
        const response = await jobsService.getUsersList(1, searchQuery)
        setUsers(response.items)
        setTotalPages(response.totalPages)
        setTotalItems(parseInt(response.totalItems))
      } else {
        await fetchUsers()
      }
    } catch (err) {
      setError('Search failed')
    } finally {
      setSearchLoading(false)
    }
  }

  const handlePageChange = async (page: number) => {
    setCurrentPage(page)
    setLoading(true)
    
    try {
      if (searchQuery.trim()) {
        const response = await jobsService.getUsersList(page, searchQuery)
        setUsers(response.items)
        setTotalPages(response.totalPages)
        setTotalItems(parseInt(response.totalItems))
      } else {
        const response = await jobsService.getUsersList(page)
        setUsers(response.items)
        setTotalPages(response.totalPages)
        setTotalItems(parseInt(response.totalItems))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = () => {
    setSelectedUser(null)
    setShowCreateModal(true)
  }

  const handleEditUser = (user: UserType) => {
    setSelectedUser(user)
    setShowEditModal(true)
  }


  const handleViewUser = (user: UserType) => {
    setSelectedUser(user)
    setShowDetailsModal(true)
  }

  const handleLockUser = (user: UserType) => {
    setSelectedUser(user)
    setActionType('lock')
    setShowLockModal(true)
  }

  const handleUnlockUser = (user: UserType) => {
    setSelectedUser(user)
    setActionType('unlock')
    setShowUnlockModal(true)
  }

  const handleDeactivateUser = (user: UserType) => {
    setSelectedUser(user)
    setActionType('deactivate')
    setShowDeactivateModal(true)
  }

  const confirmDelete = async () => {
    if (!selectedUser) return

    setSubmitting(true)
    try {
      const response = await jobsService.deleteUser(selectedUser.id)
      
      if (response.code === '200') {
        setSuccess('User deactivated successfully')
        await fetchUsers(searchQuery)
        setShowDeleteModal(false)
        setSelectedUser(null)
        
        setTimeout(() => setSuccess(null), 3000)
      } else {
        throw new Error(response.description || 'Failed to delete user')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete user')
    } finally {
      setSubmitting(false)
    }
  }

  const confirmUserAction = async () => {
    if (!selectedUser || !actionType) return

    setSubmitting(true)
    try {
      let response
      let successMessage = ''

      switch (actionType) {
        case 'lock':
          response = await jobsService.lockUser(selectedUser.id)
          successMessage = 'User locked successfully'
          break
        case 'unlock':
          response = await jobsService.unlockUser(selectedUser.id)
          successMessage = 'User unlocked successfully'
          break
        case 'deactivate':
          response = await jobsService.deactivateUser(selectedUser.id)
          successMessage = 'User deactivated successfully'
          break
        default:
          throw new Error('Invalid action type')
      }
      
      if (response.code === '200' || response.code === '201') {
        setSuccess(successMessage)
        await fetchUsers(searchQuery)
        setShowLockModal(false)
        setShowUnlockModal(false)
        setShowDeactivateModal(false)
        setSelectedUser(null)
        setActionType(null)
        
        setTimeout(() => setSuccess(null), 3000)
      } else {
        throw new Error(response.description || `Failed to ${actionType} user`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${actionType} user`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUserSaved = async () => {
    await fetchUsers(searchQuery)
    setShowCreateModal(false)
    setShowEditModal(false)
    setSelectedUser(null)
    setSuccess('User saved successfully')
    setTimeout(() => setSuccess(null), 3000)
  }

  if (loading && users.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Users...</h5>
            <p className="text-muted">Fetching user data</p>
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
          <UsersIcon size={24} className="me-2" />
          Users Management
        </h2>
        <p className="text-muted mb-0">Manage your team members and user accounts</p>
      </div>

      {success && (
        <Alert variant="success" className="mb-4">
          <CheckCircle size={16} className="me-2" />
          {success}
        </Alert>
      )}

      {error && (
        <Alert variant="danger" className="mb-4">
          <AlertTriangle size={16} className="me-2" />
          {error}
        </Alert>
      )}

      {/* Search and Actions */}
      <Card className="border-0 shadow-sm mb-4">
        <Card.Body>
          <Row className="align-items-center">
            <Col md={8}>
              <InputGroup>
                <Form.Control
                  type="text"
                  placeholder="Search users by name, email, role, or job type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleSearch()
                    }
                  }}
                />
                <Button 
                  variant="primary" 
                  disabled={searchLoading}
                  onClick={handleSearch}
                >
                  {searchLoading ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <Search size={16} />
                  )}
                </Button>
              </InputGroup>
              {searchQuery && (
                <div className="mt-2">
                  <Button 
                    variant="outline-secondary" 
                    size="sm"
                    onClick={() => {
                      setSearchQuery('')
                      setCurrentPage(1)
                    }}
                  >
                    Clear Search
                  </Button>
                </div>
              )}
            </Col>
            <Col md={4} className="text-end">
              <Button 
                variant="success" 
                onClick={handleCreateUser}
                className="d-flex align-items-center ms-auto"
              >
                <Plus size={16} className="me-2" />
                Add New User
              </Button>
            </Col>
          </Row>
          
          {totalItems > 0 && (
            <div className="mt-3 text-muted">
              Showing {users.length} of {totalItems} users
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Users Table */}
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <div className="mt-3">
                <h6>Loading users...</h6>
              </div>
            </div>
          ) : users.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="border-0 fw-semibold">User Details</th>
                    <th className="border-0 fw-semibold">Contact Information</th>
                    <th className="border-0 fw-semibold">Role & Position</th>
                    <th className="border-0 fw-semibold">Status</th>
                    <th className="border-0 fw-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} style={{ cursor: 'pointer' }}>
                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          {user.imageUrl ? (
                            <img 
                              src={user.imageUrl} 
                              alt={`${user.firstName} ${user.lastName}`}
                              className="rounded-circle me-3"
                              style={{ width: '45px', height: '45px', objectFit: 'cover' }}
                            />
                          ) : (
                            <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '45px', height: '45px' }}>
                              <span className="text-white fw-bold">
                                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div>
                            <h6 className="mb-1 fw-semibold">{user.firstName} {user.lastName}</h6>
                            <div className="d-flex align-items-center text-muted small">
                              <User size={14} className="me-1" />
                              <span>ID: {user.id}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="small">
                          <div className="d-flex align-items-center mb-1">
                            <Mail size={14} className="text-muted me-2" />
                            <span>{user.email}</span>
                          </div>
                          <div className="d-flex align-items-center">
                            <Phone size={14} className="text-muted me-2" />
                            <span>{user.phoneNumber}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="small">
                          <div className="mb-1">
                            <Badge bg={jobsService.getUserTypeBadgeVariant(user.userTypeName)}>
                              {user.userTypeName}
                            </Badge>
                          </div>
                          <div className="mb-1">
                            <strong>Position:</strong> {user.positionName}
                          </div>
                          <div>
                            <strong>Job Type:</strong> {user.jobType}
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="d-flex flex-column gap-1">
                          <Badge bg={jobsService.getUserStatusBadgeVariant(user.active)}>
                            {user.active === 1 ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge bg={user.isLocked ? 'danger' : 'success'}>
                            {user.isLocked ? 'Locked' : 'Unlocked'}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="d-flex gap-1 justify-content-center flex-wrap">
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => handleViewUser(user)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </Button>
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                            title="Edit User"
                          >
                            <Edit3 size={14} />
                          </Button>
                          {user.isLocked ? (
                            <Button
                              variant="outline-success"
                              size="sm"
                              onClick={() => handleUnlockUser(user)}
                              title="Unlock User"
                            >
                              <Unlock size={14} />
                            </Button>
                          ) : (
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleLockUser(user)}
                              title="Lock User"
                            >
                              <Lock size={14} />
                            </Button>
                          )}
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeactivateUser(user)}
                            title="Deactivate User"
                          >
                            <UserX size={14} />
                          </Button>
                          
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <UsersIcon size={64} className="text-muted mb-3" />
              <h4>No Users Found</h4>
              <p className="text-muted">
                {searchQuery 
                  ? 'No users match your search criteria. Try adjusting your search terms.'
                  : 'No users have been added yet. Create your first user to get started.'
                }
              </p>
              {searchQuery && (
                <Button 
                  variant="outline-primary" 
                  onClick={() => setSearchQuery('')}
                  className="me-2"
                >
                  Clear Search
                </Button>
              )}
              <Button variant="success" onClick={handleCreateUser}>
                <Plus size={16} className="me-2" />
                Add First User
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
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
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton className="bg-danger text-white">
          <Modal.Title>Delete User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <div className="text-center mb-3">
                <AlertTriangle size={48} className="text-danger mb-2" />
                <h5>Are you sure you want to delete this user?</h5>
              </div>
              
              <div className="bg-light p-3 rounded">
                <div><strong>Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</div>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Role:</strong> {selectedUser.userTypeName}</div>
                <div><strong>Position:</strong> {selectedUser.positionName}</div>
              </div>
              
              <Alert variant="warning" className="mt-3 small">
                <AlertTriangle size={16} className="me-2" />
                This action will deactivate the user. They will no longer be able to access the system.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowDeleteModal(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmDelete}
            disabled={submitting}
          >
            {submitting && <Spinner animation="border" size="sm" className="me-2" />}
            Deactivate User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* User Details Modal */}
      {selectedUser && (
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg" centered>
          <Modal.Header closeButton className="bg-info text-white">
            <Modal.Title>User Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={4} className="text-center">
                {selectedUser.imageUrl ? (
                  <img 
                    src={selectedUser.imageUrl} 
                    alt={`${selectedUser.firstName} ${selectedUser.lastName}`}
                    className="rounded-circle mb-3"
                    style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                  />
                ) : (
                  <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center mb-3 mx-auto" style={{ width: '120px', height: '120px' }}>
                    <span className="text-white fw-bold fs-1">
                      {selectedUser.firstName.charAt(0)}{selectedUser.lastName.charAt(0)}
                    </span>
                  </div>
                )}
                <h5>{selectedUser.firstName} {selectedUser.lastName}</h5>
                <Badge bg={jobsService.getUserTypeBadgeVariant(selectedUser.userTypeName)} className="mb-2">
                  {selectedUser.userTypeName}
                </Badge>
                <div>
                  <Badge bg={jobsService.getUserStatusBadgeVariant(selectedUser.active)}>
                    {selectedUser.active === 1 ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </Col>
              <Col md={8}>
                <h6 className="text-primary mb-3">User Information</h6>
                <div className="mb-3">
                  <strong>User ID:</strong>
                  <div>#{selectedUser.id}</div>
                </div>
                <div className="mb-3">
                  <strong>Email:</strong>
                  <div>
                    <a href={`mailto:${selectedUser.email}`} className="text-decoration-none">
                      {selectedUser.email}
                    </a>
                  </div>
                </div>
                <div className="mb-3">
                  <strong>Phone:</strong>
                  <div>
                    <a href={`tel:${selectedUser.phoneNumber}`} className="text-decoration-none">
                      {selectedUser.phoneNumber}
                    </a>
                  </div>
                </div>
                <div className="mb-3">
                  <strong>Position:</strong>
                  <div>{selectedUser.positionName}</div>
                </div>
                <div className="mb-3">
                  <strong>Job Type:</strong>
                  <div>{selectedUser.jobType}</div>
                </div>
                {selectedUser.dateRegistered && (
                  <div className="mb-3">
                    <strong>Date Registered:</strong>
                    <div>{moment(selectedUser.dateRegistered).format('LLLL')}</div>
                  </div>
                )}
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
              Close
            </Button>
            <Button variant="warning" onClick={() => {
              setShowDetailsModal(false)
              handleEditUser(selectedUser)
            }}>
              <Edit3 size={16} className="me-2" />
              Edit User
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Lock User Confirmation Modal */}
      <Modal show={showLockModal} onHide={() => setShowLockModal(false)} centered>
        <Modal.Header closeButton className="bg-secondary text-white">
          <Modal.Title className="d-flex align-items-center">
            <Lock size={20} className="me-2" />
            Lock User
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <div className="text-center mb-3">
                <Lock size={48} className="text-secondary mb-2" />
                <h5>Are you sure you want to lock this user?</h5>
              </div>
              
              <div className="bg-light p-3 rounded">
                <div><strong>User Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</div>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Role:</strong> {selectedUser.userTypeName}</div>
                <div><strong>Current Status:</strong> {selectedUser.isLocked ? 'Locked' : 'Unlocked'}</div>
              </div>
              
              <Alert variant="warning" className="mt-3 small">
                <AlertTriangle size={16} className="me-2" />
                Locking this user will prevent them from logging into the system.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowLockModal(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button 
            variant="secondary" 
            onClick={confirmUserAction}
            disabled={submitting}
          >
            {submitting && <Spinner animation="border" size="sm" className="me-2" />}
            Lock User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Unlock User Confirmation Modal */}
      <Modal show={showUnlockModal} onHide={() => setShowUnlockModal(false)} centered>
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title className="d-flex align-items-center">
            <Unlock size={20} className="me-2" />
            Unlock User
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <div className="text-center mb-3">
                <Unlock size={48} className="text-success mb-2" />
                <h5>Are you sure you want to unlock this user?</h5>
              </div>
              
              <div className="bg-light p-3 rounded">
                <div><strong>User Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</div>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Role:</strong> {selectedUser.userTypeName}</div>
                <div><strong>Current Status:</strong> {selectedUser.isLocked ? 'Locked' : 'Unlocked'}</div>
              </div>
              
              <Alert variant="info" className="mt-3 small">
                <CheckCircle size={16} className="me-2" />
                Unlocking this user will allow them to login to the system again.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowUnlockModal(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={confirmUserAction}
            disabled={submitting}
          >
            {submitting && <Spinner animation="border" size="sm" className="me-2" />}
            Unlock User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Deactivate User Confirmation Modal */}
      <Modal show={showDeactivateModal} onHide={() => setShowDeactivateModal(false)} centered>
        <Modal.Header closeButton className="bg-warning text-white">
          <Modal.Title className="d-flex align-items-center">
            <UserX size={20} className="me-2" />
            Deactivate User
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <div className="text-center mb-3">
                <UserX size={48} className="text-warning mb-2" />
                <h5>Are you sure you want to deactivate this user?</h5>
              </div>
              
              <div className="bg-light p-3 rounded">
                <div><strong>User Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</div>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Role:</strong> {selectedUser.userTypeName}</div>
                <div><strong>Current Status:</strong> {selectedUser.active === 1 ? 'Active' : 'Inactive'}</div>
              </div>
              
              <Alert variant="warning" className="mt-3 small">
                <AlertTriangle size={16} className="me-2" />
                Deactivating this user will make their account inactive. They will not be able to access the system.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => setShowDeactivateModal(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button 
            variant="warning" 
            onClick={confirmUserAction}
            disabled={submitting}
          >
            {submitting && <Spinner animation="border" size="sm" className="me-2" />}
            Deactivate User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Create User Modal */}
      <UserFormModal
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        onUserSaved={handleUserSaved}
        isEdit={false}
      />

      {/* Edit User Modal */}
      <UserFormModal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        onUserSaved={handleUserSaved}
        user={selectedUser}
        isEdit={true}
      />
    </div>
  )
}

export default Users 