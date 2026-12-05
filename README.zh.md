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
- **键盘快捷键** —— 按下已分配的按键即可切换音效格（未聚焦输入框时）
- **视觉反馈** —— 激活时音效格完全不透明并发光，关闭时变暗
- **全局音量滑块** —— 调整播放音量（0–100%，默认 50%）
- **音量键盘控制** —— 方向键以 5% 为单位增减音量
- **自定义音效格** —— 通过“添加音效格”表单自行添加：设置名称、颜色、快捷键并上传音频文件（最大 4 MB）
- **持久化存储** —— 自定义音效格会自动保存到 localStorage
- **删除自定义音效格** —— 悬停（触屏设备上轻触）自定义音效格即可显示删除按钮
- **拖拽排序** —— 拖拽自定义音效格调整顺序（通过 Pointer Events 支持移动端）

## 资源占用与浏览器兼容性

| 指标 | 数值 |
|---|---|
| localStorage（无自定义音效格） | 0 KB |
| 内存（无自定义音效格） | 约 0.156 GB |
| 浏览器 localStorage 上限 | 约 5 MB |
| 每个音效格的音频文件上限 | 4 MB（强制限制） |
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

## 项目结构

```
Sound Pads/
├── components/
│   ├── Pad.tsx              # 单个音效格组件
│   └── AddPad.tsx           # 自定义音效格表单（名称、颜色、快捷键、MP3 上传）
├── src/
│   ├── App.tsx              # 主应用组件（状态、键盘处理）
│   ├── Index.tsx            # React 入口（挂载到 #root）
│   ├── pads.ts              # 音效格配置（颜色、音效、按键）
│   └── types.ts             # 共享类型（Pad、CustomPad、NewPadInput）
├── styles/
│   └── Index.css            # 全局样式（深色主题、网格布局）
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
│   └── demo-video.mp4
│   └── demo.gif
│   └── demo.png
├── Index.html               # HTML 外壳
├── tsconfig.json            # TypeScript 编译选项
├── vite.config.ts           # Vite 配置
├── eslint.config.js         # ESLint flat 配置
└── package.json             # 项目元数据与脚本
```

## 快速开始

### 环境要求

- Node.js（v18 或更高版本）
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
| 删除自定义音效格 | 悬停（移动端轻触）音效格并点击 **×** |
| 调整自定义音效格顺序 | 将自定义音效格拖到新位置（支持触屏） |

## 配置

编辑 `src/pads.ts` 可修改默认音效格。每个音效格对象包含以下属性：

| 属性 | 类型 | 说明 |
|---|---|---|
| `id` | `number` | 唯一标识 |
| `color` | `string` | 十六进制颜色值 |
| `on` | `boolean` | 初始状态 |
| `sound` | `string` | `/public/sounds/` 中 MP3 文件的路径 |
| `key` | `string` | 用于触发的键盘按键 |

通过“添加音效格”表单添加的自定义音效格保存在 localStorage 的 `sound-pads-custom` 键下，并在会话之间保留。每个自定义音效格包含：

| 属性 | 类型 | 说明 |
|---|---|---|
| `id` | `number` | 唯一标识（基于时间戳） |
| `color` | `string` | 十六进制颜色值 |
| `label` | `string` | 音效格上显示的名称 |
| `key` | `string` | 用于触发的键盘按键（可选） |
| `soundDataUrl` | `string` | 上传音频文件对应的 Base64 data URL |
| `on` | `boolean` | 初始状态（始终为 `false`） |
| `isCustom` | `boolean` | 始终为 `true` |

应用会加载最多 8 个默认音效格以及所有已保存的自定义音效格。网格会按需换行到更多行。“添加音效格”表单支持常见音频格式：**MP3、WAV、OGG、FLAC、AAC、M4A、WebM**（最大 4 MB）。
