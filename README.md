# EmbeddedLab · 嵌入式学习实验室

白天用手机练习和验收学习工具，晚上在真实 STM32F407 开发板上独立写代码。EL-002 已验收，默认进入「星环夜航」随手练，顶部可切换学习路线、位实验和背景。

## 手机试用

下载本分支的 `prototype/index.html`，在文件管理器的下载目录里选择浏览器打开。GitHub 文件页只展示源码。此原型可以单文件离线运行，不保存记录。
选 0x16 → 提交答案 → 动手验证 → 关闭 bit 2，应显示 0x12，复位后恢复 0x16。
原始三案见 `prototype/original.html`，首版组合见 `prototype/previous.html`。

## 继续开发

先核对分支、PR、最新提交及 AGENTS.md。若 main 尚未包含 EL-002，查看 codex/EL-002-star-orbit。正式技术栈确认项见 TASKS.md。由本人决定合并，不公开部署。

## 原型自测
本地双击 HTML 即可。运行 node scripts/logic.cjs 验证逻辑。浏览器自动回归需要 Python、Playwright 和 Chromium。在根目录运行 python scripts/check.py。正式应用尚未初始化。
