import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { ShieldCheck, Lock, User, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const success = await login(username, password);
    setIsLoading(false);

    if (success) {
      toast.success('登录成功', `欢迎回来，${username}！持久化会话已激活`);
    } else {
      toast.error('登录认证失败', '用户名或密码不正确，提示：尝试 admin / admin123');
    }
  };

  const quickSwitchUser = async (u: string, p: string) => {
    setIsLoading(true);
    await login(u, p);
    setIsLoading(false);
    toast.success('角色切换成功', `当前已切换为账号：${u}`);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 flex flex-col justify-center items-center p-4">
      {/* Container */}
      <div className="w-full max-w-md space-y-6">
        {/* Brand Logo Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2.5">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-200 dark:shadow-none">
              AC
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              AdminCore
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            企业级 RBAC 权限控制 & 多维后台管理系统
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="shadow-xl border-slate-200/80 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg text-center">身份凭证登录</CardTitle>
            <CardDescription className="text-center">
              使用您的管理员或运营账号登录后台
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                label="用户账户名"
                required
                leftIcon={<User className="h-4 w-4" />}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名"
              />

              <Input
                label="访问密码"
                type="password"
                required
                leftIcon={<Lock className="h-4 w-4" />}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="密码"
              />

              <div className="flex items-center justify-between text-xs text-slate-500">
                <label className="flex items-center gap-2 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  保持会话持久化 (LocalStorage)
                </label>
                <span className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                  忘记密码?
                </span>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full h-11 text-sm font-bold shadow-md shadow-indigo-200 dark:shadow-none"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                进入管理控制台
              </Button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 font-bold">
                  快速一键角色体验
                </span>
              </div>
            </div>

            {/* Quick Login Presets */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => quickSwitchUser('admin', 'admin123')}
                className="p-2.5 rounded-lg border border-indigo-200 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-950/40 text-left hover:border-indigo-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-700 dark:text-indigo-300">admin</span>
                  <Badge variant="purple">超级管理员</Badge>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">全站最高读写审计权限</p>
              </button>

              <button
                type="button"
                onClick={() => quickSwitchUser('manager', 'manager123')}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-left hover:border-indigo-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">manager</span>
                  <Badge variant="info">部门经理</Badge>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">拥有用户与日志管理</p>
              </button>

              <button
                type="button"
                onClick={() => quickSwitchUser('analyst', 'analyst123')}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-left hover:border-indigo-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">analyst</span>
                  <Badge variant="success">数据分析师</Badge>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">专注图表与性能大盘</p>
              </button>

              <button
                type="button"
                onClick={() => quickSwitchUser('viewer', 'viewer123')}
                className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-left hover:border-indigo-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200">viewer</span>
                  <Badge variant="secondary">普通访客</Badge>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">无写入/修改敏感权限</p>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Footer info */}
        <p className="text-center text-[11px] text-slate-400">
          AdminCore RBAC Control Platform &copy; 2026. All rights reserved.
        </p>
      </div>
    </div>
  );
};
