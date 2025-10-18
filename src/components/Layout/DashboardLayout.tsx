import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from 'react-bootstrap'
import { Bell, MessageCircle, User } from 'lucide-react'
import Sidebar from './Sidebar'
import authService from '../../services/authService'
import jobsService from '../../services/jobsService'

interface DashboardLayoutProps {
  children: React.ReactNode
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState({ pendingToApprove: 0, pendingToFinish: 0 })
  const userData = authService.getUserData()

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const notificationCounts = await jobsService.getNotificationCounts()
        setNotifications(notificationCounts)
      } catch (error) {
        console.error('Failed to fetch notifications:', error)
      }
    }

    fetchNotifications()
  }, [])

  // Refresh notifications every 30 seconds
  useEffect(() => {
    const refreshNotifications = async () => {
      try {
        const notificationCounts = await jobsService.getNotificationCounts()
        setNotifications(notificationCounts)
      } catch (error) {
        console.error('Failed to refresh notifications:', error)
      }
    }

    const interval = setInterval(refreshNotifications, 30000) // 30 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: '0', minHeight: '100vh' }}>
        {/* Global Header with Notifications */}
        <div className="global-notifications-header py-3 px-4 d-flex justify-content-between align-items-center" style={{ minHeight: '60px' }}>
          {/* User Info */}
          <div className="d-flex align-items-center">
            {userData && (
              <div className="d-flex align-items-center text-muted">
                <User size={16} className="me-2 text-secondary" />
                <span className="fw-medium" style={{ fontSize: '0.875rem' }}>
                  {userData.firstName} {userData.lastName}
                </span>
                <span className="mx-2 text-secondary">•</span>
                <span style={{ fontSize: '0.8rem' }}>{userData.userType}</span>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="d-flex align-items-center gap-3">
            {/* Pending Messages to Approve - Only for Admin and Super Admin */}
            {(userData?.userType === 'Admin' || userData?.userType === 'Super Admin') && (
              <div className="position-relative">
                <div className="d-flex flex-column align-items-center">
                  <div className="position-relative" title="Pending tasks to approve">
                    <MessageCircle 
                      size={20} 
                      className="text-warning cursor-pointer notification-icon" 
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate('/jobs/pending')}
                    />
                    {notifications.pendingToApprove > 0 && (
                      <Badge 
                        bg="danger" 
                        className="position-absolute top-0 start-100 translate-middle rounded-pill notification-badge"
                        style={{ fontSize: '0.65rem', minWidth: '16px', height: '16px' }}
                      >
                        {notifications.pendingToApprove > 99 ? '99+' : notifications.pendingToApprove}
                      </Badge>
                    )}
                  </div>
                  <small className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                    To Approve
                  </small>
                </div>
              </div>
            )}

            {/* Pending Jobs to Finish - Available for all users */}
            <div className="position-relative">
              <div className="d-flex flex-column align-items-center">
                <div className="position-relative" title="Pending jobs to finish">
                  <Bell 
                    size={20} 
                    className="text-info cursor-pointer notification-icon" 
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate('/my-jobs/pending')}
                  />
                  {notifications.pendingToFinish > 0 && (
                    <Badge 
                      bg="danger" 
                      className="position-absolute top-0 start-100 translate-middle rounded-pill notification-badge"
                      style={{ fontSize: '0.65rem', minWidth: '16px', height: '16px' }}
                    >
                      {notifications.pendingToFinish > 99 ? '99+' : notifications.pendingToFinish}
                    </Badge>
                  )}
                </div>
                <small className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                  To Finish
                </small>
              </div>
            </div>
          </div>
        </div>

        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout 