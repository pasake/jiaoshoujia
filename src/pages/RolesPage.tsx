import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mockApi, INITIAL_PERMISSIONS } from '../services/mockApi';
import { Role, PermissionCode, Permission } from '../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { PermissionGuard } from '../components/common/PermissionGuard';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Plus,
  Edit2,
  Trash2,
  CheckSquare,
  Square,
  Users,
  ShieldCheck,
  AlertTriangle,
  Lock,
} from 'lucide-react';

export const RolesPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);

  // New Role Form State
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleCode, setNewRoleCode] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionCode[]>([]);

  // TanStack Query: Fetch Roles & Permissions
  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => mockApi.getRoles(),
  });

  const { data: permissions = INITIAL_PERMISSIONS } = useQuery({
    queryKey: ['permissions'],
    queryFn: () => mockApi.getPermissions(),
  });

  // Group permissions by module
  const permissionsByModule = permissions.reduce((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {} as Record<string, Permission[]>);

  // Mutations
  const createRoleMutation = useMutation({
    mutationFn: () =>
      mockApi.createRole(
        {
          name: newRoleName,
          code: newRoleCode,
          description: newRoleDesc,
          permissions: selectedPermissions,
        },
        currentUser?.username
      ),
    onSuccess: (role) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('角色创建成功', `新建 RBAC 角色 [${role.name}] 已上线`);
      setIsAddModalOpen(false);
      resetForm();
    },
    onError: (err: Error) => {
      toast.error('创建失败', err.message);
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: () => {
      if (!editingRole) throw new Error('未指定目标角色');
      return mockApi.updateRole(
        editingRole.id,
        {
          name: newRoleName,
          description: newRoleDesc,
          permissions: selectedPermissions,
        },
        currentUser?.username
      );
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('角色更新成功', `[${updated.name}] 权限树矩阵已保存`);
      setEditingRole(null);
    },
    onError: (err: Error) => {
      toast.error('更新失败', err.message);
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: (id: string) => mockApi.deleteRole(id, currentUser?.username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.warning('角色已删除', '目标角色及其规则配置已被完全移除');
      setDeletingRole(null);
    },
    onError: (err: Error) => {
      toast.error('删除失败', err.message);
    },
  });

  const resetForm = () => {
    setNewRoleName('');
    setNewRoleCode('');
    setNewRoleDesc('');
    setSelectedPermissions([]);
  };

  const openEditModal = (r: Role) => {
    setEditingRole(r);
    setNewRoleName(r.name);
    setNewRoleCode(r.code);
    setNewRoleDesc(r.description);
    setSelectedPermissions([...r.permissions]);
  };

  const togglePermission = (code: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const toggleModulePermissions = (modulePermissions: Permission[]) => {
    const codes = modulePermissions.map((p) => p.code);
    const allSelected = codes.every((code) => selectedPermissions.includes(code));

    if (allSelected) {
      setSelectedPermissions((prev) => prev.filter((code) => !codes.includes(code)));
    } else {
      setSelectedPermissions((prev) => Array.from(new Set([...prev, ...codes])));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>RBAC 角色与权限矩阵控制</CardTitle>
              <CardDescription>配置企业级 RBAC 角色、分配细粒度操作代码与成员绑定管理</CardDescription>
            </div>

            <PermissionGuard permission="role:create">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  resetForm();
                  setIsAddModalOpen(true);
                }}
              >
                新建 RBAC 角色
              </Button>
            </PermissionGuard>
          </div>
        </CardHeader>
      </Card>

      {/* Role Cards Grid */}
      {isLoading ? (
        <div className="py-12 text-center text-slate-400">加载 RBAC 角色列表中...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {roles.map((r) => (
            <Card key={r.id} className="flex flex-col justify-between hover:shadow-lg transition-all border-slate-200 dark:border-slate-800">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 font-bold">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{r.name}</h3>
                      <p className="text-[11px] font-mono text-slate-400">@{r.code}</p>
                    </div>
                  </div>

                  {r.isSystem ? (
                    <Badge variant="purple">系统内置</Badge>
                  ) : (
                    <Badge variant="info">自定义</Badge>
                  )}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 min-h-[36px] line-clamp-2">
                  {r.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                    <Users className="h-3.5 w-3.5 text-indigo-500" />
                    绑定用户: <strong>{r.userCount || 0}</strong> 人
                  </span>

                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                    {r.permissions.length} 项代码
                  </span>
                </div>
              </CardContent>

              <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50/80 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 rounded-b-xl">
                <PermissionGuard permission="role:edit">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    onClick={() => openEditModal(r)}
                  >
                    配置矩阵
                  </Button>
                </PermissionGuard>

                <PermissionGuard permission="role:delete">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="h-3.5 w-3.5 text-rose-500" />}
                    disabled={r.isSystem || r.code === 'admin'}
                    onClick={() => setDeletingRole(r)}
                    className="hover:text-rose-600"
                  >
                    删除
                  </Button>
                </PermissionGuard>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Role Modal */}
      <Modal
        isOpen={isAddModalOpen || !!editingRole}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingRole(null);
        }}
        size="xl"
        title={editingRole ? `配置角色权限矩阵 - [${editingRole.name}]` : '创建新 RBAC 授权角色'}
        description="选择勾选该角色可使用的操作控制代码"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingRole(null);
              }}
            >
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => (editingRole ? updateRoleMutation.mutate() : createRoleMutation.mutate())}
              isLoading={createRoleMutation.isPending || updateRoleMutation.isPending}
            >
              保存 RBAC 配置
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="角色名称"
              required
              placeholder="如：数据合规审计员"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
            />
            <Input
              label="角色唯一代码 (Code)"
              required
              placeholder="如：compliance_auditor"
              disabled={!!editingRole}
              value={newRoleCode}
              onChange={(e) => setNewRoleCode(e.target.value)}
              helperText={editingRole ? '创建后角色代码不可更改' : '全系统唯一字符串识别码'}
            />
          </div>

          <Textarea
            label="角色描述"
            placeholder="清晰描述该角色的职能与可访问模块范围..."
            value={newRoleDesc}
            onChange={(e) => setNewRoleDesc(e.target.value)}
          />

          {/* Permissions Group Checkbox Matrix */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                可分配功能权限矩阵列表
              </span>
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                已选中 {selectedPermissions.length} / {permissions.length} 项权限
              </span>
            </div>

            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              {Object.entries(permissionsByModule).map(([moduleName, modulePerms]) => {
                const moduleCodes = modulePerms.map((p) => p.code);
                const allSelected = moduleCodes.every((code) => selectedPermissions.includes(code));

                return (
                  <div
                    key={moduleName}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/40"
                  >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {moduleName} 模块
                        </span>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleModulePermissions(modulePerms)}
                        className="text-[11px] h-7 px-2"
                      >
                        {allSelected ? '取消全选模块' : '全选该模块'}
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {modulePerms.map((p) => {
                        const isChecked = selectedPermissions.includes(p.code);
                        return (
                          <div
                            key={p.code}
                            onClick={() => togglePermission(p.code)}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer select-none transition-all ${
                              isChecked
                                ? 'bg-indigo-50/80 border-indigo-200 dark:bg-indigo-950/60 dark:border-indigo-800/80'
                                : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-800'
                            }`}
                          >
                            <div className="mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0">
                              {isChecked ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4 text-slate-300 dark:text-slate-600" />}
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{p.name}</p>
                              <p className="text-[10px] font-mono text-slate-400 mt-0.5">{p.code}</p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{p.description}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Role Confirmation Modal */}
      <Modal
        isOpen={!!deletingRole}
        onClose={() => setDeletingRole(null)}
        title="删除 RBAC 角色规则"
        description="移除角色前请确认无绑定的有效用户"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingRole(null)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => deletingRole && deleteRoleMutation.mutate(deletingRole.id)}
              isLoading={deleteRoleMutation.isPending}
            >
              彻底删除
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-800 dark:text-rose-300 text-xs">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
          <p>
            准备删除角色: <strong>{deletingRole?.name}</strong> (@{deletingRole?.code})。
            删后关联账号将失去原角色下的全量控制权限。
          </p>
        </div>
      </Modal>
    </div>
  );
};
