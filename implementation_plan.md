# 实施计划：企业级CRM系统

## 概述

本计划旨在构建一个功能完整的企业级CRM系统，采用全栈Next.js + PostgreSQL技术栈，支持10-50用户规模的小型团队使用。系统将包含客户管理、销售管道、任务管理、报表分析、多团队协作、权限管理和API集成等核心功能模块。

该系统将采用现代化的Web技术架构，提供响应式用户界面，支持云端部署，并具备良好的扩展性以适应未来业务增长需求。通过模块化设计，系统将实现各功能组件的高内聚低耦合，便于后续维护和功能扩展。

## 类型

### 核心数据模型类型定义

```typescript
// 用户与权限类型
interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  teamId: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  isActive: boolean;
}

enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  SALES = 'SALES',
  VIEWER = 'VIEWER'
}

interface Team {
  id: string;
  name: string;
  description?: string;
  managerId: string;
  memberIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete')[];
}

// 客户管理类型
interface Customer {
  id: string;
  name: string;
  type: CustomerType;
  industry?: string;
  size?: CustomerSize;
  website?: string;
  phone?: string;
  email?: string;
  address?: Address;
  tags: string[];
  ownerId: string;
  teamId: string;
  status: CustomerStatus;
  source?: string;
  score?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  lastContactAt?: Date;
  // 装修行业特定字段
  decorationType?: DecorationType;
  propertyType?: PropertyType;
  propertyArea?: number;
  propertyAddress?: string;
  budget?: number;
  budgetRange?: BudgetRange;
  expectedStartDate?: Date;
  expectedEndDate?: Date;
  decorationStyle?: string;
  designerId?: string;
  contractorId?: string;
}

enum CustomerType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY'
}

enum CustomerSize {
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
  ENTERPRISE = 'ENTERPRISE'
}

enum CustomerStatus {
  LEAD = 'LEAD',
  PROSPECT = 'PROSPECT',
  QUALIFIED = 'QUALIFIED',
  CUSTOMER = 'CUSTOMER',
  INACTIVE = 'INACTIVE'
}

// 装修行业特定枚举
enum DecorationType {
  FULL_RENOVATION = 'FULL_RENOVATION', // 全屋装修
  PARTIAL_RENOVATION = 'PARTIAL_RENOVATION', // 局部装修
  SOFT_DECORATION = 'SOFT_DECORATION', // 软装设计
  HARD_DECORATION = 'HARD_DECORATION', // 硬装施工
  DESIGN_ONLY = 'DESIGN_ONLY', // 纯设计
  COMMERCIAL = 'COMMERCIAL', // 商业装修
  OFFICE = 'OFFICE', // 办公室装修
  RETAIL = 'RETAIL', // 门店装修
  RENOVATION_REPAIR = 'RENOVATION_REPAIR' // 翻新维修
}

enum PropertyType {
  APARTMENT = 'APARTMENT', // 公寓
  VILLA = 'VILLA', // 别墅
  TOWNHOUSE = 'TOWNHOUSE', // 联排别墅
  OFFICE_BUILDING = 'OFFICE_BUILDING', // 写字楼
  SHOP = 'SHOP', // 商铺
  RESTAURANT = 'RESTAURANT', // 餐饮店铺
  HOTEL = 'HOTEL', // 酒店
  OTHER = 'OTHER' // 其他
}

enum BudgetRange {
  BELOW_50K = 'BELOW_50K', // 5万以下
 50K_100K = '50K_100K', // 5-10万
  100K_200K = '100K_200K', // 10-20万
  200K_500K = '200K_500K', // 20-50万
  500K_1M = '500K_1M', // 50-100万
  ABOVE_1M = 'ABOVE_1M' // 100万以上
}

interface Address {
  street: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
}

interface Contact {
  id: string;
  customerId: string;
  name: string;
  title?: string;
  department?: string;
  phone?: string;
  email: string;
  isPrimary: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 销售管道类型
interface Deal {
  id: string;
  name: string;
  customerId: string;
  contactId?: string;
  value: number;
  currency: string;
  stage: DealStage;
  probability: number;
  expectedCloseDate: Date;
  ownerId: string;
  teamId: string;
  pipelineId: string;
  source?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  lastActivityAt?: Date;
}

interface DealStage {
  id: string;
  name: string;
  order: number;
  probability: number;
  color: string;
  isWon: boolean;
  isLost: boolean;
}

interface Pipeline {
  id: string;
  name: string;
  description?: string;
  stages: DealStage[];
  teamId: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 活动与跟进类型
interface Activity {
  id: string;
  type: ActivityType;
  subject: string;
  description?: string;
  customerId?: string;
  dealId?: string;
  contactId?: string;
  ownerId: string;
  teamId: string;
  dueDate?: Date;
  completedAt?: Date;
  status: ActivityStatus;
  createdAt: Date;
  updatedAt: Date;
}

enum ActivityType {
  CALL = 'CALL',
  EMAIL = 'EMAIL',
  MEETING = 'MEETING',
  TASK = 'TASK',
  NOTE = 'NOTE',
  DEMO = 'DEMO',
  PROPOSAL = 'PROPOSAL'
}

enum ActivityStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 任务管理类型
interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId: string;
  ownerId: string;
  customerId?: string;
  dealId?: string;
  dueDate?: Date;
  reminderAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

enum TaskType {
  FOLLOW_UP = 'FOLLOW_UP',
  PROPOSAL = 'PROPOSAL',
  DEMO = 'DEMO',
  NEGOTIATION = 'NEGOTIATION',
  ONBOARDING = 'ONBOARDING',
  SUPPORT = 'SUPPORT',
  OTHER = 'OTHER'
}

enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  DONE = 'DONE',
  BLOCKED = 'BLOCKED'
}

// 报表与分析类型
interface Report {
  id: string;
  name: string;
  type: ReportType;
  config: ReportConfig;
  createdBy: string;
  teamId: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

enum ReportType {
  SALES_SUMMARY = 'SALES_SUMMARY',
  PIPELINE = 'PIPELINE',
  TEAM_PERFORMANCE = 'TEAM_PERFORMANCE',
  CUSTOMER_ANALYTICS = 'CUSTOMER_ANALYTICS',
  ACTIVITY_REPORT = 'ACTIVITY_REPORT',
  FORECAST = 'FORECAST'
}

interface ReportConfig {
  dateRange: DateRange;
  filters?: Record<string, unknown>;
  groupBy?: string[];
  metrics: string[];
}

interface DateRange {
  start: Date;
  end: Date;
  preset?: string;
}

// API集成类型
interface Integration {
  id: string;
  type: IntegrationType;
  name: string;
  config: IntegrationConfig;
  isActive: boolean;
  lastSyncAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

enum IntegrationType {
  EMAIL = 'EMAIL',
  CALENDAR = 'CALENDAR',
  PHONE = 'PHONE',
  SMS = 'SMS',
  WEBHOOK = 'WEBHOOK',
  ZAPIER = 'ZAPIER',
  SLACK = 'SLACK',
  HUBSPOT = 'HUBSPOT',
  SALESFORCE = 'SALESFORCE'
}

interface IntegrationConfig {
  apiKey?: string;
  webhookUrl?: string;
  syncSettings?: SyncSettings;
  customFields?: Record<string, unknown>;
}

interface SyncSettings {
  autoSync: boolean;
  syncInterval: number;
  bidirectional: boolean;
  entities: string[];
}

// 通知类型
interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date;
}

enum NotificationType {
  DEAL_STAGE_CHANGE = 'DEAL_STAGE_CHANGE',
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  TASK_DUE = 'TASK_DUE',
  ACTIVITY_REMINDER = 'ACTIVITY_REMINDER',
  MENTION = 'MENTION',
  SYSTEM = 'SYSTEM'
}

// 装修项目管理类型
interface DecorationProject {
  id: string;
  customerId: string;
  name: string;
  type: DecorationType;
  propertyType: PropertyType;
  propertyAddress: string;
  propertyArea: number;
  decorationStyle?: string;
  budget: number;
  budgetRange: BudgetRange;
  status: ProjectStatus;
  stage: ProjectStage;
  ownerId: string;
  teamId: string;
  designerId?: string;
  contractorId?: string;
  startDate?: Date;
  expectedEndDate?: Date;
  actualEndDate?: Date;
  progress: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

enum ProjectStatus {
  PLANNING = 'PLANNING', // 规划中
  IN_PROGRESS = 'IN_PROGRESS', // 进行中
  ON_HOLD = 'ON_HOLD', // 暂停
  COMPLETED = 'COMPLETED', // 已完成
  CANCELLED = 'CANCELLED' // 已取消
}

enum ProjectStage {
  MEASUREMENT = 'MEASUREMENT', // 上门量房
  DESIGN = 'DESIGN', // 设计方案
  QUOTATION = 'QUOTATION', // 报价确认
  CONTRACT = 'CONTRACT', // 签订合同
  DEMOLITION = 'DEMOLITION', // 拆改施工
  WATER_ELECTRIC = 'WATER_ELECTRIC', // 水电施工
  TILING = 'TILING', // 瓦工施工
  CARPENTRY = 'CARPENTRY', // 木工施工
  PAINTING = 'PAINTING', // 油漆施工
  INSTALLATION = 'INSTALLATION', // 安装阶段
  ACCEPTANCE = 'ACCEPTANCE', // 竣工验收
  COMPLETED = 'COMPLETED' // 项目完成
}

// 设计师类型
interface Designer {
  id: string;
  userId: string;
  specialty: string[];
  level: DesignerLevel;
  portfolio?: string;
  rating: number;
  completedProjects: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

enum DesignerLevel {
  JUNIOR = 'JUNIOR', // 初级设计师
  MIDDLE = 'MIDDLE', // 中级设计师
  SENIOR = 'SENIOR', // 高级设计师
  MASTER = 'MASTER' // 设计总监
}

// 施工人员类型
interface Contractor {
  id: string;
  userId: string;
  specialty: string[];
  level: ContractorLevel;
  team?: string;
  rating: number;
  completedProjects: number;
  dailyRate?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

enum ContractorLevel {
  APPRENTICE = 'APPRENTICE', // 学徒
  WORKER = 'WORKER', // 施工员
  TECHNICIAN = 'TECHNICIAN', // 技术工长
  FOREMAN = 'FOREMAN' // 施工队长
}

// 材料管理类型
interface Material {
  id: string;
  name: string;
  category: MaterialCategory;
  brand?: string;
  model?: string;
  unit: string;
  unitPrice: number;
  supplier?: string;
  stock?: number;
  minStock?: number;
  specifications?: Record<string, string>;
  images?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

enum MaterialCategory {
  FLOORING = 'FLOORING', // 地板材料
  WALL = 'WALL', // 墙面材料
  CEILING = 'CEILING', // 吊顶材料
  TILE = 'TILE', // 瓷砖材料
  PAINT = 'PAINT', // 油漆涂料
  SANITARY = 'SANITARY', // 卫浴洁具
  LIGHTING = 'LIGHTING', // 灯具照明
  DOORS_WINDOWS = 'DOORS_WINDOWS', // 门窗材料
  HARDWARE = 'HARDWARE', // 五金配件
  FURNITURE = 'FURNITURE', // 家具定制
  APPLIANCES = 'APPLIANCES', // 家电设备
  OTHER = 'OTHER' // 其他材料
}

// 材料清单类型
interface MaterialList {
  id: string;
  projectId: string;
  items: MaterialItem[];
  totalAmount: number;
  status: MaterialListStatus;
  createdBy: string;
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface MaterialItem {
  materialId: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  supplier?: string;
  status: MaterialItemStatus;
  notes?: string;
}

enum MaterialListStatus {
  DRAFT = 'DRAFT', // 草稿
  PENDING_APPROVAL = 'PENDING_APPROVAL', // 待审批
  APPROVED = 'APPROVED', // 已审批
  ORDERED = 'ORDERED', // 已下单
  PARTIAL_RECEIVED = 'PARTIAL_RECEIVED', // 部分到货
  RECEIVED = 'RECEIVED', // 全部到货
  CANCELLED = 'CANCELLED' // 已取消
}

enum MaterialItemStatus {
  PENDING = 'PENDING',
  ORDERED = 'ORDERED',
  IN_TRANSIT = 'IN_TRANSIT',
  RECEIVED = 'RECEIVED',
  RETURNED = 'RETURNED'
}

// 装修进度跟踪类型
interface ProjectProgress {
  id: string;
  projectId: string;
  stage: ProjectStage;
  progress: number;
  startDate?: Date;
  endDate?: Date;
  photos: string[];
  notes?: string;
  recordedBy: string;
  createdAt: Date;
}

// 客户装修偏好类型
interface DecorationPreference {
  id: string;
  customerId: string;
  stylePreferences: string[];
  colorPreferences: string[];
  budgetRange: BudgetRange;
  mustHaveFeatures: string[];
  avoidFeatures: string[];
  timeline: string;
  specialRequirements?: string;
  inspirationImages: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

## 文件

### 新建文件结构

```
crm-system/
├── .env.example
├── .eslintrc.json
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── images/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts
│   │   │   │   ├── register/
│   │   │   │   │   └── route.ts
│   │   │   │   └── refresh/
│   │   │   │       └── route.ts
│   │   │   ├── customers/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── deals/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── activities/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── tasks/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── teams/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── users/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── reports/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   ├── integrations/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts
│   │   │   └── notifications/
│   │   │       └── route.ts
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── customers/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   └── new/
│   │   │       └── page.tsx
│   │   ├── deals/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   └── new/
│   │   │       └── page.tsx
│   │   ├── activities/
│   │   │   └── page.tsx
│   │   ├── tasks/
│   │   │   └── page.tsx
│   │   ├── reports/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   ├── page.tsx
│   │   │   ├── team/
│   │   │   │   └── page.tsx
│   │   │   ├── integrations/
│   │   │   │   └── page.tsx
│   │   │   └── profile/
│   │   │       └── page.tsx
│   │   └── login/
│   │       └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── Dropdown.tsx
│   │   │   ├── Tabs.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Loading.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Layout.tsx
│   │   ├── dashboard/
│   │   │   ├── StatsCard.tsx
│   │   │   ├── SalesChart.tsx
│   │   │   ├── PipelineWidget.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── TasksWidget.tsx
│   │   │   └── ActivitiesWidget.tsx
│   │   ├── customers/
│   │   │   ├── CustomerList.tsx
│   │   │   ├── CustomerCard.tsx
│   │   │   ├── CustomerForm.tsx
│   │   │   ├── CustomerDetail.tsx
│   │   │   └── ContactList.tsx
│   │   ├── deals/
│   │   │   ├── DealList.tsx
│   │   │   ├── DealCard.tsx
│   │   │   ├── DealForm.tsx
│   │   │   ├── DealDetail.tsx
│   │   │   └── PipelineBoard.tsx
│   │   ├── activities/
│   │   │   ├── ActivityList.tsx
│   │   │   ├── ActivityForm.tsx
│   │   │   └── ActivityTimeline.tsx
│   │   ├── tasks/
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   └── TaskBoard.tsx
│   │   ├── reports/
│   │   │   ├── ReportBuilder.tsx
│   │   │   ├── ChartWidget.tsx
│   │   │   └── DataGrid.tsx
│   │   └── common/
│   │       ├── SearchBar.tsx
│   │       ├── FilterPanel.tsx
│   │       ├── Pagination.tsx
│   │       ├── DatePicker.tsx
│   │       └── ExportButton.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── validation.ts
│   │   ├── utils.ts
│   │   ├── constants.ts
│   │   └── logger.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCustomers.ts
│   │   │   ├── useDeals.ts
│   │   ├── useActivities.ts
│   │   ├── useTasks.ts
│   │   └── useReports.ts
│   ├── services/
│   │   ├── customerService.ts
│   │   ├── dealService.ts
│   │   ├── activityService.ts
│   │   ├── taskService.ts
│   │   ├── userService.ts
│   │   ├── teamService.ts
│   │   ├── reportService.ts
│   │   └── integrationService.ts
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── customerStore.ts
│   │   ├── dealStore.ts
│   │   ├── taskStore.ts
│   │   └── uiStore.ts
│   ├── types/
│   │   └── index.ts
│   └── middleware.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── scripts/
│   ├── seed.ts
│   └── setup.ts
└── docs/
    ├── architecture.md
    ├── api.md
    ├── deployment.md
    └── user-guide.md
```

### 配置文件更新

- **package.json**: 添加所有必要的依赖包
- **tsconfig.json**: 配置TypeScript编译选项
- **next.config.js**: 配置Next.js选项
- **tailwind.config.js**: 配置Tailwind CSS
- **.env.example**: 环境变量模板
- **prisma/schema.prisma**: 数据库模型定义

## 函数

### 新建API路由函数

#### 认证模块
- `POST /api/auth/login`: 用户登录，验证凭据并返回JWT令牌
- `POST /api/auth/register`: 新用户注册，创建账户和默认团队
- `POST /api/auth/refresh`: 刷新访问令牌
- `POST /api/auth/logout`: 用户登出，使令牌失效

#### 客户管理模块
- `GET /api/customers`: 获取客户列表，支持分页、筛选、排序
- `POST /api/customers`: 创建新客户
- `GET /api/customers/[id]`: 获取单个客户详情
- `PUT /api/customers/[id]`: 更新客户信息
- `DELETE /api/customers/[id]`: 删除客户（软删除）
- `GET /api/customers/[id]/contacts`: 获取客户联系人列表
- `POST /api/customers/[id]/contacts`: 添加联系人
- `PUT /api/customers/[id]/contacts/[contactId]`: 更新联系人
- `DELETE /api/customers/[id]/contacts/[contactId]`: 删除联系人

#### 销售管道模块
- `GET /api/deals`: 获取交易列表，支持管道筛选
- `POST /api/deals`: 创建新交易
- `GET /api/deals/[id]`: 获取交易详情
- `PUT /api/deals/[id]`: 更新交易信息
- `DELETE /api/deals/[id]`: 删除交易
- `PATCH /api/deals/[id]/stage`: 更新交易阶段
- `GET /api/pipelines`: 获取管道列表
- `POST /api/pipelines`: 创建管道
- `PUT /api/pipelines/[id]`: 更新管道配置
- `DELETE /api/pipelines/[id]`: 删除管道

#### 活动管理模块
- `GET /api/activities`: 获取活动列表
- `POST /api/activities`: 创建新活动
- `GET /api/activities/[id]`: 获取活动详情
- `PUT /api/activities/[id]`: 更新活动
- `DELETE /api/activities/[id]`: 删除活动
- `PATCH /api/activities/[id]/complete`: 标记活动完成

#### 任务管理模块
- `GET /api/tasks`: 获取任务列表
- `POST /api/tasks`: 创建新任务
- `GET /api/tasks/[id]`: 获取任务详情
- `PUT /api/tasks/[id]`: 更新任务
- `DELETE /api/tasks/[id]`: 删除任务
- `PATCH /api/tasks/[id]/status`: 更新任务状态
- `PATCH /api/tasks/[id]/assign`: 重新分配任务

#### 团队管理模块
- `GET /api/teams`: 获取团队列表
- `POST /api/teams`: 创建新团队
- `GET /api/teams/[id]`: 获取团队详情
- `PUT /api/teams/[id]`: 更新团队信息
- `DELETE /api/teams/[id]`: 删除团队
- `GET /api/teams/[id]/members`: 获取团队成员
- `POST /api/teams/[id]/members`: 添加成员
- `DELETE /api/teams/[id]/members/[userId]`: 移除成员

#### 用户管理模块
- `GET /api/users`: 获取用户列表
- `GET /api/users/[id]`: 获取用户详情
- `PUT /api/users/[id]`: 更新用户信息
- `DELETE /api/users/[id]`: 停用用户
- `GET /api/users/me`: 获取当前用户信息
- `PUT /api/users/me`: 更新当前用户资料

#### 报表模块
- `GET /api/reports`: 获取报表列表
- `POST /api/reports`: 创建自定义报表
- `GET /api/reports/[id]`: 获取报表详情
- `PUT /api/reports/[id]`: 更新报表配置
- `DELETE /api/reports/[id]`: 删除报表
- `POST /api/reports/generate`: 生成报表数据
- `GET /api/reports/sales-summary`: 销售汇总报表
- `GET /api/reports/pipeline`: 管道分析报表
- `GET /api/reports/team-performance`: 团队绩效报表

#### 集成模块
- `GET /api/integrations`: 获取集成列表
- `POST /api/integrations`: 配置新集成
- `GET /api/integrations/[id]`: 获取集成详情
- `PUT /api/integrations/[id]`: 更新集成配置
- `DELETE /api/integrations/[id]`: 移除集成
- `POST /api/integrations/[id]/sync`: 触发同步
- `POST /api/integrations/webhook`: 处理webhook回调

#### 通知模块
- `GET /api/notifications`: 获取通知列表
- `PUT /api/notifications/read`: 标记通知已读
- `PUT /api/notifications/read-all`: 标记所有通知已读
- `DELETE /api/notifications/[id]`: 删除通知

### 新建服务层函数

#### CustomerService
- `listCustomers(filters, pagination)`: 获取客户列表
- `getCustomerById(id)`: 获取客户详情
- `createCustomer(data)`: 创建客户
- `updateCustomer(id, data)`: 更新客户
- `deleteCustomer(id)`: 删除客户
- `searchCustomers(query)`: 搜索客户
- `getCustomerActivities(id)`: 获取客户相关活动
- `getCustomerDeals(id)`: 获取客户相关交易

#### DealService
- `listDeals(filters, pagination)`: 获取交易列表
- `getDealById(id)`: 获取交易详情
- `createDeal(data)`: 创建交易
- `updateDeal(id, data)`: 更新交易
- `updateDealStage(id, stageId)`: 更新交易阶段
- `deleteDeal(id)`: 删除交易
- `getPipelineDeals(pipelineId)`: 获取管道内交易
- `calculateDealForecast(deals)`: 计算销售预测

#### ActivityService
- `listActivities(filters, pagination)`: 获取活动列表
- `getActivityById(id)`: 获取活动详情
- `createActivity(data)`: 创建活动
- `updateActivity(id, data)`: 更新活动
- `completeActivity(id)`: 完成活动
- `deleteActivity(id)`: 删除活动
- `getUpcomingActivities(userId)`: 获取即将进行的活动
- `getActivityStats(userId, dateRange)`: 获取活动统计

#### TaskService
- `listTasks(filters, pagination)`: 获取任务列表
- `getTaskById(id)`: 获取任务详情
- `createTask(data)`: 创建任务
- `updateTask(id, data)`: 更新任务
- `updateTaskStatus(id, status)`: 更新任务状态
- `assignTask(id, assigneeId)`: 分配任务
- `deleteTask(id)`: 删除任务
- `getMyTasks(userId)`: 获取我的任务
- `getOverdueTasks(userId)`: 获取逾期任务

#### UserService
- `listUsers(filters)`: 获取用户列表
- `getUserById(id)`: 获取用户详情
- `createUser(data)`: 创建用户
- `updateUser(id, data)`: 更新用户
- `deactivateUser(id)`: 停用用户
- `getUserByEmail(email)`: 通过邮箱查找用户
- `updateUserRole(id, role)`: 更新用户角色

#### TeamService
- `listTeams()`: 获取团队列表
- `getTeamById(id)`: 获取团队详情
- `createTeam(data)`: 创建团队
- `updateTeam(id, data)`: 更新团队
- `deleteTeam(id)`: 删除团队
- `addTeamMember(teamId, userId)`: 添加成员
- `removeTeamMember(teamId, userId)`: 移除成员
- `getTeamMembers(teamId)`: 获取团队成员

#### ReportService
- `listReports(teamId)`: 获取报表列表
- `getReportById(id)`: 获取报表详情
- `createReport(data)`: 创建报表
- `updateReport(id, data)`: 更新报表
- `deleteReport(id)`: 删除报表
- `generateReport(reportId, config)`: 生成报表数据
- `exportReport(reportId, format)`: 导出报表
- `getSalesSummary(dateRange, teamId)`: 销售汇总
- `getPipelineAnalysis(pipelineId)`: 管道分析
- `getTeamPerformance(dateRange, teamId)`: 团队绩效

#### IntegrationService
- `listIntegrations(teamId)`: 获取集成列表
- `getIntegrationById(id)`: 获取集成详情
- `createIntegration(data)`: 创建集成
- `updateIntegration(id, data)`: 更新集成
- `deleteIntegration(id)`: 删除集成
- `syncIntegration(id)`: 触发同步
- `handleWebhook(type, payload)`: 处理webhook
- `getIntegrationStatus(id)`: 获取集成状态

### 新建工具函数

#### lib/auth.ts
- `hashPassword(password)`: 密码加密
- `verifyPassword(password, hash)`: 密码验证
- `generateToken(payload)`: 生成JWT令牌
- `verifyToken(token)`: 验证JWT令牌
- `extractTokenFromHeader(header)`: 从请求头提取令牌

#### lib/utils.ts
- `formatDate(date, format)`: 格式化日期
- `formatCurrency(amount, currency)`: 格式化货币
- `formatPhoneNumber(phone)`: 格式化电话号码
- `generateId()`: 生成唯一ID
- `paginate(data, page, limit)`: 分页处理
- `sortBy(array, key, order)`: 数组排序
- `groupBy(array, key)`: 数组分组

#### lib/validation.ts
- `validateEmail(email)`: 邮箱验证
- `validatePhone(phone)`: 电话验证
- `validatePassword(password)`: 密码强度验证
- `validateCustomer(data)`: 客户数据验证
- `validateDeal(data)`: 交易数据验证
- `validateTask(data)`: 任务数据验证

## 类

### 新建React组件类

#### UI组件

**Button.tsx**
- 属性: variant (primary/secondary/outline), size (sm/md/lg), disabled, loading, children
- 方法: render() - 渲染按钮元素

**Input.tsx**
- 属性: type, label, error, placeholder, value, onChange, required
- 方法: render() - 渲染输入框

**Select.tsx**
- 属性: options, value, onChange, label, placeholder, multiple
- 方法: render() - 渲染下拉选择框

**Modal.tsx**
- 属性: isOpen, title, onClose, children, size
- 方法: render() - 渲染模态框, handleOverlayClick() - 点击遮罩关闭

**Table.tsx**
- 属性: columns, data, pagination, onSort, onPageChange
- 方法: render() - 渲染表格, handleSort() - 处理排序

**Card.tsx**
- 属性: title, children, className, padding
- 方法: render() - 渲染卡片

**Badge.tsx**
- 属性: variant (success/warning/error/info), children
- 方法: render() - 渲染标签

**Avatar.tsx**
- 属性: src, alt, size, name (用于生成首字母)
- 方法: render() - 渲染头像

**Dropdown.tsx**
- 属性: trigger, items, onSelect
- 方法: render() - 渲染下拉菜单, handleItemClick() - 处理选项点击

**Tabs.tsx**
- 属性: tabs, activeTab, onChange
- 方法: render() - 渲染标签页

**Toast.tsx**
- 属性: message, type, duration, onClose
- 方法: render() - 渲染提示, handleClose() - 关闭提示

**Loading.tsx**
- 属性: size, text
- 方法: render() - 加载动画

**EmptyState.tsx**
- 属性: title, description, actionLabel, onAction
- 方法: render() - 渲染空状态

#### 布局组件

**Sidebar.tsx**
- 属性: collapsed, onCollapse
- 方法: render() - 渲染侧边栏, handleNavigation() - 处理导航

**Header.tsx**
- 属性: user, notifications, onMenuClick
- 方法: render() - 渲染头部, handleSearch() - 处理搜索

**Layout.tsx**
- 属性: children
- 方法: render() - 渲染布局, handleSidebarToggle() - 切换侧边栏

#### 功能组件

**CustomerList.tsx**
- 属性: customers, onEdit, onDelete, onView
- 方法: render() - 渲染客户列表, handleFilter() - 处理筛选

**CustomerForm.tsx**
- 属性: initialData, onSubmit, onCancel
- 方法: render() - 渲染客户表单, handleSubmit() - 提交表单

**CustomerDetail.tsx**
- 属性: customer, onEdit, onBack
- 方法: render() - 渲染客户详情, handleTabChange() - 切换标签

**PipelineBoard.tsx**
- 属性: deals, stages, onDragEnd, onDealClick
- 方法: render() - 渲染看板, handleDragStart() - 开始拖拽, handleDrop() - 放置

**DealForm.tsx**
- 属性: initialData, pipelines, onSubmit, onCancel
- 方法: render() - 渲染交易表单, handleSubmit() - 提交表单

**TaskBoard.tsx**
- 属性: tasks, columns, onDragEnd, onTaskClick
- 方法: render() - 渲染任务看板

**TaskForm.tsx**
- 属性: initialData, users, onSubmit, onCancel
- 方法: render() - 渲染任务表单

**ActivityTimeline.tsx**
- 属性: activities, onEdit, onDelete
- 方法: render() - 渲染活动时间线

**ReportBuilder.tsx**
- 属性: onGenerate, onExport
- 方法: render() - 渲染报表构建器, handleConfigChange() - 配置变更

**SalesChart.tsx**
- 属性: data, type (line/bar/pie), onPeriodChange
- 方法: render() - 渲染销售图表

### 新建Store类

**AuthStore**
- 状态: user, token, isAuthenticated, isLoading
- 方法: login(), logout(), updateUser(), setToken()

**CustomerStore**
- 状态: customers, selectedCustomer, filters, pagination
- 方法: fetchCustomers(), selectCustomer(), setFilters(), createCustomer(), updateCustomer(), deleteCustomer()

**DealStore**
- 状态: deals, pipelines, selectedDeal, filters
- 方法: fetchDeals(), selectDeal(), setFilters(), createDeal(), updateDeal(), moveDeal(), deleteDeal()

**TaskStore**
- 状态: tasks, filters, selectedTask
- 方法: fetchTasks(), selectTask(), setFilters(), createTask(), updateTask(), deleteTask()

**UIStore**
- 状态: sidebarCollapsed, theme, notifications, toasts
- 方法: toggleSidebar(), setTheme(), addNotification(), removeToast()

## 依赖关系

### 核心依赖包

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@prisma/client": "^5.7.0",
    "next-auth": "^4.24.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "zod": "^3.22.0",
    "zustand": "^4.4.0",
    "axios": "^1.6.0",
    "date-fns": "^2.30.0",
    "recharts": "^2.10.0",
    "react-hook-form": "^7.49.0",
    "@hookform/resolvers": "^3.3.0",
    "lucide-react": "^0.294.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.1.0",
    "nodemailer": "^6.9.0",
    "node-cron": "^3.0.0",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "typescript": "^5.3.0",
    "prisma": "^5.7.0",
    "tailwindcss": "^3.3.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.55.0",
    "eslint-config-next": "^14.0.0",
    "@testing-library/react": "^14.1.0",
    "@testing-library/jest-dom": "^6.1.0",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0"
  }
}
```

### 数据库依赖

- **PostgreSQL 15+**: 主数据库
- **Prisma 5.7+**: ORM框架

### 外部服务集成

- **SendGrid/Mailgun**: 邮件发送服务
- **Twilio**: 短信服务
- **Slack**: 团队协作集成
- **Zapier**: 自动化工作流

## 测试

### 测试文件要求

#### 单元测试 (tests/unit/)

**auth.test.ts**
- 测试密码加密函数
- 测试JWT令牌生成和验证
- 测试用户认证流程

**validation.test.ts**
- 测试邮箱格式验证
- 测试密码强度验证
- 测试各实体数据验证

**utils.test.ts**
- 测试日期格式化函数
- 测试货币格式化函数
- 测试分页和排序函数

**customerService.test.ts**
- 测试客户创建
- 测试客户查询
- 测试客户更新和删除

**dealService.test.ts**
- 测试交易创建
- 测试交易阶段更新
- 测试管道分析计算

**taskService.test.ts**
- 测试任务创建和分配
- 测试任务状态更新
- 测试任务过期检测

#### 集成测试 (tests/integration/)

**api/customers.test.ts**
- 测试客户API端点
- 测试认证中间件
- 测试权限控制

**api/deals.test.ts**
- 测试交易API端点
- 测试管道操作
- 测试数据关联

**api/auth.test.ts**
- 测试登录注册流程
- 测试令牌刷新
- 测试会话管理

**database.test.ts**
- 测试数据库连接
- 测试事务操作
- 测试迁移脚本

#### E2E测试 (tests/e2e/)

**login.spec.ts**
- 测试用户登录流程
- 测试登录失败处理
- 测试会话保持

**customer-management.spec.ts**
- 测试客户列表查看
- 测试客户创建流程
- 测试客户编辑和删除

**deal-pipeline.spec.ts**
- 测试管道看板操作
- 测试交易拖拽
- 测试阶段转换

**task-management.spec.ts**
- 测试任务看板
- 测试任务创建
- 测试任务完成流程

### 测试配置

**jest.config.js**
```javascript
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  testMatch: ['**/*.test.(ts|tsx)'],
  collectCoverageFrom: [
    'src/**/*.(ts|tsx)',
    '!src/**/*.d.ts'
  ]
}
```

**tests/setup.ts**
```typescript
import '@testing-library/jest-dom'
import { jest } from '@jest/globals'

// 全局测试设置
beforeAll(() => {
  jest.setTimeout(30000)
})

afterEach(() => {
  jest.clearAllMocks()
})
```

### 测试验证策略

1. **代码覆盖率要求**: 核心业务逻辑80%以上
2. **关键路径测试**: 所有API端点必须有对应的测试
3. **用户流程测试**: 核心用户场景的E2E测试覆盖
4. **持续集成**: 每次提交自动运行测试
5. **测试数据管理**: 使用工厂模式生成测试数据

## 实施顺序

1. **项目初始化**
   - 初始化Next.js项目
   - 配置TypeScript
   - 设置Tailwind CSS
   - 配置ESLint和Prettier
   - 初始化Git仓库

2. **数据库设计**
   - 设计Prisma Schema
   - 创建数据库迁移
   - 种子数据初始化
   - 数据库连接测试

3. **认证系统**
   - 实现用户注册和登录
   - JWT令牌管理
   - 密码加密处理
   - 会话管理
   - 权限中间件

4. **核心数据模型API**
   - 客户管理API
   - 联系人管理API
   - 交易管理API
   - 活动管理API
   - 任务管理API

5. **前端基础组件**
   - UI组件库开发
   - 布局组件开发
   - 通用功能组件
   - 响应式设计适配

6. **前端页面开发**
   - 登录页面
   - 仪表板页面
   - 客户管理页面
   - 销售管道页面
   - 任务管理页面
   - 报表页面
   - 设置页面

7. **高级功能**
   - 多团队管理
   - 权限控制系统
   - 报表分析系统
   - 通知系统
   - 搜索和筛选

8. **集成功能**
   - 邮件集成
   - 日历集成
   - Webhook支持
   - 第三方API集成

9. **测试和质量保证**
   - 单元测试编写
   - 集成测试编写
   - E2E测试编写
   - 性能优化
   - 安全审计

10. **部署和运维**
    - Docker容器化
    - CI/CD流水线
    - 云部署配置
    - 监控和日志
    - 备份策略
