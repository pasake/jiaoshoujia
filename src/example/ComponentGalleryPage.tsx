import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { DropdownSelect } from '../components/ui/DropdownSelect';
import { Switch } from '../components/ui/Switch';
import { Modal } from '../components/ui/Modal';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Pagination } from '../components/ui/Pagination';
import { useToast } from '../components/ui/Toast';
import { COMPONENT_SPECS, ComponentSpec } from './docs/componentSpecs';
import {
  Code,
  BookOpen,
  Check,
  Copy,
  Layers,
  Sparkles,
  MousePointer,
  CheckCircle2,
  AlertCircle,
  Info,
  Shield,
  Search,
  User,
  Lock,
  Mail,
  Sliders,
  ExternalLink,
  ChevronRight,
  Maximize2,
} from 'lucide-react';

export const ComponentGalleryPage: React.FC = () => {
  const toast = useToast();

  // Interactive Demo States
  const [activeTab, setActiveTab] = useState<'all' | 'basic' | 'form' | 'data' | 'feedback'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Button Demo States
  const [btnLoading, setBtnLoading] = useState(false);

  // Input & Select Demo States
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const [dropdownVal, setDropdownVal] = useState('manager');
  const [switchState, setSwitchState] = useState(true);

  // Modal Demo States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCloseOnOutside, setModalCloseOnOutside] = useState(true);
  const [modalSize, setModalSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');

  // Pagination Demo State
  const [currentPage, setCurrentPage] = useState(1);

  // Copy Snippet State
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success('代码已复制到剪贴板', '可直接粘贴到您的组件代码中使用。');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredSpecs = COMPONENT_SPECS.filter((spec) => {
    const matchesTab = activeTab === 'all' || spec.category === activeTab;
    const matchesSearch =
      spec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spec.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spec.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 text-white shadow-xl">
        <div className="absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-500/30 px-2.5 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-md border border-indigo-400/30">
                Component Library
              </span>
              <Badge variant="success">Example / 教程规范</Badge>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              系统组件使用规范与实操演示
            </h1>
            <p className="max-w-2xl text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
              这里汇总了当前 RBAC 管理系统全套 UI 组件的使用规范、API 属性定义、实时交互演练及复制代码教程。
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 p-3 text-xs backdrop-blur-md border border-white/10 space-y-1">
              <p className="font-bold text-white flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />
                全组件包含点击框外关闭支持
              </p>
              <p className="text-[11px] text-indigo-200">下拉框 (DropdownSelect) 与 模态框 (Modal) 均内置此逻辑</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <Button
            variant={activeTab === 'all' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('all')}
            className="text-xs"
          >
            全部组件 ({COMPONENT_SPECS.length})
          </Button>
          <Button
            variant={activeTab === 'basic' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('basic')}
            className="text-xs"
          >
            基础组件
          </Button>
          <Button
            variant={activeTab === 'form' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('form')}
            className="text-xs"
          >
            输入与选择
          </Button>
          <Button
            variant={activeTab === 'data' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('data')}
            className="text-xs"
          >
            数据与展示
          </Button>
          <Button
            variant={activeTab === 'feedback' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('feedback')}
            className="text-xs"
          >
            反馈与弹窗
          </Button>
        </div>

        <div className="relative w-full sm:w-64">
          <Input
            placeholder="搜索组件或属性..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4 text-slate-400" />}
          />
        </div>
      </div>

      {/* Live Interactive Testing Section */}
      <Card className="border-indigo-100 bg-indigo-50/30 dark:border-indigo-950/40 dark:bg-indigo-950/10">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-600 text-white">
              <MousePointer className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">交互试验场 (Click Outside & Interaction Sandbox)</CardTitle>
              <CardDescription className="text-xs">
                在此区域直接体验组件实时响应逻辑（包括点击框外自动关闭下拉框/弹窗、校验错误提示、全量Toast通知）。
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Live Dropdown Select with Click Outside */}
            <div className="space-y-2 rounded-xl bg-white p-4 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  1. 演示框外点击自动关闭 (DropdownSelect)
                </span>
                <Badge variant="info">Click Outside</Badge>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                点击展开下拉菜单后，点击此卡片外部或任意空白区域，菜单将自动触发关闭。
              </p>
              <DropdownSelect
                label="选择演示角色"
                value={dropdownVal}
                onChange={setDropdownVal}
                options={[
                  { value: 'admin', label: '超级管理员 (Super Admin)', description: '具备全量系统权限与无死角日志轨迹' },
                  { value: 'manager', label: '运营管理员 (Manager)', description: '允许管理用户与业务角色策略' },
                  { value: 'analyst', label: '数据分析师 (Analyst)', description: '具备只读数据与可视化报表权限' },
                  { value: 'viewer', label: '普通访客 (Guest)', description: '受限访问基础模块' },
                ]}
              />
              <div className="p-2 rounded-md bg-slate-50 text-[11px] text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                当前选中值: <code className="font-bold text-indigo-600 dark:text-indigo-400">{dropdownVal}</code>
              </div>
            </div>

            {/* Live Modal with Click Outside */}
            <div className="space-y-2 rounded-xl bg-white p-4 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    2. 演示框外遮罩关闭 (Modal Backdrop)
                  </span>
                  <Badge variant="success">Modal Backdrop</Badge>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  点击按钮打开对话框，点击弹窗外部黑色半透明遮罩背景或按 ESC 键即可关闭。
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Switch
                    label="开启框外点击关闭"
                    checked={modalCloseOnOutside}
                    onChange={setModalCloseOnOutside}
                  />
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                className="w-full mt-3 gap-1.5"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                打开测试 Modal 弹窗
              </Button>
            </div>

            {/* Live Toast Triggers */}
            <div className="space-y-2 rounded-xl bg-white p-4 border border-slate-200 dark:border-slate-800 dark:bg-slate-900 shadow-xs">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                3. 全局消息通知 (Toast Triggers)
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                点击下列按钮，测试屏幕右上角生成的动画反馈通知。
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300"
                  onClick={() =>
                    toast.success('操作成功！', '修改信息已即时落库保存。')
                  }
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 mr-1" />
                  Success Toast
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300"
                  onClick={() =>
                    toast.error('提交失败！', '缺少必须的安全令牌认证。')
                  }
                >
                  <AlertCircle className="h-3.5 w-3.5 text-rose-600 mr-1" />
                  Error Toast
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300"
                  onClick={() =>
                    toast.warning('风险预警！', '检测到当前 IP 出现异常频次。')
                  }
                >
                  <Sliders className="h-3.5 w-3.5 text-amber-600 mr-1" />
                  Warning Toast
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-900 dark:text-blue-300"
                  onClick={() =>
                    toast.info('系统公告', 'RBAC 规则字典将在今晚维护。')
                  }
                >
                  <Info className="h-3.5 w-3.5 text-blue-600 mr-1" />
                  Info Toast
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Modal Instance */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        closeOnOutsideClick={modalCloseOnOutside}
        title="测试模态框 (Modal Component)"
        size={modalSize}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              取消关闭
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                toast.success('确认模态框操作成功！');
                setIsModalOpen(false);
              }}
            >
              确认提交
            </Button>
          </>
        }
      >
        <div className="space-y-4 py-2">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900/50 dark:text-amber-300 text-xs">
            <p className="font-bold flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-600" />
              框外点击关闭机制 (Click Outside Backdrop)
            </p>
            <p className="mt-1 opacity-90 leading-relaxed">
              当前 <code className="font-bold">closeOnOutsideClick = {String(modalCloseOnOutside)}</code>。
              Try clicking anywhere on the dark backdrop overlay outside this card!
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">切换弹窗尺寸测试 (Size Variant):</p>
            <div className="flex items-center gap-2">
              {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                <Button
                  key={sz}
                  variant={modalSize === sz ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setModalSize(sz)}
                  className="text-xs uppercase"
                >
                  {sz}
                </Button>
              ))}
            </div>
          </div>

          <Input label="测试弹窗内部表单" placeholder="请输入任意内容..." />
        </div>
      </Modal>

      {/* Component Specification List Cards */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            组件 API 说明与使用规范指南
          </h2>
          <span className="text-xs text-slate-500">共匹配 {filteredSpecs.length} 个规范定义</span>
        </div>

        {filteredSpecs.map((spec) => (
          <Card key={spec.id} className="overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="bg-slate-50/60 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold shadow-md shadow-indigo-500/20">
                    {spec.name.substring(0, 1)}
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {spec.title}
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                      {spec.description}
                    </CardDescription>
                  </div>
                </div>

                <Badge
                  variant={
                    spec.category === 'basic'
                      ? 'default'
                      : spec.category === 'form'
                      ? 'info'
                      : spec.category === 'data'
                      ? 'success'
                      : 'warning'
                  }
                >
                  {spec.category.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* Component Live Render Preview Section */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  渲染效果预览 (Live Component Preview)
                </p>
                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40 min-h-[100px] flex items-center justify-center">
                  {/* Button Demo */}
                  {spec.id === 'button' && (
                    <div className="flex flex-wrap items-center gap-3">
                      <Button variant="primary" size="md">
                        Primary Button
                      </Button>
                      <Button variant="secondary" size="md">
                        Secondary
                      </Button>
                      <Button variant="outline" size="md">
                        Outline
                      </Button>
                      <Button variant="ghost" size="md">
                        Ghost
                      </Button>
                      <Button variant="danger" size="md">
                        Danger
                      </Button>
                      <Button
                        variant="primary"
                        size="md"
                        isLoading={btnLoading}
                        onClick={() => {
                          setBtnLoading(true);
                          setTimeout(() => setBtnLoading(false), 2000);
                        }}
                      >
                        {btnLoading ? '提交中...' : '点击触发 Loading'}
                      </Button>
                    </div>
                  )}

                  {/* Badge Demo */}
                  {spec.id === 'badge' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">Default</Badge>
                      <Badge variant="success">Success / 启用</Badge>
                      <Badge variant="warning">Warning / 待定</Badge>
                      <Badge variant="danger">Danger / 禁用</Badge>
                      <Badge variant="info">Info / 信息</Badge>
                      <Badge variant="outline">Outline</Badge>
                    </div>
                  )}

                  {/* Input Demo */}
                  {spec.id === 'input' && (
                    <div className="w-full max-w-md space-y-3">
                      <Input
                        label="用户名"
                        placeholder="请输入您的登录账号"
                        value={inputValue}
                        onChange={(e) => {
                          setInputValue(e.target.value);
                          if (e.target.value.length < 3) {
                            setInputError('用户名长度不得少于 3 个字符');
                          } else {
                            setInputError('');
                          }
                        }}
                        error={inputError}
                        required
                        leftIcon={<User className="h-4 w-4 text-slate-400" />}
                        helperText="实时输入测试，少于3个字将触发错误高亮"
                      />
                    </div>
                  )}

                  {/* Select & DropdownSelect Demo */}
                  {spec.id === 'select' && (
                    <div className="w-full max-w-md space-y-4">
                      <DropdownSelect
                        label="自定义下拉菜单 (DropdownSelect - 点击框外收起)"
                        value={dropdownVal}
                        onChange={setDropdownVal}
                        options={[
                          { value: 'admin', label: '超级管理员 (admin)', description: '具备全量系统权限' },
                          { value: 'manager', label: '运营管理员 (manager)', description: '业务数据维护' },
                          { value: 'analyst', label: '数据分析师 (analyst)', description: '报表查看与导出' },
                        ]}
                      />
                      <Select
                        label="标准原生 Select"
                        options={[
                          { value: 'low', label: '低安全级别 (Low)' },
                          { value: 'medium', label: '中等安全级别 (Medium)' },
                          { value: 'critical', label: '高危权限级别 (Critical)' },
                        ]}
                      />
                    </div>
                  )}

                  {/* Switch Demo */}
                  {spec.id === 'switch' && (
                    <div className="flex flex-col gap-3">
                      <Switch
                        label="启用 MFA 多因子二次登录校验"
                        description="登录时需要绑定手机验证码"
                        checked={switchState}
                        onChange={setSwitchState}
                      />
                    </div>
                  )}

                  {/* Modal Preview */}
                  {spec.id === 'modal' && (
                    <div className="text-center space-y-2">
                      <Button variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>
                        点击体验 Modal (支持框外点击关闭)
                      </Button>
                    </div>
                  )}

                  {/* Card Demo */}
                  {spec.id === 'card' && (
                    <Card className="w-full max-w-sm">
                      <CardHeader>
                        <CardTitle className="text-sm font-bold">示例卡片标题</CardTitle>
                        <CardDescription className="text-xs">描述内容文本占位...</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          卡片内部包含高对比度分界线与自动主题响应背景。
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Table Demo */}
                  {spec.id === 'table' && (
                    <div className="w-full overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>模块名称</TableHead>
                            <TableHead>代码标识</TableHead>
                            <TableHead>审计状态</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-bold text-xs">用户管理</TableCell>
                            <TableCell className="font-mono text-xs">user:read</TableCell>
                            <TableCell>
                              <Badge variant="success">已授权</Badge>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-bold text-xs">系统安全</TableCell>
                            <TableCell className="font-mono text-xs">settings:edit</TableCell>
                            <TableCell>
                              <Badge variant="warning">审计中</Badge>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  {/* Toast Demo */}
                  {spec.id === 'toast' && (
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          toast.success('提示测试', '收到一条全局组件通知消息')
                        }
                      >
                        触发 Toast 弹窗
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Usage Guidelines List */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  设计与使用规范 (Design & Usage Guidelines)
                </p>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {spec.guidelines.map((guide, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {idx + 1}
                      </span>
                      <span>{guide}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Props Spec Table */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  API 属性定义 (Props Specification Table)
                </p>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="p-2.5">属性名 (Prop)</th>
                        <th className="p-2.5">类型 (Type)</th>
                        <th className="p-2.5">默认值 (Default)</th>
                        <th className="p-2.5">说明描述</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-400">
                      {spec.props.map((p) => (
                        <tr key={p.name} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                          <td className="p-2.5 font-mono text-indigo-600 dark:text-indigo-400 font-bold">{p.name}</td>
                          <td className="p-2.5 font-mono text-slate-500">{p.type}</td>
                          <td className="p-2.5 font-mono text-slate-400">{p.default || '-'}</td>
                          <td className="p-2.5">{p.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Code Snippet */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    代码范例 (Code Example)
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-indigo-600 dark:text-indigo-400"
                    onClick={() => handleCopyCode(spec.id, spec.codeSnippet)}
                  >
                    {copiedId === spec.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500 mr-1" />
                        已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 mr-1" />
                        复制代码
                      </>
                    )}
                  </Button>
                </div>
                <div className="relative rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100 overflow-x-auto shadow-inner border border-slate-800">
                  <pre>{spec.codeSnippet}</pre>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
