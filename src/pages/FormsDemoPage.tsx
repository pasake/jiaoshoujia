import React from 'react';
import { useForm, useController } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Switch } from '../components/ui/Switch';
import { useToast } from '../components/ui/Toast';
import { mockApi } from '../services/mockApi';
import { useAuth } from '../context/AuthContext';
import {
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Upload,
  Send,
  RotateCcw,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';

// Zod Schema for Complex Multi-Field Validation Form
const complexFormSchema = z
  .object({
    projectName: z
      .string()
      .min(3, '项目名称不得少于 3 个字符')
      .max(30, '项目名称不能超过 30 个字符'),
    projectCode: z
      .string()
      .regex(/^[A-Z0-9_-]{4,12}$/, '项目代码必须由 4-12 位大写字母、数字或下划线组成 (如 PROJ_2026)'),
    category: z.string().min(1, '请选择项目分类'),
    budget: z
      .number()
      .min(1000, '最低预算申请金额为 1,000 元')
      .max(10000000, '最高预算申请额度为 10,000,000 元'),
    emailNotification: z.boolean(),
    contactEmail: z.string().optional(),
    securityLevel: z.enum(['low', 'medium', 'high', 'critical']),
    description: z.string().min(10, '说明描述不得少于 10 个字').max(500, '不能超过 500 字'),
    agreement: z.boolean().refine((val) => val === true, {
      message: '您必须勾选并同意《安全合规操作承诺书》',
    }),
  })
  .refine(
    (data) => {
      // Conditional validation logic
      if (data.emailNotification) {
        return !!data.contactEmail && z.string().email().safeParse(data.contactEmail).success;
      }
      return true;
    },
    {
      message: '开启邮件通知时，必须填写格式正确的联系人电子邮箱',
      path: ['contactEmail'],
    }
  );

type ComplexFormValues = z.infer<typeof complexFormSchema>;

export const FormsDemoPage: React.FC = () => {
  const toast = useToast();
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors, isSubmitting, isValid, touchedFields },
  } = useForm<ComplexFormValues>({
    resolver: zodResolver(complexFormSchema),
    mode: 'onChange',
    defaultValues: {
      projectName: '核心RBAC增强扩容计划',
      projectCode: 'RBAC_2026',
      category: 'security',
      budget: 50000,
      emailNotification: true,
      contactEmail: 'security@company.com',
      securityLevel: 'high',
      description: '针对企业级后台管理系统进行细粒度权限代码拆分与审计轨道的实时同步升级项目。',
      agreement: true,
    },
  });

  const watchEmailNotif = watch('emailNotification');

  // Submit mutation with TanStack Query simulation
  const submitFormMutation = useMutation({
    mutationFn: async (data: ComplexFormValues) => {
      // Simulate backend validation & storing log
      await mockApi.addAuditLog({
        username: user?.username || 'admin',
        action: '提交复杂表单校验',
        module: '功能示例',
        method: 'POST /api/forms/demo',
        status: 'success',
        details: `提交项目 [${data.projectName}] (${data.projectCode})，预算：¥${data.budget}`,
      });
      return data;
    },
    onSuccess: (data) => {
      toast.success('表单校验通过并提交成功！', `项目 [${data.projectName}] 提交日志已记录`);
    },
    onError: (err: Error) => {
      toast.error('表单校验提交失败', err.message);
    },
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 font-bold">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>高阶表单验证与数据同步 (React Hook Form + Zod)</CardTitle>
                <CardDescription>
                  内置字符匹配、条件关联校验、数字范围预检与 TanStack Query 异步提交
                </CardDescription>
              </div>
            </div>

            <Badge variant="info">
              <Sparkles className="h-3 w-3 mr-1" />
              实时校验已开启
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit((data) => submitFormMutation.mutate(data))}
            className="space-y-6"
          >
            {/* Row 1: Project Name & Code */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="项目名称"
                required
                placeholder="如：RBAC 权限演进架构"
                {...register('projectName')}
                error={errors.projectName?.message}
                helperText="支持 3-30 个字符描述"
              />

              <Input
                label="项目统一代码 (RegEx校验)"
                required
                placeholder="如：PROJ_2026"
                {...register('projectCode')}
                error={errors.projectCode?.message}
                helperText="必须为大写字母/数字/下划线组合"
              />
            </div>

            {/* Row 2: Category & Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="项目分类"
                required
                options={[
                  { value: 'security', label: '信息安全与RBAC' },
                  { value: 'data', label: '大数据分析与图表' },
                  { value: 'infrastructure', label: '云端容器与基础设施' },
                  { value: 'audit', label: '合规与审计跟踪' },
                ]}
                {...register('category')}
                error={errors.category?.message}
              />

              <Input
                label="研发预估预算 (人民币 元)"
                type="number"
                required
                placeholder="50000"
                {...register('budget', { valueAsNumber: true })}
                error={errors.budget?.message}
                helperText="申请金额限制在 1,000 ~ 10,000,000 元"
              />
            </div>

            {/* Row 3: Security Level & Conditional Switch */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
              <Select
                label="安全评级与隔离级别"
                required
                options={[
                  { value: 'low', label: 'Low - 基础内部测试' },
                  { value: 'medium', label: 'Medium - 标准生产环境' },
                  { value: 'high', label: 'High - 高级防护等级' },
                  { value: 'critical', label: 'Critical - 核心金库与审计' },
                ]}
                {...register('securityLevel')}
                error={errors.securityLevel?.message}
              />

              <div className="flex flex-col justify-center space-y-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  开启即时邮件变动预警 (关联条件校验)
                </span>
                <div className="flex items-center gap-3">
                  <Switch
                    checked={watchEmailNotif}
                    onChange={(checked) => setValue('emailNotification', checked)}
                    label={watchEmailNotif ? '已开启通知' : '已关闭'}
                  />
                </div>
              </div>
            </div>

            {/* Conditional Email Field */}
            {watchEmailNotif && (
              <div className="animate-in fade-in duration-200">
                <Input
                  label="联系人预警电子邮箱"
                  type="email"
                  required
                  placeholder="security@company.com"
                  {...register('contactEmail')}
                  error={errors.contactEmail?.message}
                  helperText="开启通知后，该邮箱字段变为强校验必填"
                />
              </div>
            )}

            {/* Description Textarea */}
            <Textarea
              label="项目详细规划与安全说明"
              required
              rows={4}
              placeholder="请输入至少 10 个字的详细申请说明..."
              {...register('description')}
              error={errors.description?.message}
            />

            {/* Agreement Checkbox */}
            <div className="flex items-start gap-2.5 p-3 rounded-lg border border-indigo-100 bg-indigo-50/50 dark:border-indigo-950 dark:bg-indigo-950/20">
              <input
                type="checkbox"
                id="agreement"
                className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                {...register('agreement')}
              />
              <label htmlFor="agreement" className="text-xs text-slate-700 dark:text-slate-300 select-none cursor-pointer">
                我已仔细阅读并确认符合系统《企业信息合规与 RBAC 动态授权管理准则》，保证提交信息的真实性与合规性。
              </label>
            </div>
            {errors.agreement && (
              <p className="text-xs text-rose-500 font-medium">{errors.agreement.message}</p>
            )}

            {/* Actions Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => reset()}
              >
                重置表单
              </Button>

              <Button
                type="submit"
                variant="primary"
                leftIcon={<Send className="h-4 w-4" />}
                isLoading={submitFormMutation.isPending}
              >
                验证并异步提交数据
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
