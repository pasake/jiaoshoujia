import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOnClickOutside } from '../../hooks/useOnClickOutside';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  Sun,
  Moon,
  LogOut,
  UserCheck,
  Bell,
  Menu,
  ShieldCheck,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { INITIAL_USERS } from '../../services/mockApi';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
  collapsed: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const { user, logout, switchSimulatedUser, theme, toggleTheme } = useAuth();
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const switchMenuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(switchMenuRef, () => setShowSwitchMenu(false));
  useOnClickOutside(notificationRef, () => setShowNotifications(false));

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/90 px-4 sm:px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 transition-colors">
      {/* Left side: Mobile Toggle & Title */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onToggleMobileSidebar}
          aria-label="打开侧边栏"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold shadow-md shadow-indigo-200 dark:shadow-none">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="hidden sm:inline-block font-bold text-slate-900 dark:text-slate-100 text-base">
            RBAC 控制台
          </span>
        </div>
      </div>

      {/* Right side: Account Switcher (Live RBAC Testing), Theme Toggle, User Dropdown */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick RBAC Role Tester Dropdown */}
        <div className="relative" ref={switchMenuRef}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSwitchMenu(!showSwitchMenu)}
            className="border-indigo-200 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 gap-1.5"
            title="点击体验不同RBAC角色的动态权限效果"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
            <span className="hidden md:inline font-medium text-xs">演示角色体验</span>
            <ChevronDown className="h-3.5 w-3.5 opacity-70" />
          </Button>

          {showSwitchMenu && (
            <div
              className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95 duration-150"
              onClick={() => setShowSwitchMenu(false)}
            >
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  切换测试账号 (即时改变权限)
                </p>
                <p className="text-[11px] text-slate-400">系统将根据选择切换路由与按钮授权</p>
              </div>

              <div className="py-1 space-y-0.5">
                {INITIAL_USERS.slice(0, 4).map((u) => {
                  const isCurrent = user?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      onClick={() => switchSimulatedUser(u.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors ${
                        isCurrent
                          ? 'bg-indigo-50 text-indigo-700 font-semibold dark:bg-indigo-950 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img src={u.avatar} alt={u.name} className="h-6 w-6 rounded-full object-cover" />
                        <div className="text-left">
                          <p className="text-xs font-medium">{u.name.split(' ')[0]}</p>
                          <p className="text-[10px] opacity-70">{u.roleName}</p>
                        </div>
                      </div>
                      {isCurrent && <UserCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="切换主题">
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
        </Button>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="消息通知"
          >
            <Bell className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 animate-ping" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
          </Button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">系统审计预警</span>
                <Badge variant="danger">2 条未读</Badge>
              </div>
              <div className="py-2 space-y-2 text-xs">
                <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/40">
                  <p className="font-semibold text-rose-800 dark:text-rose-300">越权操作防范</p>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px]">访客账号 guest_user 尝试强行请求删除接口已被安全拦截。</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">10分钟前</span>
                </div>
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40">
                  <p className="font-semibold text-indigo-800 dark:text-indigo-300">RBAC 角色规则更新</p>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px]">运营管理员角色权限已同步完成刷新。</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">30分钟前</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Info & Logout */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <img src={user.avatar} alt={user.name} className="h-8 w-8 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
            <div className="hidden sm:flex flex-col">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                {user.name.split(' ')[0]}
              </span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                {user.roleName}
              </span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="退出登录"
              className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
