import { API_CONFIG, getAuthHeaders, ApiResponse, DashboardData, HTTP_METHODS } from '../config/api'
import authService from './authService'

interface Activity {
  type: 'job' | 'task'
  title: string
  description: string
  status: string
  time: Date
  priority: 'high' | 'normal'
}

class DashboardService {
  // Get dashboard/home data
  async getDashboardData(userId: number): Promise<ApiResponse<DashboardData>> {
    try {
      const token = authService.getToken()
      if (!token) {
        throw new Error('No authentication token found')
      }

      const response = await fetch(
        `${API_CONFIG.DASHBOARD_BASE_URL}${API_CONFIG.ENDPOINTS.DASHBOARD.HOME}/?userId=${userId}`,
        {
          method: HTTP_METHODS.GET,
          headers: getAuthHeaders(token),
        }
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ApiResponse<DashboardData> = await response.json()
      return data
    } catch (error) {
      console.error('Get dashboard data error:', error)
      throw error
    }
  }

  // Process pie chart data for better visualization
  processPieChartData(pieChart: Array<{ name: string; value: string; text: string }>) {
    return pieChart.map(item => ({
      name: item.name,
      value: parseInt(item.value) || 0,
      percentage: item.text,
      color: this.getChartColor(item.name)
    }))
  }

  // Get appropriate colors for different chart segments
  private getChartColor(name: string): string {
    const colorMap: { [key: string]: string } = {
      'OverDue Job': '#ef4444', // Red
      'Ongoing Job': '#f59e0b', // Amber
      'Job In Review': '#3b82f6', // Blue
      'Job to Review': '#10b981', // Emerald
    }
    return colorMap[name] || '#6b7280' // Default gray
  }

  // Calculate completion rate
  calculateCompletionRate(data: DashboardData): number {
    const { ongoingJob, overDueJob, taskInReview, taskToReview } = data
    const totalTasks = ongoingJob + overDueJob + taskInReview + taskToReview
    
    if (totalTasks === 0) return 100 // If no tasks, assume 100% completion
    
    const completedTasks = totalTasks - (ongoingJob + overDueJob)
    return Math.round((completedTasks / totalTasks) * 100)
  }

  // Get productivity insights
  getProductivityInsights(data: DashboardData) {
    const insights = []
    
    if (data.overDueJob > 0) {
      insights.push({
        type: 'warning',
        message: `${data.overDueJob} overdue job${data.overDueJob > 1 ? 's' : ''} need immediate attention`,
        priority: 'high'
      })
    }
    
    if (data.taskToReview > 0) {
      insights.push({
        type: 'info',
        message: `${data.taskToReview} task${data.taskToReview > 1 ? 's' : ''} awaiting your review`,
        priority: 'medium'
      })
    }
    
    if (data.todayJob.length > 0) {
      insights.push({
        type: 'success',
        message: `${data.todayJob.length} job${data.todayJob.length > 1 ? 's' : ''} scheduled for today`,
        priority: 'low'
      })
    }
    
    return insights.sort((a, b) => {
      const priority = { high: 3, medium: 2, low: 1 }
      return priority[b.priority as keyof typeof priority] - priority[a.priority as keyof typeof priority]
    })
  }

  // Format work hours if available
  formatWorkHours(workHour: any): string {
    if (!workHour) return 'N/A'
    // Add logic to format work hours based on your API response structure
    return workHour.toString()
  }

  // Get recent activities
  getRecentActivities(data: DashboardData): Activity[] {
    const activities: Activity[] = []
    
    // Add today's jobs
    data.todayJob.forEach(job => {
      activities.push({
        type: 'job',
        title: job.jobName,
        description: `Client: ${job.clientName}`,
        status: job.statusName,
        time: new Date(job.dateIn),
        priority: job.isJobOverDue ? 'high' : 'normal'
      })
    })
    
    // Add today's tasks
    data.todayTask.forEach(item => {
      if (item.task) {
        activities.push({
          type: 'task',
          title: item.task.taskName,
          description: item.task.taskDescription,
          status: item.task.statusName,
          time: new Date(item.task.startDate),
          priority: item.task.isTaskOverdue ? 'high' : 'normal'
        })
      }
    })
    
    // Sort by time (most recent first)
    return activities.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 10)
  }
}

export default new DashboardService() 