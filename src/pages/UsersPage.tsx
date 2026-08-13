import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { mockApi } from '../services/mockApi';
import { User, UserFormData, Role } from '../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Switch } from '../components/ui/Switch';
import { Pagination } from '../components/ui/Pagination';
import { useToast } from '../components/ui/Toast';
import { PermissionGuard } from '../components/common/PermissionGuard';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  Search,
  Edit2,
  Trash2,
  KeyRound,
  Shield,
  RotateCcw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';

// Zod Schema for User Create/Edit Form Validation
const userFormSchema = z.object({
  username: z
    .string()
    .min(3, '用户名最少需要 3 个字符')
    .max(20, '用户名不能超过 20 个字符')
    .regex(/^[a-zA-Z0-9_]+$/, '用户名仅能包含英文字母、数字和下划线'),
  name: z.string().min(2, '请输入真实姓名（至少2字）'),
  email: z.string().email('请输入有效的电子邮箱地址'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的 11 位手机号码'),
  department: z.string().min(1, '请输入所属部门名称'),
  roleId: z.string().min(1, '请选择分配的角色'),
  status: z.enum(['active', 'disabled', 'locked']),
});

type UserFormValues = z.infer<typeof userFormSchema>;

export const UsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selected row IDs for batch action
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [resetPassUser, setResetPassUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('123456');

  // TanStack Query: Fetch users list
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', searchTerm, roleFilter, statusFilter],
    queryFn: () => mockApi.getUsers({ search: searchTerm, roleId: roleFilter, status: statusFilter }),
  });

  // Fetch roles list for select options
  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => mockApi.getRoles(),
  });

  // Mutations
  const createUserMutation = useMutation({
    mutationFn: (data: UserFormData) => mockApi.createUser(data, currentUser?.username),
    onSuccess: (newUser) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      toast.success('用户创建成功', `新增用户 [${newUser.username}] 已写入系统`);
      setIsAddModalOpen(false);
      resetAddForm();
    },
    onError: (err: Error) => {
      toast.error('创建用户失败', err.message);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UserFormData> }) =>
      mockApi.updateUser(id, data, currentUser?.username),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.success('资料修改成功', `用户 [${updated.username}] 信息已更新`);
      setEditingUser(null);
    },
    onError: (err: Error) => {
      toast.error('更新失败', err.message);
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: User['status'] }) =>
      mockApi.toggleUserStatus(id, status, currentUser?.username),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.info('账号状态变更', `用户 [${updated.username}] 已调整为 ${updated.status === 'active' ? '启用' : '冻结'}`);
    },
    onError: (err: Error) => {
      toast.error('操作失败', err.message);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => mockApi.deleteUser(id, currentUser?.username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['analyticsSummary'] });
      toast.warning('账号已删除', '目标用户已被成功从系统移除');
      setDeletingUser(null);
    },
    onError: (err: Error) => {
      toast.error('删除失败', err.message);
    },
  });

  const batchDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => mockApi.batchDeleteUsers(ids, currentUser?.username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      toast.warning('批量删除完成', `已清理 ${selectedIds.length} 个账号`);
      setSelectedIds([]);
    },
    onError: (err: Error) => {
      toast.error('批量删除失败', err.message);
    },
  });

  // React Hook Form setups
  const {
    register: registerAdd,
    handleSubmit: handleSubmitAdd,
    reset: resetAddForm,
    formState: { errors: errorsAdd },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: '',
      name: '',
      email: '',
      phone: '',
      department: '技术研发部',
      roleId: roles[0]?.id || 'r_admin',
      status: 'active',
    },
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEditForm,
    formState: { errors: errorsEdit },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
  });

  const openEditModal = (u: User) => {
    setEditingUser(u);
    resetEditForm({
      username: u.username,
      name: u.name,
      email: u.email,
      phone: u.phone,
      department: u.department,
      roleId: u.roleId,
      status: u.status,
    });
  };

  // Pagination calculation
  const totalItems = users.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedUsers = users.slice((page - 1) * pageSize, page * pageSize);

  // Batch selections
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedUsers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedUsers.map((u) => u.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>用户账号与 RBAC 归属管理</CardTitle>
              <CardDescription>管理系统用户账号、检索通讯录并进行角色动态授权</CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <PermissionGuard permission="user:delete">
                {selectedIds.length > 0 && (
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={<Trash2 className="h-4 w-4" />}
                    onClick={() => batchDeleteMutation.mutate(selectedIds)}
                    isLoading={batchDeleteMutation.isPending}
                  >
                    批量删除 ({selectedIds.length})
                  </Button>
                )}
              </PermissionGuard>

              <PermissionGuard permission="user:create">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<UserPlus className="h-4 w-4" />}
                  onClick={() => setIsAddModalOpen(true)}
                >
                  新增用户账号
                </Button>
              </PermissionGuard>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
            <div className="sm:col-span-2">
              <Input
                placeholder="搜索用户名 / 姓名 / 邮箱 / 手机号..."
                leftIcon={<Search className="h-4 w-4" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              options={[
                { value: 'all', label: '全部角色 (All Roles)' },
                ...roles.map((r) => ({ value: r.id, label: r.name })),
              ]}
            />

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'all', label: '全部状态 (All Status)' },
                { value: 'active', label: '正常启用' },
                { value: 'disabled', label: '账号冻结' },
              ]}
            />
          </div>

          {/* User Table */}
          {isLoading ? (
            <div className="py-12 text-center text-slate-400">加载用户数据中...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length > 0 && selectedIds.length === paginatedUsers.length}
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </TableHead>
                  <TableHead>用户信息</TableHead>
                  <TableHead>所属部门</TableHead>
                  <TableHead>绑定 RBAC 角色</TableHead>
                  <TableHead>账号状态</TableHead>
                  <TableHead>最近登录</TableHead>
                  <TableHead className="text-right">操作授权</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-8 text-center text-slate-400">
                      未找到符合条件的用户数据
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedUsers.map((u) => {
                    const isSelected = selectedIds.includes(u.id);
                    return (
                      <TableRow key={u.id} className={isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectOne(u.id)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img src={u.avatar} alt={u.name} className="h-9 w-9 rounded-full object-cover border" />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-slate-100">{u.name}</p>
                              <p className="text-[11px] text-slate-400">@{u.username} · {u.email}</p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{u.department}</span>
                        </TableCell>

                        <TableCell>
                          <Badge variant={u.roleCode === 'admin' ? 'info' : 'purple'} dot>
                            <Shield className="h-3 w-3 mr-1 inline" />
                            {u.roleName}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <PermissionGuard
                            permission="user:status"
                            fallback={
                              <Badge variant={u.status === 'active' ? 'success' : 'danger'}>
                                {u.status === 'active' ? '正常' : '已冻结'}
                              </Badge>
                            }
                          >
                            <Switch
                              checked={u.status === 'active'}
                              onChange={(checked) =>
                                toggleStatusMutation.mutate({
                                  id: u.id,
                                  status: checked ? 'active' : 'disabled',
                                })
                              }
                              size="sm"
                              label={u.status === 'active' ? '正常' : '已冻结'}
                            />
                          </PermissionGuard>
                        </TableCell>

                        <TableCell className="text-xs text-slate-400">{u.lastLoginAt}</TableCell>

                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <PermissionGuard permission="user:edit">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openEditModal(u)}
                                title="编辑用户资料"
                                className="h-8 w-8 text-slate-600 hover:text-indigo-600"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                            </PermissionGuard>

                            <PermissionGuard permission="user:edit">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setResetPassUser(u)}
                                title="重置密码"
                                className="h-8 w-8 text-slate-600 hover:text-amber-600"
                              >
                                <KeyRound className="h-3.5 w-3.5" />
                              </Button>
                            </PermissionGuard>

                            <PermissionGuard permission="user:delete">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeletingUser(u)}
                                title="删除用户"
                                disabled={u.username === 'admin'}
                                className="h-8 w-8 text-slate-600 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </PermissionGuard>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}

          {/* Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={(p) => setPage(p)}
            onPageSizeChange={(s) => {
              setPageSize(s);
              setPage(1);
            }}
          />
        </CardContent>
      </Card>

      {/* Add User Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="新增系统用户 (Zod 校验)"
        description="添加新账号并指定其在系统内的 RBAC 授权角色"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmitAdd((data) => createUserMutation.mutate(data))}
              isLoading={createUserMutation.isPending}
            >
              确认创建
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="登录用户名"
              required
              placeholder="如 admin_ops"
              {...registerAdd('username')}
              error={errorsAdd.username?.message}
            />
            <Input
              label="真实姓名"
              required
              placeholder="如 李华"
              {...registerAdd('name')}
              error={errorsAdd.name?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="电子邮箱"
              type="email"
              required
              placeholder="user@system.com"
              {...registerAdd('email')}
              error={errorsAdd.email?.message}
            />
            <Input
              label="手机号码"
              required
              placeholder="13800138000"
              {...registerAdd('phone')}
              error={errorsAdd.phone?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="所属部门"
              placeholder="如 核心技术研发部"
              {...registerAdd('department')}
              error={errorsAdd.department?.message}
            />

            <Select
              label="分配 RBAC 角色"
              required
              options={roles.map((r) => ({ value: r.id, label: `${r.name} (${r.code})` }))}
              {...registerAdd('roleId')}
              error={errorsAdd.roleId?.message}
            />
          </div>

          <Select
            label="账号初始状态"
            options={[
              { value: 'active', label: '正常启用' },
              { value: 'disabled', label: '冻结封禁' },
            ]}
            {...registerAdd('status')}
            error={errorsAdd.status?.message}
          />
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title={`编辑用户 [${editingUser?.username}]`}
        description="修改基础通讯属性与权限角色关联"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmitEdit((data) => {
                if (editingUser) {
                  updateUserMutation.mutate({ id: editingUser.id, data });
                }
              })}
              isLoading={updateUserMutation.isPending}
            >
              保存更新
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <Input
            label="真实姓名"
            required
            {...registerEdit('name')}
            error={errorsEdit.name?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="电子邮箱"
              type="email"
              required
              {...registerEdit('email')}
              error={errorsEdit.email?.message}
            />
            <Input
              label="手机号码"
              required
              {...registerEdit('phone')}
              error={errorsEdit.phone?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="所属部门"
              {...registerEdit('department')}
              error={errorsEdit.department?.message}
            />

            <Select
              label="调整 RBAC 角色"
              options={roles.map((r) => ({ value: r.id, label: `${r.name} (${r.code})` }))}
              {...registerEdit('roleId')}
              error={errorsEdit.roleId?.message}
            />
          </div>

          <Select
            label="账号状态"
            options={[
              { value: 'active', label: '正常启用' },
              { value: 'disabled', label: '冻结封禁' },
            ]}
            {...registerEdit('status')}
            error={errorsEdit.status?.message}
          />
        </form>
      </Modal>

      {/* Delete User Confirmation Modal */}
      <Modal
        isOpen={!!deletingUser}
        onClose={() => setDeletingUser(null)}
        title="确认要删除该用户账号吗？"
        description="此敏感操作无法撤销，请谨慎决策"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingUser(null)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={() => deletingUser && deleteUserMutation.mutate(deletingUser.id)}
              isLoading={deleteUserMutation.isPending}
            >
              确认彻底删除
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-800 dark:text-rose-300 text-xs">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p>
            将被删除的用户: <strong>{deletingUser?.name}</strong> (@{deletingUser?.username})。
            删除后，该用户的角色授权与操作记录将被清除。
          </p>
        </div>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={!!resetPassUser}
        onClose={() => setResetPassUser(null)}
        title={`重置用户 [${resetPassUser?.username}] 密码`}
        description="为该账号重置安全凭证"
        footer={
          <>
            <Button variant="outline" onClick={() => setResetPassUser(null)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                toast.success('密码重置成功', `用户 ${resetPassUser?.username} 新密码已重置为: ${newPassword}`);
                setResetPassUser(null);
              }}
            >
              确认重置
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="自定义新密码"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="重置后，该用户下次登录将需使用此初始新密码"
          />
        </div>
      </Modal>
    </div>
  );
};
