# 正式应用架构
EL-003 采用 React、TypeScript、Vite。src/navigation.ts 处理哈希路由，src/features/Lessons.tsx 复用示例内容。src/preferences.ts 使用独立的 embeddedlab-preferences 数据库，只保存背景编号。存储不可用时提示并沿用内存状态。示例题与实验不写入学习历史。
Vite 资源使用相对路径。scripts/portable.mjs 为当前单入口构建生成单文件试用版。以后若增加异步分包或外部资源，需要重新检查离线文件。Vitest 测路由和偏好校验，Python Playwright 测交互。

## 后续设计提案

- src/features 按学习、练习、复习、统计、实验和项目分区。共享组件进 src/ui。判题和统计放 src/domain 纯函数。SVG/Canvas 仅渲染逻辑状态。
- content 放 Markdown 知识页及 JSON 题库。Question 包含 id、version、topicIds、type、options、correctIds、explanation、sources、reviewStatus。题目修订保留旧版本引用。
- IndexedDB 保存 Attempt(id, questionId, version, selectedIds, correct, time)、草稿、收藏、笔记及进度。一次提交单事务写入，统计从记录派生。导入先校验 schemaVersion、引用及重复 ID，预览后确认，失败保持原库。导出不含凭据。
- 区分离线原型和正式构建。正式版同源静态资源，缓存应用与题库后断网刷新验证，不依赖 CDN。不承诺双击 Vite 构建目录即可运行。
