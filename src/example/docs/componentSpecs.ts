export interface ComponentSpec {
  id: string;
  name: string;
  title: string;
  category: 'basic' | 'form' | 'data' | 'feedback';
  description: string;
  guidelines: string[];
  props: {
    name: string;
    type: string;
    default?: string;
    description: string;
  }[];
  codeSnippet: string;
}

export const COMPONENT_SPECS: ComponentSpec[] = [
  {
    id: 'button',
    name: 'Button',
    title: '按钮组件 (Button)',
    category: 'basic',
    description: '用于触发关联操作或系统命令的基础按钮，支持多种变体、尺寸、加载状态及图标包含。',
    guidelines: [
      '主按钮 (variant="primary") 每个页面区块内原则上只使用 1 个，作为核心行动点 (CTA)。',
      '危险操作（如删除、冻结账号）使用 danger 变体，并优先通过二次确认 Modal 弹窗进行防御。',
      '长耗时异步请求（如提交表单、导出文件）必须配置 isLoading={true} 阻止重复点击。',
      '无文字仅图标的按钮需搭配 aria-label 或 title 属性保障无障碍访问。',
    ],
    props: [
      { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'", default: "'primary'", description: '按钮外观视觉样式样式变体' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'icon'", default: "'md'", description: '按钮尺寸规格' },
      { name: 'isLoading', type: 'boolean', default: 'false', description: '是否展示 Spinner 加载转圈动画' },
      { name: 'disabled', type: 'boolean', default: 'false', description: '禁用状态，阻止所有鼠标事件' },
    ],
    codeSnippet: `<Button variant="primary" size="md" isLoading={isSubmitting} onClick={handleSubmit}>
  保存提交
</Button>
<Button variant="outline" size="sm">取消</Button>
<Button variant="danger" size="sm" onClick={handleDelete}>删除账号</Button>`,
  },
  {
    id: 'badge',
    name: 'Badge',
    title: '徽章标签 (Badge)',
    category: 'basic',
    description: '用于突出显示状态、分类标记、数量统计或警示信息的小型轻量标签。',
    guidelines: [
      '状态映射应当保持语义统一：成功为 success(绿)，警告为 warning(黄/橙)，危险为 danger(红)，信息为 info(蓝/紫)。',
      '文字尽量简短精炼，建议不超过 6 个汉字。',
    ],
    props: [
      { name: 'variant', type: "'default' | 'success' | 'warning' | 'danger' | 'outline' | 'info'", default: "'default'", description: '徽章颜色语义风格' },
      { name: 'children', type: 'React.ReactNode', description: '徽章内部展现的标签文本或图标' },
    ],
    codeSnippet: `<Badge variant="success">已启用</Badge>
<Badge variant="warning">待审核</Badge>
<Badge variant="danger">已锁定</Badge>
<Badge variant="info">Role: Admin</Badge>`,
  },
  {
    id: 'input',
    name: 'Input & Textarea',
    title: '输入框与文本域 (Input / Textarea)',
    category: 'form',
    description: '表单高频控件，支持左/右两侧图标插槽、表单校验错误提示 (error) 及辅助说明文本 (helperText)。',
    guidelines: [
      '必填字段必须传递 required 属性，系统会在 Label 右侧自动渲染红色星号 (*)。',
      '当表单校验失败时传入 error 字符串，输入框自动呈红框高亮并展示错误消息。',
      '可通过 leftIcon 传入搜索图标等装饰。',
    ],
    props: [
      { name: 'label', type: 'string', description: '输入框上方标题文本' },
      { name: 'error', type: 'string', description: '表单校验失败时的错误消息（呈红色提示）' },
      { name: 'helperText', type: 'string', description: '底部辅助解释说明文字' },
      { name: 'leftIcon', type: 'React.ReactNode', description: '左侧输入框图标插槽' },
    ],
    codeSnippet: `<Input
  label="用户邮箱"
  placeholder="name@company.com"
  leftIcon={<Mail className="h-4 w-4 text-slate-400" />}
  error={errors.email?.message}
  required
/>`,
  },
  {
    id: 'select',
    name: 'Select & DropdownSelect',
    title: '下拉选择框 (Select & DropdownSelect)',
    category: 'form',
    description: '包含原生高性能 Select 和自定义浮层 DropdownSelect，支持关键词搜索、图标插槽及点击框外自动关闭 (Click Outside)。',
    guidelines: [
      '点击下拉框外区域或按 Escape 键均可触发自动收起与关闭。',
      '当选项数量大于 5 项时，推荐开启 searchable 搜索过滤。',
      '每一个选项可定义独立图标与细化 description 说明。',
    ],
    props: [
      { name: 'value', type: 'string', description: '当前绑定的选择值' },
      { name: 'options', type: 'DropdownOption[]', description: '选项数组 { value, label, description, icon }' },
      { name: 'searchable', type: 'boolean', default: 'true', description: '是否在下拉弹窗顶部开启关键字实时搜索过滤' },
      { name: 'onChange', type: '(value: string) => void', description: '选中事件回调' },
    ],
    codeSnippet: `<DropdownSelect
  label="所属权限角色"
  value={selectedRole}
  onChange={setSelectedRole}
  options={[
    { value: 'admin', label: '超级管理员', description: '具备系统最高全量权限' },
    { value: 'manager', label: '运营管理员', description: '可配置大部分业务参数' },
  ]}
/>`,
  },
  {
    id: 'switch',
    name: 'Switch',
    title: '开关控件 (Switch)',
    category: 'form',
    description: '用于状态切换（开启/关闭、允许/禁止）的互斥开关，支持点击平滑过渡动画。',
    guidelines: [
      '开关操作应立即产生预期变更或触发表单联动。',
      '必须配有明确的 Label 与辅助描述，避免歧义。',
    ],
    props: [
      { name: 'checked', type: 'boolean', description: '开关当前开启或关闭状态' },
      { name: 'onChange', type: '(checked: boolean) => void', description: '切换回调' },
      { name: 'label', type: 'string', description: '开关右侧或上方说明文本' },
    ],
    codeSnippet: `<Switch
  label="开启强双因子验证 (MFA)"
  description="登录时强制请求手机动态短信码验证"
  checked={mfaEnabled}
  onChange={setMfaEnabled}
/>`,
  },
  {
    id: 'modal',
    name: 'Modal',
    title: '模态对话框 (Modal)',
    category: 'feedback',
    description: '覆盖在主界面之上的浮层窗口，用于关键确认、数据表单编辑或重要详情展示。支持遮罩点击框外关闭与 ESC 快捷关闭。',
    guidelines: [
      '用户点击模态框外部遮罩背景（Backdrop）或右上角关闭按钮均能触发 onClose 关闭逻辑。',
      '支持 sm, md, lg, xl, 2xl 5 种响应式宽度比例。',
      '底部 Footer 按钮对齐规范：次要取消按钮在左，主要确认/提交按钮在右。',
    ],
    props: [
      { name: 'isOpen', type: 'boolean', description: '控制对话框打开/隐藏状态' },
      { name: 'onClose', type: '() => void', description: '关闭对话框触发回调' },
      { name: 'closeOnOutsideClick', type: 'boolean', default: 'true', description: '点击背景框外区域是否自动关闭 Modal' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | '2xl'", default: "'md'", description: '对话框最大宽度比例' },
    ],
    codeSnippet: `<Modal
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  closeOnOutsideClick={true}
  title="编辑角色权限授权"
  footer={
    <>
      <Button variant="outline" onClick={() => setIsModalOpen(false)}>取消</Button>
      <Button variant="primary" onClick={handleSave}>确定保存</Button>
    </>
  }
>
  <p>模态框内容区块，点击遮罩背景外部可自动触发 onClose 关闭。</p>
</Modal>`,
  },
  {
    id: 'card',
    name: 'Card',
    title: '卡片容器 (Card)',
    category: 'data',
    description: '基础内容容器，划分模块层级，搭配 CardHeader, CardTitle, CardDescription, CardContent 及 CardFooter 使用。',
    guidelines: [
      '使用 1px slate-200 / slate-800 细边框，配以 rounded-xl 圆角与内阴影。',
      '卡片与卡片之间保持 16px (gap-4) 以上的网格间距。',
    ],
    props: [
      { name: 'children', type: 'React.ReactNode', description: '卡片内部结构' },
      { name: 'className', type: 'string', description: '自定义 Tailwind 样式类' },
    ],
    codeSnippet: `<Card>
  <CardHeader>
    <CardTitle>模块标题</CardTitle>
    <CardDescription>这里是模块描述信息说明</CardDescription>
  </CardHeader>
  <CardContent>
    卡片主体数据...
  </CardContent>
</Card>`,
  },
  {
    id: 'table',
    name: 'Table',
    title: '数据表格 (Table)',
    category: 'data',
    description: '展示结构化列表数据，支持表头、单元格高亮、悬浮效果以及响应式水平滚动。',
    guidelines: [
      '配合 TableHeader, TableBody, TableRow, TableHead, TableCell 统一布局。',
      '包含无数据时的 EmptyState 占位呈现。',
    ],
    props: [
      { name: 'children', type: 'React.ReactNode', description: 'HTML 表格节点组合' },
    ],
    codeSnippet: `<Table>
  <TableHeader>
    <TableRow>
      <TableHead>用户名称</TableHead>
      <TableHead>角色代码</TableHead>
      <TableHead>状态</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell className="font-semibold">张三</TableCell>
      <TableCell>admin</TableCell>
      <TableCell><Badge variant="success">正常</Badge></TableCell>
    </TableRow>
  </TableBody>
</Table>`,
  },
  {
    id: 'toast',
    name: 'Toast',
    title: '全局消息通知 (Toast)',
    category: 'feedback',
    description: '浮动在屏幕右上角的操作反馈轻量通知，支持 success, error, warning, info 4 种状态及自动定时消失。',
    guidelines: [
      '通过 useToastContext() 全局调用 toast.success("成功提示") 或 toast.error("错误原因")。',
      '建议单条提示字数不超过 30 个字，并控制在 3-5 秒内自动关闭。',
    ],
    props: [
      { name: 'type', type: "'success' | 'error' | 'warning' | 'info'", description: '通知提示类型' },
      { name: 'message', type: 'string', description: '主提示内容' },
      { name: 'description', type: 'string', description: '选填详细补充原因说明' },
    ],
    codeSnippet: `const { showToast } = useToastContext();

showToast({
  type: 'success',
  message: '数据修改成功',
  description: 'RBAC 角色配置更新已实时下发同步。',
});`,
  },
];
