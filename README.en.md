# dsh-process-kit

A process plugin for one developer working with AI.

It does not write code for you, and it is not a "make the model smarter" layer. It handles a different job: what a requirement is waiting on, who signed what and when, which files a change is allowed to touch, and why a package is safe to ship. That state lives in the target repository's `docs/process/`, not in the plugin. The plugin reads it, renders it, and appends to the journal safely.

If you only want code as fast as possible, this will feel heavy. If you need to answer "why did this version ship" two weeks later, it saves you that afternoon.

## GATED

GATED is the short name for this process: Gate-driven, Acceptance-Test-first, Evidence-based, Design-frozen Development. Design is frozen at Gate1, test writes red first, dev implements, test independently re-runs, and a human signs at the end.

## What it covers

- Each requirement package has a check, PRD, journal and artifact record under `docs/process/`.
- The full flow stops at four points: requirement, design, tests and acceptance. Managed mode stops at requirement and acceptance. Fast mode stops at requirement only.
- The journal is append-only and hash-chained. Edited, deleted or reordered lines are reported when read.
- Each Gate writes two parts: what was done, and what still needs a human decision.
- Roles have boundaries: the one who writes code does not write tests, and the one who writes tests does not accept the work. The boundary is enforced by prompts and skills, not runtime hooks. A gate exposes out-of-bounds changes for a human to rule on.
- Collaboration Hub is a separate service reached over MCP. Boost is a separate track that does not use Gates. Both are optional.

## Three modes

| Mode | Where it stops | When it fits |
| --- | --- | --- |
| Full | Gate0 requirement, Gate1 design, Gate2 tests, Gate4 acceptance | Unclear scope, broad changes, a full evidence trail |
| Managed | Gate0 and Gate4; Gate1/Gate2 are delegated at Gate0 | Direction is settled and two fewer stops are acceptable |
| Fast | Gate0 only; no pm/architect research, no Gate1/Gate2 | Small, clear changes; schema, RBAC, money or public API sends it back to full |

The mode is not a permanent setting. It is recorded in the requirement check and PRD, and changing it goes through a Gate or the journal.

## Collaboration Hub

The Hub is a separate project: [dsh-collab-hub](https://github.com/SHADOW-LI0327/dsh-collab-hub). DSH sees it as an MCP server. The plugin does not embed a Hub HTTP client, so a Hub upgrade does not require a plugin release.

Once the Hub MCP server is configured, tools look like `mcp__collab__collab_context`. Read the context before starting, publish status or artifacts after a milestone, leave a question when blocked, and write a handoff before stopping. The Hub's `GET /api` is the source for endpoints and tools; setup is in [docs/HUB.en.md](docs/HUB.en.md).

process_journal writes local pending events to `docs/process/.hub-outbox.jsonl`; the Gate summary shows how many are unsent. Run `collab sync --outbox docs/process/.hub-outbox.jsonl` so the Hub consumes them idempotently by eventId.

A check can declare `dependsOn: shop/FEAT-002@contract`. Before a Gate, read the prerequisite feature with the Hub MCP `collab_context`. READY / BLOCKED / UNKNOWN is evidence only. It does not approve the Gate; a human still signs.

## Boost

Boost is an independent track for "take this to industry standard". It does not use Gate0/1/2/4, does not write a `docs/process` PRD or journal, and keeps seven files under `docs/boost/<ID>/`:

- BRIEF: original request, success definition, hard boundaries
- FEATURES: user-visible slices; each one needs API, UI, tests and docs
- STANDARDS: law, security, industry, accessibility, performance, project conventions, engineering common sense
- RESEARCH: industry practice, counterexamples, constraints
- DESIGN: options and tradeoffs
- EVIDENCE: commands, readings, deviations
- DELIVERY: delivery, risks, rollback, what the human must do

It starts only when the human explicitly asks for Boost / perfectionist / full-throttle work. After `create_goal`, it runs without a token or round cap. A turn ending is not a checkpoint; it keeps going across rounds until the feature slices and standards are done, or the human stops it.

Boost may research, implement, run tests and review. Deploy, release, production data deletion, payment and external commitments remain human actions. It does not touch `docs/process` and does not pretend a Gate was approved.

Two tools:

```text
boost_init({ id, requirement, title? })
boost_status({ id })
```

## Dependencies

A check can declare:

```yaml
dependsOn: shop/FEAT-002@contract, shop/FEAT-003@done
```

`process_status` and `gate_summary` show the list. Before a Gate, read the prerequisite features over Hub MCP. Unmet or unknown is not ready. Conditions include `contract`, `design`, `report`, `note`, `done`, `artifact:<kind>` and `status:<state>`.

## Install

| Route | Target |
| --- | --- |
| npm | `dsh-process-kit` |
| GitHub | `github:SHADOW-LI0327/dsh-process-kit` |
| Local development | absolute path to the plugin directory |

It usually takes effect immediately. Restart DSH if the UI does not refresh.

pnpm enforces a 24-hour supply-chain delay by default. A fresh release may not resolve; wait a day or pin an exact version:

```bash
dsh-process-kit@0.16.2
```

Do not set `minimumReleaseAge` to 0 just to skip this.

## Quick start

```text
1. Install the plugin.
2. Tell the AI what you want to build.
3. The AI calls process_init, which creates docs/process/, scripts/process/ and AGENTS.md in the repository.
4. Work through the flow. Say "fast", "managed" or "full" when you want a different mode.
5. Open the "Dev process" tab next to the conversation for the read-only board: progress, journal and documents.
6. For collaboration, start the Hub and configure its MCP server in DSH.
7. For industry-standard work, say "use Boost for X".
```

`process_init` creates by default; it does not overwrite. For an existing repository:

```js
process_init({ upgrade: true, dryRun: true }) // preview
process_init({ upgrade: true })               // apply
```

Framework-owned files are backed up before being replaced. Project-customizable files such as `PROJECT.md`, `ui/tokens.md` and `ui/recipe.md` are never overwritten; only differences are reported.

## Tools

| Tool | What it does |
| --- | --- |
| `process_status` | Scans `docs/process` and returns each package's status, Gates, journal tail, open bugs and next action |
| `gate_summary` | Renders the two-part Gate summary skeleton for one package |
| `process_journal` | Appends a journal record with a lock, fingerprint check, atomic replace and self-check |
| `process_init` | Installs the process scaffold, scripts and AGENTS pointer; create-only |
| `process_uninstall` | Previews or removes the process content the plugin installed; dry-run by default |
| `boost_init` | Creates the independent `docs/boost/<ID>/` seven-file workspace |
| `boost_status` | Read-only view of Boost files and checklist progress |

`process_uninstall` removes only files it created and nobody changed. Product source, tests and git history are untouched.

## Roles

The plugin bundles ten role skills:

`product-manager`, `architect`, `ui-designer`, `test-agent`, `dev-agent`, `uat-agent`, `code-review-agent`, `security-review-agent`, `logic-review-agent`, `domain-expert`.

These are skills for subagents, not model personalities. When dispatching, have the subagent read the skill instead of restating its duties. A project-local `.dsh/skills/<name>/SKILL.md` overrides the bundled skill of the same name.

## Configuration

Language comes from `docs/process/.process-kit.json` (`lang`), then `lang:` in `PROJECT.md`, otherwise Chinese. `PROCESS_KIT_LANG=zh|en` overrides it for one run.

`process_init({ lang: "en" })` installs the English scaffold. To switch an initialized repository, use `process_init({ upgrade: true, lang: "en" })`. Gate messages, status output and role skills follow the repository language.

The full key list, template markers and bilingual rules are in [docs/I18N.en.md](docs/I18N.en.md) and [docs/CONFIGURATION.en.md](docs/CONFIGURATION.en.md).

## Docs

- [docs/BOOST.en.md](docs/BOOST.en.md): the independent Boost track
- [docs/HUB.en.md](docs/HUB.en.md): Hub MCP setup
- [docs/CONFIGURATION.en.md](docs/CONFIGURATION.en.md): configuration
- [docs/CONTRACT.en.md](docs/CONTRACT.en.md): file contract
- [docs/DESIGN.en.md](docs/DESIGN.en.md): plugin internals and maintenance
- [docs/ACCEPTANCE.en.md](docs/ACCEPTANCE.en.md): how to verify gates
- [docs/ECOSYSTEM.en.md](docs/ECOSYSTEM.en.md): relation to the DSH ecosystem

## Development

The plugin has no runtime dependencies and no build step. Changing `lib/index.js` requires a `dsh web` restart because Node's ESM cache does not reload on its own. `client.js` is loaded in the browser; refresh the page after changing it.

```bash
npm test
```

Tests cover tool registration, skill registration, gate scripts, bilingual scaffolds, the Boost workspace and i18n. The real skill-registry test skips when DSH is not installed; that is not a failure.

## License

MIT
