# Changelog

这个文件只回答两件事：**改了什么、你会感受到什么**。每个版本先一段概览，再列实际变化；内部实现细节不在这里展开。

## 0.16.4

**概览**：Boost 增加用户体验维度，功能、设计、UX 三条一起验收。

### 变更

- FEATURES 切片必须写用户可见结果；STANDARDS 增加“用户体验”行；EVIDENCE 增加任务完成、反馈、空态/错误/加载、键盘/移动端检查。
- 生命周期增加 UX 步骤；停止条件改为功能、UX、设计标准和功能测试都通过。
- 代码、安全、逻辑评审仍不在 Boost，交给发布回归三件套。

## 0.16.3

**概览**：Boost 范围收紧为功能与设计；代码、安全、逻辑评审不进入 Boost。

### 变更

- Boost 的 STANDARDS / EVIDENCE 只保留功能、交互、设计、行业、项目契约和工程常识；安全、代码、逻辑评审交给发布回归三件套，不在 Boost 重复。
- 停止条件改为“功能切片与设计标准全绿、功能测试通过”，不再要求 Boost 自己做对抗式评审。

## 0.16.2

**概览**：Boost 的 FEATURES 收紧为“只收用户可见功能”，不再把安全/测试/CI 当成功能切片。

### 修复

- `boost/FEATURES.md` 模板要求每条切片写清“用户能做什么/看到什么”；安全、测试、CI、可访问性作为每片的完成条件，写进 STANDARDS / EVIDENCE。
- Boost 提示词同步：写不出用户可见结果的切片，先重写 FEATURES，不要开工。

## 0.16.1

**概览**：Hub outbox 的多会话并发修正。

### 修复

- **outbox 跨进程锁**：`process_journal` 入队和 Hub CLI 同步共用 `docs/process/.hub-outbox.jsonl.lock`，并发会话不会互相覆盖 pending 事件；Hub 仍按 `eventId` 幂等去重。

## 0.16.0

**概览**：新增 Boost（完美主义）独立轨道，不改动原有流程与 Gate。

### 新增

- **`boost_init` / `boost_status`**：在 `docs/boost/<ID>/` 创建七件套（Brief / Features / Standards / Research / Design / Evidence / Delivery），只读查看 checklist 进度。
- **独立**：不写 `docs/process`、不产生 PRD/journal/Gate 状态、不参与 `process_status`；仅在人类明确要求 Boost / 完美主义 / 全力完成 时启动。
- **标准优先**：法律/合规/安全/隐私 > 行业/领域 > 项目架构/契约 > 工程常识 > 审美；偏差必须记录。
- **硬边界**：部署、发布、删除生产数据、付费/对外承诺仍由人执行；不冒充 Gate 批准。
- **默认不设 token / 轮次上限**：以标准清单全绿和对抗式评审不再新增 P0/P1 为收口条件，不以轮次当完成标准。
- **功能优先**：FEATURES.md 把用户可见功能切成纵切片，每片必须 API/UI/测试/文档端到端完成；安全/a11y/性能是完成条件，不是替代功能。
- **Hub outbox**：`process_journal` 把待同步事件写入 `docs/process/.hub-outbox.jsonl`；Gate 摘要显示 pending 条数；由 Hub CLI `collab sync --outbox` 幂等消费，插件不内置 Hub 客户端。
- **自动循环**：boost_init 后用 `create_goal` 持久化目标；聊天轮次结束不是检查点，跨轮次继续推进，不等待“是否继续”的确认。
- **文档**：新增 `docs/BOOST.md` / `docs/BOOST.en.md`。

### 兼容

- `process_*`、Gate、流程骨架、角色技能与现有仓库行为不变；Boost 完全 opt-in。

## 0.15.0

**概览**：⑫ 采信 `RELEASE.journal.jsonl`，发布回归期不再固定报假红。

### 修复

- **发布回归期识别**：当 `RELEASE.journal.jsonl` 的最后时间晚于包 journal 时，视为发布回归进行中；不再拿已收口的包 journal 环节硬判。
- **RELEASE files 覆盖**：RELEASE journal 里 `files` 点名的改动视为已声明。
- **未点名改动明确跳过**：发布期未在 RELEASE files 中声明、也不匹配 release 末条环节的改动，只打 `⚠` 跳过，不判红；Gate 上仍看 diff，必要时补 release approve。
- **保留 0.14.0 的修复**：包 journal 自己的 `step: verify` 仍归一为 test。
- 已初始化流程的仓库需要运行 `process_init(upgrade: true)` 更新 `scripts/process/check-rules.mjs`。

## 0.14.0

**概览**：修复发布回归的 `verify` 环节被 ⑫ 误判为越界。

### 修复

- **⑫ 将 `verify` 归一为 `test`**：`verify` 是 test 的验收环节（总纲 §2.2）；`step: verify` 时修改 `reports/**` 等 test/uat 属主文件，不再固定报假红。
- 已初始化流程的仓库需要运行 `process_init(upgrade: true)` 更新 `scripts/process/check-rules.mjs`。

## 0.13.0

**概览**：Hub 协作改为通过 MCP 接入，插件不再内置 Hub HTTP 客户端。

### 变更

- **移除插件内置 Hub 客户端**：删除 `lib/hub.mjs`、13 个 `hub_*` 工具、`/process-kit/hub` 看板路由和 Hub 协作卡。
- **Hub 走 MCP**：在 DSH 配置 Hub MCP（Streamable HTTP `POST /mcp` 或 stdio）后，Agent 用 `mcp__collab__collab_*` 共享状态、产物和问题；Hub 升级不再需要同步插件。
- **Gate 前置依赖保留**：`dependsOn` 仍在核对件里声明，`process_status` / `gate_summary` 展示清单；Gate 前用 MCP `collab_context` 读取前置 feature，READY / BLOCKED / UNKNOWN 只是证据，仍由人签。

### 兼容

- 这是相对已发布 `0.12.0` 的破坏性调整：`hub_*` 工具不再存在，需要用 Hub MCP 替代。
- `process_*` 工具、journal、Gate 和看板的主流程不受影响。

## 0.12.0

**概览**：加入协作 Hub 支持，多个本地 Agent 共享同一个 feature 的上下文。

### 新增

- **13 个 `hub_*` 工具**：`hub_context` / `hub_board` / `hub_status` / `hub_publish` / `hub_question` / `hub_answer` / `hub_handoff` / `hub_link` / `hub_health` / `hub_project_create` / `hub_feature_create` / `hub_gate_check` / `hub_config`。
- **仓库绑定**：`hub_link(project, feature)` 写 `docs/process/.hub.json`，只含项目/feature，不含 token；`hub_feature_create` 默认创建后直接绑定。
- **看板 Hub 状态**：对话里的「研发流程」看板增加 Hub 协作卡，显示成员状态、未决问题、最新产物和团队 feature；Hub 不可达只提示，不影响主流程。
- **Gate 前置依赖**：需求核对件可写 `dependsOn: shop/FEAT-002@contract`（逗号分隔）；`process_status` / `gate_summary` 会带出前置清单，Gate 前用 `hub_gate_check` 读取 Hub 判断 READY / BLOCKED / UNKNOWN。它只提供证据，不自动放行，仍由人签。
- **成员配置**：读 `~/.dsh/collab.json`（hubUrl + token + name），也支持 `COLLAB_HUB_URL` / `COLLAB_TOKEN`。
- **Hub 地址可配置**：`hub_config(hubUrl="http://server:8787")` 写本机配置；`hub_link(..., hubUrl=...)` 把服务器地址写进 `docs/process/.hub.json`，团队共享。优先级：`COLLAB_HUB_URL` > `.hub.json` > `~/.dsh/collab.json`。
- **协作习惯**：开工先 `hub_context`，阶段完成 `hub_publish` + `hub_status`，有分歧 `hub_question`，收工 `hub_handoff`；不确定 Hub 是否可用时先 `hub_health`（非阻塞）；项目/feature 不存在时 `hub_project_create` + `hub_feature_create` 自动创建并绑定。

### 兼容

- 没配 Hub 时，原有 `process_*` 工具和看板行为完全不变，也不会联网。
- Hub 只做跨仓库上下文；每个仓库的 `docs/process` 和 journal 仍是真源，Gate 人签仍以 journal 为准。

## 0.11.0

**概览**：增加「托管模式」与研发看板。

### 新增

- **简单需求可以开启托管**：在第一个确认点（需求确认）点头后，方案和测试不再停下来问你，只在验收前停一次。
- **复杂需求仍然逐步确认**：需求、方案、测试、验收四个点都停，适合改动大、口径容易跑偏的包。
- **对话里能看流程**：会话头部「轨迹」旁边多了「研发流程」标签，能看到当前包的执行过程和产物。
- **关键文档点开就能看**：核对件、PRD、设计、原型、报告等，在面板里直接打开只读正文，不用回仓库翻文件。
- **托管不等于忽略**：被托管跳过会明确标成「你在需求确认时授权 · 不是人签」，最终验收仍然必须人工确认。

### 兼容

- 老仓库、老包不需要改文件；全流程和快速两种老档位照常工作。
- 想开启托管，直接跟主控说「开启托管」即可。

## 0.10.1

**概览**：派活之前先分清「一个角色够不够」。

- 主控先问三句：一个角色能不能做完？需要专业视角吗？需要并行吗？
- 能一个人做完的，不拆、不并行、不硬凑角色。
- 这条只影响调度手册，不改变流程状态机。

## 0.10.0

**概览**：需要哪一行的专业视角，就请哪一行的专家。

- 新增第 10 个角色「领域专家」，按需请律师、教师、电商运营、建筑、电气、数据中心、暖通、网络、算力、DCIM 等视角看 PRD / 设计 / 原型。
- 自带 11 张预设专家卡，也支持主控按项目临时建卡；相邻专业可以合并成一次评审。
- 默认站在「甲方 / 自建自用」的角度看问题；只有对外交付才切到乙方视角。
- 专家只出建议，不改稿、不做 Gate 决策、不替代持证专业人士。

## 0.9.0

**概览**：同一套流程，中文仓库和英文仓库都能跑。

- 新增英文流程骨架、英文角色技能和英文文档。
- `process_init` 支持 `lang: "zh" | "en" | "auto"`，语言记在仓库里，换语言不用改流程。
- 门禁输出、工具报告、角色技能都会跟着仓库语言走。
- 老中文仓库不用改任何文件，行为和以前一致。

## 0.8.0

**概览**：UI 设计从「交图」改成「交一个能打开的 HTML 原型」。

- UI 设计交付 `index.html` + `styles.css` + `handoff.md`，不再用 PNG / PSD 当交付主件。
- 开发实现完、验收前，多一步「UI 还原核对」：拿实现页和原型并排看，逐条记录偏差。
- 新增 HTML 原型门禁：缺页面、漏标 UI 编号、用外链、交接表不全都会红。
- 原型里的假数据和演示脚本不能直接搬进生产。

## 0.7.0

**概览**：不想用了，可以把流程从仓库里干净卸掉。

- 新增 `process_uninstall`：先预演，确认后才删。
- 默认先备份；备份失败就不删。
- 只删「初始化时创建、而且你没改过」的文件；你写的 `AGENTS.md`、技能和产品代码不动。
- 仓库里会留一份卸载清单，记录初始化到底创建了什么。

## 0.6.0

**概览**：加了一个架构师，派活和验证都更较真。

- 新增第 9 个角色「架构师」：需求确认前做技术约束扫描，之后按需出架构设计与取舍。
- 需求说不清时，产品经理和架构师可以并行做调研；两边必须汇合，候选不能直接进验收标准。
- 派开发前必须给足开工信息；缺项不派，不让开发猜。
- 验证分三层：开发自测、测试独立复跑、全量回归；报告必须写清跑了哪一层。

## 0.5.0

**概览**：门禁到底跑没跑、谁签的、记录有没有被改，都能查。

- 门禁记录必须带命令和真实退出码；「我跑过了」不再算证据。
- 批准记录必须带 Gate 和签字来源；AI 代签会明确标出来，不能冒充人签。
- journal 加了链式指纹：改中间行、删行、换行都能发现。
- Gate 摘要固定带一节「本轮门禁证据」，没记录就写「未记录」。
- 新增机器可读契约，CI、脚本、别的 agent 不装插件也能读流程状态。
- 新增端到端验收场景，并如实写明它只能证明「装置能跑通」，不能证明「Gate 有效」。

## 0.4.0

**概览**：流程瘦身，改成「一个人、一个会话、一个包」。

- 去掉了按波次推进的复杂模型，改成单包串行 + 跨会话并行。
- Gate 送审尽量看实物：能打开的页面、能跑的命令、真实 diff，而不是只看文档。
- 发布前整体回归改为由人显式发起，不再自动触发。
- 归档默认就是「人提交」，不再维护额外的归档流程。
- 移除了当时的流程看板，插件变回纯服务端；这条在 0.11.0 以「对话里的研发看板」重新加回。

## 0.3.0

**概览**：UI 设计工具的优先级和几何门禁做了修正。

- 明确 UI 设计工具的优先顺序。
- 文字被栅格化时，几何门禁不再硬判通过，而是给出警告和原因。
- 修了 journal 旁挂文件被落点门禁误判的问题。

## 0.2.0

**概览**：加入 UI 设计角色和 UI 门禁。

- 新增第 8 个角色「UI 设计师」：把设计说明翻译成可验收的 UI 规格。
- 新增 UI 几何门禁：检查溢出、重叠、间距、对比度、设计令牌一致性。
- 提供一套通用 UI 默认层（令牌 + 版面配方），项目自己的设计令牌优先。
- 当时的交付形态还是位图原型；0.8.0 改成了 HTML。

## 0.1.0 — 首个通用版

**概览**：把「单人开发 + AI 协作」做成一个可安装的流程插件。

- 四个工具：看状态、生成 Gate 摘要、安全追加 journal、初始化流程。
- 7 个角色技能随插件安装，项目可以用同名技能覆盖。
- 一套流程骨架：总纲、调度手册、项目配置和模板。
- 零依赖门禁脚本，以及一个流程看板。
- 支持 npm、GitHub、本地路径三种安装方式。
- 修掉了「模板示例值被当成真配置」导致的假绿问题。
