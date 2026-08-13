import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { mockApi } from '../services/mockApi';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { PermissionGuard } from '../components/common/PermissionGuard';
import {
  Users,
  UserCheck,
  Activity,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  ShieldPlus,
  FileSpreadsheet,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Legend,
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const { user, openTab } = useAuth();

  // Fetch summary analytics using TanStack Query
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analyticsSummary'],
    queryFn: () => mockApi.getAnalyticsSummary(),
  });

  const { data: auditLogs } = useQuery({
    queryKey: ['recentAuditLogs'],
    queryFn: () => mockApi.getAuditLogs(),
  });

  if (isLoading || !analytics) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/10">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>RBAC 实时动态防护已激活</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              欢迎回来，{user?.name || '管理员'}！
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
              当前登录账号绑定的系统角色为 <strong className="text-amber-300">[{user?.roleName}]</strong>
              。系统使用 TanStack Query 实时同步后端 API 数据与权限矩阵。
            </p>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <PermissionGuard permission="user:create">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<UserPlus className="h-4 w-4" />}
                onClick={() => openTab({ title: '用户账号管理', path: '/users' })}
                className="bg-white text-indigo-900 hover:bg-slate-100 font-bold"
              >
                添加新用户
              </Button>
            </PermissionGuard>

            <PermissionGuard permission="role:create">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ShieldPlus className="h-4 w-4" />}
                onClick={() => openTab({ title: '角色与RBAC矩阵', path: '/roles' })}
                className="border-white/30 text-white hover:bg-white/10"
              >
                配置角色
              </Button>
            </PermissionGuard>
          </div>
        </div>
      </div>

      {/* KPI Statistic Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-all border-indigo-100 dark:border-indigo-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">系统总用户数</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                {analytics.totalUsers} 人
              </h3>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>较上月 +{analytics.userGrowth}%</span>
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all border-emerald-100 dark:border-emerald-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">今日活跃账号</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                {analytics.activeToday} 人
              </h3>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>日环比 +{analytics.activeGrowth}%</span>
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <UserCheck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all border-purple-100 dark:border-purple-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">API 访问吞吐量</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                {(analytics.systemRequests / 1000).toFixed(1)}k 次
              </h3>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-purple-600 dark:text-purple-400">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>QPS 均值 420/s</span>
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400">
              <Activity className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all border-rose-100 dark:border-rose-950">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">安全漏洞/越权警报</p>
              <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                {analytics.securityIncidents} 件
              </h3>
              <div className="flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>防护覆盖率 100%</span>
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic PV/UV Trend Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>系统访问流量与 API 请求趋势</CardTitle>
                <CardDescription>24 小时内 PV、UV 及 API 接口请求实时分布曲线</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                rightIcon={<ArrowUpRight className="h-4 w-4" />}
                onClick={() => openTab({ title: '数据与多维图表', path: '/analytics' })}
              >
                查看完整分析
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.trafficTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Area type="monotone" dataKey="pv" name="页面访问PV" stroke="#6366f1" fillOpacity={1} fill="url(#colorPv)" />
                  <Area type="monotone" dataKey="uv" name="独立访客UV" stroke="#10b981" fillOpacity={1} fill="url(#colorUv)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Role Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>RBAC 角色人员占比分布</CardTitle>
            <CardDescription>当前系统活跃账号的归属角色占比</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.roleDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {analytics.roleDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row: Bar Chart & System Health Radar & Recent Audit Log Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Resource Radar */}
        <Card>
          <CardHeader>
            <CardTitle>系统健康度与性能雷达</CardTitle>
            <CardDescription>CPU、内存、缓存命中率等性能指标分析</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={analytics.resourceUsage}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Radar name="系统可用度" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Audit Logs Feed */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>最新安全审计轨迹</CardTitle>
                <CardDescription>包含权限更新、密码重置、越权拦截等日志</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FileSpreadsheet className="h-3.5 w-3.5" />}
                onClick={() => openTab({ title: '安全审计轨迹', path: '/audit-logs' })}
              >
                查看全部轨迹
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {auditLogs?.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {log.status === 'success' && <Badge variant="success">成功</Badge>}
                      {log.status === 'warning' && <Badge variant="warning">警告</Badge>}
                      {log.status === 'failed' && <Badge variant="danger">拦截</Badge>}
                    </div>

                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {log.action} <span className="font-normal text-slate-400">({log.module})</span>
                      </p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-400 text-[11px]">{log.details}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-2">
                    <span className="font-mono text-[10px] text-slate-400 flex items-center gap-1 justify-end">
                      <Clock className="h-3 w-3" />
                      {log.timestamp.split(' ')[1]}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{log.username}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
