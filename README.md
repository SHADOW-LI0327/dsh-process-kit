# dsh-process-kit

给单人开发加 AI 用的一套流程插件。

它不替你写代码，也不负责“让 AI 更聪明”。它管的是另一件事：需求做到哪、谁在什么时候签了什么、改动的文件该归谁、这个包为什么能上线。这些信息写在目标仓库的 `docs/process/` 里，插件只读取、渲染、安全追加 journal，不另外保存一份状态。

如果你只想让 AI 尽快出代码，这套东西会显得啰嗦。如果你需要在两周后回答“这版为什么能发”，它省的是这个时间。

## GATED

GATED 是这套流程的简称：门禁驱动、验收测试先行、测试角色分离、证据导向、设计冻结（Gate-driven, Acceptance-Test-first, Evidence-based, Design-frozen Development）。设计在 Gate1 冻结，test 先写红，dev 再实现，test 独立复跑，最后由人签字。

## 它管什么

- 每个需求包在 `docs/process/` 下有一份需求核对件、PRD、journal 和产物记录。
- 全流程在需求、方案、测试、验收四个点停下来等人；托管模式只停需求确认和验收；快速模式只停需求确认。
- journal 是只追加的，带链式指纹。改过、删过、换过行，读取时会报出来。
- 每个 Gate 的输出按两段式写：完成了什么，还需要人裁定什么。
- 角色有边界：写实现的不写测试，写测试的不做验收。边界靠提示词和技能约束，不做运行时拦截；越界由门禁事后暴露，交给人裁。
- 协作 Hub 是独立服务，通过 MCP 接入；Boost 是另一条独立轨道，不参与 Gate。两者都是可选的，不配也能用。

## 三种流程

| 模式 | 会停在哪 | 适合什么 |
| --- | --- | --- |
| 全流程 | Gate0 需求、Gate1 方案、Gate2 测试、Gate4 验收 | 需求不清、改动面大、需要完整证据 |
| 托管 | Gate0 和 Gate4；Gate1/Gate2 在 Gate0 授权后由主控托管推进 | 方向已定，想少停两次但仍保留关键人签 |
| 快速 | Gate0；不派 pm/architect 做调研，不产生 Gate1/Gate2 | 边界清楚的小改动；触及 schema、RBAC、金额、对外接口时会退回全流程 |

模式不是永久设置。需求核对件和 PRD 里会记录当前模式，换模式要走 Gate 或 journal。

## 协作 Hub

Hub 是独立项目：[dsh-collab-hub](https://github.com/SHADOW-LI0327/dsh-collab-hub)。它在 DSH 里以 MCP 服务出现，插件不内置 Hub 的 HTTP 客户端，Hub 升级不需要改这个插件。

在 DSH 里配好 Hub MCP 后，工具名类似 `mcp__collab__collab_context`。开工前读一次上下文，阶段完成后发布状态或产物，卡住了留问题，收工写 handoff。具体配置和工具清单看 Hub 的 `GET /api`，或者 [docs/HUB.md](docs/HUB.md)。

process_journal 会往 `docs/process/.hub-outbox.jsonl` 记本地待同步事件；Gate 摘要会显示还有多少条没推。运行 `collab sync --outbox docs/process/.hub-outbox.jsonl` 让 Hub 按 eventId 幂等消费。

需求核对件可以写 `dependsOn: shop/FEAT-002@contract`。Gate 前用 Hub MCP 的 `collab_context` 读前置 feature，READY / BLOCKED / UNKNOWN 只是证据，不自动放行，最后仍由人签。

## Boost

Boost 是给“这件事要做到行业标准”准备的独立轨道。它不走 Gate0/1/2/4，不写 `docs/process` 的 PRD 和 journal，只在 `docs/boost/<ID>/` 下维护七份文件：

- BRIEF：原始需求、成功定义、硬边界
- FEATURES：用户可见功能切片，每片要 API / UI / 测试 / 文档都完成
- STANDARDS：法律、安全、行业、可访问性、性能、项目约定、工程常识
- RESEARCH：行业做法、反例、约束
- DESIGN：方案与取舍
- EVIDENCE：命令、读数、偏差
- DELIVERY：交付、风险、回滚、人要做的事

它只在你明确说“用 Boost / 完美主义 / 全力完成”时启动。启动后先 `create_goal`，不设 token 或轮次上限；聊天轮次结束不算检查点，跨轮继续做，直到功能切片和标准清单都完成，或者人叫停。

Boost 可以自己调研、实现、跑测试、做评审，但部署、发布、删生产数据、付费、对外承诺仍然由人执行。它也不改 `docs/process`，不冒充 Gate 批准。

工具只有两个：

```text
boost_init({ id, requirement, title? })
boost_status({ id })
```

## 前置依赖

需求核对件里可以声明：

```yaml
dependsOn: shop/FEAT-002@contract, shop/FEAT-003@done
```

`process_status` 和 `gate_summary` 会显示这份清单。Gate 前用 Hub MCP 读前置 feature，未满足或未知不能写成 ready。判据条件支持 `contract`、`design`、`report`、`note`、`done`、`artifact:<kind>`、`status:<state>`。

## 安装

| 方式 | target |
| --- | --- |
| npm | `dsh-process-kit` |
| GitHub | `github:SHADOW-LI0327/dsh-process-kit` |
| 本地开发 | 插件目录的绝对路径 |

安装后一般即时生效。如果界面没刷新，重启一次 DSH。

pnpm 默认有 24 小时供应链保护。刚发布的版本可能装不到，等一天，或者钉确切版本：

```bash
dsh-process-kit@0.16.0
```

不建议把 `minimumReleaseAge` 直接设为 0。

## 快速开始

```text
1. 安装插件。
2. 对 AI 说你想做什么。
3. AI 调 process_init，在当前仓库落下 docs/process/、scripts/process/ 和 AGENTS.md。
4. 按流程推进。你可以说：走快速 / 开启托管 / 走全流程。
5. 对话头部的「研发流程」标签打开只读看板，看进度、journal 和文档。
6. 需要多人协作时，另起 Hub，在 DSH 里配 Hub MCP。
7. 要把一件事做到行业标准，明说“用 Boost 做 X”。
```

`process_init` 默认只创建、不覆盖。已有仓库用：

```js
process_init({ upgrade: true, dryRun: true }) // 先看会动什么
process_init({ upgrade: true })               // 再落地
```

框架自有文件会先备份再覆盖；`PROJECT.md`、`ui/tokens.md`、`ui/recipe.md` 这类项目可定制文件不会被覆盖，只报告差异。

## 工具

| 工具 | 作用 |
| --- | --- |
| `process_status` | 扫 `docs/process`，返回每个包的状态、Gate、journal 尾部、open bugs 和下一步 |
| `gate_summary` | 生成某个包的 Gate 两段式摘要骨架 |
| `process_journal` | 安全追加 journal：锁、指纹校验、原子替换、自校验 |
| `process_init` | 落流程骨架、脚本和 AGENTS 指针；只增不改 |
| `process_uninstall` | 预览/清理插件落下的流程内容；默认 dry-run |
| `boost_init` | 创建独立的 `docs/boost/<ID>/` 七件套 |
| `boost_status` | 只读查看 Boost 文件和 checklist 进度 |

`process_uninstall` 只删它自己创建且没人改过的文件。产品源码、测试和 git 历史都不动。

## 角色

插件自带 10 个角色技能：

`product-manager`、`architect`、`ui-designer`、`test-agent`、`dev-agent`、`uat-agent`、`code-review-agent`、`security-review-agent`、`logic-review-agent`、`domain-expert`。

这些是发给 subagent 的技能，不是模型人格。派单时让 subagent 读对应技能，不要在提示里重写一遍角色职责。项目里的 `.dsh/skills/<name>/SKILL.md` 会覆盖插件的同名技能。

## 配置

语言由 `docs/process/.process-kit.json` 的 `lang` 决定，其次看 `PROJECT.md` 的 `lang:`，默认中文。`PROCESS_KIT_LANG=zh|en` 可以临时覆盖。

`process_init({ lang: "en" })` 落英文骨架；换语言用 `process_init({ upgrade: true, lang: "en" })`。门禁消息、状态输出和角色技能都会跟着仓库语言走。

完整键名、模板标记和双语约定在 [docs/I18N.md](docs/I18N.md) 和 [docs/CONFIGURATION.md](docs/CONFIGURATION.md)。

## 文档

- [docs/BOOST.md](docs/BOOST.md)：Boost 独立轨道
- [docs/HUB.md](docs/HUB.md)：Hub MCP 接入
- [docs/CONFIGURATION.md](docs/CONFIGURATION.md)：配置
- [docs/CONTRACT.md](docs/CONTRACT.md)：文件契约
- [docs/DESIGN.md](docs/DESIGN.md)：插件内部设计与维护
- [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md)：验收与门禁怎么核
- [docs/ECOSYSTEM.md](docs/ECOSYSTEM.md)：和 DSH 生态的关系

## 开发

插件零运行时依赖，没有构建步骤。改 `lib/index.js` 后要重启 `dsh web`，Node 的 ESM 缓存不会自己重载；`client.js` 是浏览器侧加载，刷新页面即可。

```bash
npm test
```

测试覆盖工具注册、技能注册、门禁脚本、双语骨架、Boost 工作区和 i18n。真注册表测试找不到 DSH 时会跳过，不算失败。

## License

MIT
