# EmbeddedLab · 嵌入式学习实验室

白天手机练习，晚上在真实 STM32F407 开发板上独立写代码。EL-003 正式应用外壳已验收，示例题不计分，刷新保留网址对应的页面和章节，不记录答案。

## 手机试用

下载交付的 EmbeddedLab.html，在文件管理器的下载目录用浏览器打开。背景偏好保存在当前浏览器的 IndexedDB，文件预览器可能不执行脚本，浏览器也可能限制本地文件存储。存储受限时可继续练习。
切换背景 → 学习路线 → 用掩码置位 → 刷新检查章节和背景 → 做一道练习 → 选 0x16 提交 → 动手验证 → 关闭 bit 2 应为 0x12 → 复位应为 0x16。

## 开发与验证

本次使用 Node 24。执行 npm ci 后用 npm run dev 启动。npm test 运行 Vitest。npm run build 先做类型检查，再输出 dist/index.html 和配套资源，以及便于离线试用的独立 dist/EmbeddedLab.html。npm run preview 可在本机预览生产构建。

构建后运行 python scripts/check_app.py。需要 Python Playwright 和 Chromium，支持用 CHROME_PATH 指定可执行文件，用 CAPTURE_DIR 指定截图目录。脚本只在浏览器内拦截请求并提供 dist 文件，不开放端口。

## 开发交接

开始前核对远端分支、未合并 PR、AGENTS.md、TASKS.md 和 PROGRESS.md。EL-003 基于已验收 EL-002 的 04a96ec。合并由本人操作，不公开部署。
prototype/index.html 为 EL-002 独立原型。prototype/original.html 与 prototype/previous.html 保留旧版。原型测试使用 node scripts/logic.cjs 和 python scripts/check.py。
