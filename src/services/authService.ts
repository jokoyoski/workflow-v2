import { API_CONFIG, getAuthHeaders, ApiResponse, LoginResponse, UserProfile, HTTP_METHODS } from '../config/api'

class AuthService {
  private tokenKey = 'workflow_token'
  private userKey = 'workflow_user'

  // Login method
  async login(email: string, password: string): Promise<ApiResponse<LoginResponse>> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGIN}`, {
        method: HTTP_METHODS.POST,
        headers: getAuthHeaders(),
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<LoginResponse> = await response.json()
      
      if (data.responseCode === 'OK' && data.response.token) {
        // Check if user is locked
        if (data.response.isLocked) {
          // Clear any stored data and return error
          this.logout()
          return {
            ...data,
            responseCode: 'LOCKED',
            responseDescription: 'Your account has been locked. Please contact an administrator.'
          }
        }
        
        // Store token and user data
        this.setToken(data.response.token)
        this.setUserData(data.response)
      }

      return data
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  // Get user profile
  async getUserProfile(email: string): Promise<UserProfile> {
    try {
      const token = this.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USER.GET_USER}/${email}`, {
        method: HTTP_METHODS.GET,
        headers: getAuthHeaders(token),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const userProfile: UserProfile = await response.json()
      return userProfile
    } catch (error) {
      console.error('Get user profile error:', error)
      throw error
    }
  }

  // Token management
  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token)
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey)
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey)
  }

  // User data management
  setUserData(userData: LoginResponse): void {
    localStorage.setItem(this.userKey, JSON.stringify(userData))
  }

  getUserData(): LoginResponse | null {
    const userData = localStorage.getItem(this.userKey)
    return userData ? JSON.parse(userData) : null
  }

  removeUserData(): void {
    localStorage.removeItem(this.userKey)
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken()
  }

  // Logout
  logout(): void {
    this.removeToken()
    this.removeUserData()
  }

  // Get current user ID
  getCurrentUserId(): number | null {
    const userData = this.getUserData()
    return userData ? userData.id : null
  }

  // Get current user email
  getCurrentUserEmail(): string | null {
    const userData = this.getUserData()
    return userData ? userData.email : null
  }
}

export default new AuthService() 