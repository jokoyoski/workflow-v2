// API Configuration
export const API_CONFIG = {
  // Base URLs
  BASE_URL: 'https://workflow-api3-latest.onrender.com',
  DASHBOARD_BASE_URL: 'https://workflow-api3-latest.onrender.com',
  // BASE_URL: 'http://localhost:8080',
  // DASHBOARD_BASE_URL: 'http://localhost:8080',
  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/v1/auth/login',
    },
    USER: {
      GET_USER: '/api/user', // Will append email
    },
    DASHBOARD: {
      HOME: '/api/v1/home',
    },
    JOBS: {
      GET_JOBS: '/api/v1/job/get',
      GET_MY_JOBS: '/api/job', // ?pageNumber=xxx&pageSize=xxx&userId=xxx
      ADD_JOB: '/api/v1/job/add',
      DELETE_JOB: '/api/v1/job/delete',
      UPDATE_JOB: '/api/v1/job/update',
      GET_JOB_DETAILS: '/api/v1/task', // ?jobId=xxx
    },
    TASKS: {
      ADD_TASK: '/api/v1/task/add',
      GET_PENDING_TASKS: '/api/v1/task/reviewer', // ?reviewerId=xxx&pageNumber=xxx&pageSize=xxx
      GET_USER_PENDING_TASKS: '/api/task', // ?userId=xxx
      SUBMIT_TASK: '/api/v1/task/finished',
      APPROVE_TASK: '/api/v1/task/validate', // ?taskId=xxx&userId=xxx
      REJECT_TASK: '/api/v1/task/rework', // ?taskId=xxx
      GET_TASK_COMMENTS: '/api/v1/task/comments', // ?taskId=xxx
      UPDATE_TASK: '/api/v1/task/update', // Task assignment endpoint
      DELETE_TASK: '/api/v1/task/delete', // ?taskId=xxx
      UPDATE_ASSIGN_TASK: '/api/v1/task/update-assign', // POST with payload
    },
    DROPDOWN: {
      CLIENT: '/api/v1/dropdown/client',
      JOB_TYPE: '/api/v1/dropdown/jobtype',
      USER_TYPE: '/api/userType',
      USERS: '/api/users/',
      POSITIONS: '/api/position',
    },
    ASSIGN: {
      GET_JOBS_BY_TYPE_AND_DATE: '/api/v1/job/getjob', // ?from=xxx&jobTypeId=xxx&to=xxx
      GET_TASKS_BY_JOB: '/api/v1/task/available', // ?jobId=xxx
    },
    CLIENTS: {
      GET_CLIENTS: '/api/clients', // /{page}
      CREATE_CLIENT: '/api/client/create-client',
      UPDATE_CLIENT: '/api/update-client',
      DELETE_CLIENT: '/api/deactivate-client', // /{id}
    },
    REPORTS: {
      DOWNLOAD_EXCEL: '/api/v1/report/excel', // ?startDate=xxx&endDate=xxx
      GET_DETAILED_REPORT: '/api/v1/report/get', // ?userId=xxx
      GET_PERFORMANCE: '/api/v1/report/performance', // ?startDate=xxx&endDate=xxx&pageNumber=xxx&pageSize=xxx
    },
    USERS: {
      GET_USERS: '/api/users', // /{page}
      CREATE_USER: '/api/user/create-user',
      UPDATE_USER: '/api/update-user',
      DELETE_USER: '/api/user/deactivate-user', // /{id}
      LOCK_USER: '/api/lock-user', // /{id}
      UNLOCK_USER: '/api/unlock-user', // /{id}
      DEACTIVATE_USER: '/api/deactivate-user', // /{id}
    }
  }
}

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
} as const

// Request headers
export const getAuthHeaders = (token?: string) => ({
  'Content-Type': 'application/json',
  ...(token && { 'Authorization': `Bearer ${token}` }),
})

// API Response types
export interface ApiResponse<T = any> {
  response: T
  responseDescription: string
  responseCode: string
}

export interface LoginResponse {
  firstName: string
  phoneNumber: string
  imageUrl: string
  lastName: string
  email: string
  token: string
  userType: string
  position: string
  role: Array<{
    id: number
    name: string
    authority: string
  }>
  id: number
  isLocked: boolean
}

export interface UserProfile {
  isAllowedToAddJob: number
  id: string
  roles: any[]
  username: string
  enabled: boolean
  locked: boolean
  credentialsNonExpired: boolean
  userTypeName: string
  positionName: string
  dateRegistered: string
  accountNonExpired: boolean
  accountNonLocked: boolean
  notification: boolean
  totalItems: any
  totalPages: any
  password: string
  email: string
  firstName: string
  lastName: string
  imageUrl: string
  userType: string
  phoneNumber: string
  companyId: number
  jobType: string
  authorities: any[]
  isActive: number
  jobTypeId: any
  userTypeId: number
  positionId: number
}

export interface DashboardData {
  todayJob: any[]
  type: any
  todayTask: any[]
  jobSummary: {
    overDue: { jobCount: number; workHour: any }
    today: { jobCount: number; workHour: any }
    week: { jobCount: number; workHour: any }
    nextWeek: any
    reworkCount: any
  }
  completedJob: any
  ongoingJob: number
  overDueJob: number
  taskInReview: number
  taskToReview: number
  userId: number
  email: any
  completedJobOverdue: any
  completedTask: any
  rework: any
  pieChart: Array<{
    name: string
    value: string
    text: string
  }>
}

export interface Job {
  id: number
  jobName: string
  jobDescription: string
  clientId: string
  clientName: string
  statusName: string
  statusId: string
  dateIn: string
  isActive: boolean
  isAssigned: boolean
  dateOut: string
  lastModifiedBy: number | null
  lastModifiedByName: string
  dateFinished: string | null
  dateModified: string | null
  dateCreated: string
  taskAssigned: number
  jobTypeId: number
  jobTypeName: string
  taskCount: number
  isJobOverDue: boolean
  active: boolean
  email: string | null
  companyId: number
  jobNumber: string
  assigned: boolean
  jobOverDue: boolean
}

export interface JobsResponse {
  responseDescription: string
  totalPages: number
  items: Job[]
  totalItems: string
  currentPage: string
  response: string
}

export interface DropdownOption {
  label: string
  value: string
}

export interface JobFilters {
  pageNumber: number
  pageSize: number
  clientId: number
  statusId: number
  text: string
  jobTypeId: number
}

export interface CreateJobPayload {
  clientId: string
  dateIn: string
  dateOut: string
  id: number
  jobDescription: string
  jobName: string
  jobTypeId: string
}

export interface CreateJobRequest {
  clientId: string
  dateIn: string
  dateOut: string
  jobDescription: string
  jobName: string
  jobTypeId: string
}

export interface TaskFile {
  url: string
  fileName: string
}

export interface CreateTaskRequest {
  taskName: string
  taskDescription: string
  startDate: string | null
  endDate: string | null
  userList: any[]
  reviewerList: any[]
  jobId: number
  statusId: number
  defualt: string
  taskFileList: TaskFile[]
}

export interface UpdateJobRequest {
  id: number
  jobName: string
  jobDescription: string
  dateIn: string
  dateOut: string
  clientId: string
  jobTypeId: number
  statusId: string
}

// Job Details interfaces
export interface JobDetail {
  id: number
  jobName: string
  jobDescription: string
  startDate: string
  endDate: string
  statusName: string
  dateFinished: string | null
}

export interface TaskFileItem {
  Id: number
  url: string
  fileName: string
  taskId: number | null
  uploadedBy: number | null
  id: number
}

export interface UserTask {
  id: number
  comment: string | null
  taskId: number
  userId: number
  lastModified: string | null
  dateCreated: string | null
  email: string
  firstName: string
  lastName: string
}

export interface TaskDetail {
  id: number
  taskId: number | null
  taskFileList: TaskFileItem[]
  currentUserId: number | null
  userId: number | null
  CreatedByName: string
  taskName: string
  taskDescription: string
  lastModifiedBy: number | null
  startDate: string | null
  endDate: string | null
  email: string | null
  statusName: string
  taskNumber: string
  dateCreated: string
  isActive: boolean
  statusId: number
  jobId: number
  jobName: string | null
  isAssigned: boolean
  dateModified: string | null
  dateFinished: string | null
  verifiedBy: number | null
  verifiedByName: string
  modifiedByName: string
  createdBy: number | null
  dateVerified: string | null
  isVerified: boolean
  reworkCount: number
  userTaskRework: number | null
  hodOverdueDays: number | null
  userTasks: UserTask[]
  userList: any
  reviewerList: any
  isTaskOverdue: boolean
  active: boolean
  assigned: boolean
  createdByName: string
  verified: boolean
  taskOverdue: boolean
}

export interface JobDetailsResponse {
  response: {
    job: JobDetail
    taskList: TaskDetail[]
  }
  responseDescription: string
  responseCode: string
}

// Pending Tasks interfaces
export interface PendingTaskItem {
  id: number
  taskFileList: TaskFileItem[]
  taskId: number
  taskName: string
  reviewerId: number
  reviewer: string
  jobId: number
  jobName: string
  jobDescription: string
  taskDescription: string
  jobStartDate: string
  taskStartDate: string | null
  taskEndDate: string
  jobEndDate: string
  tStartDate: string
  taskDesctiption: string // Note: typo in API response
}

export interface PendingTasksResponse {
  responseDescription: string
  totalPages: number
  items: PendingTaskItem[]
  totalItems: string
  currentPage: string
  response: string
}

export interface PendingTasksFilters {
  reviewerId: number
  pageNumber: number
  pageSize: number
}

// Task approval/rejection interfaces
export interface ApproveTaskRequest {
  comment: string
  taskFileList: TaskFileItem[]
  taskId: number
  userId: number
}

export interface RejectTaskRequest {
  comment: string
  taskId: number
  userId: number
  isDateRework: boolean
  reworkDate: string | null
  taskFileList: TaskFileItem[]
}

// Task comments interfaces
export interface TaskComment {
  id: number
  comment: string
  taskId: number | null
  userId: number | null
  lastModified: string | null
  dateCreated: string | null
  email: string
  firstName: string | null
  lastName: string | null
}

export interface TaskCommentsResponse {
  response: TaskComment[]
  responseDescription: string
  responseCode: string
}

// Assignment interfaces
export interface UserOption {
  id: number
  name: string
}

export interface ReviewerOption {
  value: number
  label: string
}

export interface UserTypeOption {
  Value: number
  value: number
  label: string
}

export interface UserData {
  name: string
  id: number
  userType: string
  jobType: string
}

export interface JobTypeJobOption {
  value: number
  label: string
  dateIn: string
  dateOut: string
}

export interface TaskOption {
  value: number
  label: string
}

// Real API response interfaces
export interface JobAssignmentItem {
  id: number
  jobName: string
  jobDescription: string
  clientId: string
  clientName: string | null
  statusName: string
  statusId: string
  dateIn: string
  isActive: boolean
  isAssigned: boolean
  dateOut: string
  lastModifiedBy: number | null
  lastModifiedByName: string
  dateFinished: string | null
  dateModified: string | null
  dateCreated: string
  taskAssigned: number
  jobTypeId: number
  jobTypeName: string
  taskCount: number
  isJobOverDue: boolean
  active: boolean
  email: string | null
  companyId: number
  assigned: boolean
  jobOverDue: boolean
  jobNumber: string
}

export interface JobsAssignmentResponse {
  response: JobAssignmentItem[]
  responseDescription: string
  responseCode: string
}

export interface TaskAssignmentItem {
  id: number
  taskId: number | null
  taskFileList: any
  currentUserId: number | null
  userId: number | null
  CreatedByName: string | null
  taskName: string
  taskDescription: string
  lastModifiedBy: number | null
  startDate: string | null
  endDate: string | null
  email: string | null
  statusName: string | null
  taskNumber: string
  dateCreated: string
  isActive: boolean
  statusId: number
  jobId: number
  jobName: string | null
  isAssigned: boolean
  dateModified: string | null
  dateFinished: string | null
  verifiedBy: number | null
  verifiedByName: string | null
  modifiedByName: string | null
  createdBy: number | null
  dateVerified: string | null
  isVerified: boolean
  reworkCount: number
  userTasks: any
  userList: any
  reviewerList: any
  isTaskOverdue: boolean
  active: boolean
  verified: boolean
  taskOverdue: boolean
  assigned: boolean
  createdByName: string | null
}

export interface TasksAssignmentResponse {
  response: {
    job: JobDetail
    taskList: TaskAssignmentItem[]
  }
  responseDescription: string
  responseCode: string
}

export interface AssignmentPayload {
  id: number // taskId
  jobId: number
  startDate: string
  createdBy: number
  endDate: string
  userList: UserOption[]
  reviewerList: UserOption[]
  taskName?: string
  taskDescription?: string
  statusId?: number
  userId?: number
  lastModifiedBy?: number
}

export interface JobsByTypeAndDateRequest {
  startDate: string
  endDate: string
  jobTypeId: number
}

export interface TasksByJobRequest {
  jobId: number
}

// Client management interfaces
export interface Client {
  id: number
  clientName: string
  clientRepresentative: string
  industry: string
  contactPhone: string | null
  designation: string
  services: string
  phone: string
  email: string
  address: string
  dateCreated: string
}

export interface ClientsResponse {
  responseDescription: string | null
  totalPages: number
  items: Client[]
  totalItems: string
  currentPage: string
  response: any
}

export interface CreateClientRequest {
  clientName: string
  clientRepresentative: string
  industry: string
  designation: string
  services: string
  phone: string
  email: string
  address: string
}

export interface UpdateClientRequest {
  id: number
  clientName: string
  clientRepresentative: string
  industry: string
  designation: string
  services: string
  phone: string
  email: string
  address: string
}

export interface ClientApiResponse {
  values: string | null
  code: string
  description: string
}

// Reports interfaces
export interface ReportItem {
  taskName: string
  reworkCount: number
  taskStatus: string
  jobEndDate: string
  jobStatus: string
  creator: string
  assignedTo: string
  dateAproved: string | null
  verifier: string | null
  endDate: string
  jobName: string
  clientName: string | null
  dateFinished: string | null
  jobStartDate: string
  jobFinishedDate: string | null
  dateAssigned: string
  isTaskOverdue: boolean
  hodOverdueDays: number | null
}

export interface ReportsResponse {
  response: ReportItem[]
  responseDescription: string | null
  responseCode: string
}

export interface DownloadReportsRequest {
  startDate: string
  endDate: string
}

// Performance Report interfaces
export interface PerformanceItem {
  userId: number
  firstName: string
  lastName: string
  email: string
  positionName: string
  completedTasks: number
  verifiedTasks: number
  totalReworkCount: number
  totalScore: number
  rank: number
  averageCompletionTime: number | null
}

export interface PerformanceReportRequest {
  startDate: string
  endDate: string
  pageNumber: number
  pageSize: number
}

export interface PerformanceReportResponse {
  items: PerformanceItem[]
  currentPage: string
  totalItems: string
  totalPages: number
  responseCode?: string
  response?: string
  responseDescription: string
}

// Users interfaces
export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  userType: string | null
  phoneNumber: string
  active: number
  userTypeId: number
  jobType: string
  positionId: number
  userTypeName: string
  positionName: string
  dateRegistered: string | null
  imageUrl?: string
  isLocked: boolean
}

export interface UsersResponse {
  responseDescription: string | null
  totalPages: number
  items: User[]
  totalItems: string
  currentPage: string
  response: any
}

export interface CreateUserRequest {
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  positionId: number
  userType: number
  jobType: string
  imageUrl: string
  id: number
}

export interface UpdateUserRequest {
  id: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  positionId: number
  userType: number
  jobType: string
  imageUrl: string
}

export interface UserApiResponse {
  values: string | null
  code: string
  description: string
}

export interface PositionOption {
  Value: number
  value: number
  label: string
}

// User pending tasks interfaces
export interface UserPendingTask {
  id: number
  taskId: number | null
  taskFileList: TaskFileItem[]
  currentUserId: number | null
  userId: number | null
  CreatedByName: string | null
  taskName: string
  taskDescription: string
  lastModifiedBy: number | null
  startDate: string
  endDate: string
  email: string
  statusName: string
  taskNumber: string
  dateCreated: string
  isActive: boolean
  statusId: number | null
  jobId: number
  jobName: string
  isAssigned: boolean
  dateModified: string | null
  dateFinished: string | null
  verifiedBy: number | null
  verifiedByName: string
  modifiedByName: string
  createdBy: number | null
  dateVerified: string | null
  isVerified: boolean
  userTaskRework: number
  userTasks: UserTask[] | null
  userList: any[] | null
  reviewerList: any[] | null
  isTaskOverdue: boolean
  active: boolean
  verified: boolean
  taskOverdue: boolean
  assigned: boolean
  createdByName: string | null
}

export interface UserPendingTasksResponse {
  response: UserPendingTask[]
  responseDescription: string
  responseCode: string
}

export interface SubmitTaskFile {
  url: string
  fileName: string
}

export interface SubmitTaskRequest {
  comment: string
  taskId: number
  userId: number
  taskFileList: SubmitTaskFile[]
}

export interface SubmitTaskResponse {
  response: any
  responseDescription: string
  responseCode: string
}

// Dashboard detailed report interfaces
export interface DetailedReportJob {
  id: number
  jobName: string
  jobDescription: string
  clientId: number | null
  clientName: string
  statusName: string
  statusId: number | null
  dateIn: string | null
  isActive: boolean
  isAssigned: boolean
  dateOut: string | null
  lastModifiedBy: number | null
  lastModifiedByName: string | null
  dateFinished: string | null
  dateModified: string | null
  dateCreated: string | null
  taskAssigned: number
  jobTypeId: number | null
  jobTypeName: string | null
  taskCount: number
  isJobOverDue: boolean
  active: boolean
  companyId: number
  email: string | null
  jobNumber: string | null
  assigned: boolean
  jobOverDue: boolean
}

export interface DetailedReportData {
  reworkCount: number | null
  onGoingTasks: DetailedReportJob[]
  completedTasks: DetailedReportJob[] | null
  overDuetasks: DetailedReportJob[]
  completedOverDueTasks: DetailedReportJob[] | null
  tasksInReview: DetailedReportJob[]
  tasksToReview: DetailedReportJob[]
  completedJobCount: number | null
  overdueJobCount: number | null
  completedTaskCount: number | null
  overdueTaskCount: number | null
}

export interface DetailedReportResponse {
  response: DetailedReportData
  responseDescription: string
  responseCode: string
} 