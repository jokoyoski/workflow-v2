import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Container, Button } from 'react-bootstrap'
import { AlertTriangle, ArrowLeft } from 'lucide-react'
import authService from '../../services/authService'

interface RoleBasedRouteProps {
  children: React.ReactNode
  requiredAccess: string // e.g., "ADMIN,SUPER_ADMIN"
}

const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({ children, requiredAccess }) => {
  const navigate = useNavigate()
  const userData = authService.getUserData()
  const userType = userData?.userType || 'Staff'

  const hasAccess = (access: string): boolean => {
    const accessTypes = access.split(',').map(a => a.trim())
    return accessTypes.includes(userType) || accessTypes.includes('Super Admin')
  }

  // Check if user has required access
  if (!hasAccess(requiredAccess)) {
    return (
      <Container className="d-flex align-items-center justify-content-center min-vh-100">
        <div className="text-center" style={{ maxWidth: '500px' }}>
          <div className="mb-4">
            <AlertTriangle size={64} className="text-warning mb-3" />
            <h2 className="text-dark mb-3">Access Denied</h2>
            <Alert variant="warning" className="text-start">
              <AlertTriangle size={16} className="me-2" />
              <strong>Insufficient Permissions</strong>
              <p className="mb-0 mt-2">
                You don't have the required permissions to access this page. 
                This area is restricted to authorized personnel only.
              </p>
            </Alert>
          </div>
          
          <div className="d-flex flex-column gap-2">
            <Button 
              variant="primary" 
              onClick={() => navigate('/dashboard')}
              className="d-flex align-items-center justify-content-center"
            >
              <ArrowLeft size={16} className="me-2" />
              Go to Dashboard
            </Button>
            <Button 
              variant="outline-secondary" 
              onClick={() => navigate(-1)}
              size="sm"
            >
              Go Back
            </Button>
          </div>
          
          <div className="mt-4 text-muted small">
            <p>
              <strong>Your Role:</strong> {userType}<br />
              <strong>Required Access:</strong> {requiredAccess.split(',').join(' or ')}
            </p>
            <p>
              If you believe this is an error, please contact your system administrator.
            </p>
          </div>
        </div>
      </Container>
    )
  }

  // If user has access, render the children
  return <>{children}</>
}

export default RoleBasedRoute 