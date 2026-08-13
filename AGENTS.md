# AGENTS.md - AI Agent 协作与开发指导规范

本文件为 AI Agent 在本系统中进行代码开发、组件重构与 UI 界面扩展时的核心行为准则。

---

## 1. 渐进式加载组件说明 (Progressive Loading of Component Docs)

当处理任何涉及 **前端界面开发**、**UI 组件修改**、**表单或弹窗扩展**、**页面交互逻辑** 的任务时，Agent **必须渐进式加载并查阅** 项目根目录下的 `组件说明.md` 及 `src/example/` 示例规范：

### 渐进式加载步骤：
1. **第一步（原则检查）**: 确认任务是否涉及 UI 界面或组件开发。
2. **第二步（读取规范文件）**: 使用 `view_file` 工具读取 `/组件说明.md`。
3. **第三步（规范对齐）**: 在编写组件或页面前，对照 `组件说明.md` 和 `src/example/docs/componentSpecs.ts` 中定义的组件接口 (Props)、变体 (Variants) 与交互规则。

---

## 2. 组件开发指导原则 (Component Development Principles)

在开发或使用组件时，Agent 必须遵循以下针对 `src/example` 和 `src/components/ui/` 组件的指导：

### A. 优先复用通用 UI 组件 (`src/components/ui/`)
- **禁止硬编码重复控件**: 严禁在页面中重新手写基础按键、输入框或卡片容器，必须从 `src/components/ui/` 引用预设组件：
  - 按钮: `Button`
  - 标签: `Badge`
  - 表单输入: `Input`, `Textarea`
  - 下拉选择: `DropdownSelect` 或 `Select`
  - 开关: `Switch`
  - 弹窗: `Modal`
  - 容器与表格: `Card`, `Table`
  - 操作反馈: `useToast()`

### B. 框外点击自动关闭规范 (Click Outside Behavior)
- 所有具备下拉浮层、下拉菜单或模态窗口性质的组件，必须支持点击框外区域关闭。
- 必须使用 `src/hooks/useOnClickOutside.ts` 或组件自带的 `closeOnOutsideClick` 机制。

### C. 亮色主题默认原则 (Light Theme Default)
- 界面设计默认基于亮色模式 (Light Canvas, `#f8fafc`) 呈现，配合 Tailwind `dark:` 类保障暗色模式兼容。

### D. 统一全局反馈消息
- 所有表单提交、操作成功/失败通知，必须统一使用 `useToast()` 钩子 (`toast.success()`, `toast.error()`)，禁止使用 `alert()` 或自定义零散提示框。

---

## 3. 参考范例与画廊 (Component Gallery & Specifications)

* **交互演示页面**: `src/example/ComponentGalleryPage.tsx`（可在系统导航中的“组件规范与教程”查看）。
* **代码规范定义**: `src/example/docs/componentSpecs.ts`。
