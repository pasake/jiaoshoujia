import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { mockApi } from '../services/mockApi';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Key, Search, ShieldCheck } from 'lucide-react';

export const PermissionsPage: React.FC = () => {
  const [search, setSearch] = useState('');

  const { data: permissions = [] } = useQuery({
    queryKey: ['permissions'],
    queryFn: () => mockApi.getPermissions(),
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => mockApi.getRoles(),
  });

  const filtered = permissions.filter(
    (p) =>
      p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.module.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>系统 RBAC 权限代码字典</CardTitle>
              <CardDescription>查阅全站授权代码清单、对应功能模块与绑定该权限的角色明细</CardDescription>
            </div>

            <div className="w-full sm:w-72">
              <Input
                placeholder="搜索权限代码 / 名称 / 描述..."
                leftIcon={<Search className="h-4 w-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>权限代码 (Permission Code)</TableHead>
                <TableHead>权限名称</TableHead>
                <TableHead>所属业务模块</TableHead>
                <TableHead>控制逻辑描述</TableHead>
                <TableHead>已授予该代码的角色</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filtered.map((p) => {
                const assignedRoles = roles.filter((r) => r.permissions.includes(p.code));

                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-indigo-800">
                        {p.code}
                      </span>
                    </TableCell>

                    <TableCell className="font-bold text-slate-800 dark:text-slate-200">
                      {p.name}
                    </TableCell>

                    <TableCell>
                      <Badge variant="purple">{p.module}</Badge>
                    </TableCell>

                    <TableCell className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                      {p.description}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {assignedRoles.map((r) => (
                          <span
                            key={r.id}
                            className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded-full"
                          >
                            <ShieldCheck className="h-3 w-3 text-indigo-500" />
                            {r.name}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
