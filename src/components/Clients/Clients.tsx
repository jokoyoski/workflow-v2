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
  Users, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  User,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import { Client } from '../../config/api'
import ClientFormModal from './ClientFormModal'

const Clients: React.FC = () => {
  const [allClients, setAllClients] = useState<Client[]>([]) // Store all clients
  const [filteredClients, setFilteredClients] = useState<Client[]>([]) // Store filtered clients
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Pagination for frontend filtering
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  // Form states
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    fetchAllClients()
  }, [])

  useEffect(() => {
    // Frontend filtering based on search query
    filterClients(searchQuery)
  }, [searchQuery, allClients])

  useEffect(() => {
    // Reset to first page when search results change
    setCurrentPage(1)
  }, [filteredClients])

  const fetchAllClients = async () => {
    setLoading(true)
    setError(null)

    try {
      // Fetch all clients from page 1 first to get the total
      let allClientsList: Client[] = []
      let page = 1
      let hasMorePages = true

      while (hasMorePages) {
        const response = await jobsService.getClients(page)
        allClientsList = [...allClientsList, ...response.items]
        
        // Check if there are more pages
        if (page >= response.totalPages || response.items.length === 0) {
          hasMorePages = false
        } else {
          page++
        }
      }

      setAllClients(allClientsList)
      setFilteredClients(allClientsList)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clients')
    } finally {
      setLoading(false)
    }
  }

  const filterClients = (query: string) => {
    if (!query.trim()) {
      setFilteredClients(allClients)
      return
    }

    const searchTerm = query.toLowerCase().trim()
    const filtered = allClients.filter(client => 
      client.clientName.toLowerCase().includes(searchTerm) ||
      client.clientRepresentative.toLowerCase().includes(searchTerm) ||
      client.email.toLowerCase().includes(searchTerm) ||
      client.phone.toLowerCase().includes(searchTerm) ||
      client.industry.toLowerCase().includes(searchTerm) ||
      client.services.toLowerCase().includes(searchTerm) ||
      client.address.toLowerCase().includes(searchTerm)
    )

    setFilteredClients(filtered)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  // Get clients for current page
  const getCurrentPageClients = () => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return filteredClients.slice(startIndex, endIndex)
  }

  // Calculate pagination values
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage)
  const totalItems = filteredClients.length

  const handleCreateClient = () => {
    setSelectedClient(null)
    setShowCreateModal(true)
  }

  const handleEditClient = (client: Client) => {
    setSelectedClient(client)
    setShowEditModal(true)
  }

  const handleDeleteClient = (client: Client) => {
    setSelectedClient(client)
    setShowDeleteModal(true)
  }

  const handleViewClient = (client: Client) => {
    setSelectedClient(client)
    setShowDetailsModal(true)
  }

  const confirmDelete = async () => {
    if (!selectedClient) return

    setSubmitting(true)
    try {
              const response = await jobsService.deleteClient(selectedClient.id)
        
        if (response.code === '200') {
          setSuccess('Client deactivated successfully')
          await fetchAllClients() // Refresh all clients data
          setShowDeleteModal(false)
          setSelectedClient(null)
          
          setTimeout(() => setSuccess(null), 3000)
        } else {
          throw new Error(response.description || 'Failed to delete client')
        }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete client')
    } finally {
      setSubmitting(false)
    }
  }

  const handleClientSaved = async () => {
    await fetchAllClients() // Refresh all clients data
    setShowCreateModal(false)
    setShowEditModal(false)
    setSelectedClient(null)
    setSuccess('Client saved successfully')
    setTimeout(() => setSuccess(null), 3000)
  }

  if (loading && allClients.length === 0) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Clients...</h5>
            <p className="text-muted">Fetching client data</p>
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
          <Users size={24} className="me-2" />
          Clients Management
        </h2>
        <p className="text-muted mb-0">Manage your client database and relationships</p>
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
                  placeholder="Search clients by name, email, industry, or representative..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                    }
                  }}
                />
                <Button 
                  variant="primary" 
                >
                  <Search size={16} />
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
                onClick={handleCreateClient}
                className="d-flex align-items-center ms-auto"
              >
                <Plus size={16} className="me-2" />
                Add New Client
              </Button>
            </Col>
          </Row>
          
          {totalItems > 0 && (
            <div className="mt-3 text-muted">
              Total: {totalItems} clients {searchQuery && `(filtered from ${allClients.length})`}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Clients Table */}
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <div className="mt-3">
                <h6>Loading clients...</h6>
              </div>
            </div>
          ) : filteredClients.length > 0 ? (
            <>
              {/* Results Summary */}
              <div className="px-4 py-3 bg-light border-bottom">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <small className="text-muted">
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} clients
                      {searchQuery && (
                        <span> (filtered from {allClients.length} total)</span>
                      )}
                    </small>
                  </div>
                  {searchQuery && (
                    <div>
                      <Badge bg="primary" className="small">
                        Search: "{searchQuery}"
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="border-0 fw-semibold">Client Details</th>
                    <th className="border-0 fw-semibold">Contact Information</th>
                    <th className="border-0 fw-semibold">Business Details</th>
                    <th className="border-0 fw-semibold">Created</th>
                    <th className="border-0 fw-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getCurrentPageClients().map((client) => (
                    <tr key={client.id} style={{ cursor: 'pointer' }}>
                      <td className="py-3">
                        <div>
                          <h6 className="mb-1 fw-semibold">{client.clientName}</h6>
                          <div className="d-flex align-items-center text-muted small">
                            <User size={14} className="me-1" />
                            <span>{client.clientRepresentative}</span>
                            {client.designation && (
                              <span className="ms-1">({client.designation})</span>
                            )}
                          </div>
                          <Badge bg="outline-secondary" className="small mt-1">
                            ID: {client.id}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="small">
                          <div className="d-flex align-items-center mb-1">
                            <Mail size={14} className="text-muted me-2" />
                            <span>{client.email}</span>
                          </div>
                          <div className="d-flex align-items-center mb-1">
                            <Phone size={14} className="text-muted me-2" />
                            <span>{client.phone}</span>
                          </div>
                          <div className="d-flex align-items-center">
                            <MapPin size={14} className="text-muted me-2" />
                            <span className="text-truncate" style={{ maxWidth: '200px' }}>
                              {client.address}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="small">
                          <div className="d-flex align-items-center mb-1">
                            <Building size={14} className="text-muted me-2" />
                            <span>{client.industry}</span>
                          </div>
                          <div className="mb-1">
                            <strong>Role:</strong> {client.designation}
                          </div>
                          <div>
                            <strong>Services:</strong> {client.services}
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="small">
                          <div className="d-flex align-items-center">
                            <Calendar size={14} className="text-muted me-2" />
                            <span>{moment(client.dateCreated).format('MMM DD, YYYY')}</span>
                          </div>
                          <div className="text-muted">
                            {moment(client.dateCreated).fromNow()}
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="d-flex gap-2 justify-content-center">
                          <Button
                            variant="outline-info"
                            size="sm"
                            onClick={() => handleViewClient(client)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </Button>
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => handleEditClient(client)}
                            title="Edit Client"
                          >
                            <Edit3 size={14} />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteClient(client)}
                            title="Delete Client"
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              </div>
            </>
          ) : (
            <div className="text-center py-5">
              <Users size={64} className="text-muted mb-3" />
              <h4>No Clients Found</h4>
              <p className="text-muted">
                {searchQuery 
                  ? 'No clients match your search criteria. Try adjusting your search terms.'
                  : 'No clients have been added yet. Create your first client to get started.'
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
              <Button variant="success" onClick={handleCreateClient}>
                <Plus size={16} className="me-2" />
                Add First Client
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
          <Modal.Title>Delete Client</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedClient && (
            <div>
              <div className="text-center mb-3">
                <AlertTriangle size={48} className="text-danger mb-2" />
                <h5>Are you sure you want to delete this client?</h5>
              </div>
              
              <div className="bg-light p-3 rounded">
                <div><strong>Client Name:</strong> {selectedClient.clientName}</div>
                <div><strong>Representative:</strong> {selectedClient.clientRepresentative}</div>
                <div><strong>Email:</strong> {selectedClient.email}</div>
                <div><strong>Industry:</strong> {selectedClient.industry}</div>
              </div>
              
              <Alert variant="warning" className="mt-3 small">
                <AlertTriangle size={16} className="me-2" />
                This action will deactivate the client. They will no longer appear in active client lists.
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
            Deactivate Client
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Client Details Modal */}
      {selectedClient && (
        <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg" centered>
          <Modal.Header closeButton className="bg-info text-white">
            <Modal.Title>Client Details</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <h6 className="text-primary mb-3">Basic Information</h6>
                <div className="mb-3">
                  <strong>Client Name:</strong>
                  <div>{selectedClient.clientName}</div>
                </div>
                <div className="mb-3">
                  <strong>Representative:</strong>
                  <div>{selectedClient.clientRepresentative}</div>
                </div>
                <div className="mb-3">
                  <strong>Designation:</strong>
                  <div>{selectedClient.designation}</div>
                </div>
                <div className="mb-3">
                  <strong>Industry:</strong>
                  <div>{selectedClient.industry}</div>
                </div>
                <div className="mb-3">
                  <strong>Services:</strong>
                  <div>{selectedClient.services}</div>
                </div>
              </Col>
              <Col md={6}>
                <h6 className="text-primary mb-3">Contact Information</h6>
                <div className="mb-3">
                  <strong>Email:</strong>
                  <div>
                    <a href={`mailto:${selectedClient.email}`} className="text-decoration-none">
                      {selectedClient.email}
                    </a>
                  </div>
                </div>
                <div className="mb-3">
                  <strong>Phone:</strong>
                  <div>
                    <a href={`tel:${selectedClient.phone}`} className="text-decoration-none">
                      {selectedClient.phone}
                    </a>
                  </div>
                </div>
                <div className="mb-3">
                  <strong>Address:</strong>
                  <div>{selectedClient.address}</div>
                </div>
                <div className="mb-3">
                  <strong>Date Created:</strong>
                  <div>{moment(selectedClient.dateCreated).format('LLLL')}</div>
                </div>
                <div className="mb-3">
                  <strong>Client ID:</strong>
                  <div>#{selectedClient.id}</div>
                </div>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
              Close
            </Button>
            <Button variant="warning" onClick={() => {
              setShowDetailsModal(false)
              handleEditClient(selectedClient)
            }}>
              <Edit3 size={16} className="me-2" />
              Edit Client
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* Create Client Modal */}
      <ClientFormModal
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        onClientSaved={handleClientSaved}
        isEdit={false}
      />

      {/* Edit Client Modal */}
      <ClientFormModal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        onClientSaved={handleClientSaved}
        client={selectedClient}
        isEdit={true}
      />
    </div>
  )
}

export default Clients 