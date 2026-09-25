import { API_CONFIG, getAuthHeaders, JobsResponse, DropdownOption, JobFilters, CreateJobRequest, CreateJobPayload, CreateTaskRequest, UpdateJobRequest, ApiResponse, HTTP_METHODS, JobDetailsResponse, PendingTasksResponse, PendingTasksFilters, ApproveTaskRequest, RejectTaskRequest, TaskCommentsResponse, JobsByTypeAndDateRequest, TasksByJobRequest, AssignmentPayload, JobTypeJobOption, TaskOption, UserTypeOption, UserData, JobsAssignmentResponse, TasksAssignmentResponse, ClientsResponse, CreateClientRequest, UpdateClientRequest, ClientApiResponse, Client, ReportsResponse, DownloadReportsRequest, UsersResponse, CreateUserRequest, UpdateUserRequest, UserApiResponse, User, PositionOption, UserPendingTasksResponse, SubmitTaskRequest, SubmitTaskResponse, DetailedReportResponse, PerformanceReportRequest, PerformanceReportResponse } from '../config/api'
import authService from './authService'

class JobsService {
  // Delete a job
  async deleteJob(jobId: number): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.JOBS.DELETE_JOB}?id=${jobId}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Delete job error:', error)
      throw error
    }
  }

  // Add a new task
  async addTask(taskData: CreateTaskRequest): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.ADD_TASK}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(taskData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Add task error:', error)
      throw error
    }
  }

  // Update an existing job
  async updateJob(jobData: UpdateJobRequest): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.JOBS.UPDATE_JOB}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(jobData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Update job error:', error)
      throw error
    }
  }

  // Create a new job
  async createJob(jobData: CreateJobRequest): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const currentUserId = authService.getCurrentUserId()
      if (!currentUserId) {
        throw new Error('No user ID found')
      }

      // Prepare payload with current user ID
      const payload: CreateJobPayload = {
        ...jobData,
        id: currentUserId
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.JOBS.ADD_JOB}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(payload),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Create job error:', error)
      throw error
    }
  }

  // Get pending tasks for review
  async getPendingTasks(filters: PendingTasksFilters): Promise<PendingTasksResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        reviewerId: filters.reviewerId.toString(),
        pageNumber: filters.pageNumber.toString(),
        pageSize: filters.pageSize.toString()
      })

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.GET_PENDING_TASKS}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: PendingTasksResponse = await response.json()
      
      // Debug: Log the response data to check for file attachments
      console.log('Pending tasks for review response:', data)
      if (data.response && Array.isArray(data.response)) {
        data.response.forEach((task, index) => {
          console.log(`Reviewer Task ${index + 1} (${task.taskName}) file data:`, {
            taskFileList: task.taskFileList,
            fileCount: task.taskFileList?.length || 0,
            hasFiles: task.taskFileList && task.taskFileList.length > 0
          })
        })
      }
      
      return data
    } catch (error) {
      console.error('Get pending tasks error:', error)
      throw error
    }
  }

  // Get job details with tasks
  async getJobDetails(jobId: number): Promise<JobDetailsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.JOBS.GET_JOB_DETAILS}?jobId=${jobId}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: JobDetailsResponse = await response.json()
      
      // Debug: Log the response data to check for file attachments
      console.log('Job details response:', data)
      if (data.response && data.response.taskList && Array.isArray(data.response.taskList)) {
        data.response.taskList.forEach((task, index) => {
          console.log(`JobDetails Task ${index + 1} (${task.taskName}) file data:`, {
            taskFileList: task.taskFileList,
            fileCount: task.taskFileList?.length || 0,
            hasFiles: task.taskFileList && task.taskFileList.length > 0
          })
        })
      }
      
      return data
    } catch (error) {
      console.error('Get job details error:', error)
      throw error
    }
  }

  // Get jobs with filters and pagination
  async getJobs(filters: JobFilters): Promise<JobsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        pageNumber: filters.pageNumber.toString(),
        pageSize: filters.pageSize.toString(),
        clientId: filters.clientId.toString(),
        statusId: filters.statusId.toString(),
        text: filters.text,
        jobTypeId: filters.jobTypeId.toString()
      })

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.JOBS.GET_JOBS}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: JobsResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get jobs error:', error)
      throw error
    }
  }

  // Get jobs done by current user with pagination
  async getMyJobs(pageNumber: number = 1, pageSize: number = 10): Promise<JobsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const userData = authService.getUserData()
      if (!userData || !userData.id) {
        throw new Error('User data not found')
      }

      const queryParams = new URLSearchParams({
        pageNumber: pageNumber.toString(),
        pageSize: pageSize.toString(),
        userId: userData.id.toString()
      })

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.JOBS.GET_MY_JOBS}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: JobsResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get my jobs error:', error)
      throw error
    }
  }

  // Get client dropdown options (for dropdowns)
  async getClientDropdown(): Promise<DropdownOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.DROPDOWN.CLIENT}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: DropdownOption[] = await response.json()
      return data
    } catch (error) {
      console.error('Get clients dropdown error:', error)
      throw error
    }
  }

  // Get job type dropdown options
  async getJobTypes(): Promise<DropdownOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.DROPDOWN.JOB_TYPE}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: DropdownOption[] = await response.json()
      return this.normalizeJobTypes(data)
    } catch (error) {
      console.error('Get job types error:', error)
      throw error
    }
  }

  private normalizeJobTypes(data: DropdownOption[]): DropdownOption[] {
    const canonicalKey = (label: string) =>
      label.trim().toLowerCase().replace(/\s*&\s*/g, ' and ').replace(/\s+/g, ' ')

    const allowed: { key: string; order: number }[] = [
      { key: 'audit',              order: 0 },
      { key: 'tax and consulting', order: 1 },
      { key: 'it',                 order: 2 },
      { key: 'hr',                 order: 3 },
    ]

    const seen = new Set<string>()
    const kept: (DropdownOption & { _order: number })[] = []

    for (const option of data) {
      const match = allowed.find((a) => a.key === canonicalKey(option.label))
      if (!match || seen.has(match.key)) continue
      seen.add(match.key)
      kept.push({ value: option.value, label: option.label, _order: match.order })
    }

    return kept
      .sort((a, b) => a._order - b._order)
      .map(({ value, label }) => ({ value, label }))
  }

  // Get status options (static data)
  getStatusOptions(): DropdownOption[] {
    return [
      {
        value: "0",
        label: "NONE",
      },
      {
        value: "1",
        label: "Active",
      },
      {
        value: "2",
        label: "Done",
      },
      {
        value: "3",
        label: "Verified",
      },
      {
        value: "4",
        label: "Completed",
      },
    ]
  }

  // Helper function to format date
  formatDate(dateString: string | null): string {
    if (!dateString) return 'N/A'
    
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return dateString
    }
  }

  // Helper function to get status badge variant
  getStatusBadgeVariant(statusName: string): string {
    switch (statusName.toLowerCase()) {
      case 'verified':
        return 'success'
      case 'active':
        return 'primary'
      case 'done':
      case 'completed':
        return 'info'
      default:
        return 'secondary'
    }
  }

  // Helper function to check if job is urgent
  isJobUrgent(job: any): boolean {
    return job.isJobOverDue || job.jobOverDue
  }

  // Helper function to get days remaining
  getDaysRemaining(dateOut: string): number {
    const today = new Date()
    const dueDate = new Date(dateOut)
    const diffTime = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  // Approve a task
  async approveTask(approveData: ApproveTaskRequest): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        taskId: approveData.taskId.toString(),
        userId: approveData.userId.toString()
      })

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.APPROVE_TASK}?${queryParams}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(approveData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Approve task error:', error)
      throw error
    }
  }

  // Reject a task (send for rework)
  async rejectTask(rejectData: RejectTaskRequest): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        taskId: rejectData.taskId.toString()
      })

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.REJECT_TASK}?${queryParams}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(rejectData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Reject task error:', error)
      throw error
    }
  }

  // Get task comments
  async getTaskComments(taskId: number): Promise<TaskCommentsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        taskId: taskId.toString()
      })

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.GET_TASK_COMMENTS}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: TaskCommentsResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get task comments error:', error)
      throw error
    }
  }

  // Assignment functionality
  async getUserTypes(): Promise<DropdownOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DROPDOWN.USER_TYPE}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserTypeOption[] = await response.json()
      // Transform to DropdownOption format
      return data.map(userType => ({
        value: userType.value.toString(),
        label: userType.label
      }))
    } catch (error) {
      console.error('Get user types error:', error)
      throw error
    }
  }

  async getUsers(): Promise<DropdownOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DROPDOWN.USERS}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserData[] = await response.json()
      // Transform to DropdownOption format
      return data.map(user => ({
        value: user.id.toString(),
        label: user.name
      }))
    } catch (error) {
      console.error('Get users error:', error)
      throw error
    }
  }

  // Get raw users data for filtering
  async getUsersData(): Promise<UserData[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DROPDOWN.USERS}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserData[] = await response.json()
      return data
    } catch (error) {
      console.error('Get users data error:', error)
      throw error
    }
  }

  async getJobsByTypeAndDate(filters: JobsByTypeAndDateRequest): Promise<JobTypeJobOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Format dates for API (remove milliseconds and timezone)
      const fromDate = filters.startDate.replace('Z', '').replace('.000', '')
      const toDate = filters.endDate.replace('Z', '').replace('.000', '')

      const queryParams = new URLSearchParams({
        from: fromDate,
        jobTypeId: filters.jobTypeId.toString(),
        to: toDate
      })

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ASSIGN.GET_JOBS_BY_TYPE_AND_DATE}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: JobsAssignmentResponse = await response.json()
      
      if (data.responseCode === 'OK') {
        // Transform response to JobTypeJobOption format
        return data.response.map(job => ({
          value: job.id,
          label: `${job.jobName} (${job.jobNumber})`,
          dateIn: job.dateIn,
          dateOut: job.dateOut
        }))
      } else {
        throw new Error(data.responseDescription || 'Failed to fetch jobs')
      }
    } catch (error) {
      console.error('Get jobs by type and date error:', error)
      throw error
    }
  }

  async getTasksByJob(request: TasksByJobRequest): Promise<TaskOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        jobId: request.jobId.toString()
      })

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ASSIGN.GET_TASKS_BY_JOB}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: TasksAssignmentResponse = await response.json()
      
      if (data.responseCode === 'OK') {
        // Filter for unassigned tasks only and transform to TaskOption format
        const availableTasks = data.response.taskList.filter(task => !task.isAssigned)
        
        return availableTasks.map(task => ({
          value: task.id,
          label: `${task.taskName} (${task.taskNumber})`
        }))
      } else {
        throw new Error(data.responseDescription || 'Failed to fetch tasks')
      }
    } catch (error) {
      console.error('Get tasks by job error:', error)
      throw error
    }
  }

  async assignTask(assignmentData: AssignmentPayload): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.UPDATE_TASK}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(assignmentData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Assign task error:', error)
      throw error
    }
  }

  // Client management functionality
  async getClients(page: number = 1, searchQuery?: string): Promise<ClientsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      let url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CLIENTS.GET_CLIENTS}/${page}`
      
      // Add search query if provided
      if (searchQuery && searchQuery.trim()) {
        url += `?search=${encodeURIComponent(searchQuery.trim())}`
      }

      const response = await fetch(url, {
        method: HTTP_METHODS.GET,
        headers: getAuthHeaders(token),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ClientsResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get clients error:', error)
      throw error
    }
  }

  // Search clients with advanced filtering
  async searchClients(searchQuery: string, page: number = 1): Promise<ClientsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      // For now, we'll use the same endpoint as getClients but with search parameter
      // The backend should handle searching across multiple fields (name, email, industry, representative)
      const queryParams = new URLSearchParams({
        search: searchQuery.trim()
      })

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CLIENTS.GET_CLIENTS}/${page}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ClientsResponse = await response.json()
      return data
    } catch (error) {
      console.error('Search clients error:', error)
      throw error
    }
  }

  // Helper method to filter clients locally if backend search is not available
  filterClientsLocally(clients: Client[], searchQuery: string): Client[] {
    if (!searchQuery.trim()) return clients
    
    const query = searchQuery.toLowerCase().trim()
    return clients.filter(client => 
      client.clientName.toLowerCase().includes(query) ||
      client.clientRepresentative.toLowerCase().includes(query) ||
      client.email.toLowerCase().includes(query) ||
      client.industry.toLowerCase().includes(query) ||
      client.designation.toLowerCase().includes(query) ||
      client.services.toLowerCase().includes(query) ||
      client.phone.toLowerCase().includes(query) ||
      client.address.toLowerCase().includes(query)
    )
  }

  async createClient(clientData: CreateClientRequest): Promise<ClientApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CLIENTS.CREATE_CLIENT}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(clientData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ClientApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Create client error:', error)
      throw error
    }
  }

  async updateClient(clientData: UpdateClientRequest): Promise<ClientApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CLIENTS.UPDATE_CLIENT}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(clientData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ClientApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Update client error:', error)
      throw error
    }
  }

  async deleteClient(clientId: number): Promise<ClientApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CLIENTS.DELETE_CLIENT}/${clientId}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ClientApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Delete client error:', error)
      throw error
    }
  }

  // Reports functionality
  async getReportsData(filters: DownloadReportsRequest): Promise<ReportsResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        startDate: filters.startDate,
        endDate: filters.endDate
      })

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REPORTS.DOWNLOAD_EXCEL}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ReportsResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get reports data error:', error)
      throw error
    }
  }

  async downloadExcelReport(filters: DownloadReportsRequest): Promise<Blob> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const queryParams = new URLSearchParams({
        startDate: filters.startDate,
        endDate: filters.endDate
      })

      const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REPORTS.DOWNLOAD_EXCEL}?${queryParams}`

      // Try multiple approaches to handle different server configurations
      const attempts: RequestInit[] = [
        // Attempt 1: Broad Accept header
        {
          method: HTTP_METHODS.GET,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/octet-stream, */*'
          }
        },
        // Attempt 2: Generic binary Accept header
        {
          method: HTTP_METHODS.GET,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/octet-stream'
          }
        },
        // Attempt 3: No Accept header (let server decide)
        {
          method: HTTP_METHODS.GET,
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      ]

      let lastError: Error | null = null

      for (let i = 0; i < attempts.length; i++) {
        try {
          console.log(`Attempting Excel download (attempt ${i + 1}/${attempts.length})`)
          
          const response = await fetch(url, attempts[i])

          if (response.ok) {
            // Validate that we received a proper response
            const contentType = response.headers.get('content-type')
            console.log('Success! Response content-type:', contentType)

            const blob = await response.blob()
            
            // Validate blob size
            if (blob.size === 0) {
              throw new Error('Received empty file from server')
            }

            console.log(`Excel download successful on attempt ${i + 1}, file size: ${blob.size} bytes`)
            return blob
          } else {
            // Log details about the failed attempt
            const errorText = await response.text().catch(() => 'Unable to read error response')
            const attemptError = new Error(`Attempt ${i + 1} failed with status ${response.status} - ${response.statusText || 'Unknown error'}`)
            console.warn(`Attempt ${i + 1} failed:`, response.status, errorText)
            lastError = attemptError
          }
        } catch (error) {
          console.warn(`Attempt ${i + 1} threw error:`, error)
          lastError = error instanceof Error ? error : new Error(String(error))
        }
      }

      // If all attempts failed, throw the last error
      throw lastError || new Error('All download attempts failed')

    } catch (error) {
      console.error('Download Excel report error:', error)
      throw error
    }
  }

  // Helper function to download blob as file
  downloadBlobAsFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  // Helper function to format date for API
  formatDateForAPI(date: Date): string {
    return date.toISOString().split('T')[0]
  }

  // Users management functionality
  async getUsersList(page: number = 1, searchQuery?: string): Promise<UsersResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      let url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.GET_USERS}/${page}`
      
      // Add search query if provided
      if (searchQuery && searchQuery.trim()) {
        url += `?search=${encodeURIComponent(searchQuery.trim())}`
      }

      const response = await fetch(url, {
        method: HTTP_METHODS.GET,
        headers: getAuthHeaders(token),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UsersResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get users error:', error)
      throw error
    }
  }

  async createUser(userData: CreateUserRequest): Promise<UserApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.CREATE_USER}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(userData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Create user error:', error)
      throw error
    }
  }

  async updateUser(userData: UpdateUserRequest): Promise<UserApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.UPDATE_USER}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(userData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Update user error:', error)
      throw error
    }
  }

  async deleteUser(userId: string): Promise<UserApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.DELETE_USER}/${userId}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Delete user error:', error)
      throw error
    }
  }

  async lockUser(userId: string): Promise<UserApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.LOCK_USER}/${userId}`,
        {
          method: HTTP_METHODS.PUT,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Lock user error:', error)
      throw error
    }
  }

  async unlockUser(userId: string): Promise<UserApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.UNLOCK_USER}/${userId}`,
        {
          method: HTTP_METHODS.PUT,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Unlock user error:', error)
      throw error
    }
  }

  async deactivateUser(userId: string): Promise<UserApiResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS.DEACTIVATE_USER}/${userId}`,
        {
          method: HTTP_METHODS.PUT,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserApiResponse = await response.json()
      return data
    } catch (error) {
      console.error('Deactivate user error:', error)
      throw error
    }
  }

  // Get positions dropdown
  async getPositions(): Promise<PositionOption[]> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.DROPDOWN.POSITIONS}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: PositionOption[] = await response.json()
      return data
    } catch (error) {
      console.error('Get positions error:', error)
      throw error
    }
  }

  // Upload image to Cloudinary
  async uploadImageToCloudinary(file: File): Promise<string> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', 'jokoyoski') // Using the preset name from config

      const response = await fetch('https://api.cloudinary.com/v1_1/jokoyoski/image/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data.secure_url
    } catch (error) {
      console.error('Upload image error:', error)
      throw error
    }
  }

  // Upload file to Cloudinary (for task files)
  async uploadFileToCloudinary(file: File): Promise<{ url: string; fileName: string }> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', 'jokoyoski')
      formData.append('resource_type', 'auto') // Allow any file type

      const response = await fetch('https://api.cloudinary.com/v1_1/jokoyoski/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return {
        url: data.secure_url,
        fileName: file.name
      }
    } catch (error) {
      console.error('Upload file error:', error)
      throw error
    }
  }

  // Get pending tasks for current user
  async getUserPendingTasks(): Promise<UserPendingTasksResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const userData = authService.getUserData()
      if (!userData || !userData.id) {
        throw new Error('User data not found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.GET_USER_PENDING_TASKS}?userId=${userData.id}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: UserPendingTasksResponse = await response.json()
      
      // Debug: Log the response data to check for file attachments
      console.log('User pending tasks response:', data)
      if (data.response && Array.isArray(data.response)) {
        data.response.forEach((task, index) => {
          console.log(`Task ${index + 1} (${task.taskName}) file data:`, {
            taskFileList: task.taskFileList,
            fileCount: task.taskFileList?.length || 0,
            hasFiles: task.taskFileList && task.taskFileList.length > 0
          })
        })
      }
      
      return data
    } catch (error) {
      console.error('Get user pending tasks error:', error)
      throw error
    }
  }

  // Submit a task with comment and files
  async submitTask(request: SubmitTaskRequest): Promise<SubmitTaskResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      // Debug: Log the request being sent to API
      console.log('API Request to submit task:', {
        url: `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.SUBMIT_TASK}`,
        method: HTTP_METHODS.POST,
        requestBody: request,
        fileCount: request.taskFileList.length
      })

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.SUBMIT_TASK}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(request),
        }
      )

      if (!response.ok) {
        console.error('Submit task API error:', {
          status: response.status,
          statusText: response.statusText,
          url: response.url
        })
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: SubmitTaskResponse = await response.json()
      
      // Debug: Log the API response
      console.log('Submit task API response:', data)
      
      return data
    } catch (error) {
      console.error('Submit task error:', error)
      throw error
    }
  }

  // Helper function to get user status badge variant
  getUserStatusBadgeVariant(active: number): string {
    return active === 1 ? 'success' : 'danger'
  }

  // Helper function to get user type badge variant
  getUserTypeBadgeVariant(userTypeName: string): string {
    switch (userTypeName.toLowerCase()) {
      case 'super admin':
        return 'danger'
      case 'admin':
        return 'warning'
      case 'staff':
        return 'primary'
      default:
        return 'secondary'
    }
  }

  // Filter users locally if backend search is not available
  filterUsersLocally(users: User[], searchQuery: string): User[] {
    if (!searchQuery.trim()) return users
    
    const query = searchQuery.toLowerCase().trim()
    return users.filter(user => 
      user.firstName.toLowerCase().includes(query) ||
      user.lastName.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.userTypeName.toLowerCase().includes(query) ||
      user.jobType.toLowerCase().includes(query) ||
      user.positionName.toLowerCase().includes(query) ||
      user.phoneNumber.toLowerCase().includes(query)
    )
  }

  // Get notification counts for dashboard
  async getNotificationCounts(): Promise<{ pendingToApprove: number; pendingToFinish: number }> {
    try {
      const userData = authService.getUserData()
      if (!userData || !userData.id) {
        throw new Error('User data not found')
      }

      // Get both counts in parallel
      const [pendingTasksToApprove, pendingTasksToFinish] = await Promise.all([
        this.getPendingTasksCount(userData.id),
        this.getUserPendingTasksCount(userData.id)
      ])

      return {
        pendingToApprove: pendingTasksToApprove,
        pendingToFinish: pendingTasksToFinish
      }
    } catch (error) {
      console.error('Get notification counts error:', error)
      return { pendingToApprove: 0, pendingToFinish: 0 }
    }
  }

  // Get count of pending tasks to approve (for reviewers)
  async getPendingTasksCount(reviewerId: number): Promise<number> {
    try {
      const token = authService.getToken()
      if (!token) {
        return 0
      }

      const queryParams = new URLSearchParams({
        reviewerId: reviewerId.toString(),
        pageNumber: '1',
        pageSize: '1' // We only need the total count
      })

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.GET_PENDING_TASKS}?${queryParams}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        return 0
      }

      const data: PendingTasksResponse = await response.json()
      return parseInt(data.totalItems) || 0
    } catch (error) {
      console.error('Get pending tasks count error:', error)
      return 0
    }
  }

  // Get count of pending tasks to finish (for users)
  async getUserPendingTasksCount(userId: number): Promise<number> {
    try {
      const token = authService.getToken()
      if (!token) {
        return 0
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.GET_USER_PENDING_TASKS}?userId=${userId}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        return 0
      }

      const data: UserPendingTasksResponse = await response.json()
      return data.response?.length || 0
    } catch (error) {
      console.error('Get user pending tasks count error:', error)
      return 0
    }
  }

  // Get detailed report data for dashboard cards
  async getDetailedReport(userId: number): Promise<DetailedReportResponse> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REPORTS.GET_DETAILED_REPORT}?userId=${userId}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: DetailedReportResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get detailed report error:', error)
      throw error
    }
  }

  // Update task
  async updateTask(taskData: any): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.UPDATE_TASK}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(taskData),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Update task error:', error)
      throw error
    }
  }

  // Delete task
  async deleteTask(taskId: number): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.DELETE_TASK}?taskId=${taskId}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Delete task error:', error)
      throw error
    }
  }

  // Reassign task to user
  async reassignTask(userId: number, taskId: number, currentUserId: number): Promise<ApiResponse<any>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const payload = {
        id: taskId,
        taskId: taskId,
        userId: userId,
        currentUserId: currentUserId
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.TASKS.UPDATE_ASSIGN_TASK}`,
        {
          method: HTTP_METHODS.POST,
          headers: getAuthHeaders(token),
          body: JSON.stringify(payload),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<any> = await response.json()
      return data
    } catch (error) {
      console.error('Reassign task error:', error)
      throw error
    }
  }

  // Performance Report methods
  async getPerformanceReport(request: PerformanceReportRequest): Promise<PerformanceReportResponse> {
    try {
      const queryParams = new URLSearchParams({
        startDate: request.startDate,
        endDate: request.endDate,
        pageNumber: request.pageNumber.toString(),
        pageSize: request.pageSize.toString()
      })

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.REPORTS.GET_PERFORMANCE}?${queryParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getToken()}`
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: PerformanceReportResponse = await response.json()
      return data
    } catch (error) {
      console.error('Get performance report error:', error)
      throw error
    }
  }
}

export default new JobsService() 