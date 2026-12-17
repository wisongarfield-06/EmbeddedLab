# 架构提案
当前 prototype 为独立 HTML，零运行依赖。选型待 EL-003 确认。正式版 React + TypeScript + Vite，按需引入 Tailwind、React Router、Zustand、Dexie、ECharts。Vitest 测纯逻辑，Playwright 测用户流程。避免首轮安装全部工具。
- src/features 按学习、练习、复习、统计、实验和项目分区。共享组件进 src/ui。判题和统计放 src/domain 纯函数。SVG/Canvas 仅渲染逻辑状态。
- content 放 Markdown 知识页及 JSON 题库。Question 包含 id、version、topicIds、type、options、correctIds、explanation、sources、reviewStatus。题目修订保留旧版本引用。
- IndexedDB 保存 Attempt(id, questionId, version, selectedIds, correct, time)、草稿、收藏、笔记及进度。一次提交单事务写入，统计从记录派生。导入先校验 schemaVersion、引用及重复 ID，预览后确认，失败保持原库。导出不含凭据。
- 区分离线原型和正式构建。正式版同源静态资源，缓存应用与题库后断网刷新验证，不依赖 CDN。不承诺双击 Vite 构建目录即可运行。
