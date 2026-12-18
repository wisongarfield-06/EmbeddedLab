# EmbeddedLab · 嵌入式学习实验室

白天手机练习，晚上在真实 STM32F407 开发板上独立写代码。EL-005 已扩展至 20 道 C 题，已验收。第一道正式题为 C 语言按位置位。刷新保留网址对应的页面和章节，并在本地存储可用时恢复草稿或上次结果。

## 手机试用

下载交付的 EmbeddedLab-EL-005.html，在文件管理器的下载目录用浏览器打开。背景偏好保存在当前浏览器的 IndexedDB，文件预览器可能不执行脚本，浏览器也可能限制本地文件存储。存储受限时可继续练习。
切换背景 → 学习路线 → 用掩码置位 → 刷新检查章节和背景 → 做一道练习 → 选 0x16 提交 → 动手验证 → 关闭 bit 2 应为 0x12 → 复位应为 0x16。

## 题库验收

选「位运算」与「进阶」，只显示掩码多选题。仅选 A 提交，应提示漏选 C。重新练习，先选 C 再选 A，提交后应答对。切到其他题目后返回，确认仍显示第二次作答结果。刷新恢复题号和已保存的记录，筛选条件回到全部。EL-004 的第一题沿用原 ID 和版本；数据恢复需使用相同浏览器及存储空间。

## 第一题验收

首次打开先空答，再选 A，等显示「草稿已保存」后刷新。提交 A，等「作答已保存」后刷新，确认错因与逐位解析仍在。展开题源和面试追问，重新练习并提交 B。每轮只写一条记录。若提示仅本次有效，关闭页面或刷新会丢失本次变化。不同浏览器、文件路径或本地文件打开方式可能使用不同存储空间。

## 开发与验证

本次使用 Node 24。执行 npm ci 后用 npm run dev 启动。npm test 运行 Vitest。npm run build 先做类型检查，再输出 dist/index.html 和配套资源，以及便于离线试用的独立 dist/EmbeddedLab.html。npm run preview 可在本机预览生产构建。

构建后运行 python scripts/check_app.py。需要 Python Playwright 和 Chromium，支持用 CHROME_PATH 指定可执行文件，用 CAPTURE_DIR 指定截图目录。脚本只在浏览器内拦截请求并提供 dist 文件，不开放端口。

## 开发交接

开始前核对远端分支、未合并 PR、AGENTS.md、TASKS.md 和 PROGRESS.md。EL-005 基于已验收 EL-004 的 faeb2ea。合并由本人操作，不公开部署。
prototype/index.html 为 EL-002 独立原型。prototype/original.html 与 prototype/previous.html 保留旧版。原型测试使用 node scripts/logic.cjs 和 python scripts/check.py。
