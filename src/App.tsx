import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { TabBar, TabItem } from './components/common/TabBar';
import { PermissionGuard } from './components/common/PermissionGuard';

import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';
import { RolesPage } from './pages/RolesPage';
import { PermissionsPage } from './pages/PermissionsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { FormsDemoPage } from './pages/FormsDemoPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { ComponentGalleryPage } from './example/ComponentGalleryPage';

import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Key,
  BarChart3,
  FileCheck2,
  FileText,
  Settings,
  Boxes,
} from 'lucide-react';

// Create TanStack Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      retry: 1,
    },
  },
});

// All Navigation Tabs Meta Mapping
const ALL_TABS_META: Record<string, { title: string; icon: React.ReactNode; permission?: string }> = {
  dashboard: {
    title: '控制台概览',
    icon: <LayoutDashboard className="h-3.5 w-3.5" />,
  },
  users: {
    title: '用户列表与分配',
    icon: <Users className="h-3.5 w-3.5" />,
    permission: 'users:read',
  },
  roles: {
    title: '角色矩阵 (RBAC)',
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
    permission: 'roles:read',
  },
  permissions: {
    title: '权限代码字典',
    icon: <Key className="h-3.5 w-3.5" />,
    permission: 'roles:read',
  },
  analytics: {
    title: '多维数据分析',
    icon: <BarChart3 className="h-3.5 w-3.5" />,
    permission: 'analytics:read',
  },
  'forms-demo': {
    title: '表单校验示例',
    icon: <FileCheck2 className="h-3.5 w-3.5" />,
  },
  'audit-logs': {
    title: '安全审计日志',
    icon: <FileText className="h-3.5 w-3.5" />,
    permission: 'audit:read',
  },
  example: {
    title: '组件规范与教程',
    icon: <Boxes className="h-3.5 w-3.5" />,
  },
  '/example': {
    title: '组件规范与教程',
    icon: <Boxes className="h-3.5 w-3.5" />,
  },
  settings: {
    title: '系统与安全设置',
    icon: <Settings className="h-3.5 w-3.5" />,
    permission: 'settings:read',
  },
};

const MainLayout: React.FC = () => {
  const { isAuthenticated, activeTabPath, openTab, closeTab, closeOtherTabs, tabs, setActiveTabPath } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const currentTabPath = activeTabPath || '/dashboard';
  const tabKey = currentTabPath.replace('/', '') || 'dashboard';

  const handleSelectTab = (keyOrPath: string) => {
    const path = keyOrPath.startsWith('/') ? keyOrPath : `/${keyOrPath}`;
    const meta = ALL_TABS_META[path] || ALL_TABS_META[keyOrPath];
    const title = meta?.title || keyOrPath;
    openTab({ title, path });
  };

  const handleCloseTab = (keyOrPath: string) => {
    const path = keyOrPath.startsWith('/') ? keyOrPath : `/${keyOrPath}`;
    closeTab(path);
  };

  const handleCloseOthers = (keyOrPath: string) => {
    const path = keyOrPath.startsWith('/') ? keyOrPath : `/${keyOrPath}`;
    closeOtherTabs(path);
  };

  const handleCloseAll = () => {
    closeOtherTabs('/dashboard');
    setActiveTabPath('/dashboard');
  };

  // Convert AuthContext tabs to TabBar format
  const tabBarItems: TabItem[] = tabs.map((t) => {
    const key = t.path.replace('/', '') || 'dashboard';
    const meta = ALL_TABS_META[t.path] || ALL_TABS_META[key];
    return {
      id: t.path,
      title: t.title,
      icon: meta?.icon,
      closable: t.closable,
    };
  });

  // Render main page based on tabKey
  const renderPageContent = () => {
    switch (tabKey) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleSelectTab} />;

      case 'users':
        return (
          <PermissionGuard requiredPermission="user:read">
            <UsersPage />
          </PermissionGuard>
        );

      case 'roles':
        return (
          <PermissionGuard requiredPermission="role:read">
            <RolesPage />
          </PermissionGuard>
        );

      case 'permissions':
        return (
          <PermissionGuard requiredPermission="permission:read">
            <PermissionsPage />
          </PermissionGuard>
        );

      case 'analytics':
        return (
          <PermissionGuard requiredPermission="analytics:read">
            <AnalyticsPage />
          </PermissionGuard>
        );

      case 'forms-demo':
        return <FormsDemoPage />;

      case 'audit-logs':
        return (
          <PermissionGuard requiredPermission="audit:read">
            <AuditLogsPage />
          </PermissionGuard>
        );

      case 'example':
        return <ComponentGalleryPage />;

      case 'settings':
        return (
          <PermissionGuard requiredPermission="settings:read">
            <SettingsPage />
          </PermissionGuard>
        );

      default:
        return <DashboardPage onNavigate={handleSelectTab} />;
    }
  };

  const activeTitle = ALL_TABS_META[currentTabPath]?.title || ALL_TABS_META[tabKey]?.title || '控制台';

  return (
    <div className="flex h-screen w-screen bg-[#f8fafc] dark:bg-slate-950 text-[#0f172a] dark:text-slate-100 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Top Header */}
        <Header
          onToggleMobileSidebar={() => setMobileOpen(!mobileOpen)}
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed(!collapsed)}
        />

        {/* Multi-Tab Bar */}
        <TabBar
          tabs={tabBarItems}
          activeTabId={currentTabPath}
          onSelectTab={handleSelectTab}
          onCloseTab={handleCloseTab}
          onCloseOthers={handleCloseOthers}
          onCloseAll={handleCloseAll}
        />

        {/* Scrollable Page Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {renderPageContent()}
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MainLayout />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
