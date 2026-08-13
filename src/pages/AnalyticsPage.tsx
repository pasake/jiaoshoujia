import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { mockApi } from '../services/mockApi';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Download, RefreshCw, BarChart3, TrendingUp, Layers } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { useToast } from '../components/ui/Toast';

export const AnalyticsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState('7d');
  const toast = useToast();

  const { data: analytics, refetch, isFetching } = useQuery({
    queryKey: ['analyticsData', timeRange],
    queryFn: () => mockApi.getAnalyticsSummary(),
  });

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      {/* Top Filter Bar */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>多维数据分析与业务大盘</CardTitle>
              <CardDescription>使用 TanStack Query 异步拉取全站性能、审计趋势与行为统计图表</CardDescription>
            </div>

            <div className="flex items-center gap-3">
              <Select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                options={[
                  { value: '24h', label: '最近 24 小时' },
                  { value: '7d', label: '最近 7 天' },
                  { value: '30d', label: '最近 30 天' },
                  { value: '90d', label: '近一季度' },
                ]}
              />

              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}
                onClick={() => refetch()}
              >
                刷新数据
              </Button>

              <Button
                variant="primary"
                size="sm"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={() => toast.success('报表导出预检通过', '分析数据已整理完毕，可查看控制台或下载报表')}
              >
                导出 PDF 报表
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Row 1: Bar Chart (Monthly Security Audits) & Line Chart (API Traffic) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>月度安全审计与拦截日志对比</CardTitle>
            <CardDescription>成功正常记录 vs 拦截越权请求柱状统计</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyAuditCounts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="success" name="合法操作日志" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failed" name="越权/异常拦截" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>接口 QPS 与吞吐响应时延 (ms)</CardTitle>
            <CardDescription>系统全天高频 API 调用的性能指标</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.trafficTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="apiCalls" name="API请求数" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Deep Area Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>多维度流量峰值与并发集群承载水位</CardTitle>
          <CardDescription>包含了云端集群、数据库连接池及分布式缓存的运行轨迹</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.trafficTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                <Area type="stepBefore" dataKey="pv" name="PV流量" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                <Area type="stepAfter" dataKey="uv" name="UV节点" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
