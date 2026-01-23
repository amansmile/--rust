<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 夜鹭桌宠 (Night Heron Desktop Pet)

一个基于 Tauri + React + Gemini AI 的桌面宠物应用。

---

## 环境要求

### 必需环境

| 环境 | 版本要求 | 说明 |
|------|---------|------|
| **Node.js** | >= 18.x | 前端构建环境 |
| **Rust** | >= 1.77.2 | Tauri 后端编译 |
| **npm** | >= 9.x | 包管理器 |

### Windows 额外要求

- **Microsoft Visual Studio C++ Build Tools** - 用于编译 Rust 代码
- **WebView2** - Windows 10/11 通常已预装

---

## 开发运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API Key

在项目根目录创建 `.env.local` 文件，设置 Gemini API Key：

```
GEMINI_API_KEY=your_api_key_here
```

### 3. 启动开发模式

```bash
npm run tauri dev
```

这将同时启动 Vite 开发服务器和 Tauri 应用窗口。

---

## 打包成 EXE

### 构建命令

```bash
npm run tauri build
```

### 输出位置

构建完成后，可执行文件位于：

```
src-tauri/target/release/夜鹭桌宠.exe
```

安装包位于：

```
src-tauri/target/release/bundle/
├── msi/          # Windows MSI 安装包
└── nsis/         # Windows NSIS 安装包
```

---

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm install` | 安装项目依赖 |
| `npm run dev` | 仅启动前端开发服务器 |
| `npm run tauri dev` | 启动 Tauri 开发模式 |
| `npm run tauri build` | 打包成可执行文件 |

---

## 环境安装指南

### 安装 Node.js

从 [Node.js 官网](https://nodejs.org/) 下载并安装 LTS 版本。

### 安装 Rust

```bash
# Windows PowerShell
winget install Rustlang.Rustup

# 或访问 https://rustup.rs/ 下载安装
```

安装完成后验证：

```bash
rustc --version
cargo --version
```

### 安装 Visual Studio Build Tools (Windows)

1. 下载 [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
2. 安装时勾选 "C++ 桌面开发" 工作负载
