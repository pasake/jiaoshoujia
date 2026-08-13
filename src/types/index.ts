export type PermissionCode =
  | 'dashboard:read'
  | 'user:read'
  | 'user:create'
  | 'user:edit'
  | 'user:delete'
  | 'user:status'
  | 'users:read'
  | 'users:create'
  | 'users:edit'
  | 'users:delete'
  | 'role:read'
  | 'role:create'
  | 'role:edit'
  | 'role:delete'
  | 'roles:read'
  | 'roles:create'
  | 'roles:edit'
  | 'roles:delete'
  | 'permission:read'
  | 'permissions:read'
  | 'analytics:read'
  | 'audit:read'
  | 'audit:export'
  | 'audit:delete'
  | 'form:submit'
  | 'settings:read'
  | 'settings:edit'
  | 'settings:write';

export interface Permission {
  id: string;
  code: PermissionCode | string;
  name: string;
  module: string;
  description: string;
}

export interface Role {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem?: boolean; // Cannot be deleted
  permissions: string[];
  userCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type UserStatus = 'active' | 'disabled' | 'locked';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  roleId: string;
  roleName: string;
  roleCode: string;
  status: UserStatus;
  department: string;
  lastLoginAt: string;
  createdAt: string;
}

export interface UserFormData {
  username: string;
  name: string;
  email: string;
  phone: string;
  roleId: string;
  status: UserStatus;
  department: string;
  password?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  module: string;
  method: string;
  ip: string;
  location: string;
  status: 'success' | 'failed' | 'warning';
  details: string;
  durationMs: number;
  timestamp: string;
}

export interface SystemSettings {
  siteName: string;
  language: string;
  theme: string;
  mfaRequired: boolean;
  sessionTimeout: number;
  maxPasswordAgeDays: number;
  apiRateLimit: number;
  auditLoggingEnabled: boolean;
  maintenanceMode: boolean;
}

export interface AnalyticsSummary {
  totalUsers: number;
  userGrowth: number;
  activeToday: number;
  activeGrowth: number;
  systemRequests: number;
  requestGrowth: number;
  securityIncidents: number;
  incidentChange: number;
  trafficTrend: Array<{
    time: string;
    pv: number;
    uv: number;
    apiCalls: number;
  }>;
  roleDistribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  monthlyAuditCounts: Array<{
    month: string;
    success: number;
    failed: number;
  }>;
  resourceUsage: Array<{
    subject: string;
    A: number;
    fullMark: number;
  }>;
}

export interface TabItem {
  id: string;
  title: string;
  path: string;
  closable: boolean;
}
