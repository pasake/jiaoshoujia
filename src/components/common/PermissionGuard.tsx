import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { PermissionCode } from '../../types';
import { ShieldX, ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';

interface PermissionGuardProps {
  permission: PermissionCode | PermissionCode[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showForbiddenPage?: boolean;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  children,
  fallback,
  showForbiddenPage = false,
}) => {
  const { hasPermission, user, switchSimulatedUser } = useAuth();

  const isAllowed = hasPermission(permission);

  if (isAllowed) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (showForbiddenPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 mb-5 shadow-inner">
          <ShieldX className="h-10 w-10" />
        </div>

        <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
          403 - 越权操作已被安全拦截
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md">
          当前登录账号 <strong className="text-slate-800 dark:text-slate-200">[{user?.name}]</strong> 归属于角色{' '}
          <span className="text-indigo-600 font-bold dark:text-indigo-400">[{user?.roleName}]</span>，未配置访问该页面或执行此敏感指令所需的权限校验码。
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => window.history.back()}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            返回上一页
          </Button>

          <Button
            variant="primary"
            onClick={() => switchSimulatedUser('u_1')}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            一键切换为超级管理员体验
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/30 dark:border-rose-900/40 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
      <ShieldX className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
      <span>您当前绑定的 RBAC 角色暂无该项操作授权代码</span>
    </div>
  );
};
