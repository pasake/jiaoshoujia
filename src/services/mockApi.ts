import {
  User,
  Role,
  Permission,
  AuditLog,
  AnalyticsSummary,
  UserFormData,
  PermissionCode,
  SystemSettings,
} from '../types';
import { sleep } from '../lib/utils';

// Default initial permissions
export const INITIAL_PERMISSIONS: Permission[] = [
  { id: 'p1', code: 'dashboard:read', name: '查看仪表盘', module: '控制台', description: '允许访问首页仪表盘与数据概览' },
  { id: 'p2', code: 'user:read', name: '查看用户', module: '用户管理', description: '允许查看用户列表和用户详情信息' },
  { id: 'p3', code: 'user:create', name: '创建用户', module: '用户管理', description: '允许新增系统用户' },
  { id: 'p4', code: 'user:edit', name: '编辑用户', module: '用户管理', description: '允许修改现有用户信息' },
  { id: 'p5', code: 'user:delete', name: '删除用户', module: '用户管理', description: '允许删除用户账号' },
  { id: 'p6', code: 'user:status', name: '账号冻结/解冻', module: '用户管理', description: '允许更改用户激活与冻结状态' },
  { id: 'p7', code: 'role:read', name: '查看角色', module: '权限管理', description: '允许查看RBAC角色配置与列表' },
  { id: 'p8', code: 'role:create', name: '创建角色', module: '权限管理', description: '允许新建RBAC角色与分配自定义权限' },
  { id: 'p9', code: 'role:edit', name: '编辑角色', module: '权限管理', description: '允许调整角色的权限矩阵' },
  { id: 'p10', code: 'role:delete', name: '删除角色', module: '权限管理', description: '允许移除自定义角色' },
  { id: 'p11', code: 'permission:read', name: '查看权限矩阵', module: '权限管理', description: '允许查看系统全局权限码字典' },
  { id: 'p12', code: 'analytics:read', name: '图表报表分析', module: '数据分析', description: '允许查看高级统计报表与柱状/折线/饼图' },
  { id: 'p13', code: 'audit:read', name: '查看审计日志', module: '安全审计', description: '允许查看系统安全日志与操作轨迹' },
  { id: 'p14', code: 'audit:export', name: '导出审计日志', module: '安全审计', description: '允许导出日志为CSV报表' },
  { id: 'p15', code: 'form:submit', name: '表单提交与验证', module: '功能示例', description: '允许体验高阶表单校验与提交功能' },
  { id: 'p16', code: 'settings:read', name: '查看系统设置', module: '系统设置', description: '允许查看基础安全参数与环境配置' },
  { id: 'p17', code: 'settings:edit', name: '修改系统设置', module: '系统设置', description: '允许配置系统参数与访问限制' },
];

export const ALL_PERMISSION_CODES: PermissionCode[] = INITIAL_PERMISSIONS.map((p) => p.code as PermissionCode);

export const INITIAL_ROLES: Role[] = [
  {
    id: 'r_admin',
    code: 'admin',
    name: '超级管理员',
    description: '拥有系统所有功能与数据的最高控制权限',
    isSystem: true,
    permissions: [...ALL_PERMISSION_CODES],
    userCount: 2,
    createdAt: '2026-01-01 08:00:00',
    updatedAt: '2026-08-10 10:30:00',
  },
  {
    id: 'r_ops',
    code: 'ops',
    name: '运营管理员',
    description: '负责系统日常运营、用户状态管理与日志查看',
    isSystem: false,
    permissions: [
      'dashboard:read',
      'user:read',
      'user:status',
      'analytics:read',
      'audit:read',
      'audit:export',
      'form:submit',
      'settings:read',
    ],
    userCount: 3,
    createdAt: '2026-02-15 11:20:00',
    updatedAt: '2026-08-01 14:10:00',
  },
  {
    id: 'r_editor',
    code: 'editor',
    name: '内容编辑员',
    description: '具有基础面板查看与表单提交体验权限',
    isSystem: false,
    permissions: ['dashboard:read', 'user:read', 'analytics:read', 'form:submit'],
    userCount: 4,
    createdAt: '2026-03-01 09:15:00',
    updatedAt: '2026-07-20 16:45:00',
  },
  {
    id: 'r_guest',
    code: 'guest',
    name: '访客受限角色',
    description: '仅允许查看控制台与可视化图表，无任何写入/管理权限',
    isSystem: false,
    permissions: ['dashboard:read', 'analytics:read'],
    userCount: 1,
    createdAt: '2026-04-10 15:00:00',
    updatedAt: '2026-04-10 15:00:00',
  },
];

export const INITIAL_USERS: User[] = [
  {
    id: 'u_1',
    username: 'admin',
    name: '张立华 (超级管理员)',
    email: 'admin@system.com',
    phone: '13800138000',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    roleId: 'r_admin',
    roleName: '超级管理员',
    roleCode: 'admin',
    status: 'active',
    department: '技术研发部',
    lastLoginAt: '2026-08-13 09:05:12',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'u_2',
    username: 'ops_manager',
    name: '李雅静 (运营主管)',
    email: 'yijing.li@system.com',
    phone: '13911223344',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    roleId: 'r_ops',
    roleName: '运营管理员',
    roleCode: 'ops',
    status: 'active',
    department: '用户运营部',
    lastLoginAt: '2026-08-12 18:30:22',
    createdAt: '2026-02-16 10:15:00',
  },
  {
    id: 'u_3',
    username: 'editor_wang',
    name: '王小伟 (高级编辑)',
    email: 'xiaowei.wang@system.com',
    phone: '13788990011',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    roleId: 'r_editor',
    roleName: '内容编辑员',
    roleCode: 'editor',
    status: 'active',
    department: '内容创新中心',
    lastLoginAt: '2026-08-11 14:20:00',
    createdAt: '2026-03-02 11:00:00',
  },
  {
    id: 'u_4',
    username: 'guest_user',
    name: '陈体验 (演示访客)',
    email: 'visitor@system.com',
    phone: '13655443322',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    roleId: 'r_guest',
    roleName: '访客受限角色',
    roleCode: 'guest',
    status: 'active',
    department: '外部合作伙伴',
    lastLoginAt: '2026-08-13 01:10:05',
    createdAt: '2026-04-12 09:30:00',
  },
  {
    id: 'u_5',
    username: 'frozen_dev',
    name: '赵强 (已冻结研发)',
    email: 'qiang.zhao@system.com',
    phone: '13566778899',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150',
    roleId: 'r_admin',
    roleName: '超级管理员',
    roleCode: 'admin',
    status: 'disabled',
    department: '安全测试组',
    lastLoginAt: '2026-07-01 10:00:00',
    createdAt: '2026-01-10 14:00:00',
  },
  {
    id: 'u_6',
    username: 'ops_chen',
    name: '陈思宇 (运营专员)',
    email: 'siyu.chen@system.com',
    phone: '13344556677',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    roleId: 'r_ops',
    roleName: '运营管理员',
    roleCode: 'ops',
    status: 'active',
    department: '用户运营部',
    lastLoginAt: '2026-08-10 16:22:10',
    createdAt: '2026-05-01 09:00:00',
  },
  {
    id: 'u_7',
    username: 'editor_zhou',
    name: '周洁 (文案专员)',
    email: 'jie.zhou@system.com',
    phone: '13122334455',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150',
    roleId: 'r_editor',
    roleName: '内容编辑员',
    roleCode: 'editor',
    status: 'active',
    department: '内容创新中心',
    lastLoginAt: '2026-08-09 11:15:33',
    createdAt: '2026-06-15 13:20:00',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_1',
    userId: 'u_1',
    username: 'admin',
    action: '登录系统',
    module: '认证中心',
    method: 'POST /api/auth/login',
    ip: '192.168.1.101',
    location: '上海市 浦东新区',
    status: 'success',
    details: '通过密码验证成功登录，分配JWT凭证',
    durationMs: 42,
    timestamp: '2026-08-13 09:05:12',
  },
  {
    id: 'log_2',
    userId: 'u_1',
    username: 'admin',
    action: '更新角色权限矩阵',
    module: 'RBAC权限',
    method: 'PUT /api/roles/r_ops',
    ip: '192.168.1.101',
    location: '上海市 浦东新区',
    status: 'success',
    details: '赋予角色 [运营管理员] 权限代码 [audit:export]',
    durationMs: 18,
    timestamp: '2026-08-13 08:42:00',
  },
  {
    id: 'log_3',
    userId: 'u_2',
    username: 'ops_manager',
    action: '修改用户账号状态',
    module: '用户管理',
    method: 'PATCH /api/users/u_5/status',
    ip: '114.242.25.18',
    location: '北京市 朝阳区',
    status: 'warning',
    details: '将账号 frozen_dev 状态调整为 [冻结]',
    durationMs: 25,
    timestamp: '2026-08-12 18:35:10',
  },
  {
    id: 'log_4',
    userId: 'u_3',
    username: 'editor_wang',
    action: '提交复杂表单测试',
    module: '表单示例',
    method: 'POST /api/forms/demo',
    ip: '121.33.19.88',
    location: '广东省 广州市',
    status: 'success',
    details: '表单验证通过，包含规则与文件预检',
    durationMs: 85,
    timestamp: '2026-08-11 14:22:15',
  },
  {
    id: 'log_5',
    userId: 'u_4',
    username: 'guest_user',
    action: '尝试越权访问接口',
    module: '安全拦截',
    method: 'DELETE /api/users/u_2',
    ip: '222.90.11.45',
    location: '陕西省 西安市',
    status: 'failed',
    details: '触发403 Forbidden，缺少权限代码 [user:delete]',
    durationMs: 3,
    timestamp: '2026-08-11 10:05:00',
  },
];

// Helper to interact with LocalStorage
const STORAGE_KEYS = {
  USERS: 'rbac_demo_users_v1',
  ROLES: 'rbac_demo_roles_v1',
  LOGS: 'rbac_demo_logs_v1',
  SETTINGS: 'rbac_demo_settings_v1',
};

function getStoredData<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStoredData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage write error', e);
  }
}

// Ensure initial local storage seeding
if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
  setStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
}
if (!localStorage.getItem(STORAGE_KEYS.ROLES)) {
  setStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);
}
if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
  setStoredData(STORAGE_KEYS.LOGS, INITIAL_AUDIT_LOGS);
}

// Local Storage API Services with latency simulation
export const mockApi = {
  // Users API
  async getUsers(params?: { search?: string; roleId?: string; status?: string }): Promise<User[]> {
    await sleep(250);
    let users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);

    if (params) {
      if (params.search) {
        const q = params.search.toLowerCase();
        users = users.filter(
          (u) =>
            u.username.toLowerCase().includes(q) ||
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone.includes(q)
        );
      }
      if (params.roleId && params.roleId !== 'all') {
        users = users.filter((u) => u.roleId === params.roleId);
      }
      if (params.status && params.status !== 'all') {
        users = users.filter((u) => u.status === params.status);
      }
    }
    return users;
  },

  async createUser(data: UserFormData, operatorName = 'admin'): Promise<User> {
    await sleep(400);
    const users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    const roles: Role[] = getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);

    // Validate duplicate username
    if (users.some((u) => u.username.toLowerCase() === data.username.toLowerCase())) {
      throw new Error(`用户名 "${data.username}" 已存在，请更换！`);
    }

    const assignedRole = roles.find((r) => r.id === data.roleId) || roles[0];

    const newUser: User = {
      id: `u_${Date.now()}`,
      username: data.username,
      name: data.name,
      email: data.email,
      phone: data.phone,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + (Date.now() % 100000)}?w=150`,
      roleId: assignedRole.id,
      roleName: assignedRole.name,
      roleCode: assignedRole.code,
      status: data.status,
      department: data.department || '综合事务部',
      lastLoginAt: '-',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    const updatedUsers = [newUser, ...users];
    setStoredData(STORAGE_KEYS.USERS, updatedUsers);

    // Update role count
    this.recalculateRoleUserCounts(updatedUsers);

    // Log action
    this.addAuditLog({
      username: operatorName,
      action: '创建新用户',
      module: '用户管理',
      method: 'POST /api/users',
      status: 'success',
      details: `成功创建用户 [${newUser.username}] (${newUser.name})，分配角色 [${newUser.roleName}]`,
    });

    return newUser;
  },

  async updateUser(id: string, data: Partial<UserFormData>, operatorName = 'admin'): Promise<User> {
    await sleep(350);
    const users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    const roles: Role[] = getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);

    const index = users.findIndex((u) => u.id === id);
    if (index === -1) throw new Error('目标用户不存在');

    const currentUser = users[index];

    let roleName = currentUser.roleName;
    let roleCode = currentUser.roleCode;
    let roleId = currentUser.roleId;

    if (data.roleId && data.roleId !== currentUser.roleId) {
      const newRole = roles.find((r) => r.id === data.roleId);
      if (newRole) {
        roleId = newRole.id;
        roleName = newRole.name;
        roleCode = newRole.code;
      }
    }

    const updatedUser: User = {
      ...currentUser,
      name: data.name ?? currentUser.name,
      email: data.email ?? currentUser.email,
      phone: data.phone ?? currentUser.phone,
      department: data.department ?? currentUser.department,
      status: data.status ?? currentUser.status,
      roleId,
      roleName,
      roleCode,
    };

    users[index] = updatedUser;
    setStoredData(STORAGE_KEYS.USERS, users);

    this.recalculateRoleUserCounts(users);

    this.addAuditLog({
      username: operatorName,
      action: '编辑用户信息',
      module: '用户管理',
      method: `PUT /api/users/${id}`,
      status: 'success',
      details: `更新用户 [${updatedUser.username}] 的基础资料与角色配置`,
    });

    return updatedUser;
  },

  async toggleUserStatus(id: string, status: User['status'], operatorName = 'admin'): Promise<User> {
    await sleep(250);
    const users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    const user = users.find((u) => u.id === id);
    if (!user) throw new Error('用户不存在');

    user.status = status;
    setStoredData(STORAGE_KEYS.USERS, users);

    const statusText = status === 'active' ? '启用' : status === 'disabled' ? '冻结' : '锁定';
    this.addAuditLog({
      username: operatorName,
      action: '修改账号状态',
      module: '用户管理',
      method: `PATCH /api/users/${id}/status`,
      status: 'warning',
      details: `将用户 [${user.username}] 的账号状态设置为 [${statusText}]`,
    });

    return user;
  },

  async deleteUser(id: string, operatorName = 'admin'): Promise<void> {
    await sleep(300);
    let users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    const target = users.find((u) => u.id === id);
    if (!target) return;

    if (target.username === 'admin') {
      throw new Error('系统预置超级管理员用户不允许被删除！');
    }

    users = users.filter((u) => u.id !== id);
    setStoredData(STORAGE_KEYS.USERS, users);

    this.recalculateRoleUserCounts(users);

    this.addAuditLog({
      username: operatorName,
      action: '删除用户账号',
      module: '用户管理',
      method: `DELETE /api/users/${id}`,
      status: 'warning',
      details: `成功从系统中物理删除用户 [${target.username}] (${target.name})`,
    });
  },

  async batchDeleteUsers(ids: string[], operatorName = 'admin'): Promise<void> {
    await sleep(450);
    let users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    const targets = users.filter((u) => ids.includes(u.id));

    if (targets.some((u) => u.username === 'admin')) {
      throw new Error('选中的用户列表中包含内置超级管理员，无法批量删除！');
    }

    users = users.filter((u) => !ids.includes(u.id));
    setStoredData(STORAGE_KEYS.USERS, users);

    this.recalculateRoleUserCounts(users);

    this.addAuditLog({
      username: operatorName,
      action: '批量删除用户',
      module: '用户管理',
      method: `POST /api/users/batch-delete`,
      status: 'warning',
      details: `批量移除了 ${ids.length} 名用户账号`,
    });
  },

  // Roles API
  async getRoles(): Promise<Role[]> {
    await sleep(200);
    return getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);
  },

  async createRole(data: { name: string; code: string; description: string; permissions: PermissionCode[] }, operatorName = 'admin'): Promise<Role> {
    await sleep(350);
    const roles: Role[] = getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);

    if (roles.some((r) => r.code.toLowerCase() === data.code.toLowerCase())) {
      throw new Error(`角色编码 "${data.code}" 已存在！`);
    }

    const newRole: Role = {
      id: `r_${Date.now()}`,
      code: data.code,
      name: data.name,
      description: data.description,
      isSystem: false,
      permissions: data.permissions,
      userCount: 0,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    const updatedRoles = [...roles, newRole];
    setStoredData(STORAGE_KEYS.ROLES, updatedRoles);

    this.addAuditLog({
      username: operatorName,
      action: '创建RBAC角色',
      module: '权限管理',
      method: 'POST /api/roles',
      status: 'success',
      details: `创建角色 [${newRole.name}] (${newRole.code})，授予 ${newRole.permissions.length} 项权限`,
    });

    return newRole;
  },

  async updateRole(id: string, data: Partial<Role>, operatorName = 'admin'): Promise<Role> {
    await sleep(300);
    const roles: Role[] = getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);
    const index = roles.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('角色不存在');

    const currentRole = roles[index];

    // Cannot edit admin code or disable admin super permission
    if (currentRole.code === 'admin' && data.permissions) {
      // Ensure admin retains all permissions
      data.permissions = [...ALL_PERMISSION_CODES];
    }

    const updatedRole: Role = {
      ...currentRole,
      name: data.name ?? currentRole.name,
      description: data.description ?? currentRole.description,
      permissions: data.permissions ?? currentRole.permissions,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    roles[index] = updatedRole;
    setStoredData(STORAGE_KEYS.ROLES, roles);

    this.addAuditLog({
      username: operatorName,
      action: '更新角色矩阵',
      module: '权限管理',
      method: `PUT /api/roles/${id}`,
      status: 'success',
      details: `更新角色 [${updatedRole.name}] 权限树，配置了 ${updatedRole.permissions.length} 个操作权限代码`,
    });

    return updatedRole;
  },

  async deleteRole(id: string, operatorName = 'admin'): Promise<void> {
    await sleep(300);
    let roles: Role[] = getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);
    const target = roles.find((r) => r.id === id);
    if (!target) return;

    if (target.isSystem || target.code === 'admin') {
      throw new Error('系统内置角色不支持直接删除！');
    }

    const users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    if (users.some((u) => u.roleId === id)) {
      throw new Error('当前角色已有绑定的关联用户，请先清空或转移用户角色后再试！');
    }

    roles = roles.filter((r) => r.id !== id);
    setStoredData(STORAGE_KEYS.ROLES, roles);

    this.addAuditLog({
      username: operatorName,
      action: '删除角色',
      module: '权限管理',
      method: `DELETE /api/roles/${id}`,
      status: 'warning',
      details: `已移除自定义角色 [${target.name}]`,
    });
  },

  // Permissions dictionary API
  async getPermissions(): Promise<Permission[]> {
    await sleep(150);
    return INITIAL_PERMISSIONS;
  },

  // Audit Logs API
  async getAuditLogs(params?: { search?: string; status?: string; module?: string }): Promise<AuditLog[]> {
    await sleep(200);
    let logs: AuditLog[] = getStoredData(STORAGE_KEYS.LOGS, INITIAL_AUDIT_LOGS);

    if (params) {
      if (params.search) {
        const q = params.search.toLowerCase();
        logs = logs.filter(
          (l) =>
            l.username.toLowerCase().includes(q) ||
            l.action.toLowerCase().includes(q) ||
            l.details.toLowerCase().includes(q) ||
            l.ip.includes(q)
        );
      }
      if (params.status && params.status !== 'all') {
        logs = logs.filter((l) => l.status === params.status);
      }
      if (params.module && params.module !== 'all') {
        logs = logs.filter((l) => l.module === params.module);
      }
    }
    return logs;
  },

  addAuditLog(entry: {
    username: string;
    action: string;
    module: string;
    method: string;
    status: 'success' | 'failed' | 'warning';
    details: string;
  }) {
    const logs: AuditLog[] = getStoredData(STORAGE_KEYS.LOGS, INITIAL_AUDIT_LOGS);
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      userId: 'curr_user',
      username: entry.username || 'admin',
      action: entry.action,
      module: entry.module,
      method: entry.method,
      ip: '127.0.0.1',
      location: '本地沙盒区域',
      status: entry.status,
      details: entry.details,
      durationMs: Math.floor(Math.random() * 45) + 5,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setStoredData(STORAGE_KEYS.LOGS, [newLog, ...logs.slice(0, 99)]);
  },

  async clearAuditLogs(operatorName = 'admin'): Promise<void> {
    await sleep(300);
    setStoredData(STORAGE_KEYS.LOGS, []);
    this.addAuditLog({
      username: operatorName,
      action: '清空历史审计日志',
      module: '系统维护',
      method: 'DELETE /api/audit/logs',
      status: 'warning',
      details: '管理员彻底清空归档历史操作日志轨记录',
    });
  },

  // System Settings API
  async getSettings(): Promise<SystemSettings> {
    await sleep(200);
    return getStoredData<SystemSettings>(STORAGE_KEYS.SETTINGS, {
      siteName: 'AdminCore RBAC 管理平台',
      language: 'zh-CN',
      theme: 'sleek',
      mfaRequired: true,
      sessionTimeout: 30,
      maxPasswordAgeDays: 90,
      apiRateLimit: 120,
      auditLoggingEnabled: true,
      maintenanceMode: false,
    });
  },

  async updateSettings(settings: SystemSettings, operatorName = 'admin'): Promise<SystemSettings> {
    await sleep(300);
    setStoredData(STORAGE_KEYS.SETTINGS, settings);
    this.addAuditLog({
      username: operatorName,
      action: '更新全站安全与系统参数',
      module: '系统设置',
      method: 'PUT /api/settings',
      status: 'success',
      details: `参数更新成功：MFA mandatory=${settings.mfaRequired}, Session timeout=${settings.sessionTimeout}m`,
    });
    return settings;
  },

  // Analytics API
  async getAnalyticsSummary(): Promise<AnalyticsSummary> {
    await sleep(300);
    const users: User[] = getStoredData(STORAGE_KEYS.USERS, INITIAL_USERS);
    const activeUsers = users.filter((u) => u.status === 'active').length;

    return {
      totalUsers: users.length,
      userGrowth: 18.5,
      activeToday: activeUsers,
      activeGrowth: 12.3,
      systemRequests: 142890,
      requestGrowth: 8.4,
      securityIncidents: 0,
      incidentChange: -100,
      trafficTrend: [
        { time: '00:00', pv: 1200, uv: 450, apiCalls: 3200 },
        { time: '04:00', pv: 600, uv: 210, apiCalls: 1400 },
        { time: '08:00', pv: 4800, uv: 1800, apiCalls: 12500 },
        { time: '12:00', pv: 9200, uv: 3400, apiCalls: 24800 },
        { time: '16:00', pv: 11500, uv: 4200, apiCalls: 31000 },
        { time: '20:00', pv: 8400, uv: 2900, apiCalls: 19800 },
        { time: '23:59', pv: 3200, uv: 1100, apiCalls: 8500 },
      ],
      roleDistribution: [
        { name: '超级管理员', value: users.filter((u) => u.roleCode === 'admin').length, color: '#3b82f6' },
        { name: '运营管理员', value: users.filter((u) => u.roleCode === 'ops').length, color: '#10b981' },
        { name: '内容编辑员', value: users.filter((u) => u.roleCode === 'editor').length, color: '#f59e0b' },
        { name: '访客受限', value: users.filter((u) => u.roleCode === 'guest').length, color: '#8b5cf6' },
      ],
      monthlyAuditCounts: [
        { month: '3月', success: 1240, failed: 12 },
        { month: '4月', success: 1850, failed: 28 },
        { month: '5月', success: 2200, failed: 15 },
        { month: '6月', success: 3100, failed: 8 },
        { month: '7月', success: 3800, failed: 5 },
        { month: '8月', success: 4250, failed: 2 },
      ],
      resourceUsage: [
        { subject: 'CPU负载', A: 32, fullMark: 100 },
        { subject: '内存使用', A: 58, fullMark: 100 },
        { subject: '磁盘I/O', A: 24, fullMark: 100 },
        { subject: 'QPS吞吐', A: 78, fullMark: 100 },
        { subject: '数据库连接', A: 45, fullMark: 100 },
        { subject: '缓存命中率', A: 96, fullMark: 100 },
      ],
    };
  },

  recalculateRoleUserCounts(users: User[]) {
    const roles: Role[] = getStoredData(STORAGE_KEYS.ROLES, INITIAL_ROLES);
    const updated = roles.map((r) => ({
      ...r,
      userCount: users.filter((u) => u.roleId === r.id).length,
    }));
    setStoredData(STORAGE_KEYS.ROLES, updated);
  },
};
