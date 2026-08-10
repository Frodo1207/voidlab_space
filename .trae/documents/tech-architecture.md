## 1. 架构设计
前端单页面架构。由于用户明确要求“就搞成一个html就好”，本项目将采用无构建工具的纯前端方案（Single HTML File），通过 CDN 引入必要的样式库和脚本。

## 2. 技术说明
- 前端框架：原生 HTML5 + 纯 Vanilla JavaScript
- 样式方案：Tailwind CSS (通过 CDN 引入，实现极简排版与绝对定位层级控制)
- 字体资源：Google Fonts (Noto Sans SC, VT323)
- 渲染技术：HTML5 Canvas API
  - 采用 `requestAnimationFrame` 构建 60fps 动画循环。
  - 使用 Bayer Dithering 算法矩阵实时计算像素颜色。
  - 引入 Math.random() 实现星空闪烁和偶发的画面 Glitch 抖动。

## 3. 路由定义
| 路由 | 目的 |
|-------|---------|
| /index.html | 官网单页，包含所有业务模块和终端留资区 |

## 4. API 定义 (无后端)
纯前端静态展示原型，留资表单交互通过 JS 模拟命令行输出效果，暂不接入真实后端 API。

## 5. 数据模型
暂无数据库。所有文案和“过去 vs AI”的对比数据均硬编码在 HTML 结构中。
