import React, { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap'
import { Plus, CheckCircle, Clock, BarChart3, AlertTriangle, TrendingUp, Calendar, PieChart as PieChartIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import authService from '../../services/authService'
import dashboardService from '../../services/dashboardService'
import { DashboardData } from '../../config/api'
import PieChart from '../Charts/PieChart'
import DashboardDetailModal from './DashboardDetailModal'

const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userData,] = useState(authService.getUserData())
  
  // Modal state
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedCardType, setSelectedCardType] = useState<'overdue' | 'ongoing' | 'in_review' | 'to_review'>('overdue')
  const [selectedCardTitle, setSelectedCardTitle] = useState('')

  // Modal helper functions
  const showCardDetail = (cardType: 'overdue' | 'ongoing' | 'in_review' | 'to_review', title: string) => {
    setSelectedCardType(cardType)
    setSelectedCardTitle(title)
    setShowDetailModal(true)
  }

  // Navigation helper functions (for action buttons)
  const navigateToJobs = () => {
    const userType = userData?.userType
    
    if (userType === 'Admin' || userType === 'Super Admin') {
      // Admin and Super Admin can access the main Jobs page
      navigate('/jobs')
    } else {
      // Staff users go to My Jobs
      navigate('/my-jobs')
    }
  }

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userId = authService.getCurrentUserId()
        if (!userId) {
          throw new Error('User ID not found')
        }

        const response = await dashboardService.getDashboardData(userId)
        if (response.responseCode === 'OK') {
          setDashboardData(response.response)
        } else {
          throw new Error(response.responseDescription || 'Failed to fetch dashboard data')
        }
      } catch (err) {
        console.error('Dashboard data fetch error:', err)
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
          <div className="mt-3">
            <h5>Loading Dashboard...</h5>
            <p className="text-muted">Please wait while we fetch your data</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <Container>
          <Row className="justify-content-center">
            <Col md={6}>
              <Alert variant="danger" className="text-center">
                <AlertTriangle size={48} className="mb-3" />
                <h4>Error Loading Dashboard</h4>
                <p>{error}</p>
                <Button variant="primary" onClick={() => window.location.reload()}>
                  Retry
                </Button>
              </Alert>
            </Col>
          </Row>
        </Container>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const insights = dashboardService.getProductivityInsights(dashboardData)

  return (
    <div style={{ 
      background: 'var(--background-primary)',
      backgroundImage: `
        radial-gradient(circle at 25% 25%, rgba(37, 99, 235, 0.02) 0%, transparent 50%),
        radial-gradient(circle at 75% 75%, rgba(16, 185, 129, 0.02) 0%, transparent 50%),
        linear-gradient(135deg, rgba(37, 99, 235, 0.01) 0%, rgba(16, 185, 129, 0.01) 100%)
      `,
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div className="bg-white border-bottom py-4 mb-4 dashboard-header">
        <Container>
          <Row className="align-items-center">
            <Col xs={12} lg={8} className="text-center text-lg-start mb-3 mb-lg-0">
              <h2 className="mb-0 fw-bold text-primary">
                Welcome back, {userData?.firstName || 'User'}!
              </h2>
              <small className="text-muted">
                {userData?.userType} • {userData?.position}
              </small>
            </Col>
            <Col xs={12} lg={4} className="text-center text-lg-end">
              <Button 
                variant="primary" 
                className="d-flex align-items-center gap-2 mx-auto mx-lg-0"
                onClick={() => navigateToJobs()}
              >
                <Plus size={16} />
                <span className="d-none d-sm-inline">Create New Task</span>
                <span className="d-sm-none">New Task</span>
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        {/* Stats Cards */}
        <Row className="mb-4 dashboard-stats">
          <Col xs={6} md={3} className="mb-3">
            <Card 
              className="h-100 border-0 shadow-sm dashboard-card-hover" 
              style={{ cursor: 'pointer' }}
              onClick={() => showCardDetail('overdue', 'Overdue Jobs')}
            >
              <Card.Body className="d-flex align-items-center justify-content-center justify-content-md-start">
                <div className="bg-danger bg-opacity-10 rounded-3 p-3 me-3">
                  <AlertTriangle className="text-danger" size={24} />
                </div>
                <div className="text-center text-md-start">
                  <h4 className="mb-0 fw-bold">{dashboardData.overDueJob}</h4>
                  <small className="text-muted">Overdue Jobs</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3} className="mb-3">
            <Card 
              className="h-100 border-0 shadow-sm dashboard-card-hover" 
              style={{ cursor: 'pointer' }}
              onClick={() => showCardDetail('ongoing', 'Ongoing Jobs')}
            >
              <Card.Body className="d-flex align-items-center justify-content-center justify-content-md-start">
                <div className="bg-warning bg-opacity-10 rounded-3 p-3 me-3">
                  <Clock className="text-warning" size={24} />
                </div>
                <div className="text-center text-md-start">
                  <h4 className="mb-0 fw-bold">{dashboardData.ongoingJob}</h4>
                  <small className="text-muted">Ongoing Jobs</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3} className="mb-3">
            <Card 
              className="h-100 border-0 shadow-sm dashboard-card-hover" 
              style={{ cursor: 'pointer' }}
              onClick={() => showCardDetail('in_review', 'Tasks in Review')}
            >
              <Card.Body className="d-flex align-items-center justify-content-center justify-content-md-start">
                <div className="bg-info bg-opacity-10 rounded-3 p-3 me-3">
                  <BarChart3 className="text-info" size={24} />
                </div>
                <div className="text-center text-md-start">
                  <h4 className="mb-0 fw-bold">{dashboardData.taskInReview}</h4>
                  <small className="text-muted">Tasks in Review</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3} className="mb-3">
            <Card 
              className="h-100 border-0 shadow-sm dashboard-card-hover" 
              style={{ cursor: 'pointer' }}
              onClick={() => showCardDetail('to_review', 'Tasks to Review')}
            >
              <Card.Body className="d-flex align-items-center justify-content-center justify-content-md-start">
                <div className="bg-success bg-opacity-10 rounded-3 p-3 me-3">
                  <CheckCircle className="text-success" size={24} />
                </div>
                <div className="text-center text-md-start">
                  <h4 className="mb-0 fw-bold">{dashboardData.taskToReview}</h4>
                  <small className="text-muted">Tasks to Review</small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Productivity Insights */}
        {insights.length > 0 && (
          <Row className="mb-4">
            <Col>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0 pb-0">
                  <h5 className="mb-0 fw-bold d-flex align-items-center">
                    <TrendingUp size={20} className="me-2 text-primary" />
                    Productivity Insights
                  </h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    {insights.map((insight, index) => (
                      <Col md={4} key={index} className="mb-3">
                        <div className={`alert alert-${insight.type === 'warning' ? 'warning' : insight.type === 'success' ? 'success' : 'info'} mb-0`}>
                          <small>{insight.message}</small>
                        </div>
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {/* Today's Completed Jobs and Tasks */}
        <Row>
          <Col xs={12} lg={8} className="mb-4">
            {/* Today's Completed Jobs */}
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="bg-white border-0 pb-0">
                <h5 className="mb-0 fw-bold d-flex align-items-center">
                  <BarChart3 size={20} className="me-2 text-success" />
                  Today's Completed Jobs
                  <Badge bg="success" className="ms-2">{dashboardData.todayJob.length}</Badge>
                </h5>
                <small className="text-muted">Jobs completed today</small>
              </Card.Header>
              <Card.Body>
                {dashboardData.todayJob.length > 0 ? (
                  dashboardData.todayJob.map((job, index) => (
                    <div key={job.id} className={`mb-4 p-3 ${index < dashboardData.todayJob.length - 1 ? 'border-bottom' : ''}`} style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                      <div className="row">
                        <div className="col-md-8">
                          <h6 className="fw-bold text-primary mb-2 d-flex align-items-center">
                            <CheckCircle size={16} className="me-2 text-success" />
                            {job.jobName}
                            <Badge bg="outline-secondary" className="ms-2 small">{job.jobNumber}</Badge>
                          </h6>
                          <p className="text-muted mb-2">{job.jobDescription}</p>
                          <div className="row">
                            <div className="col-sm-6">
                              <small className="d-block"><strong>Client:</strong> {job.clientName}</small>
                              <small className="d-block"><strong>Job Type:</strong> {job.jobTypeName || 'N/A'}</small>
                              <small className="d-block"><strong>Task Count:</strong> {job.taskCount}</small>
                            </div>
                            <div className="col-sm-6">
                              <small className="d-block"><strong>Created:</strong> {new Date(job.dateCreated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</small>
                              <small className="d-block"><strong>Date In:</strong> {new Date(job.dateIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
                              <small className="d-block"><strong>Date Out:</strong> {new Date(job.dateOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-4 text-md-end">
                          <Badge bg={job.statusName === 'Verified' ? 'success' : job.statusName === 'In Progress' ? 'warning' : 'primary'} className="mb-2">
                            {job.statusName}
                          </Badge>
                          <div>
                            <small className="text-success d-block fw-semibold">
                              Completed: {new Date(job.dateFinished).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </small>
                            <small className="text-muted d-block">Modified by: {job.lastModifiedByName}</small>
                            {job.isJobOverDue && (
                              <Badge bg="danger" className="mt-1">Overdue</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <BarChart3 size={48} className="text-muted mb-3" />
                    <p className="text-muted">No jobs completed today</p>
                  </div>
                )}
              </Card.Body>
            </Card>

            {/* Today's Completed Tasks */}
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white border-0 pb-0">
                <h5 className="mb-0 fw-bold d-flex align-items-center">
                  <CheckCircle size={20} className="me-2 text-info" />
                  Today's Completed Tasks
                  <Badge bg="info" className="ms-2">{dashboardData.todayTask.length}</Badge>
                </h5>
                <small className="text-muted">Tasks completed today</small>
              </Card.Header>
              <Card.Body>
                {dashboardData.todayTask.length > 0 ? (
                  dashboardData.todayTask.map((taskItem, index) => {
                    const task = taskItem.task
                    if (!task) return null
                    
                    return (
                      <div key={task.id} className={`mb-4 p-3 ${index < dashboardData.todayTask.length - 1 ? 'border-bottom' : ''}`} style={{ backgroundColor: '#f0f8ff', borderRadius: '8px' }}>
                        <div className="row">
                          <div className="col-md-8">
                            <h6 className="fw-bold text-info mb-2 d-flex align-items-center">
                              <Calendar size={16} className="me-2 text-info" />
                              {task.taskName}
                              <Badge bg="outline-secondary" className="ms-2 small">{task.taskNumber}</Badge>
                            </h6>
                            <p className="text-muted mb-2">{task.taskDescription}</p>
                            <div className="row">
                              <div className="col-sm-6">
                                <small className="d-block"><strong>Job ID:</strong> {task.jobId}</small>
                                <small className="d-block"><strong>Rework Count:</strong> {task.reworkCount}</small>
                                <small className="d-block"><strong>Verified:</strong> {task.isVerified ? 'Yes' : 'No'}</small>
                              </div>
                              <div className="col-sm-6">
                                <small className="d-block"><strong>Start Date:</strong> {new Date(task.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
                                <small className="d-block"><strong>End Date:</strong> {new Date(task.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
                                <small className="d-block"><strong>Created:</strong> {new Date(task.dateCreated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-4 text-md-end">
                            <Badge bg={task.statusName === 'Verified' ? 'success' : task.statusName === 'In Progress' ? 'warning' : 'primary'} className="mb-2">
                              {task.statusName}
                            </Badge>
                            <div>
                              <small className="text-success d-block fw-semibold">
                                Finished: {new Date(task.dateFinished).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </small>
                              {task.isVerified && (
                                <small className="text-info d-block">
                                  Verified by: {task.verifiedByName}
                                </small>
                              )}
                              <small className="text-muted d-block">Modified by: {task.modifiedByName}</small>
                              {task.isTaskOverdue && (
                                <Badge bg="danger" className="mt-1">Overdue</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="text-center py-4">
                    <CheckCircle size={48} className="text-muted mb-3" />
                    <p className="text-muted">No tasks completed today</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
          
          <Col xs={12} lg={4} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Header className="bg-white border-0 pb-0">
                <h5 className="mb-0 fw-bold d-flex align-items-center">
                  <BarChart3 size={20} className="me-2 text-primary" />
                  Workload Distribution
                </h5>
                <small className="text-muted">Current tasks and jobs breakdown</small>
              </Card.Header>
              <Card.Body>
                {(() => {
                  const totalWork = dashboardData.ongoingJob + dashboardData.overDueJob + dashboardData.taskInReview + dashboardData.taskToReview;
                  
                  const workloadData = [
                    {
                      name: 'Ongoing Jobs',
                      value: dashboardData.ongoingJob,
                      percentage: totalWork > 0 ? Math.round((dashboardData.ongoingJob / totalWork) * 100) : 0,
                      color: '#f59e0b',
                      icon: Clock
                    },
                    {
                      name: 'Overdue Jobs',
                      value: dashboardData.overDueJob,
                      percentage: totalWork > 0 ? Math.round((dashboardData.overDueJob / totalWork) * 100) : 0,
                      color: '#ef4444',
                      icon: AlertTriangle
                    },
                    {
                      name: 'Tasks in Review',
                      value: dashboardData.taskInReview,
                      percentage: totalWork > 0 ? Math.round((dashboardData.taskInReview / totalWork) * 100) : 0,
                      color: '#3b82f6',
                      icon: BarChart3
                    },
                    {
                      name: 'Tasks to Review',
                      value: dashboardData.taskToReview,
                      percentage: totalWork > 0 ? Math.round((dashboardData.taskToReview / totalWork) * 100) : 0,
                      color: '#10b981',
                      icon: CheckCircle
                    }
                  ];

                  return (
                    <>
                      <div className="mb-4">
                        {totalWork > 0 ? (
                          <>
                            {/* Progress bars for visual representation */}
                            <div className="mb-4">
                              <div className="progress" style={{ height: '8px', backgroundColor: '#f1f5f9' }}>
                                {workloadData.map((item, index) => (
                                  item.percentage > 0 && (
                                    <div
                                      key={index}
                                      className="progress-bar"
                                      style={{
                                        width: `${item.percentage}%`,
                                        backgroundColor: item.color
                                      }}
                                    />
                                  )
                                ))}
                              </div>
                              <small className="text-muted d-block mt-2 text-center">
                                Total Workload: {totalWork} items
                              </small>
                            </div>

                            {/* Detailed breakdown */}
                            {workloadData.map((item, index) => (
                              <div key={index} className="d-flex align-items-center justify-content-between mb-3">
                                <div className="d-flex align-items-center">
                                  <item.icon size={16} className="me-3" style={{ color: item.color }} />
                                  <span className="fw-medium small">{item.name}</span>
                                </div>
                                <div className="text-end">
                                  <div className="fw-bold">{item.value}</div>
                                  <small className="text-muted">{item.percentage}%</small>
                                </div>
                              </div>
                            ))}
                          </>
                        ) : (
                          <div className="text-center py-4">
                            <CheckCircle size={48} className="text-success mb-3" />
                            <p className="text-success fw-semibold">All Clear!</p>
                            <small className="text-muted">No pending work items</small>
                          </div>
                        )}
                      </div>

                      <div className="d-grid gap-3 mt-4">
                        <Button 
                          variant="outline-primary" 
                          className="text-start"
                          onClick={() => navigateToJobs()}
                        >
                          <div className="d-flex align-items-center">
                            <Plus size={16} className="me-2" />
                            <div>
                              <div className="fw-semibold">Create New Job</div>
                              <small className="text-muted">Start a new client job</small>
                            </div>
                          </div>
                        </Button>
                        {dashboardData.taskToReview > 0 && (
                          <Button 
                            variant="outline-success" 
                            className="text-start"
                            onClick={() => showCardDetail('to_review', 'Tasks to Review')}
                          >
                            <div className="d-flex align-items-center">
                              <CheckCircle size={16} className="me-2" />
                              <div>
                                <div className="fw-semibold">Review Tasks ({dashboardData.taskToReview})</div>
                                <small className="text-muted">Tasks awaiting review</small>
                              </div>
                            </div>
                          </Button>
                        )}
                        {dashboardData.overDueJob > 0 && (
                          <Button 
                            variant="outline-danger" 
                            className="text-start"
                            onClick={() => showCardDetail('overdue', 'Overdue Jobs')}
                          >
                            <div className="d-flex align-items-center">
                              <AlertTriangle size={16} className="me-2" />
                              <div>
                                <div className="fw-semibold">Overdue Jobs ({dashboardData.overDueJob})</div>
                                <small className="text-muted">Require immediate attention</small>
                              </div>
                            </div>
                          </Button>
                        )}
                        {dashboardData.ongoingJob > 0 && (
                          <Button 
                            variant="outline-warning" 
                            className="text-start"
                            onClick={() => showCardDetail('ongoing', 'Ongoing Jobs')}
                          >
                            <div className="d-flex align-items-center">
                              <Clock size={16} className="me-2" />
                              <div>
                                <div className="fw-semibold">Ongoing Jobs ({dashboardData.ongoingJob})</div>
                                <small className="text-muted">Currently in progress</small>
                              </div>
                            </div>
                          </Button>
                        )}
                      </div>
                    </>
                  )
                })()}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Workload Analytics Chart */}
        <Row className="mt-5">
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white border-0 pb-0">
                <h5 className="mb-0 fw-bold d-flex align-items-center">
                  <PieChartIcon size={20} className="me-2 text-primary" />
                  Workload Analytics
                </h5>
                <small className="text-muted">Visual breakdown of your current workload distribution</small>
              </Card.Header>
              <Card.Body className="py-4">
                <Row className="justify-content-center">
                  <Col md={6} lg={4} className="text-center">
                    {(() => {
                      const totalWork = dashboardData.ongoingJob + dashboardData.overDueJob + dashboardData.taskInReview + dashboardData.taskToReview;
                      
                      const pieChartData = [
                        {
                          name: 'Ongoing Jobs',
                          value: dashboardData.ongoingJob,
                          percentage: totalWork > 0 ? Math.round((dashboardData.ongoingJob / totalWork) * 100) : 0,
                          color: '#f59e0b'
                        },
                        {
                          name: 'Overdue Jobs',
                          value: dashboardData.overDueJob,
                          percentage: totalWork > 0 ? Math.round((dashboardData.overDueJob / totalWork) * 100) : 0,
                          color: '#ef4444'
                        },
                        {
                          name: 'Tasks in Review',
                          value: dashboardData.taskInReview,
                          percentage: totalWork > 0 ? Math.round((dashboardData.taskInReview / totalWork) * 100) : 0,
                          color: '#3b82f6'
                        },
                        {
                          name: 'Tasks to Review',
                          value: dashboardData.taskToReview,
                          percentage: totalWork > 0 ? Math.round((dashboardData.taskToReview / totalWork) * 100) : 0,
                          color: '#10b981'
                        }
                      ];

                      return <PieChart data={pieChartData} size={280} strokeWidth={40} />;
                    })()}
                  </Col>
                  <Col md={6} lg={8} className="d-flex align-items-center">
                    <div className="w-100">
                      <h6 className="fw-bold mb-3">Workload Summary</h6>
                      <div className="row">
                        <div className="col-sm-6 mb-3">
                          <div className="bg-light rounded-3 p-3">
                            <div className="d-flex align-items-center">
                              <div className="bg-warning bg-opacity-10 rounded-circle p-2 me-3">
                                <Clock size={16} className="text-warning" />
                              </div>
                              <div>
                                <div className="fw-bold">{dashboardData.ongoingJob}</div>
                                <small className="text-muted">Ongoing Jobs</small>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-6 mb-3">
                          <div className="bg-light rounded-3 p-3">
                            <div className="d-flex align-items-center">
                              <div className="bg-danger bg-opacity-10 rounded-circle p-2 me-3">
                                <AlertTriangle size={16} className="text-danger" />
                              </div>
                              <div>
                                <div className="fw-bold">{dashboardData.overDueJob}</div>
                                <small className="text-muted">Overdue Jobs</small>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-6 mb-3">
                          <div className="bg-light rounded-3 p-3">
                            <div className="d-flex align-items-center">
                              <div className="bg-info bg-opacity-10 rounded-circle p-2 me-3">
                                <BarChart3 size={16} className="text-info" />
                              </div>
                              <div>
                                <div className="fw-bold">{dashboardData.taskInReview}</div>
                                <small className="text-muted">Tasks in Review</small>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-6 mb-3">
                          <div className="bg-light rounded-3 p-3">
                            <div className="d-flex align-items-center">
                              <div className="bg-success bg-opacity-10 rounded-circle p-2 me-3">
                                <CheckCircle size={16} className="text-success" />
                              </div>
                              <div>
                                <div className="fw-bold">{dashboardData.taskToReview}</div>
                                <small className="text-muted">Tasks to Review</small>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {dashboardData.ongoingJob + dashboardData.overDueJob + dashboardData.taskInReview + dashboardData.taskToReview === 0 && (
                        <div className="text-center py-3">
                          <div className="text-success fw-bold mb-2">🎉 Excellent Work!</div>
                          <p className="text-muted mb-0">You have no pending tasks or jobs. Great job staying on top of your workload!</p>
                        </div>
                      )}
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Detail Modal */}
      <DashboardDetailModal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        cardType={selectedCardType}
        cardTitle={selectedCardTitle}
      />
    </div>
  )
}

export default Dashboard 