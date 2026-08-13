import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mockApi } from '../services/mockApi';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Switch } from '../components/ui/Switch';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { SystemSettings } from '../types';
import {
  Settings,
  Shield,
  Key,
  Globe,
  Bell,
  Save,
  RotateCcw,
  Sliders,
  Server,
  Lock,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const toast = useToast();
  const { hasPermission, user } = useAuth();
  const queryClient = useQueryClient();

  const { data: initialSettings, isLoading } = useQuery({
    queryKey: ['systemSettings'],
    queryFn: () => mockApi.getSettings(),
  });

  const [settings, setSettings] = useState<SystemSettings | null>(null);

  // Sync state when query resolves
  React.useEffect(() => {
    if (initialSettings && !settings) {
      setSettings(initialSettings);
    }
  }, [initialSettings, settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: SystemSettings) => mockApi.updateSettings(newSettings),
    onSuccess: (updated) => {
      queryClient.setQueryData(['systemSettings'], updated);
      toast.success('系统安全参数保存成功', '全站网关与安全控制策略已即时生效');
    },
    onError: (err: Error) => {
      toast.error('保存设置失败', err.message);
    },
  });

  if (isLoading || !settings) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const canEdit = hasPermission('settings:write');

  const handleSave = () => {
    if (!canEdit) {
      toast.error('权限受到限制', '您的账号缺少 [settings:write] 权限，无法修改全站系统参数');
      return;
    }
    updateSettingsMutation.mutate(settings);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>系统设置与网关安全策略</CardTitle>
              <CardDescription>
                管理全站多因子认证、会话超时、审计过滤及高可用集群运行参数
              </CardDescription>
            </div>

            <Button
              variant="primary"
              leftIcon={<Save className="h-4 w-4" />}
              isLoading={updateSettingsMutation.isPending}
              onClick={handleSave}
              disabled={!canEdit}
            >
              保存所有配置
            </Button>
          </div>
        </CardHeader>
      </Card>

      {!canEdit && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-3">
          <Lock className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            当前登录角色缺少 <strong>settings:write</strong> 权限，处于只读模式。若需调整系统参数请联系超级管理员提权。
          </span>
        </div>
      )}

      {/* Grid Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic System Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-indigo-600" />
              <CardTitle className="text-base">全局基础与偏好设置</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <Input
              label="站点与平台名称"
              value={settings.siteName}
              disabled={!canEdit}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
            />

            <Select
              label="全站默认语言 (Language)"
              value={settings.language}
              disabled={!canEdit}
              onChange={(e) => setSettings({ ...settings, language: e.target.value })}
              options={[
                { value: 'zh-CN', label: '简体中文 (Simplified Chinese)' },
                { value: 'en-US', label: 'English (United States)' },
                { value: 'ja-JP', label: '日本語 (Japanese)' },
              ]}
            />

            <Select
              label="界面配色主题"
              value={settings.theme}
              disabled={!canEdit}
              onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
              options={[
                { value: 'sleek', label: 'Sleek Interface (极简明亮高对比)' },
                { value: 'light', label: 'Standard Light (亮色模式)' },
                { value: 'dark', label: 'Dark Charcoal (深色夜间模式)' },
              ]}
            />
          </CardContent>
        </Card>

        {/* Security & MFA */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-indigo-600" />
              <CardTitle className="text-base">全站安全与多因子认证 (MFA)</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">
                  强制所有管理员开启 MFA 双因子认证
                </span>
                <span className="text-xs text-slate-500">登录时必须校验二次动态验证码</span>
              </div>
              <Switch
                checked={settings.mfaRequired}
                disabled={!canEdit}
                onChange={(checked) => setSettings({ ...settings, mfaRequired: checked })}
              />
            </div>

            <Input
              label="登录会话超时自动登出时长 (分钟)"
              type="number"
              value={settings.sessionTimeout}
              disabled={!canEdit}
              onChange={(e) =>
                setSettings({ ...settings, sessionTimeout: parseInt(e.target.value) || 30 })
              }
              helperText="无操作超过设定时间将自动注销并清除持久化 Token"
            />

            <Input
              label="密码最长有效天数"
              type="number"
              value={settings.maxPasswordAgeDays}
              disabled={!canEdit}
              onChange={(e) =>
                setSettings({ ...settings, maxPasswordAgeDays: parseInt(e.target.value) || 90 })
              }
              helperText="过期后强制弹窗要求更新强密码"
            />
          </CardContent>
        </Card>

        {/* API Rate Limit & Cluster */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-indigo-600" />
              <CardTitle className="text-base">网关限流与高并发保护</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <Input
              label="单 IP API 请求频率限制 (QPS/min)"
              type="number"
              value={settings.apiRateLimit}
              disabled={!canEdit}
              onChange={(e) =>
                setSettings({ ...settings, apiRateLimit: parseInt(e.target.value) || 120 })
              }
              helperText="超过阈值自动触发 429 Too Many Requests 拦截"
            />

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">
                  自动记录 HTTP 全量详细日志
                </span>
                <span className="text-xs text-slate-500">同步记入审计跟踪日志库</span>
              </div>
              <Switch
                checked={settings.auditLoggingEnabled}
                disabled={!canEdit}
                onChange={(checked) =>
                  setSettings({ ...settings, auditLoggingEnabled: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Mode */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-indigo-600" />
              <CardTitle className="text-base">维护模式与高级调试</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block">
                  开启全局运维维护模式
                </span>
                <span className="text-xs text-rose-500 font-medium">开启后非管理员无法访问后台</span>
              </div>
              <Switch
                checked={settings.maintenanceMode}
                disabled={!canEdit}
                onChange={(checked) =>
                  setSettings({ ...settings, maintenanceMode: checked })
                }
              />
            </div>

            <div className="p-3 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
              <span className="text-xs text-slate-500 block">当前软件版本 (Build Artifact)</span>
              <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                AdminCore v2.4.0-release (RBAC & TanStack Query Enabled)
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
