import React, { useState } from 'react'
import { Nav, Collapse, Button } from 'react-bootstrap'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  BarChart3, 
  Briefcase, 
  Users, 
  FileText, 
  Download,
  ChevronDown,
  ChevronRight,
  Home,
  UserCheck,
  Clock,
  Settings,
  CheckSquare,
  UserPlus,
  ClipboardList,
  FileClock,
  LogOut
} from 'lucide-react'
import authService from '../../services/authService'

interface NavItem {
  name: string
  to?: string
  icon: React.ReactNode
  access: string
  children?: Array<{
    name: string
    to: string
    icon?: React.ReactNode
  }>
}

const Sidebar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [openDropdowns, setOpenDropdowns] = useState<string[]>([])
  const userData = authService.getUserData()
  const userType = userData?.userType || 'Staff'

  const hasAccess = (access: string): boolean => {
    if (!access || !userType) return false
    
    const accessTypes = access.split(',').map(a => a.trim())
    return accessTypes.includes(userType.trim())
  }

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => 
      prev.includes(name) 
        ? prev.filter(item => item !== name)
        : [...prev, name]
    )
  }

        const navigationItems: NavItem[] = [
        {
          name: "Dashboard",
          to: "/dashboard",
          access: "Super Admin,Admin,Staff",
          icon: <BarChart3 size={18} />
        },
        {
          name: "Jobs",
          access: "Admin,Super Admin",
          icon: <Briefcase size={18} />,
          children: [
            { name: "All Jobs", to: "/jobs", icon: <ClipboardList size={16} /> },
            { name: "Pending Jobs To Approve", to: "/jobs/pending", icon: <CheckSquare size={16} /> },
            { name: "Assign Job", to: "/jobs/assign", icon: <UserPlus size={16} /> }
          ]
        },
        {
          name: "Clients",
          to: "/clients",
          icon: <Users size={18} />,
          access: "Admin,Super Admin"
        },
        {
          name: "Reports",
          to: "/reports",
          icon: <FileText size={18} />,
          access: "Admin,Super Admin"
        },
        {
          name: "Download Reports",
          to: "/download-reports",
          icon: <Download size={18} />,
          access: "Admin,Super Admin"
        },
        {
          name: "Performance Reports",
          to: "/performance-reports",
          icon: <BarChart3 size={18} />,
          access: "Admin,Super Admin"
        },
        {
          name: "Users",
          to: "/users",
          icon: <UserCheck size={18} />,
          access: "Super Admin,Admin"
        },
        {
          name: "My Jobs",
          access: "Staff,Admin,Super Admin",
          icon: <Clock size={18} />,
          children: [
            { name: "My Jobs", to: "/my-jobs", icon: <Briefcase size={16} /> },
            { name: "Pending Jobs to Finish", to: "/my-jobs/pending", icon: <FileClock size={16} /> }
          ]
        }
      ]

  const handleNavigation = (path: string) => {
    navigate(path)
  }

  const handleLogout = () => {
    // Show confirmation dialog
    const confirmLogout = window.confirm('Are you sure you want to sign out?')
    
    if (confirmLogout) {
      // Clear authentication data
      authService.logout()
      // Redirect to login page
      navigate('/login')
    }
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const isDropdownActive = (children: Array<{name: string, to: string}>) => {
    return children.some(child => location.pathname === child.to)
  }

  return (
    <div className="sidebar border-end" style={{ width: '260px', minHeight: '100vh' }}>
      {/* Sidebar Header */}
      <div className="sidebar-header p-3 border-bottom border-secondary">
        <div className="d-flex align-items-center">
          <div className="bg-primary rounded-3 p-2 me-3">
            <Home size={20} className="text-white" />
          </div>
          <div>
            <h6 className="mb-0 fw-bold text-white">WorkFlow Pro</h6>
            <small className="text-light">Professional</small>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-3 border-bottom border-secondary" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
        <div className="d-flex align-items-center">
          <div className="avatar me-3">
            {userData?.imageUrl ? (
              <img 
                src={userData.imageUrl} 
                alt="User Avatar" 
                className="rounded-circle"
                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
              />
            ) : (
              <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                <span className="text-white fw-bold">
                  {userData?.firstName?.charAt(0) || 'U'}
                </span>
              </div>
            )}
                        </div>
              <div className="flex-grow-1">
                <div className="fw-semibold text-white small">
                  {userData?.firstName} {userData?.lastName}
                </div>
                <div className="text-light small">{userData?.userType}</div>
              </div>
        </div>
      </div>

      {/* Navigation */}
      <Nav className="flex-column p-2">
        {navigationItems.map((item, index) => {
          if (!hasAccess(item.access)) return null

          if (item.children) {
            const isOpen = openDropdowns.includes(item.name)
            const isChildActive = isDropdownActive(item.children)
            
            return (
              <div key={index}>
                <Nav.Link
                  className={`sidebar-nav-item d-flex align-items-center justify-content-between ${isChildActive ? 'active' : ''}`}
                  onClick={() => toggleDropdown(item.name)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex align-items-center">
                    {item.icon}
                    <span className="ms-3">{item.name}</span>
                  </div>
                  {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </Nav.Link>
                                            <Collapse in={isOpen}>
                              <div className="ms-4">
                                {item.children.map((child, childIndex) => (
                                  <Nav.Link
                                    key={childIndex}
                                    className={`sidebar-nav-subitem ${isActive(child.to) ? 'active' : ''}`}
                                    onClick={() => handleNavigation(child.to)}
                                  >
                                    <div className="d-flex align-items-center">
                                      {child.icon && <span className="me-2">{child.icon}</span>}
                                      {child.name}
                                    </div>
                                  </Nav.Link>
                                ))}
                              </div>
                            </Collapse>
              </div>
            )
          }

          return (
            <Nav.Link
              key={index}
              className={`sidebar-nav-item d-flex align-items-center ${isActive(item.to!) ? 'active' : ''}`}
              onClick={() => handleNavigation(item.to!)}
            >
              {item.icon}
              <span className="ms-3">{item.name}</span>
            </Nav.Link>
          )
        })}
      </Nav>

      {/* Footer */}
      <div className="mt-auto p-3 border-top border-secondary">
        <div className="d-flex flex-column gap-2">
          {/* Version Info */}
          <div className="d-flex align-items-center text-light">
            <Settings size={16} className="me-2" />
            <small>Settings & Help</small>
          </div>
          
          {/* Logout Button */}
          <Button
            variant="outline-light"
            size="sm"
            className="d-flex align-items-center justify-content-center w-100"
            onClick={handleLogout}
          >
            <LogOut size={16} className="me-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  )
}

export default Sidebar 