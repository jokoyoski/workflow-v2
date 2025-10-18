import React, { useState } from 'react'
import { Modal, Button, Alert, Spinner } from 'react-bootstrap'
import { Trash2, AlertTriangle, CheckCircle } from 'lucide-react'
import jobsService from '../../services/jobsService'
import { Job } from '../../config/api'

interface DeleteJobModalProps {
  show: boolean
  onHide: () => void
  job: Job | null
  onJobDeleted: () => void
}

const DeleteJobModal: React.FC<DeleteJobModalProps> = ({ show, onHide, job, onJobDeleted }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleDelete = async () => {
    if (!job) return

    setLoading(true)
    setError(null)

    try {
      const response = await jobsService.deleteJob(job.id)
      
      if (response.responseCode === 'OK') {
        setSuccess(true)
        setTimeout(() => {
          onJobDeleted()
          onHide()
          setSuccess(false)
        }, 1500)
      } else {
        throw new Error(response.responseDescription || 'Failed to delete job')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete job')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setError(null)
      setSuccess(false)
      onHide()
    }
  }

  const resetStates = () => {
    setError(null)
    setSuccess(false)
  }

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      centered 
      backdrop="static"
      onExited={resetStates}
    >
      <Modal.Header closeButton={!loading} className="bg-danger text-white">
        <Modal.Title className="d-flex align-items-center">
          <Trash2 size={20} className="me-2" />
          Delete Job
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        {success ? (
          <div className="text-center py-3">
            <CheckCircle size={48} className="text-success mb-3" />
            <h5 className="text-success">Job Deleted Successfully!</h5>
            <p className="text-muted">The job has been permanently removed.</p>
          </div>
        ) : (
          <>
            {error && (
              <Alert variant="danger" className="mb-4">
                <AlertTriangle size={16} className="me-2" />
                {error}
              </Alert>
            )}

            <div className="text-center mb-4">
              <div className="bg-danger bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                   style={{ width: '64px', height: '64px' }}>
                <AlertTriangle size={32} className="text-danger" />
              </div>
              
              <h5 className="mb-3">Are you sure you want to delete this job?</h5>
              
              {job && (
                <div className="bg-light p-3 rounded border text-start">
                  <div className="row">
                    <div className="col-sm-4">
                      <strong>Job Name:</strong>
                    </div>
                    <div className="col-sm-8">
                      {job.jobName}
                    </div>
                  </div>
                  <div className="row mt-2">
                    <div className="col-sm-4">
                      <strong>Job Number:</strong>
                    </div>
                    <div className="col-sm-8">
                      {job.jobNumber}
                    </div>
                  </div>
                  <div className="row mt-2">
                    <div className="col-sm-4">
                      <strong>Client:</strong>
                    </div>
                    <div className="col-sm-8">
                      {job.clientName}
                    </div>
                  </div>
                  <div className="row mt-2">
                    <div className="col-sm-4">
                      <strong>Tasks:</strong>
                    </div>
                    <div className="col-sm-8">
                      {job.taskCount} total, {job.taskAssigned} assigned
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Alert variant="warning" className="small">
              <AlertTriangle size={16} className="me-2" />
              <strong>Warning:</strong> This action cannot be undone. All associated tasks and data will be permanently deleted.
            </Alert>
          </>
        )}
      </Modal.Body>

      {!success && (
        <Modal.Footer className="border-top-0 pt-0">
          <Button 
            variant="outline-secondary" 
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDelete}
            disabled={loading}
            className="d-flex align-items-center"
          >
            {loading && <Spinner animation="border" size="sm" className="me-2" />}
            <Trash2 size={16} className="me-2" />
            {loading ? 'Deleting...' : 'Delete Job'}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

export default DeleteJobModal 