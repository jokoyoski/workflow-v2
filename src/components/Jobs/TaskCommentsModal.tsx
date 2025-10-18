import React, { useState, useEffect } from 'react'
import { Modal, Button, Spinner, Alert, ListGroup, Badge } from 'react-bootstrap'
import { MessageSquare, Calendar, AlertTriangle, MessageCircle } from 'lucide-react'
import moment from 'moment'
import jobsService from '../../services/jobsService'
import { TaskComment } from '../../config/api'

interface TaskCommentsModalProps {
  show: boolean
  onHide: () => void
  taskId: number
  taskName: string
}

const TaskCommentsModal: React.FC<TaskCommentsModalProps> = ({ 
  show, 
  onHide, 
  taskId, 
  taskName 
}) => {
  const [comments, setComments] = useState<TaskComment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (show && taskId) {
      fetchComments()
    }
  }, [show, taskId])

  const fetchComments = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await jobsService.getTaskComments(taskId)
      
      if (response.responseCode === 'OK') {
        // Filter out empty comments and sort by most recent first
        const validComments = response.response
          .filter(comment => comment.comment && comment.comment.trim() !== '')
          .sort((a, b) => {
            // If no dates, maintain original order
            if (!a.dateCreated && !b.dateCreated) return 0
            if (!a.dateCreated) return 1
            if (!b.dateCreated) return -1
            return new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()
          })
        
        setComments(validComments)
      } else {
        throw new Error(response.responseDescription || 'Failed to fetch comments')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments')
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (email: string): string => {
    if (!email) return 'U'
    const parts = email.split('@')[0].split('.')
    return parts.map(part => part.charAt(0).toUpperCase()).join('').slice(0, 2)
  }

  const formatEmail = (email: string): string => {
    if (!email) return 'Unknown User'
    return email.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  const handleClose = () => {
    setComments([])
    setError(null)
    onHide()
  }

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton className="bg-info text-white">
        <Modal.Title className="d-flex align-items-center">
          <MessageSquare size={20} className="me-2" />
          Task Comments & History
        </Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ maxHeight: '500px', overflowY: 'auto' }}>
        <div className="mb-3">
          <h6 className="text-muted mb-1">Task:</h6>
          <p className="fw-bold text-primary mb-0">{taskName}</p>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="info" />
            <p className="mt-2 text-muted">Loading comments...</p>
          </div>
        ) : error ? (
          <Alert variant="danger">
            <AlertTriangle size={16} className="me-2" />
            {error}
          </Alert>
        ) : comments.length === 0 ? (
          <div className="text-center py-5">
            <MessageCircle size={48} className="text-muted mb-3" />
            <h5>No Comments Yet</h5>
            <p className="text-muted">No comments or discussion history found for this task.</p>
          </div>
        ) : (
          <div className="comments-list">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="mb-0">
                <MessageSquare size={16} className="me-2" />
                Discussion History ({comments.length})
              </h6>
              <Button variant="outline-info" size="sm" onClick={fetchComments}>
                Refresh
              </Button>
            </div>

            <ListGroup variant="flush">
              {comments.map((comment, index) => (
                <ListGroup.Item key={index} className="px-0 py-3 border-bottom">
                  <div className="d-flex">
                    {/* Avatar */}
                    <div 
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                      style={{ 
                        width: '40px', 
                        height: '40px', 
                        fontSize: '0.875rem',
                        fontWeight: 'bold'
                      }}
                    >
                      {getInitials(comment.email)}
                    </div>

                    {/* Comment Content */}
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center justify-content-between mb-1">
                        <div className="d-flex align-items-center">
                          <span className="fw-semibold text-dark me-2">
                            {formatEmail(comment.email)}
                          </span>
                          <Badge bg="outline-secondary" className="small">
                            {comment.email}
                          </Badge>
                        </div>
                        
                        {comment.dateCreated && (
                          <small className="text-muted d-flex align-items-center">
                            <Calendar size={12} className="me-1" />
                            {moment(comment.dateCreated).format('MMM DD, YYYY HH:mm')}
                          </small>
                        )}
                      </div>

                      <div className="comment-content">
                        <p className="mb-0 text-dark" style={{ lineHeight: '1.5' }}>
                          {comment.comment}
                        </p>
                      </div>

                      {comment.lastModified && comment.lastModified !== comment.dateCreated && (
                        <small className="text-muted fst-italic">
                          Edited {moment(comment.lastModified).format('MMM DD, YYYY HH:mm')}
                        </small>
                      )}
                    </div>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer className="border-top-0">
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
        {comments.length > 0 && (
          <Button variant="outline-info" onClick={fetchComments}>
            <MessageSquare size={16} className="me-2" />
            Refresh Comments
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  )
}

export default TaskCommentsModal 