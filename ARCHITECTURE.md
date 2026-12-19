# 正式应用架构
EL-003 采用 React、TypeScript、Vite。src/navigation.ts 处理哈希路由，src/features/Lessons.tsx 复用示例内容。src/preferences.ts 使用独立的 embeddedlab-preferences 数据库，只保存背景编号。存储不可用时提示并沿用内存状态。原型与位实验不写入学习历史。
Vite 资源使用相对路径。scripts/portable.mjs 为当前单入口构建生成单文件试用版。以后若增加异步分包或外部资源，需要重新检查离线文件。Vitest 测路由和偏好校验，Python Playwright 测交互。

## EL-004 单题

content/bit-set.json 保存已核实的单选题。src/domain/practice.ts 负责状态转换。src/practiceStore.ts 使用 embeddedlab-study v1 数据库，rounds 按题目 ID 和版本保存当前轮次及选择。提交时在同一读写事务中检查原状态，以题目、版本、轮次为唯一键向 attempts 追加记录，并更新 rounds。其他标签页已更改同一轮时回读最新状态。重练保留历史；存储异常则回退到当前页面内存。尚无历史列表与跨设备同步。

## 后续设计提案

- src/features 按学习、练习、复习、统计、实验和项目分区。共享组件进 src/ui。判题和统计放 src/domain 纯函数。SVG/Canvas 仅渲染逻辑状态。
- content 放 Markdown 知识页及 JSON 题库。Question 包含 id、version、topicIds、type、options、correctIds、explanation、sources、reviewStatus。题目修订保留旧版本引用。
- IndexedDB 保存 Attempt(id, questionId, version, selectedIds, correct, time)、草稿、收藏、笔记及进度。一次提交单事务写入，统计从记录派生。导入先校验 schemaVersion、引用及重复 ID，预览后确认，失败保持原库。导出不含凭据。
- 区分离线原型和正式构建。正式版同源静态资源，缓存应用与题库后断网刷新验证，不依赖 CDN。不承诺双击 Vite 构建目录即可运行。

## EL-005 题库

content/c-foundations.json 新增 19 题，与原题合并。首题保留 #/practice，其余题使用 #/practice/题目ID。每道题按 ID 和版本隔离状态，共用原数据库。草稿采用排序后的单字母选项编号字符串，已提交记录仍为 selectedIds 数组。筛选仅在当前练习页内有效。

EL-006 复用学习库已有作答，按题号与版本分组，按轮次区分初答与重练。偏好库 settings 中 star: 和 mastered: 分别保存收藏和掌握标记。掌握标记绑定最近一次错误记录 ID，后续答错即失效。默认答错立即复习，纠正后 24 小时再复习，已掌握暂停。无需后台通知。存储受限时标记仅本次有效。

EL-007 使用 #/learn/bits/题目ID。src/domain/bitLessons.ts 将位操作示例关联到题库，复用来源与原题路径。知识页只读取题目，选中的位不持久化，不写作答库。原学习路线 3 小节链接继续有效。

EL-008 在 src/domain/cLessons.ts 维护三步推导，复用现有题目、追问和来源。#/learn/c/题目ID 与旧位运算路由共同构成知识页目录。推导为预写教学内容，不执行用户代码，刷新从第一步开始，作答数据格式不变。

EL-009 使用 #/stats 和 src/domain/stats.ts，复用 readAttempts 读取本机记录，不新增数据库或写入缓存。累计正确率计入每次提交及旧版历史，显示为四舍五入的整数百分比。覆盖题数与专题仅匹配当前题号和版本。对最近一次答错且未标记掌握的题，优先提示所在专题正确率最低的一组，同率按题库顺序，组内选最近错题。

EL-010 使用 #/backup。JSON schemaVersion 1 按题号与版本分组，保存按轮次排列的作答、未提交选择、收藏和关联到最近错误的掌握标记。按现有题库重算答案，检查轮次、重复和引用。确认前重新读取本机快照，比较预览基线。作答、轮次及待恢复标记在学习库同一事务中写入。由于偏好库独立，启动时重放 rounds 下的 backup:pendingMarks，偏好提交成功后才清除此键。未改 IndexedDB 版本，不导出主题、凭据或其他浏览器数据。

EL-012 在 #/pointer 和 #/pointer/题目ID 提供演示。src/domain/pointer.ts 生成语句结束后的数组、指针下标与 x 快照。尾后读取值为空。播放、单步与回退共用同一序列，切换输入时停止播放。实验不写作答库。保留 #/lab 位实验路径及所有原题 ID。

EL-013 使用 #/stack 与 #/stack/题目ID。src/domain/stack.ts 按调用事件生成代码行、说明和各层已赋值变量的独立快照。顶部为当前调用。展示的是 C 语义，未建模物理地址、寄存器或编译器优化。输入和播放状态仅在实验页有效，不写入学习库。

## EL-014 位实验

BitLab 从 lab 或 lab/题号进入，按题目初始化操作与两个八位输入。BitPage 和 BitLab 复用 bitLessons 的 combine。清零按 x & ~mask 计算，界面仅展示取反后的低八位。检测在按位与结果上分别判断非零及等于掩码。实验状态仅存于组件，退出清理定时器，不写学习记录。

## EL-015 环形缓冲区

#/ring 和 #/ring/题号复用 RingLab。src/domain/ring.ts 按事件顺序处理单字节入队与出队。8 槽留一格，R 指向队首，W 指向下一写位置。R == W 表示空，next(W) == R 表示满。拒绝操作时保留状态。预置演示和手动操作共用 transfer，空槽用 null 表示。播放、回退和手动接管只更新页面状态，不写学习库。未模拟并发、外设或内存屏障。

## EL-016 中断实验

#/irq 与 #/irq/题号复用 IrqLab。src/domain/irq.ts 生成七个事件快照，固定 A 抢占优先级为 2，B 在 1、2、3 之间切换。切换时停止播放并保留事件序号，按新条件重新计算整条轨迹。暂停指被打断的执行上下文，挂起指已有未响应请求。主程序只展示运行或暂停。观察点不表示时钟周期。实验不写入学习库。

## EL-017 任务调度

#/schedule 与 #/schedule/题号使用 ScheduleLab。src/domain/schedule.ts 从非阻塞任务中选择最高优先级任务，同级默认保留当前任务，仅在时间片开启且到达节拍时轮转。本模型只有两个应用任务和 Idle，唤醒发生在节拍之间，无额外让出。切换条件后暂停并按同一事件序号重算，轨迹与伪代码共用序号。实验不写入学习库。

## EL-018 互斥锁

#/mutex 和 #/mutex/题号使用 MutexLab。src/domain/mutex.ts 按单核抢占规则生成 8 个事件快照。H、M、L 基础优先级为 3、2、1，只有 L 和 H 访问同一串口锁，H 等待期间不超时。继承模式下 L 持锁且 H 等锁时，L 的有效优先级升至 3，释放后恢复。无继承为教学对照。切换模式时暂停并按当前序号重新计算，事件间隔不代表真实耗时。实验不写学习记录。

## EL-019 信号量

#/semaphore 和 #/semaphore/题号使用 SemaphoreLab。src/domain/semaphore.ts 的 advance 处理 Give 与 Take，预设轨迹和手动操作共用。初值 0，二值上限 1，计数上限 3。单个消费者等待时不能重复发起 Take，唤醒与成功获取分开。到达数等于待取数加成功获取数加发送失败数。演示切换类型时按同一事件重算，手动切换类型时清零。无载荷、无超时、不写学习库。

## EL-020 死锁实验

#/deadlock 和 #/deadlock/题号使用 DeadlockLab。src/domain/deadlock.ts 按预设交错生成两任务、两把独占锁的快照。根据持有者和等待目标判断双向依赖。反向加锁无限等待，统一顺序从 X 开始，超时策略下 B 取消对 X 的等待后主动归还 Y，待 A 完成再重试。仅展示本例执行顺序，不是通用死锁检测器。切换模式重算轨迹，不写学习库。

## EL-021 DMA

#/dma 和 #/dma/题号共用 DmaLab。dmaTrace 按模式、位宽、递增策略从初始值推导四项等宽内存搬运。每一步对应一次完成的目标写入，地址按各自基址的相对字节偏移显示。只在 DMA 模式标注半传输和传输完成，不模拟 FIFO、总线时序和中断响应。实验不计分，返回原题保留草稿。

## EL-022 C 专项

practice.ts 的 cGroups 定义 C 专项主分类，filterBank 将范围、主题、难度取交集。Practice 仅在当前标签页的 sessionStorage 暂存 C 专项筛选。重新进入时检查当前题目是否属于该筛选，存储受限时仅使用组件状态。答题记录、备份和题目 ID 不变。整型题答后与 CPage 共用 Walk，推导与查看追问不写答题记录。

## EL-023 第 1 批

表达式求值通过 expressionTopic 纳入 C 专项，原有「嵌入式表达式」两题仍使用原 ID 和分组。新题与整型题共用 Walk。首题答后挂载 ShortCircuit，切换缓存值和运算符时从 reads = 0 重新计算，独立于原题与历史记录。两个未定义行为示例只显示规则，不执行表达式。

## EL-023 第 2 批

scopeTopic 归入 C 专项。c.scope.calls 答后挂载 Lifetime，tickTrace 生成程序启动、两次执行声明后、自增后、返回后的七帧。静态 b 启动时已初始化，普通 b 每次返回后结束。切换模式保留所在时刻，复位回到启动状态。仅演示对象生命周期，不展示实际栈地址，不写答题记录。

## EL-023 第 3 批

linkTopic 加入 C 专项与快捷筛选。c.link.share 提交后显示 Linkage。linkCases 维护共享、缺定义、重复、独立四种教学情景；每种按源文件、编译、链接逐步显示。仅追踪 level，省略实际优化与入口。组件状态不写入学习库。GCC 对照检查在宿主机的临时目录完成，不向网页引入编译器。

## EL-023 第 4 批

macroTopic 纳入 C 专项与快捷筛选。首题 c.macro.square 答后显示 MacroWalk，使用三个固定的 SQR 定义，分别展示原式、记号替换和运算分组。切换定义时保留步骤，演示不写入学习库。页面不执行输入代码。GCC 在开发环境核对展开式与有定义的结果。

## EL-024 数组形参演示

域层 arrayParams 计算数组字节数、形参宽度、偏移和剩余元素或行数。ArrayParams 复用指针示例与地址格，在解析中用组件状态切换类型和宽度。尾后只显示边界，不读取数据。剩余量来自已知示例长度，真实接口需传递长度。演示不写入学习记录，沿用原备份格式。

## EL-024 二级指针

DoublePointer 在答题后展示独立示例。tracePointer 按操作、执行前后及空指针层级生成调用者、形参、目标值和短路说明。切题重建组件，实验不写入学习库。快捷筛选按专题数自动分列，窄屏横向滚动。

## EL-024 回调分发实验

CallbackTrace 仅在回调题提交后出现。dispatchTrace 用固定输入 6 计算注册、触发、返回三步的显示状态。空槽不会触发调用，示例明确约定返回原值。切换处理函数会复位步骤。组件不写入学习库，未更改备份格式和依赖。

## EL-025 串口缓冲区实验

StringBounds 在字符串边界题提交后显示。inspectBuffer 用四个接收字节 UART 和非零旧字节模拟固定容量内存。切换容量重新接收。扫描仅检查容量以内的位置，无终止符时只标出非法边界。补零、扫描和复位状态独立于学习记录，不更改持久化格式或依赖。
