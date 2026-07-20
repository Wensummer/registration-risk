# demo-application

翼构前端子应用模板，基于 pnpm + turbo 的 monorepo 工程，核心子应用为 `live-circle`。

## 环境要求

- Node.js >= 20.10.0
- pnpm >= 9.12.0（推荐使用项目锁定的 `pnpm@10.10.0`）

## 前端命令

所有命令均在 [udp-web/](udp-web/) 目录下执行。

```bash
# 进入前端目录
cd udp-web

# 安装依赖
pnpm install
```

### 启动

```bash
# 启动 live-circle 子应用（推荐）
pnpm dev:live-circle

# 启动全部应用
pnpm dev
```

### 打包

```bash
# 打包 live-circle 子应用（推荐）
pnpm build:live-circle

# 打包全部应用
pnpm build
```

### 预览

```bash
# 预览打包产物
pnpm preview
```
