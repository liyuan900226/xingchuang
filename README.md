# 图片编辑器 Web 版

基于 React + TypeScript + Vite + Ant Design 构建的图片编辑器 Web 应用。

## 技术栈

- React 18
- TypeScript
- Vite
- Ant Design 5
- Sass
- Axios

## 功能特性

- 📤 图片上传与编辑
- 🖱️ 拖拽移动图片位置
- 🔍 鼠标滚轮/双指缩放
- 🎨 多背景图选择
- 🖼️ 图片合成与预览
- 📝 备注留言功能
- 🎯 Ant Design 精美 UI
- 📱 响应式设计

## 安装依赖

```bash
pnpm install
```

## 开发运行

```bash
pnpm dev
```

应用将在 http://localhost:3000 启动

## 构建生产版本

```bash
pnpm build
```

## 预览生产版本

```bash
pnpm preview
```

## 项目结构

```
myWeb/
├── src/
│   ├── pages/
│   │   └── ImageEditor/     # 图片编辑器组件
│   ├── App.tsx              # 根组件
│   ├── main.tsx             # 入口文件
│   └── index.scss           # 全局样式
├── index.html               # HTML 模板
├── package.json             # 项目配置
├── tsconfig.json            # TypeScript 配置
└── vite.config.ts           # Vite 配置
```

## 使用说明

1. 点击"选择照片"按钮上传图片
2. 选择喜欢的背景图模板
3. 使用鼠标拖拽调整图片位置
4. 使用鼠标滚轮调整图片大小
5. 填写备注信息
6. 点击"提交"预览合成效果
7. 确认后提交到服务器
