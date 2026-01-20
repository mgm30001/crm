// 分页默认值
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
}

// 客户状态
export const CUSTOMER_STATUS = {
  LEAD: 'LEAD',
  PROSPECT: 'PROSPECT',
  QUALIFIED: 'QUALIFIED',
  CUSTOMER: 'CUSTOMER',
  INACTIVE: 'INACTIVE',
} as const

export const CUSTOMER_STATUS_LABELS: Record<string, string> = {
  LEAD: '潜在客户',
  PROSPECT: '意向客户',
  QUALIFIED: '合格客户',
  CUSTOMER: '正式客户',
  INACTIVE: '非活跃客户',
}

// 客户类型
export const CUSTOMER_TYPE = {
  INDIVIDUAL: 'INDIVIDUAL',
  COMPANY: 'COMPANY',
} as const

export const CUSTOMER_TYPE_LABELS: Record<string, string> = {
  INDIVIDUAL: '个人',
  COMPANY: '公司',
}

// 装修类型
export const DECORATION_TYPE = {
  FULL_RENOVATION: 'FULL_RENOVATION',
  PARTIAL_RENOVATION: 'PARTIAL_RENOVATION',
  SOFT_DECORATION: 'SOFT_DECORATION',
  HARD_DECORATION: 'HARD_DECORATION',
  DESIGN_ONLY: 'DESIGN_ONLY',
  COMMERCIAL: 'COMMERCIAL',
  OFFICE: 'OFFICE',
  RETAIL: 'RETAIL',
  RENOVATION_REPAIR: 'RENOVATION_REPAIR',
} as const

export const DECORATION_TYPE_LABELS: Record<string, string> = {
  FULL_RENOVATION: '全屋装修',
  PARTIAL_RENOVATION: '局部装修',
  SOFT_DECORATION: '软装设计',
  HARD_DECORATION: '硬装施工',
  DESIGN_ONLY: '纯设计',
  COMMERCIAL: '商业装修',
  OFFICE: '办公室装修',
  RETAIL: '门店装修',
  RENOVATION_REPAIR: '翻新维修',
}

// 房产类型
export const PROPERTY_TYPE = {
  APARTMENT: 'APARTMENT',
  VILLA: 'VILLA',
  TOWNHOUSE: 'TOWNHOUSE',
  OFFICE_BUILDING: 'OFFICE_BUILDING',
  SHOP: 'SHOP',
  RESTAURANT: 'RESTAURANT',
  HOTEL: 'HOTEL',
  OTHER: 'OTHER',
} as const

export const PROPERTY_TYPE_LABELS: Record<string, string> = {
  APARTMENT: '公寓',
  VILLA: '别墅',
  TOWNHOUSE: '联排别墅',
  OFFICE_BUILDING: '写字楼',
  SHOP: '商铺',
  RESTAURANT: '餐饮店铺',
  HOTEL: '酒店',
  OTHER: '其他',
}

// 预算范围
export const BUDGET_RANGE = {
  BELOW_50K: 'BELOW_50K',
  RANGE_50K_100K: '50K_100K',
  RANGE_100K_200K: '100K_200K',
  RANGE_200K_500K: '200K_500K',
  RANGE_500K_1M: '500K_1M',
  ABOVE_1M: 'ABOVE_1M',
} as const

export const BUDGET_RANGE_LABELS: Record<string, string> = {
  BELOW_50K: '5万以下',
  RANGE_50K_100K: '5-10万',
  RANGE_100K_200K: '10-20万',
  RANGE_200K_500K: '20-50万',
  RANGE_500K_1M: '50-100万',
  ABOVE_1M: '100万以上',
}

// 项目状态
export const PROJECT_STATUS = {
  PLANNING: 'PLANNING',
  IN_PROGRESS: 'IN_PROGRESS',
  ON_HOLD: 'ON_HOLD',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const

export const PROJECT_STATUS_LABELS: Record<string, string> = {
  PLANNING: '规划中',
  IN_PROGRESS: '进行中',
  ON_HOLD: '暂停',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
}

// 项目阶段
export const PROJECT_STAGE = {
  MEASUREMENT: 'MEASUREMENT',
  DESIGN: 'DESIGN',
  QUOTATION: 'QUOTATION',
  CONTRACT: 'CONTRACT',
  DEMOLITION: 'DEMOLITION',
  WATER_ELECTRIC: 'WATER_ELECTRIC',
  TILING: 'TILING',
  CARPENTRY: 'CARPENTRY',
  PAINTING: 'PAINTING',
  INSTALLATION: 'INSTALLATION',
  ACCEPTANCE: 'ACCEPTANCE',
  COMPLETED: 'COMPLETED',
} as const

export const PROJECT_STAGE_LABELS: Record<string, string> = {
  MEASUREMENT: '上门量房',
  DESIGN: '设计方案',
  QUOTATION: '报价确认',
  CONTRACT: '签订合同',
  DEMOLITION: '拆改施工',
  WATER_ELECTRIC: '水电施工',
  TILING: '瓦工施工',
  CARPENTRY: '木工施工',
  PAINTING: '油漆施工',
  INSTALLATION: '安装阶段',
  ACCEPTANCE: '竣工验收',
  COMPLETED: '项目完成',
}

// 任务优先级
export const TASK_PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const

export const TASK_PRIORITY_LABELS: Record<string, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
  URGENT: '紧急',
}

export const TASK_PRIORITY_COLORS: Record<string, string> = {
  LOW: 'gray',
  MEDIUM: 'blue',
  HIGH: 'orange',
  URGENT: 'red',
}

// 任务状态
export const TASK_STATUS = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  REVIEW: 'REVIEW',
  DONE: 'DONE',
  BLOCKED: 'BLOCKED',
} as const

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: '待办',
  IN_PROGRESS: '进行中',
  REVIEW: '审核中',
  DONE: '已完成',
  BLOCKED: '已阻止',
}

// 活动类型
export const ACTIVITY_TYPE = {
  CALL: 'CALL',
  EMAIL: 'EMAIL',
  MEETING: 'MEETING',
  TASK: 'TASK',
  NOTE: 'NOTE',
  DEMO: 'DEMO',
  PROPOSAL: 'PROPOSAL',
} as const

export const ACTIVITY_TYPE_LABELS: Record<string, string> = {
  CALL: '电话',
  EMAIL: '邮件',
  MEETING: '会议',
  TASK: '任务',
  NOTE: '备注',
  DEMO: '演示',
  PROPOSAL: '提案',
}

// 用户角色
export const USER_ROLE = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  SALES: 'SALES',
  VIEWER: 'VIEWER',
} as const

export const USER_ROLE_LABELS: Record<string, string> = {
  ADMIN: '管理员',
  MANAGER: '经理',
  SALES: '销售',
  VIEWER: '查看者',
}

// 文件上传配置
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'],
  UPLOAD_DIR: './public/uploads',
}

// 日期格式
export const DATE_FORMAT = {
  DISPLAY: 'yyyy年MM月dd日',
  DISPLAY_WITH_TIME: 'yyyy年MM月dd日 HH:mm',
  API: 'yyyy-MM-dd',
  API_WITH_TIME: 'yyyy-MM-dd HH:mm:ss',
  TIME: 'HH:mm',
}

// 货币配置
export const CURRENCY = {
  CODE: 'CNY',
  SYMBOL: '¥',
  LOCALE: 'zh-CN',
}
