# 📊 dsh-arkcodingplan-usage · 火山方舟 Coding Plan 用量条 —— DeepSeek Harness 插件

<p>
  <a href="https://github.com/ShenpingDD/dsh-arkcodingplan-usage/releases/latest"><img alt="release" src="https://img.shields.io/github/v/release/ShenpingDD/dsh-arkcodingplan-usage?label=release&color=d9480f"></a>
  <a href="https://www.npmjs.com/package/dsh-arkcodingplan-usage"><img alt="npm" src="https://img.shields.io/npm/v/dsh-arkcodingplan-usage?color=d9480f"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/ShenpingDD/dsh-arkcodingplan-usage?label=license&color=d9480f"></a>
  <a href="package.json"><img alt="DSH" src="https://img.shields.io/badge/DSH-0.4.0--rc.1-1f6feb"></a>
</p>

> 在 DeepSeek Harness Web 输入框的右侧，用一条 70×28 的用量条显示火山方舟 Coding Plan 的剩余额度：默认看近 5 小时，点开可看近 5 小时、每周、每月与重置倒计时。
>
> A 70×28 Volcengine Ark Coding Plan quota bar right beside the DeepSeek Harness Web composer — 5-hour, weekly and monthly remaining quota at a glance.

<img src="docs/screenshots/usage-panel.png" alt="火山方舟 Coding Plan 用量条与点击展开的额度面板">

## 🧩 这是什么

这是一个 **DeepSeek Harness（DSH）插件**，不是独立应用。它以 *web profile bundle* 的形式发布——一个普通的 npm 包，由 DSH 装进某个 profile、每次启动自动加载，往你已经在用的界面里补上两半东西：

| 半体 | 做什么 | 落点 |
|---|---|---|
| **Client**（`lib/client.js`） | 输入框右侧 70×28 的用量条，以及点击后展开的额度面板 | `conversation.input.right` 槽位 |
| **Host**（`lib/index.js`） | 调用本机 Ark CLI、缓存快照，并提供两个 JSON 路由 | `webServer` 上的 `/arkcodingplan-usage/api/*` |

除此之外不碰任何东西：不开新窗口、不起独立服务、不写磁盘数据（额度快照只存在宿主进程内存里）。卸载这个包，用量条与接口一起消失。

> 前提是你已经有一个可用的 DSH 环境（本次发布在 **0.4.0-rc.1** 桌面端 profile 验证，同时兼容 0.3.0-rc.4 及以上），并装好、登录了带 Coding Plan 订阅的 Ark CLI。还没装 DSH 或 Ark CLI 的话先装它们——单独装这个包不会有任何效果。

## 🚀 快速开始

先准备本机 Ark CLI（额度数据由它读取）：

```bash
npm install -g @volcengine/ark-cli@latest
arkcli auth login
arkcli helper     # 可选：写入 arkcli-coding-plan provider，并把默认模型设为 ark-code-latest
```

- `arkcli auth login` 会在浏览器里完成登录，首次运行可选择 profile 与默认 API Key。
- `arkcli helper` 按提示选择 Coding Plan profile 与 DeepSeek Harness 即可；不跑它、直接用 `arkcoding` provider 也可以。

安装插件（`<profile>` 换成你实际在跑的那个，CLI 通常是 `web`；DSH 桌面端由 App 自己管理 profile，也可以在 App 的插件页里安装）：

```bash
# 从 npm 安装（推荐）
dsh plugin --profile web add dsh-arkcodingplan-usage

# 或直接装 GitHub 上的源码
dsh plugin --profile web add github:ShenpingDD/dsh-arkcodingplan-usage

# 或者克隆到本地再装
git clone https://github.com/ShenpingDD/dsh-arkcodingplan-usage.git
dsh plugin --profile web add ./dsh-arkcodingplan-usage

# 桌面端
dsh plugin --profile desktop add dsh-arkcodingplan-usage
```

刷新 DeepSeek Harness 页面。在走 `arkcoding` / `arkcli-coding-plan` 模型的会话里，输入框右侧就会出现用量条。

卸载：`dsh plugin --profile <profile> remove dsh-arkcodingplan-usage`。

## ✨ 功能

- **贴在输入框旁边**：70×28 的用量条与模型选择器同排，默认只显示「5h」窗口的剩余额度；剩余低于 50% 时变为黄色，低于 20% 时变为红色。
- **点开看三个周期**：近 5 小时（session）、近一周（weekly）、近一个月（monthly）的剩余百分比与距重置的倒计时，以及套餐版本（个人版 / 团队版）与 profile 名。点击空白处或按 Esc 关闭。
- **自动刷新**：界面每 15 秒轮询一次状态、每 15 秒刷新一次倒计时；面板右上角显示「更新于 hh:mm」，也可点刷新按钮立即重新读取。
- **失败也保留上一次结果**：取数失败时保留上一次成功快照并标「可能过期」；如果只是 Ark CLI 没装或没登录，面板会直接显示错误信息。宿主缓存 30 秒，并发请求合并成一次。
- **零运行时依赖**：客户端只使用 DSH 自带的 React；宿主只用 Node.js 内置模块。

## 🎯 显示条件

用量条只在当前会话所选模型属于 Ark Coding Plan 路由时渲染：provider 为 `arkcoding` 或 `arkcli-coding-plan`（`arkcli helper` 写入的路由）。其他 provider（例如 cosmo、minimax）不消耗 Coding Plan 额度，不会显示该用量条。

如果你的 Coding Plan provider id 与默认列表不同，在 `lib/client.js` 的 `ARK_CODING_PROVIDERS` 中加入它。

## 📸 界面

实机截图（DeepSeek Harness 0.3.0-rc.4 桌面端）：在 `arkcoding` 会话里，模型选择器右侧是那条 `5h` 用量条；点开后就是带三个周期、重置倒计时、profile 与更新时间的额度面板。面板右上角可手动刷新，底部写着数据来自 Ark CLI。

数值含义：`剩余 N%` 表示该周期窗口还剩多少比例；窗口到 `reset_at` 时重置。用量条与面板的颜色阈值一致。

## 🧱 兼容性

| DSH | 插件 | 结论 |
|---|---|---|
| 0.4.0-rc.1 | 0.1.4 | 已验证兼容（对照 0.4.0-rc.1 桌面端源码：宿主 `webServer.register` / `ctx.effect` 路由释放与客户端 `modelDirectories.directoryFor().store` / `conversation.input.right` 槽位均未变；`npm test` 21/21、`npm run test:unit` 17/17 通过） |
| 0.3.0-rc.4 | 0.1.1 | 已验证（macOS 桌面端 profile：两条宿主路由 200、用量条正常显示、面板三个周期、12/12 测试通过；2026-12-23 本机复验） |

其他要求：Node.js `>=20`（`package.json` 声明 `engines.dsh = >=0.3.0-rc.4 <0.5.0-0`，覆盖 DSH 0.4.0-rc.1），profile 装你实际跑的那个。

## 💾 数据与隐私

- 唯一的额度数据是宿主进程内存里的快照（`fetchedAt`、各周期剩余百分比与重置时间等），不落盘、不建数据库。
- 不保存账号、Cookie 或 API Key，也不做遥测。Ark CLI 的登录状态与凭据由 Ark CLI 自己管理。
- 插件不向外部服务发请求，数据只通过本机 `arkcli` 读取。两个接口都要求已登录的 DSH 浏览器会话。

## 🛠 工作原理

| 文件 | 作用 |
|---|---|
| `lib/index.js` | 宿主入口：`ctx.inject(["webServer"], ...)`，注册两条路由；注册返回的 disposer 挂到 `ctx.effect` 上，插件卸载或热重载时会移除旧路由 |
| `lib/service.js` | 进程内快照缓存（30 秒）、并发请求合并、失败时保留旧值并标记 stale |
| `lib/cli.js` | 查找 Ark CLI，执行 `usage plan --product coding-plan --format json` 并解析 JSON |
| `lib/normalize.js` | 把 CLI JSON 归一化成界面数据（`percent` 是已用，剩余 = 100 − percent） |
| `lib/client.js` | 浏览器半体：注册 `conversation.input.right`，渲染用量条与额度面板 |
| `cordis.patch.yml` | DSH bundle 挂载条目 |

**路由**

- `GET /arkcodingplan-usage/api/status`：返回内存快照；缓存超过 30 秒才重新执行 Ark CLI。
- `POST /arkcodingplan-usage/api/refresh`：忽略缓存重新执行；同一时刻的并发调用共享一次执行。

两个路由都要求已登录的 DSH 浏览器会话。返回字段：`fetchedAt`、`updatedAt`、`error`、`stale`、`profile`、`region`、`edition`、`periods[]`（`label`、`key`、`usedPercent`、`remainingPercent`、`resetAt`）。

**Ark CLI 查找顺序**：`ARKCLI_BIN` 环境变量 → 当前 Node 安装目录下的 `node_modules/@volcengine/ark-cli` → `PATH` 里的 `arkcli`；macOS 还会检查 `/opt/homebrew/bin`、`/usr/local/bin`、`~/.npm-global/bin`、`~/.local/bin`。如果宿主进程的 PATH 找不到，可以用 `ARKCLI_BIN=/path/to/arkcli` 指定。

**数据来源**：`arkcli usage plan --product coding-plan --format json`。Coding Plan 只返回各周期的百分比与 `reset_at`，不返回绝对额度，也没有按模型的调用明细，所以面板显示的是三个周期窗口的整体剩余比例。

## 🧪 开发与测试

```bash
npm test            # 全量：21 个测试，含 4 个真实调用 Ark CLI 的用例
npm run test:unit   # 离线：跳过需要已登录 Ark CLI 的 4 个用例
```

`test/cli.test.mjs` 与 `test/service.test.mjs` 中的 4 个 live 用例会真实调用 Ark CLI，需要当前账号已登录；`npm run test:unit` 会跳过它们。其余是纯函数、HTTP 路由、CLI 子进程与宿主生命周期单元测试（`test/normalize.test.mjs`、`test/http.test.mjs`、`test/cli-unit.test.mjs`、`test/host.test.mjs`）。测试以 `--test-concurrency=1` 逐个执行，避免多个 CLI 进程同时刷新登录态。

CI 在 Node 20 / 24 上运行 `npm run test:unit`。更多开发与发布说明见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。

## 📚 文档与版本历史

变更记录：[CHANGELOG.md](CHANGELOG.md)

## 🌐 English

`dsh-arkcodingplan-usage` is a DeepSeek Harness plugin that puts a compact 70×28 Volcengine Ark Coding Plan quota bar beside the Web composer. The bar shows the 5-hour window; click it to see the 5-hour, weekly and monthly windows with remaining percentage, reset countdown, plan edition and profile.

It only renders when the current session's provider is `arkcoding` or `arkcli-coding-plan`. Data comes from the local `arkcli usage plan --product coding-plan --format json`; Ark CLI must be installed and signed in to an account with an active Coding Plan. The host caches snapshots for 30 seconds, the UI refreshes every 15 seconds. Requires DeepSeek Harness `>=0.3.0-rc.4 <0.5.0-0` and Node.js 20 or newer; verified for DSH 0.4.0-rc.1 against the desktop app source (previously verified on DSH 0.3.0-rc.4 desktop profile).

## ⚖️ License

MIT，见 [LICENSE](LICENSE)。
