import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { PermissionCode } from '../../types';
import { cn } from '../../lib/utils';
import {
  LayoutDashboard,
  Users,
  ShieldAlert,
  Key,
  BarChart2,
  FileCheck2,
  FileText,
  Settings,
  Lock,
  ChevronLeft,
  ChevronRight,
  Shield,
  X,
  Boxes,
} from 'lucide-react';

export interface NavItem {
  id: string;
  title: string;
  path: string;
  icon: React.ReactNode;
  permission?: PermissionCode;
  badge?: string;
}

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { hasPermission, activeTabPath, openTab, user } = useAuth();

  const NAV_ITEMS: NavItem[] = [
    {
      id: 'dashboard',
      title: '控制台概览',
      path: '/dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
      permission: 'dashboard:read',
    },
    {
      id: 'users',
      title: '用户账号管理',
      path: '/users',
      icon: <Users className="h-4 w-4" />,
      permission: 'user:read',
    },
    {
      id: 'roles',
      title: '角色与RBAC矩阵',
      path: '/roles',
      icon: <ShieldAlert className="h-4 w-4" />,
      permission: 'role:read',
    },
    {
      id: 'permissions',
      title: '权限代码字典',
      path: '/permissions',
      icon: <Key className="h-4 w-4" />,
      permission: 'permission:read',
    },
    {
      id: 'analytics',
      title: '数据与多维图表',
      path: '/analytics',
      icon: <BarChart2 className="h-4 w-4" />,
      permission: 'analytics:read',
    },
    {
      id: 'forms-demo',
      title: '表单校验示例',
      path: '/forms-demo',
      icon: <FileCheck2 className="h-4 w-4" />,
      permission: 'form:submit',
      badge: 'Zod',
    },
    {
      id: 'audit-logs',
      title: '安全审计轨迹',
      path: '/audit-logs',
      icon: <FileText className="h-4 w-4" />,
      permission: 'audit:read',
    },
    {
      id: 'example',
      title: '组件规范与教程',
      path: '/example',
      icon: <Boxes className="h-4 w-4" />,
      badge: 'Example',
    },
    {
      id: 'settings',
      title: '系统参数设置',
      path: '/settings',
      icon: <Settings className="h-4 w-4" />,
      permission: 'settings:read',
    },
  ];

  const handleNavClick = (item: NavItem, isAllowed: boolean) => {
    if (!isAllowed) return;
    openTab({ title: item.title, path: item.path });
    if (mobileOpen) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        {/* Header Branding */}
        <div className="mb-6 flex items-center justify-between px-2 pt-2">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-black shadow-lg shadow-indigo-500/30">
              <Shield className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-slate-100">
                  RBAC Admin
                </span>
                <span className="text-[10px] text-indigo-600 font-semibold dark:text-indigo-400">
                  企业级安全防护
                </span>
              </div>
            )}
          </div>

          <button
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              系统功能导航
            </p>
          )}

          {NAV_ITEMS.map((item) => {
            const isAllowed = item.permission ? hasPermission(item.permission) : true;
            const isActive = activeTabPath === item.path;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item, isAllowed)}
                disabled={!isAllowed}
                className={cn(
                  'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-150 select-none',
                  isActive && isAllowed
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25 dark:bg-indigo-600 dark:text-white'
                    : isAllowed
                    ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                    : 'text-slate-400 opacity-60 cursor-not-allowed bg-slate-50/50 dark:bg-slate-900/40 dark:text-slate-600',
                  collapsed && 'justify-center px-0'
                )}
                title={!isAllowed ? `当前角色 [${user?.roleName}] 无权访问该模块` : item.title}
              >
                <span className="shrink-0">{item.icon}</span>

                {!collapsed && (
                  <span className="flex-1 text-left truncate">{item.title}</span>
                )}

                {!collapsed && !isAllowed && (
                  <Lock className="h-3.5 w-3.5 text-rose-400 shrink-0" title="未授权" />
                )}

                {!collapsed && isAllowed && item.badge && (
                  <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar Footer info */}
      {!collapsed && user && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 dark:border-indigo-950/60 dark:bg-indigo-950/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-300">
              当前有效权限
            </span>
            <span className="rounded-full bg-indigo-200/80 px-2 py-0.5 text-[10px] font-bold text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
              {user.roleCode === 'admin' ? '全量权限' : `${user.roleName}`}
            </span>
          </div>
          <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
            基于动态角色控制的细粒度操作防护，已激活实时授权校验。
          </p>
        </div>
      )}

      {/* Collapse Toggle Button for Desktop */}
      <div className="hidden md:flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={onToggleCollapse}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          title={collapsed ? '展开边栏' : '收起边栏'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:block h-screen sticky top-0 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 z-20',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
};
