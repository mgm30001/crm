// 用户与权限类型
export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
  phone?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  lastLoginAt?: Date
  teamId?: string
}

export type UserRole = 'ADMIN' | 'MANAGER' | 'SALES' | 'VIEWER'

export interface Team {
  id: string
  name: string
  description?: string
  managerId: string
  createdAt: Date
  updatedAt: Date
}

// 客户管理类型
export interface Customer {
  id: string
  name: string
  type: CustomerType
  industry?: string
  phone?: string
  email?: string
  website?: string
  address?: string
  city?: string
  source?: string
  status: CustomerStatus
  score?: number
  notes?: string
  tags: string[]
  createdAt: Date
  updatedAt: Date
  lastContactAt?: Date
  ownerId: string
  teamId?: string
  // 装修行业特定字段
  decorationType?: DecorationType
  propertyType?: PropertyType
  propertyAddress?: string
  propertyArea?: number
  decorationStyle?: string
  budget?: number
  budgetRange?: BudgetRange
  expectedStartDate?: Date
  expectedEndDate?: Date
}

export type CustomerType = 'INDIVIDUAL' | 'COMPANY'
export type CustomerStatus = 'LEAD' | 'PROSPECT' | 'QUALIFIED' | 'CUSTOMER' | 'INACTIVE'

// 装修行业特定类型
export type DecorationType = 
  | 'FULL_RENOVATION'
  | 'PARTIAL_RENOVATION'
  | 'SOFT_DECORATION'
  | 'HARD_DECORATION'
  | 'DESIGN_ONLY'
  | 'COMMERCIAL'
  | 'OFFICE'
  | 'RETAIL'
  | 'RENOVATION_REPAIR'

export type PropertyType = 
  | 'APARTMENT'
  | 'VILLA'
  | 'TOWNHOUSE'
  | 'OFFICE_BUILDING'
  | 'SHOP'
  | 'RESTAURANT'
  | 'HOTEL'
  | 'OTHER'

export type BudgetRange = 
  | 'BELOW_50K'
  | '50K_100K'
  | '100K_200K'
  | '200K_500K'
  | '500K_1M'
  | 'ABOVE_1M'

export interface Contact {
  id: string
  customerId: string
  name: string
  title?: string
  department?: string
  phone?: string
  email: string
  isPrimary: boolean
  notes?: string
  createdAt: Date
  updatedAt: Date
}

// 销售管道类型
export interface Deal {
  id: string
  name: string
  customerId: string
  contactId?: string
  value: number
  currency: string
  stage: string
  probability: number
  expectedCloseDate: Date
  source?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
  lastActivityAt?: Date
  ownerId: string
  teamId?: string
  pipelineId?: string
}

export interface Pipeline {
  id: string
  name: string
  description?: string
  isDefault: boolean
  teamId: string
  createdAt: Date
  updatedAt: Date
  stages: PipelineStage[]
}

export interface PipelineStage {
  id: string
  name: string
  order: number
  probability: number
  color: string
  isWon: boolean
  isLost: boolean
}

// 活动与跟进类型
export interface Activity {
  id: string
  type: ActivityType
  subject: string
  description?: string
  customerId?: string
  dealId?: string
  contactId?: string
  ownerId: string
  teamId?: string
  dueDate?: Date
  completedAt?: Date
  status: ActivityStatus
  createdAt: Date
  updatedAt: Date
}

export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'TASK' | 'NOTE' | 'DEMO' | 'PROPOSAL'
export type ActivityStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

// 任务管理类型
export interface Task {
  id: string
  title: string
  description?: string
  type: TaskType
  priority: TaskPriority
  status: TaskStatus
  assigneeId?: string
  ownerId: string
  customerId?: string
  dealId?: string
  dueDate?: Date
  reminderAt?: Date
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export type TaskType = 'FOLLOW_UP' | 'PROPOSAL' | 'DEMO' | 'NEGOTIATION' | 'ONBOARDING' | 'SUPPORT' | 'OTHER'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE' | 'BLOCKED'

// 装修项目管理类型
export interface DecorationProject {
  id: string
  customerId: string
  name: string
  type: DecorationType
  propertyType: PropertyType
  propertyAddress: string
  propertyArea: number
  decorationStyle?: string
  budget: number
  budgetRange: BudgetRange
  status: ProjectStatus
  stage: ProjectStage
  progress: number
  ownerId: string
  teamId?: string
  designerId?: string
  contractorId?: string
  startDate?: Date
  expectedEndDate?: Date
  actualEndDate?: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED'
export type ProjectStage = 
  | 'MEASUREMENT'
  | 'DESIGN'
  | 'QUOTATION'
  | 'CONTRACT'
  | 'DEMOLITION'
  | 'WATER_ELECTRIC'
  | 'TILING'
  | 'CARPENTRY'
  | 'PAINTING'
  | 'INSTALLATION'
  | 'ACCEPTANCE'
  | 'COMPLETED'

// 材料清单类型
export interface MaterialList {
  id: string
  projectId: string
  items: MaterialItem[]
  totalAmount: number
  status: MaterialListStatus
  createdBy: string
  approvedBy?: string
  approvedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export type MaterialListStatus = 
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'ORDERED'
  | 'PARTIAL_RECEIVED'
  | 'RECEIVED'
  | 'CANCELLED'

export interface MaterialItem {
  materialId: string
  name: string
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
  supplier?: string
  status: MaterialItemStatus
  notes?: string
}

export type MaterialItemStatus = 'PENDING' | 'ORDERED' | 'IN_TRANSIT' | 'RECEIVED' | 'RETURNED'

// 项目进度记录类型
export interface ProjectProgress {
  id: string
  projectId: string
  stage: ProjectStage
  progress: number
  startDate?: Date
  endDate?: Date
  photos: string[]
  notes?: string
  recordedBy: string
  createdAt: Date
}

// 客户装修偏好类型
export interface DecorationPreference {
  id: string
  customerId: string
  stylePreferences: string[]
  colorPreferences: string[]
  budgetRange: BudgetRange
  mustHaveFeatures: string[]
  avoidFeatures: string[]
  timeline: string
  specialRequirements?: string
  inspirationImages: string[]
  createdAt: Date
  updatedAt: Date
}

// 通知类型
export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  data?: Record<string, unknown>
  isRead: boolean
  createdAt: Date
}

export type NotificationType = 
  | 'DEAL_STAGE_CHANGE'
  | 'TASK_ASSIGNED'
  | 'TASK_DUE'
  | 'ACTIVITY_REMINDER'
  | 'MENTION'
  | 'SYSTEM'

// 评论类型
export interface Comment {
  id: string
  userId: string
  content: string
  customerId?: string
  dealId?: string
  taskId?: string
  activityId?: string
  projectId?: string
  createdAt: Date
  updatedAt: Date
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// 认证相关类型
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
}

export interface AuthResponse {
  user: User
  token: string
}

// 表单相关类型
export interface CustomerFormData {
  name: string
  type: CustomerType
  industry?: string
  phone?: string
  email?: string
  website?: string
  address?: string
  city?: string
  source?: string
  status: CustomerStatus
  notes?: string
  tags: string[]
  decorationType?: DecorationType
  propertyType?: PropertyType
  propertyAddress?: string
  propertyArea?: number
  decorationStyle?: string
  budget?: number
  budgetRange?: BudgetRange
  expectedStartDate?: string
  expectedEndDate?: string
}

export interface DealFormData {
  name: string
  customerId: string
  contactId?: string
  value: number
  currency: string
  stage: string
  probability: number
  expectedCloseDate: string
  source?: string
  notes?: string
}

export interface TaskFormData {
  title: string
  description?: string
  type: TaskType
  priority: TaskPriority
  assigneeId?: string
  customerId?: string
  dealId?: string
  dueDate?: string
  reminderAt?: string
}

export interface ProjectFormData {
  name: string
  customerId: string
  type: DecorationType
  propertyType: PropertyType
  propertyAddress: string
  propertyArea: number
  decorationStyle?: string
  budget: number
  budgetRange: BudgetRange
  status: ProjectStatus
  stage: ProjectStage
  startDate?: string
  expectedEndDate?: string
  notes?: string
}

// 筛选和搜索类型
export interface CustomerFilters {
  status?: CustomerStatus
  type?: CustomerType
  source?: string
  ownerId?: string
  teamId?: string
  search?: string
  tags?: string[]
  decorationType?: DecorationType
  budgetRange?: BudgetRange
}

export interface DealFilters {
  stage?: string
  ownerId?: string
  teamId?: string
  customerId?: string
  pipelineId?: string
  search?: string
  minValue?: number
  maxValue?: number
}

export interface TaskFilters {
  status?: TaskStatus
  priority?: TaskPriority
  type?: TaskType
  assigneeId?: string
  ownerId?: string
  customerId?: string
  dealId?: string
  search?: string
  dueDateFrom?: string
  dueDateTo?: string
}

export interface PaginationParams {
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
