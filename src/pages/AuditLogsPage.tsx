import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mockApi } from '../services/mockApi';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { Pagination } from '../components/ui/Pagination';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { AuditLog } from '../types';
import {
  Search,
  Download,
  Trash2,
  Eye,
  ShieldAlert,
  Clock,
  Filter,
  RefreshCw,
  FileText,
} from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const toast = useToast();
  const { hasPermission, user } = useAuth();
  const queryClient = useQueryClient();

  const pageSize = 8;

  const { data: logs = [], isLoading, isFetching, refetch } = useQuery({
    queryKey: ['auditLogs'],
    queryFn: () => mockApi.getAuditLogs(),
  });

  const clearLogsMutation = useMutation({
    mutationFn: () => mockApi.clearAuditLogs(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
      toast.success('日志清理成功', '历史审计记录已清空并记入管理事件');
    },
    onError: (err: Error) => {
      toast.error('日志清理失败', err.message);
    },
  });

  // Filtering
  const filtered = logs.filter((log) => {
    const matchesSearch =
      log.username.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.ip.includes(search);

    const matchesModule = moduleFilter === 'all' || log.module === moduleFilter;
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;

    return matchesSearch && matchesModule && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const currentLogs = filtered.slice((page - 1) * pageSize, page * pageSize);

  const exportCSV = () => {
    const headers = ['ID,时间,操作账号,动作,业务模块,HTTP请求,状态,IP,耗时(ms)'];
    const rows = filtered.map(
      (l) =>
        `"${l.id}","${l.timestamp}","${l.username}","${l.action}","${l.module}","${l.method}","${l.status}","${l.ip}","${l.durationMs}"`
    );
    const blob = new Blob(['\uFEFF' + [headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('审计日志已导出', `共导出 ${filtered.length} 条过滤结果数据`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <CardTitle>安全审计与全站操作日志 Track</CardTitle>
              <CardDescription>
                实时记录用户登录、RBAC 角色分配、修改敏感设置及 API 访问轨迹
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}
                onClick={() => refetch()}
              >
                刷新
              </Button>

              <Button
                variant="outline"
                size="sm"
                leftIcon={<Download className="h-4 w-4" />}
                onClick={exportCSV}
              >
                导出 CSV
              </Button>

              {hasPermission('audit:delete') && (
                <Button
                  variant="danger"
                  size="sm"
                  leftIcon={<Trash2 className="h-4 w-4" />}
                  isLoading={clearLogsMutation.isPending}
                  onClick={() => {
                    if (window.confirm('确认为此租户归档并清空历史日志吗？')) {
                      clearLogsMutation.mutate();
                    }
                  }}
                >
                  清空日志
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              placeholder="搜索用户 / 动作 / 详情 / IP..."
              leftIcon={<Search className="h-4 w-4" />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <Select
              value={moduleFilter}
              onChange={(e) => {
                setModuleFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'all', label: '所有模块' },
                { value: '用户管理', label: '用户管理' },
                { value: '角色管理', label: '角色管理' },
                { value: '认证中心', label: '认证中心' },
                { value: '系统设置', label: '系统设置' },
                { value: '功能示例', label: '功能示例' },
              ]}
            />

            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'all', label: '所有执行状态' },
                { value: 'success', label: '正常通过 (200 OK)' },
                { value: 'failed', label: '失败/拦截 (403/500)' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>时间戳</TableHead>
                <TableHead>操作账号</TableHead>
                <TableHead>触发动作</TableHead>
                <TableHead>所属模块</TableHead>
                <TableHead>请求 API / 方法</TableHead>
                <TableHead>来源 IP</TableHead>
                <TableHead>耗时</TableHead>
                <TableHead>执行结果</TableHead>
                <TableHead className="text-right">明细</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {currentLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                    未查找到匹配的审计记录
                  </TableCell>
                </TableRow>
              ) : (
                currentLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs text-slate-500 whitespace-nowrap">
                      {log.timestamp}
                    </TableCell>

                    <TableCell className="font-bold text-slate-800 dark:text-slate-200">
                      {log.username}
                    </TableCell>

                    <TableCell className="font-medium text-slate-700 dark:text-slate-300">
                      {log.action}
                    </TableCell>

                    <TableCell>
                      <Badge variant="secondary">{log.module}</Badge>
                    </TableCell>

                    <TableCell className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                      {log.method}
                    </TableCell>

                    <TableCell className="font-mono text-xs text-slate-500">{log.ip}</TableCell>

                    <TableCell className="font-mono text-xs text-slate-500">
                      {log.durationMs}ms
                    </TableCell>

                    <TableCell>
                      {log.status === 'success' ? (
                        <Badge variant="success">成功</Badge>
                      ) : (
                        <Badge variant="danger">拦截 / 失败</Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="xs"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setSelectedLog(log)}
                      >
                        详情
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              totalItems={filtered.length}
              pageSize={pageSize}
            />
          </div>
        </CardContent>
      </Card>

      {/* Log Detail Modal */}
      {selectedLog && (
        <Modal
          isOpen={!!selectedLog}
          onClose={() => setSelectedLog(null)}
          title="审计日志元数据展开详情"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">日志事件 ID</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {selectedLog.id}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">记录时间</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                  {selectedLog.timestamp}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">操作账号</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedLog.username}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">调用 APIEndpoint</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                  {selectedLog.method}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-400 block mb-1">动作说明与变更 Payload</span>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {selectedLog.details}
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
              <pre>{JSON.stringify(selectedLog, null, 2)}</pre>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setSelectedLog(null)}>
                关闭窗口
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
