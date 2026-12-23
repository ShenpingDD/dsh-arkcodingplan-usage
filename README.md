# dsh-arkcodingplan-usage

在 DeepSeek Harness Web 界面的输入框右侧显示火山方舟（Volcengine Ark）Coding Plan 的剩余额度。

界面沿用 `dsh-minimax-usage` 的样式：一个 70×28 的用量条。默认只显示近 5 小时窗口的剩余额度进度条；点击后展开面板，查看近 5 小时（session）、近一周（weekly）、近一个月（monthly）三个窗口的剩余百分比与距重置的倒计时，面板右上角可手动刷新。

![用量面板](docs/screenshots/usage-panel.png)

## 显示条件

用量条只在当前会话所选模型属于 Ark Coding Plan 路由时渲染：provider 为 `arkcoding` 或 `arkcli-coding-plan`（`arkcli helper` 写入的路由）。其他 provider 的模型不显示该用量条。

当剩余额度低于 50% 时进度条显示黄色，低于 20% 时显示红色。

如果你的 Coding Plan provider id 与默认列表不同，在 `lib/client.js` 的 `ARK_CODING_PROVIDERS` 中加入它。

## 环境要求

- DeepSeek Harness `0.3.0-rc.4` 及以上、`0.4.0` 以下
- Node.js 20 或更高版本
- 已安装并登录 Ark CLI，且当前账号订阅了 Coding Plan

## 安装

从 GitHub 克隆后本地安装：

```
git clone https://github.com/ShenpingDD/dsh-arkcodingplan-usage.git
dsh plugin --profile web add ./dsh-arkcodingplan-usage
```

npm 包发布后也可以直接安装：

```
dsh plugin --profile web add dsh-arkcodingplan-usage
```

安装后刷新 DeepSeek Harness 页面。插件用于 Web profile。

## 配置 Ark CLI

macOS、Linux、Windows 通用：

```
npm install -g @volcengine/ark-cli@latest
arkcli auth login
arkcli helper
```

- `arkcli auth login` 会在浏览器中完成登录，首次运行可选择 profile 与默认 API Key。
- `arkcli helper` 为可选步骤：按提示选择 Coding Plan profile 与 DeepSeek Harness，它会写入 `arkcli-coding-plan` provider，并设置默认模型为 `ark-code-latest`。
- 如果 macOS 上找不到 `arkcli`，确认 `npm config get prefix` 的 `bin` 目录（`/opt/homebrew/bin`、`/usr/local/bin` 或用户级 npm 全局目录）中能看到 `arkcli`；插件也会自动检查这些目录。

## 数据来源

宿主半体执行：

```
arkcli usage plan --product coding-plan --format json
```

`periods[].percent` 为已用百分比，剩余百分比 = 100 − percent，结果限制在 0 到 100 之间。Coding Plan 接口只返回百分比与 `reset_at`（重置时间），不返回绝对额度。

宿主缓存 30 秒，界面每 15 秒读取一次状态；面板右上角显示更新时间并可手动刷新。读取失败时保留上一次成功结果并标记「可能过期」。Coding Plan 后端没有按模型的调用明细接口，因此面板只显示三个周期窗口的整体剩余比例。

## 查找 Ark CLI

依次检查：环境变量 `ARKCLI_BIN`（可选，指定可执行文件路径）→ 当前 node 安装目录下的 `node_modules/@volcengine/ark-cli` → `PATH` 中的 `arkcli`。macOS 上还会检查 `/opt/homebrew/bin`、`/usr/local/bin`、`~/.npm-global/bin` 与 `~/.local/bin`。

## 接口

- `GET /arkcodingplan-usage/api/status`：返回缓存快照；缓存过期时重新执行 Ark CLI。
- `POST /arkcodingplan-usage/api/refresh`：忽略缓存重新执行 Ark CLI。

两个接口都要求已登录的 DSH 浏览器会话。返回字段：`fetchedAt`、`updatedAt`、`error`、`stale`、`profile`、`region`、`edition`、`periods[]`（`label`、`key`、`usedPercent`、`remainingPercent`、`resetAt`）。

## 文件

| 文件 | 作用 |
| --- | --- |
| `lib/index.js` | 宿主入口，注册 `/arkcodingplan-usage/api/status` 与 `/arkcodingplan-usage/api/refresh` |
| `lib/service.js` | 快照缓存、并发调用合并、失败时保留上一次结果并标记过期 |
| `lib/cli.js` | 查找 Ark CLI，执行 `usage plan` 并解析 JSON |
| `lib/normalize.js` | 把 Ark CLI 输出转换为界面使用的数据结构 |
| `lib/client.js` | 浏览器半体：`conversation.input.right` 槽位里的用量条与面板 |
| `cordis.patch.yml` | DSH bundle 挂载条目 |

## 开发与测试

```
npm test
```

`test/cli.test.mjs` 与 `test/service.test.mjs` 会真实调用 Ark CLI，需要当前账号已登录；测试按文件逐个执行，避免多个 CLI 进程同时刷新登录态。`test/normalize.test.mjs` 与 `test/host.test.mjs` 为纯函数/宿主单元测试。

## English

`dsh-arkcodingplan-usage` shows the remaining Volcengine Ark Coding Plan quota beside the DSH Web composer, reusing the look of `dsh-minimax-usage`. The compact bar shows the 5-hour window; click it to see the 5-hour, weekly and monthly windows with remaining percentage and reset countdown. The indicator appears only when the selected model is routed through an Ark Coding Plan provider (`arkcoding` or `arkcli-coding-plan`). Data comes from `arkcli usage plan --product coding-plan --format json`; Ark CLI must be installed and logged in. Requires DeepSeek Harness 0.3.x and Node.js 20 or newer.

## License

MIT
