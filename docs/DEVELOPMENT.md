# 开发指南

本文面向要改 `dsh-arkcodingplan-usage` 的开发者。面向使用者的安装与功能说明见 [README](../README.md)。

## 本地准备

- Node.js 20 或更新版本（`engines.node >=20`）。
- DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0`（含 0.4.0-rc.1），能把仓库作为 profile 的 web bundle 加载。
- 运行 live 测试时需要装好并登录带 Coding Plan 的 Ark CLI：`npm install -g @volcengine/ark-cli@latest`，再 `arkcli auth login`。
- 没有 Ark CLI 也能跑离线单元测试（见下文）。

## 目录结构

| 路径 | 说明 |
|---|---|
| `lib/index.js` | Host 入口：注册 `GET /arkcodingplan-usage/api/status`、`POST /arkcodingplan-usage/api/refresh`，并持有 `ArkUsageService` |
| `lib/service.js` | 30 秒缓存、并发合并、失败保留旧快照 |
| `lib/cli.js` | 定位 Ark CLI、拼出 `usage plan` 调用、解析 JSON |
| `lib/normalize.js` | 把 Ark CLI 的 `percent`（已用）换成剩余百分比与 UI 字段 |
| `lib/client.js` | 浏览器入口：注册 `conversation.input.right` 槽位、渲染 70×28 用量条与详情面板 |
| `cordis.patch.yml` | DSH bundle 挂载声明，不要改 profile 自己的 `cordis.patch.yml` |
| `test/*.test.mjs` | `node --test` 测试文件 |

## 测试

```bash
# 全量：21 个测试，其中 4 个真实调用 Ark CLI（需要已登录）
npm test

# 离线单元测试：跳过需要 live Ark CLI 的 4 个用例（CI 用的就是这条）
npm run test:unit
```

`npm run test:unit` 通过 `scripts/test-unit.mjs` 设置 `DSH_ARKCODING_LIVE_TESTS=0` 后再启动 `node --test --test-concurrency=1`。使用 `--test-concurrency=1` 是为了避免多个 CLI 进程并发刷新同一份登录态。

| 文件 | 覆盖内容 | 是否需要 live Ark CLI |
|---|---|---|
| `test/normalize.test.mjs` | 百分比换算、边界与坏输入 | 否 |
| `test/cli-unit.test.mjs` | `ARKCLI_BIN`、Windows `.cmd` 走 `ComSpec`、JSON 错误解析、stderr / 非法输出 | 否 |
| `test/http.test.mjs` | 两个路由的 `auth: required`、JSON / `no-store` 响应、方法约束（status 仅 GET，refresh 仅 POST） | 否 |
| `test/host.test.mjs` | Host 生命周期：卸载时移除路由、热重载后可重新注册 | 否 |
| `test/service.test.mjs` | 缓存、强制刷新、并发合并、同步失败后的重试（前 2 个用例） | 是 |
| `test/cli.test.mjs` | 解析已安装的 Ark CLI、真实 `usage plan` 输出形状 | 是 |

GitHub Actions 在 Node 20 与 24 上运行 `npm run test:unit`（见 `.github/workflows/ci.yml`）。如果某个测试要手动挂起，可通过 `ARKCLI_BIN=/usr/bin/false` 这种无效路径模拟 CLI 不存在（这也是离线测试里用的手法）。

## 本地加载与热重载

- 改成可安装的本地包：在 profile 目录执行 `dsh plugin --profile <profile> add <仓库路径>`；桌面端使用 App 管理的 desktop profile。
- DSH 的 HMR 会监测已加载模块文件的变化；插件被卸载或重载时，`lib/index.js` 会通过注册返回的 disposer 删除两条路由。**注册路由的返回值一定要保留并挂到 `ctx.effect`**，否则新实例再次注册同名路由会抛 `webserver: duplicate exact route`。
- 已安装副本与仓库是两份文件（`dsh plugin add` 的 link 处理方式取决于 profile），改完源码并推送前，确认安装副本已同步，再进行一次页面验证。
- 宿主进程的环境（PATH/`ARKCLI_BIN`）和你在终端里的不一定一样。要用 `ARKCLI_BIN` 覆盖时，记得重启/重载宿主后再验证。

## 约定与注意事项

- `lib/client.js` 是直接发给浏览器的单文件 bundle，不经过构建步骤；它只 `require("react")`（DSH 自带）。
- 客户端只在当前会话 provider 为 `arkcoding` 或 `arkcli-coding-plan` 时渲染（`ARK_CODING_PROVIDERS`）。
- 两个 API 的 `auth: "required"` 沿用 webServer 的默认行为：要求 DSH 浏览器会话；用 curl 直接访问会得到 401，这是正常的。
- 改完客户端/宿主逻辑后，除了 `npm test`，还要在真实页面里检查：用量条出现、点击展开面板、刷新按钮、错误态（例如设 `ARKCLI_BIN=/usr/bin/false` 重载宿主）。
- 不要把 `~/.arkcli/config.yaml`、API Key 或登录 token 写进仓库或测试夹具。

## 发布流程

1. 更新 `package.json` 版本号与 `CHANGELOG.md`，提交到 `main`。
2. 打 tag 并创建 GitHub Release，例如 `v0.1.2`。
3. `npm whoami` 确认已登录后执行 `npm publish`（包没有构建步骤；`files` 白名单会带上 `lib/`、`docs/`、`CHANGELOG.md` 等）。
4. 在 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 新增 `data/plugins/ShenpingDD__dsh-arkcodingplan-usage.yml`（`category: usage`），跑 `npm ci && node scripts/generate-readme.mjs`，把数据文件与生成的 README 一起提 PR。
5. 上架市场要求仓库公开满 24 小时、至少 10 个 commit、带 `dsh-plugin` topic，且 `package.json` 声明 `dsh.bundle`。
