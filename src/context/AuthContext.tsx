import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, PermissionCode, TabItem, Role } from '../types';
import { mockApi, INITIAL_USERS, ALL_PERMISSION_CODES } from '../services/mockApi';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  userPermissions: PermissionCode[];
  login: (username: string, password?: string) => Promise<boolean>;
  logout: () => void;
  switchSimulatedUser: (userId: string) => Promise<void>;
  hasPermission: (required: PermissionCode | PermissionCode[]) => boolean;
  hasRole: (role: string | string[]) => boolean;

  // Multi-tab management
  tabs: TabItem[];
  activeTabPath: string;
  setActiveTabPath: (path: string) => void;
  openTab: (tab: { title: string; path: string }) => void;
  closeTab: (path: string) => void;
  closeOtherTabs: (path: string) => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AUTH_STORAGE_KEY = 'rbac_auth_current_user_v1';
const TABS_STORAGE_KEY = 'rbac_tabs_state_v1';
const THEME_STORAGE_KEY = 'rbac_theme_state_v1';

const DEFAULT_TABS: TabItem[] = [
  { id: 'dashboard', title: '控制台概览', path: '/dashboard', closable: false },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_USERS[0]; // Default to super admin for immediate view
    } catch {
      return INITIAL_USERS[0];
    }
  });

  const [userPermissions, setUserPermissions] = useState<PermissionCode[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      return 'light'; // Explicitly default to light mode
    } catch {
      return 'light';
    }
  });

  const [tabs, setTabs] = useState<TabItem[]>(() => {
    try {
      const saved = localStorage.getItem(TABS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_TABS;
    } catch {
      return DEFAULT_TABS;
    }
  });

  const [activeTabPath, setActiveTabPath] = useState<string>('/dashboard');

  // Load active user's permissions whenever user changes
  useEffect(() => {
    async function loadPermissions() {
      if (!user) {
        setUserPermissions([]);
        return;
      }
      try {
        const roles = await mockApi.getRoles();
        const userRole = roles.find((r) => r.id === user.roleId || r.code === user.roleCode);
        if (userRole) {
          setUserPermissions(userRole.permissions);
        } else if (user.roleCode === 'admin') {
          setUserPermissions(ALL_PERMISSION_CODES);
        } else {
          setUserPermissions([]);
        }
      } catch (err) {
        console.error('Failed to load user permissions', err);
        if (user.roleCode === 'admin') setUserPermissions(ALL_PERMISSION_CODES);
      }
    }
    loadPermissions();
  }, [user]);

  // Persist user & theme & tabs
  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(tabs));
  }, [tabs]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const login = async (username: string, _password?: string): Promise<boolean> => {
    const users = await mockApi.getUsers();
    const found = users.find((u) => u.username.toLowerCase() === username.toLowerCase());

    if (!found) {
      throw new Error('未找到该用户，请检查用户名是否输入正确！');
    }

    if (found.status === 'disabled' || found.status === 'locked') {
      throw new Error('该账号目前已被冻结或锁定，请联系超级管理员解封！');
    }

    const updatedUser = {
      ...found,
      lastLoginAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };

    setUser(updatedUser);

    mockApi.addAuditLog({
      username: updatedUser.username,
      action: '账号主动登录',
      module: '认证服务',
      method: 'POST /api/auth/login',
      status: 'success',
      details: `用户 ${updatedUser.name} 登录系统成功`,
    });

    return true;
  };

  const logout = () => {
    if (user) {
      mockApi.addAuditLog({
        username: user.username,
        action: '退出登录',
        module: '认证服务',
        method: 'POST /api/auth/logout',
        status: 'success',
        details: `用户 ${user.name} 注销当前会话`,
      });
    }
    setUser(null);
    setUserPermissions([]);
  };

  const switchSimulatedUser = async (userId: string) => {
    const users = await mockApi.getUsers();
    const target = users.find((u) => u.id === userId);
    if (target) {
      setUser(target);
      mockApi.addAuditLog({
        username: target.username,
        action: '开发者测试身份切换',
        module: 'RBAC测试',
        method: 'SWITCH_USER',
        status: 'success',
        details: `快捷切换测试身份为 [${target.roleName}] - ${target.name}`,
      });
    }
  };

  const hasPermission = (required: PermissionCode | PermissionCode[]): boolean => {
    if (!user) return false;
    // Super admin override
    if (user.roleCode === 'admin') return true;

    if (Array.isArray(required)) {
      return required.some((code) => userPermissions.includes(code));
    }
    return userPermissions.includes(required);
  };

  const hasRole = (role: string | string[]): boolean => {
    if (!user) return false;
    if (user.roleCode === 'admin') return true;

    if (Array.isArray(role)) {
      return role.includes(user.roleCode);
    }
    return user.roleCode === role;
  };

  // Tab operations
  const openTab = (tab: { title: string; path: string }) => {
    setTabs((prev) => {
      if (prev.some((t) => t.path === tab.path)) return prev;
      return [
        ...prev,
        {
          id: `tab_${Date.now()}`,
          title: tab.title,
          path: tab.path,
          closable: tab.path !== '/dashboard',
        },
      ];
    });
    setActiveTabPath(tab.path);
  };

  const closeTab = (path: string) => {
    if (path === '/dashboard') return;
    setTabs((prev) => {
      const filtered = prev.filter((t) => t.path !== path);
      if (activeTabPath === path) {
        const lastTab = filtered[filtered.length - 1];
        if (lastTab) setActiveTabPath(lastTab.path);
      }
      return filtered;
    });
  };

  const closeOtherTabs = (currentPath: string) => {
    setTabs((prev) => prev.filter((t) => !t.closable || t.path === currentPath));
    setActiveTabPath(currentPath);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        userPermissions,
        login,
        logout,
        switchSimulatedUser,
        hasPermission,
        hasRole,
        tabs,
        activeTabPath,
        setActiveTabPath,
        openTab,
        closeTab,
        closeOtherTabs,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
