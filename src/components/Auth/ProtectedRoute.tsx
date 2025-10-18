import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import authService from '../../services/authService'

interface ProtectedRouteProps {
  children: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      // If not authenticated, redirect to login
      navigate('/login', { replace: true })
    }
  }, [navigate])

  // If authenticated, render the children
  if (authService.isAuthenticated()) {
    return <>{children}</>
  }

  // Return null while redirecting
  return null
}

export default ProtectedRoute 