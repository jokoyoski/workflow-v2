import React, { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Shield, Cloud, CheckCircle, Users, BarChart, Eye, EyeOff } from 'lucide-react'
import authService from '../../services/authService'

const Login: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showAlert, setShowAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isAccountLocked, setIsAccountLocked] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    // If user is already authenticated, redirect to dashboard
    if (authService.isAuthenticated()) {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      setAlertMessage('Please enter both email and password.')
      setIsAccountLocked(false)
      setShowAlert(true)
      return
    }
    
    setIsLoading(true)
    setShowAlert(false)
    setIsAccountLocked(false)
    
    try {
      // Call login API
      const loginResponse = await authService.login(email, password)
      
      if (loginResponse.responseCode === 'OK') {
        // Get user profile
        try {
          await authService.getUserProfile(email)
        } catch (profileError) {
          console.warn('Could not fetch user profile:', profileError)
          // Continue anyway, as login was successful
        }
        
        // Navigate to dashboard
        navigate('/dashboard')
      } else if (loginResponse.responseCode === 'LOCKED') {
        setAlertMessage('Your account has been locked. Please contact an administrator to unlock your account.')
        setIsAccountLocked(true)
        setShowAlert(true)
      } else {
        setAlertMessage(loginResponse.responseDescription || 'Login failed. Please check your credentials.')
        setIsAccountLocked(false)
        setShowAlert(true)
      }
    } catch (error) {
      console.error('Login error:', error)
      setAlertMessage('Login failed. Please check your credentials and try again.')
      setIsAccountLocked(false)
      setShowAlert(true)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login-container d-flex align-items-center">
      <Container>
        <Row className="justify-content-center">
          <Col xl={10} lg={12}>
            <Row className="g-0 my-4">
              {/* Left Panel - Welcome Content */}
              <Col lg={6} className="d-none d-lg-flex flex-column justify-content-center p-xl-5 p-4">
                <div className="welcome-content">
                  <div className="mb-4">
                    <div className="professional-badge">
                      <Cloud size={16} />
                      Cloud-Based Solution
                    </div>
                    <h1 className="display-4 fw-bold mb-3 text-dark">
                      Welcome to WorkFlow Pro
                    </h1>
                    <p className="lead mb-4 text-secondary">
                      A Cloud-based, software application that helps accounting, bookkeeping, 
                      Payrolls & tax track recurring client work.
                    </p>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="mb-3 text-dark">Trusted by Finance Professionals</h4>
                    <ul className="feature-list">
                      <li>
                        <div className="feature-icon">
                          <CheckCircle size={12} />
                        </div>
                        <span>Streamline accounting workflows</span>
                      </li>
                      <li>
                        <div className="feature-icon">
                          <BarChart size={12} />
                        </div>
                        <span>Automated bookkeeping processes</span>
                      </li>
                      <li>
                        <div className="feature-icon">
                          <Users size={12} />
                        </div>
                        <span>Comprehensive payroll management</span>
                      </li>
                      <li>
                        <div className="feature-icon">
                          <Shield size={12} />
                        </div>
                        <span>Tax compliance & tracking</span>
                      </li>
                    </ul>
                  </div>
                  
                  <div className="d-flex align-items-center">
                    <div className="me-3">
                      <div className="bg-primary bg-opacity-10 rounded-3 p-3 d-inline-block">
                        <Cloud className="text-primary" size={24} />
                      </div>
                    </div>
                    <div>
                      <small className="text-secondary">
                        Secure, reliable, and accessible from anywhere
                      </small>
                    </div>
                  </div>
                </div>
              </Col>

              {/* Right Panel - Login Form */}
              <Col lg={6}>
                <Card className="h-100 d-flex flex-column justify-content-center">
                  <Card.Body className="p-xl-5 p-4">
                    <div className="text-center mb-4">
                      <div className="brand-logo">WorkFlow Pro</div>
                      <p className="brand-tagline">Professional Task Management</p>
                      
                      {/* Mobile version of welcome text */}
                      <div className="d-lg-none">
                        <div className="welcome-text">
                          Welcome to a Cloud-based, software application that helps accounting, 
                          bookkeeping, Payrolls & tax track recurring client work.
                        </div>
                      </div>
                    </div>

                    {showAlert && (
                      <Alert 
                        variant={isAccountLocked ? "warning" : "danger"} 
                        dismissible 
                        onClose={() => {
                          setShowAlert(false)
                          setIsAccountLocked(false)
                        }}
                        className="d-flex align-items-center"
                      >
                        {isAccountLocked && <Lock size={16} className="me-2" />}
                        {alertMessage}
                      </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-semibold text-dark">
                          <Mail size={16} className="me-2" />
                          Email Address
                        </Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="Enter your email address"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          size="lg"
                          required
                        />
                      </Form.Group>

                      <Form.Group className="mb-4">
                        <Form.Label className="fw-semibold text-dark">
                          <Lock size={16} className="me-2" />
                          Password
                        </Form.Label>
                        <div className="position-relative">
                          <Form.Control
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            size="lg"
                            required
                            className="pe-5"
                          />
                          <Button
                            type="button"
                            variant="link"
                            className="position-absolute top-50 end-0 translate-middle-y p-0 me-3 password-toggle-btn"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{ 
                              zIndex: 10
                            }}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                          >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                          </Button>
                        </div>
                      </Form.Group>

                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <Form.Check
                          type="checkbox"
                          id="remember-me"
                          label="Remember me"
                          className="text-muted"
                        />
                        <a href="#" className="text-decoration-none fw-semibold">
                          Forgot Password?
                        </a>
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-100 fw-semibold py-3 mb-3"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Spinner
                              as="span"
                              animation="border"
                              size="sm"
                              role="status"
                              aria-hidden="true"
                              className="me-2"
                            />
                            Signing In...
                          </>
                        ) : (
                          'Sign In to Dashboard'
                        )}
                      </Button>
                    </Form>

                    <div className="text-center">
                      <small className="text-muted">
                        Don't have an account?{' '}
                        <a href="#" className="text-decoration-none fw-semibold">
                          Request Access
                        </a>
                      </small>
                    </div>

                    <hr className="my-4" />

                    <div className="text-center">
                      <small className="text-muted d-flex align-items-center justify-content-center">
                        <Shield size={14} className="me-1" />
                        Your data is protected with enterprise-grade security
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Pricing Plans Section */}
        <Row className="justify-content-center mt-5 pt-5">
          <Col xl={10} lg={12}>
            <div className="text-center mb-5">
              <h2 className="display-6 fw-bold text-dark mb-3">Choose Your Plan</h2>
              <p className="lead text-secondary">
                Flexible pricing based on your team size and business needs
              </p>
            </div>
            
            <Row className="g-4">
              {/* Starter Plan */}
              <Col lg={4} md={6}>
                <Card className="pricing-card h-100 border-0 shadow-lg">
                  <Card.Body className="p-4 text-center">
                    <div className="mb-4">
                      <h4 className="fw-bold mb-2">Starter</h4>
                      <div className="price-display">
                        <span className="currency">₦</span>
                        <span className="amount">15,000</span>
                        <span className="period">/month</span>
                      </div>
                      <small className="text-muted">Up to 3 users</small>
                    </div>
                    
                    <ul className="plan-features">
                      <li><CheckCircle size={16} className="text-success me-2" />Basic task management</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Client tracking</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Monthly reports</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Email support</li>
                    </ul>
                    
                    <Button variant="outline-primary" className="w-100 mt-4">
                      Get Started
                    </Button>
                  </Card.Body>
                </Card>
              </Col>

              {/* Professional Plan */}
              <Col lg={4} md={6}>
                <Card className="pricing-card pricing-card-featured h-100 border-0 shadow-lg">
                  <div className="popular-badge">Most Popular</div>
                  <Card.Body className="p-4 text-center">
                    <div className="mb-4">
                      <h4 className="fw-bold mb-2">Professional</h4>
                      <div className="price-display">
                        <span className="currency">₦</span>
                        <span className="amount">35,000</span>
                        <span className="period">/month</span>
                      </div>
                      <small className="text-muted">Up to 10 users</small>
                    </div>
                    
                    <ul className="plan-features">
                      <li><CheckCircle size={16} className="text-success me-2" />Advanced workflows</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Payroll management</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Tax compliance tools</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Priority support</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Custom reporting</li>
                    </ul>
                    
                    <Button variant="primary" className="w-100 mt-4">
                      Start Free Trial
                    </Button>
                  </Card.Body>
                </Card>
              </Col>

              {/* Enterprise Plan */}
              <Col lg={4} md={6} className="mx-auto">
                <Card className="pricing-card h-100 border-0 shadow-lg">
                  <Card.Body className="p-4 text-center">
                    <div className="mb-4">
                      <h4 className="fw-bold mb-2">Enterprise</h4>
                      <div className="price-display">
                        <span className="currency">₦</span>
                        <span className="amount">75,000</span>
                        <span className="period">/month</span>
                      </div>
                      <small className="text-muted">Unlimited users</small>
                    </div>
                    
                    <ul className="plan-features">
                      <li><CheckCircle size={16} className="text-success me-2" />All Professional features</li>
                      <li><CheckCircle size={16} className="text-success me-2" />API access</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Custom integrations</li>
                      <li><CheckCircle size={16} className="text-success me-2" />Dedicated support</li>
                      <li><CheckCircle size={16} className="text-success me-2" />On-premise option</li>
                    </ul>
                    
                    <Button variant="outline-primary" className="w-100 mt-4">
                      Contact Sales
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>

                {/* Trusted Clients Section */}
        <Row className="justify-content-center mt-5 pt-5 pb-5">
          <Col xl={8} lg={10}>
            <div className="trusted-clients-section text-center">
              <h3 className="fw-bold text-dark mb-4">Trusted by Leading Organizations</h3>
              <p className="text-secondary mb-5">
                Join hundreds of accounting firms and businesses who trust WorkFlow Pro
              </p>
              
              <Row className="align-items-center justify-content-center g-4">
                <Col xs={6} md={4} lg={3}>
                  <div className="client-logo-container">
                    <img 
                      src="https://kkc-ps.com/wp-content/uploads/2024/02/kkc-removebg-preview-e1746441523632.png" 
                      alt="KKC Professional Services" 
                      className="client-logo"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        if (e.currentTarget.parentElement) {
                          e.currentTarget.parentElement.innerHTML = '<div class="logo-fallback">KKC Professional Services</div>';
                        }
                      }}
                    />
                  </div>
                </Col>
                <Col xs={6} md={4} lg={3}>
                  <div className="client-logo-container">
                    <img 
                      src="https://www.bps.com.ng/wp-content/uploads/2024/04/Bradley-logo-Edit.png" 
                      alt="Bradley Professional Services" 
                      className="client-logo"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        if (e.currentTarget.parentElement) {
                          e.currentTarget.parentElement.innerHTML = '<div class="logo-fallback">Bradley Professional Services</div>';
                        }
                      }}
                    />
                  </div>
                </Col>
              </Row>
              
              <div className="mt-5 pt-4">
                <small className="text-muted">
                  Ready to join our growing community of satisfied clients?
                </small>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default Login 