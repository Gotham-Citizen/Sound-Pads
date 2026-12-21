# Sound Pads 音效板

一个可交互的音效板网页应用 —— 一个可扩展的彩色音效格，点击即可播放音效。内置 8 个默认梗音效；你还可以添加自定义音效格，设置名称、颜色、快捷键并上传音频文件（MP3、WAV、OGG、FLAC、AAC、M4A、WebM）。使用 React 19、TypeScript 和 Vite 构建。

[English](./README.md) | **简体中文**

[![演示视频](./media/demo-video.gif)](./media/demo-video.mp4)

## ▶️ 在线演示

<a href="https://gotham-citizen.github.io/Sound-Pads/">
  <img src="./media/demo.png" alt="Sound Pads 截图" width="600">
</a>

点击上方图片或[此处](https://gotham-citizen.github.io/Sound-Pads/)即可试用！

## 功能特性

- **可交互音效格**，采用响应式 CSS Grid 布局（8/4/3/2 列），每个音效格都有独特的颜色和音效
- **点击切换** —— 点击音效格即可播放/停止对应音效
- **键盘快捷键** —— 按下已分配的按键即可切换音效格（未聚焦输入框时）；不区分字母大小写
- **视觉反馈** —— 激活时音效格完全不透明并发光，关闭时变暗
- **全局音量滑块** —— 调整播放音量（0–100%，默认 50%）
- **音量键盘控制** —— 方向键以 5% 为单位增减音量
- **自定义音效格** —— 通过“添加音效格”表单自行添加：设置名称、简短描述、颜色、快捷键并上传音频文件（最大 3 MB）。重复按键检查与快捷键一致，不区分字母大小写
- **持久化存储** —— 自定义音效格会自动保存到 localStorage
- **删除自定义音效格** —— 悬停（触屏设备上轻触）自定义音效格即可显示删除按钮
- **拖拽排序** —— 拖拽自定义音效格调整顺序（通过 Pointer Events 支持移动端）
- **键盘排序** —— 聚焦自定义音效格后，按 Ctrl + 方向键左/右移动；屏幕阅读器会朗读新位置
- **无障碍控件** —— 音效格是切换按钮，每个音效格都有文字描述，屏幕阅读器会在朗读名称后朗读该描述；表单标签与输入框关联，警告会被朗读，Tab 顺序开头有“跳到音效格”链接，键盘排序会朗读新位置，Add Pad 按钮的触控区域为 44px，颜色输入框在显示警告时仍保留焦点环，删除 × 的点击区域为 28px，紧贴符号（高于 WCAG 2.5.8 的 24px 最低要求），焦点环画在 × 周围
- **按需加载音频** —— 音效文件在首次播放时才加载，不在页面加载时加载
- **内容安全策略（CSP）** —— 生产构建会添加 CSP meta 标签；开发服务器不添加，因此热更新仍可使用。meta 标签无法设置 `frame-ancestors`，所以点击劫持防护需要由托管平台提供
- **输入校验** —— 加载时会检查已保存的自定义音效格。未知字段、无效颜色、过长的数值，以及不是允许音频格式的 Base64 data URL 的音效都会被跳过

## 资源占用与浏览器兼容性

| 指标 | 数值 |
|---|---|
| localStorage（无自定义音效格） | 0 KB |
| 内存（无自定义音效格） | 约 0.156 GB |
| 浏览器 localStorage 上限 | 约 5 MB |
| 每个音效格的音频文件上限 | 3 MB（强制限制） |
| 自定义音效格存储上限 | 约 5 MB（受浏览器限制） |
| localStorage 要求 | 添加自定义音效格时必需 |

默认音效格来自源码而非 localStorage，因此在添加自定义音效格之前不会占用任何存储空间。由于主流浏览器的 localStorage 上限约为 5 MB，可用于自定义音效格音频数据的总空间约为 5 MB。

> **注意：** 添加自定义音效格**需要** localStorage。如果 localStorage 被禁用、已满或不可用（例如隐私模式下严格受限），“添加音效格”表单会静默失败，自定义音效格将无法保存。存储空间已满时，应用会显示警告。

### 已测试浏览器

| 浏览器 | 版本 |
|---|---|
| Google Chrome | 150.0.7871.129 |
| Brave | 1.92.141 |
| Firefox | 152.0.6 |

## 技术栈

| 技术 | 版本 |
|---|---|
| React | 19.2.7 |
| Vite | 8.1.1 |
| TypeScript | 6.0.3 |
| CSS Grid + Flexbox | — |
| HTML5 Audio | — |
| Vitest | 5.1.2 |
| React Testing Library | 16.3.3 |
| axe-core | 4.14.1 |
| Playwright | 1.66.1 |

## 项目结构

```
Sound Pads/
├── components/
│   ├── Pad.tsx              # 单个音效格组件
│   └── AddPad.tsx           # 自定义音效格表单（名称、颜色、快捷键、音频上传）
├── src/
│   ├── App.tsx              # 主应用组件（状态、键盘处理）
│   ├── Index.tsx            # React 入口（挂载到 #root）
│   ├── padStyles.ts         # 运行时样式表：音效格颜色与拖拽偏移
│   ├── pads.ts              # 音效格配置（颜色、音效、按键）
│   ├── types.ts             # 共享类型（Pad、CustomPad、NewPadInput）
│   └── test/                # Vitest 测试与测试初始化
├── styles/
│   └── Index.css            # 全局样式（深色主题、网格布局、CSS 变量）
├── spacing-layout/
│   └── tokens.json          # 间距、网格、断点、z-index 和排版设计变量
├── public/
│   └── sounds/              # 8 个 MP3 音效文件
│       ├── amaterasu.mp3
│       ├── dexter-meme.mp3
│       ├── fahhhhhhhhhhhhhh.mp3
│       ├── jojos-bizarre-adventure-ay-ay-ay-ay-_-sound-effect.mp3
│       ├── loading-lost-connection-green-screen-with-sound-effect-2_K8HORkT.mp3
│       ├── oh-no_7.mp3
│       ├── okachan.mp3
│       └── spiderman-meme-song.mp3
├── media/
│   ├── demo-video.mp4
│   ├── demo-video.gif
│   └── demo.png
├── e2e/
│   ├── drag.spec.ts         # Playwright 拖拽排序测试
│   └── skip-link.spec.ts    # Playwright 跳转链接焦点测试
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Pages 工作流（类型检查、代码检查、测试、构建）
├── index.html               # HTML 外壳
├── tsconfig.json            # TypeScript 编译选项
├── vite.config.ts           # Vite 配置（构建时同时注入 CSP meta）
├── playwright.config.ts     # Playwright 配置
├── eslint.config.js         # ESLint flat 配置
└── package.json             # 项目元数据与脚本
```

## 设计变量与布局

[`spacing-layout/tokens.json`](./spacing-layout/tokens.json) 中的变量名与 `styles/Index.css` 中的 CSS 变量一一对应。
新组件请使用这些变量名，不要直接写像素数值。

| 文件 | 用途 |
| --- | --- |
| `spacing-layout/tokens.json` | 间距、网格、断点、z-index 和排版变量名与数值的唯一来源 |
| `styles/Index.css` | `:root` 中与 `tokens.json` 对应的 CSS 变量 |

修改变量时，请同时修改 `tokens.json` 和 `styles/Index.css` 中的 `:root`。
新组件必须把 `tokens.json` 中的变量名用作 CSS 变量，例如 `var(--space-4)` 或 `var(--z-sticky)`。

### 排版

字号采用 1.25 大三度比例，正文基准为 16px。
请使用 `tokens.json` 中 `typography` 部分的 CSS 变量，例如 `var(--text-h1)`、`var(--leading-tight)`。

| 变量 | CSS 变量 | 数值 | 用途 |
| --- | --- | --- | --- |
| `font-sans` | `--font-sans` | `system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif` | 所有文本 |
| `font-mono` | `--font-mono` | `ui-monospace, "Cascadia Mono", Consolas, monospace` | 代码预留 |
| `text-h1` | `--text-h1` | 25px | 页面标题（16 × 1.25²） |
| `text-h2` | `--text-h2` | 20px | 区块标题（16 × 1.25¹） |
| `text-pad` | `--text-pad` | 20px | 音效格按钮文字 |
| `text-body` | `--text-body` | 16px | 正文 |
| `text-small` | `--text-small` | 13px | 标签、输入框、警告（16 ÷ 1.25¹） |
| `text-overline` | `--text-overline` | 11px | 最小字号（16 ÷ 1.25² = 10.24px，向上取整） |
| `text-icon` | `--text-icon` | 32px | 删除 × 图标 |
| `leading-tight` | `--leading-tight` | 32px | h1 |
| `leading-snug` | `--leading-snug` | 28px | h2、音效格按钮 |
| `leading-normal` | `--leading-normal` | 24px | 正文 |
| `leading-small` | `--leading-small` | 20px | 小号文本 |
| `leading-overline` | `--leading-overline` | 16px | 音效格标签 |
| `weight-regular` | `--weight-regular` | 400 | 正文 |
| `weight-medium` | `--weight-medium` | 500 | 表单标签、添加按钮 |
| `weight-semibold` | `--weight-semibold` | 600 | 标题、音效格标签 |
| `tracking-normal` | `--tracking-normal` | 0 | 正文 |
| `tracking-tight` | `--tracking-tight` | -0.01em | 标题 |
| `tracking-wide` | `--tracking-wide` | 0.05em | 仅用于全大写文本 |

### 间距

间距采用 8pt 体系。`space-1`（4px）是唯一的一个半步。
它用于图标间距等小偏移。

| 变量 | 数值 | 用途 |
| --- | --- | --- |
| `space-0` | 0px | 重置 |
| `space-1` | 4px | 图标间距、小偏移 |
| `space-2` | 8px | 紧凑的相关元素 |
| `space-3` | 12px | 紧凑间隙、行内元素 |
| `space-4` | 16px | 基础内边距、移动端间隙与外边距 |
| `space-5` | 20px | 舒适的间距 |
| `space-6` | 24px | 桌面端组件之间的间隙 |
| `space-8` | 32px | 分组间隔、平板端侧边距 |
| `space-10` | 40px | 区块内边距 |
| `space-12` | 48px | 桌面端侧边距 |
| `space-16` | 64px | 大区块内边距 |
| `space-20` | 80px | 页面大块之间的间隔 |
| `space-24` | 96px | 首屏区域 |

在 CSS 中写 `var(--space-4)`，不要写 `16px`。

断点变量只在 `:root` 中列出作参考。CSS 媒体查询不能读取自定义属性，所以请在查询中写同样的像素值，例如 `md` 写 `@media (min-width: 768px)`。其他数值请先加入 `tokens.json` 再使用。

### 网格

音效格网格填满容器并保持正方形。每个音效格使用 `aspect-ratio: 1`。

| 宽度 | 列数 | 间隙 | 侧边距 |
| --- | --- | --- | --- |
| `< 640px`（基础） | 2 | 16px | 16px |
| `>= 640px`（`sm`） | 3 | 16px | 32px |
| `>= 768px`（`md`） | 4 | 24px | 32px |
| `>= 1024px`（`lg`） | 8 | 24px | 48px |

网格规则：
- 使用 `repeat(n, minmax(0, 1fr))`，让格子随容器缩小。
- 容器设置 `max-width: 1200px`，并用 `margin-inline: auto` 居中。
- 同一页面上，同一宽度只使用一种间隙大小。

### 基线与行高

基线网格为 4px。所有 `line-height` 都必须能被 4 整除。

| 文本 | 字号 | 行高 |
| --- | --- | --- |
| 正文、音量标签 | 16px | 24px |
| 应用标题 | 25px | 32px |
| 表单标题 | 20px | 28px |
| 表单标签 | 13px | 20px |
| 表单输入 | 13px | 20px |
| 警告 | 13px | 20px |
| 音效格标签 | 13px | 16px |
| 音效格按钮 | 20px | 28px |
| 添加切换按钮 | 20px | 24px |

### 响应式模式

- 移动优先：基础 CSS 面向最小宽度，较大的宽度用 `@media (min-width: ...)` 添加。
- 只使用 `tokens.json` 中的断点值：640、768、1024、1280、1536px。
- 音效格网格采用基本流式模式：移动端 2 列，桌面端最多 8 列。
- 添加音效格表单横跨整行（`grid-column: 1 / -1`），并设置 `width: 100%; max-width: 340px`。

### 内部 ≤ 外部

组件内部的空间（内边距）必须小于或等于组件之间的空间（间隙）。
例如：添加音效格表单的内边距为 16px。网格间隙在移动端为 16px，在桌面端为 24px。
该规则在所有宽度下都成立。

### 圆角

圆角使用自己的变量，不要用间距变量表示圆角。

| 变量 | 数值 | 用途 |
| --- | --- | --- |
| `radius-xs` | 2px | 关闭状态音效格上的遮罩 |
| `radius-sm` | 4px | 文本输入框、删除按钮 |
| `radius-md` | 5px | 按钮 |
| `radius-lg` | 8px | 添加音效格表单 |
| `radius-full` | 50% | 圆形添加切换按钮 |

### Z-index

| 变量 | 数值 | 用途 |
| --- | --- | --- |
| `z-base` | 0 | 普通内容 |
| `z-dropdown` | 100 | 删除按钮、弹出层 |
| `z-sticky` | 200 | 拖拽中的音效格、吸顶标题 |
| `z-overlay` | 300 | 背景遮罩 |
| `z-modal` | 400 | 对话框 |
| `z-toast` | 500 | 通知 |
| `z-tooltip` | 600 | 工具提示 |

音效格内部图层也使用同一套变量：
- 音效格标签使用 `z-base`（0）。
- `.pad-btn` 设置 `isolation: isolate`，关闭状态音效格上的深色遮罩使用 `z-index: -1`。这样遮罩位于音效格颜色之上、标签之下。它是按钮内部的局部图层，不是页面图层。
- 删除按钮使用 `z-dropdown`（100），因此位于音效格标签之上。

不要自行新增 z-index 数值。如果需要新的页面图层，请同时加入 `tokens.json` 和 `styles/Index.css` 的 `:root`。

## 快速开始

### 环境要求

- Node.js 20.19+ 或 22.12+（Vite 8 的最低要求）
- npm

### 安装

```bash
npm install
```

### 开发

```bash
npm run dev
```

默认在 `http://localhost:5173` 打开。

### 构建与预览

```bash
npm run build
npm run preview
```

### 类型检查

```bash
npm run typecheck
```

`npm run build` 会在打包前先执行类型检查。

### 代码检查

```bash
npm run lint
```

### 测试

```bash
npm test          # 单元、组件与 axe 无障碍测试（Vitest + React Testing Library）
npm run test:e2e  # 浏览器拖拽测试（Playwright）
```

`npm run test:e2e` 使用 Playwright 的 Chromium。首次运行 e2e 前，请先执行一次 `npx playwright install chromium`。测试会先构建应用，再在 4317 端口启动生产预览。它不会复用已在运行的服务器，因此测试的总是当前构建。`.github/workflows/deploy.yml` 中的 CI 工作流在部署前依次运行 `typecheck`、`lint`、`npm test`、`npx playwright install --with-deps chromium`、`npm run test:e2e` 和 `build`。

## 使用方式

| 操作 | 方法 |
|---|---|
| 开启/关闭音效格 | 点击音效格按钮 |
| 通过键盘切换音效格 | 按下该音效格分配的按键 |
| 调整音量 | 拖动滑块 |
| 增大音量 | 方向键右 / 上 |
| 减小音量 | 方向键左 / 下 |
| 打开“添加音效格”表单 | 点击 **+** / **−** 按钮 |
| 添加自定义音效格 | 填写表单字段并点击 **Add Pad** |
| 删除自定义音效格 | 悬停（移动端轻触）音效格并点击 **×**（点击区域为 × 周围 28px） |
| 调整自定义音效格顺序 | 将自定义音效格拖到新位置（支持触屏） |
| 用键盘调整自定义音效格顺序 | 聚焦音效格，按 Ctrl + 方向键左/右 |
| 跳到音效格区域 | 先按 Tab，再按回车打开“跳到音效格”链接 |

## 音效描述

每个音效格都有一段简短的文字描述，因此每个音效片段都有文字替代内容。当音效格获得焦点时，屏幕阅读器会通过 `aria-describedby` 在名称之后朗读这段描述。这满足 WCAG 2.2 成功准则 1.2.1（纯音频，A 级）对音效片段的要求。

- 默认音效格：在 `src/pads.ts` 中设置 `description` 字段。
- 自定义音效格：在“添加音效格”表单中填写 **Description** 字段。该字段必填，最多 200 个字符。
- 没有描述的旧自定义音效格仍可加载，只是没有描述。

## 配置

编辑 `src/pads.ts` 可修改默认音效格。每个音效格对象包含以下属性：

| 属性 | 类型 | 说明 |
|---|---|---|
| `id` | `number` | 唯一标识 |
| `color` | `string` | 十六进制颜色值 |
| `on` | `boolean` | 初始状态 |
| `sound` | `string` | `/public/sounds/` 中 MP3 文件的路径 |
| `description` | `string` | 音效的简短文字描述，由屏幕阅读器朗读 |
| `key` | `string` | 用于触发的键盘按键 |

通过“添加音效格”表单添加的自定义音效格保存在 localStorage 的 `sound-pads-custom` 键下，并在会话之间保留。每个自定义音效格包含：

| 属性 | 类型 | 说明 |
|---|---|---|
| `id` | `number` | 唯一标识（时间戳加随机小数） |
| `color` | `string` | 十六进制颜色值 |
| `label` | `string` | 音效格上显示的名称 |
| `description` | `string` | 音效的简短文字描述，由屏幕阅读器朗读（旧音效格可省略，最多 200 个字符） |
| `key` | `string` | 用于触发的键盘按键（可选） |
| `sound` | `string` | 上传音频文件对应的 Base64 data URL |
| `on` | `boolean` | 初始状态（始终为 `false`） |
| `isCustom` | `boolean` | 始终为 `true` |

应用会加载最多 8 个默认音效格以及所有已保存的自定义音效格。加载时会检查每个已保存的音效格：如果包含多余字段、颜色无效、名称或音效过长，或者音效不是允许格式的 Base64 data URL，该音效格会被跳过。网格会按需换行到更多行。“添加音效格”表单支持常见音频格式：**MP3、WAV、OGG、FLAC、AAC、M4A、WebM**（最大 3 MB）。3 MB 文件编码为 data URL 后约为 420 万个字符，而 Chrome 的 localStorage 可存约 524 万个字符，因此每个被接受的文件都能存入。旧版本接受 4 MB 文件，加载检查仍然接受这类文件，所以旧音效格仍可加载。音效文件在首次播放时才加载（`preload="none"`）。
