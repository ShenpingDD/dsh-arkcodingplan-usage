# 发布到 GitHub 与 DSH 插件市场

这份说明给在 macOS 上执行发布的电脑使用。发布分三步：推送到 GitHub、发布 npm 包、向 awesome-dsh-plugin 提交目录条目。

## 0. 解压并进入目录

```
unzip dsh-arkcodingplan-usage-0.1.0.zip
cd dsh-arkcodingplan-usage
node --version   # 需要 v20 或更高
```

## 1. 推送到 GitHub

在 GitHub 创建一个公开仓库 `dsh-arkcodingplan-usage`，然后把本目录推送过去。使用 GitHub CLI 的写法（把 `<owner>` 换成你的 GitHub 用户名）：

```
git init -b main
git add .
git commit -m "Initial release: dsh-arkcodingplan-usage 0.1.0"
gh repo create <owner>/dsh-arkcodingplan-usage --public --source=. --push
gh repo edit --add-topic dsh-plugin
```

使用网页手工创建仓库时，建好后执行：

```
git remote add origin https://github.com/<owner>/dsh-arkcodingplan-usage.git
git push -u origin main
```

仓库的 About 区域加上 topic `dsh-plugin`。

## 2. 在 package.json 写入仓库地址

插件市场通过 `repository` 字段把 npm 包与 GitHub 仓库关联起来，这一步要在 npm 发布之前完成。打开 `package.json`，在 `"license": "MIT"` 后面补充（`<owner>` 换成你的 GitHub 用户名）：

```json
  "repository": {
    "type": "git",
    "url": "https://github.com/<owner>/dsh-arkcodingplan-usage.git"
  },
  "homepage": "https://github.com/<owner>/dsh-arkcodingplan-usage#readme",
  "bugs": {
    "url": "https://github.com/<owner>/dsh-arkcodingplan-usage/issues"
  }
```

保存后提交并推送：

```
git add package.json
git commit -m "Add repository metadata"
git push
```

## 3. 发布 npm 包

```
npm login
npm whoami
npm publish
```

- 包名 `dsh-arkcodingplan-usage` 在发布前核对过未被占用；如提示已存在，说明有人先行发布了同名包。
- 如果本机 npm 配置指向镜像源，发布前用 `npm config set registry https://registry.npmjs.org/` 或 `npm publish --registry https://registry.npmjs.org/`。
- 发布后核对：

```
npm view dsh-arkcodingplan-usage version dist.tarball repository.url
```

应看到 0.1.0、tarball 地址，以及指向你仓库的 repository.url。

## 4. 向 awesome-dsh-plugin 提交目录条目

1. Fork `https://github.com/awesome-dsh-plugin/awesome-dsh-plugin`。
2. 在 fork 中新建一个文件：`data/plugins/<owner>__dsh-arkcodingplan-usage.yml`（`<owner>` 与仓库所有者一致）。
3. 文件内容如下，把 `<owner>` 换成你的 GitHub 用户名：

```yaml
name: dsh-arkcodingplan-usage
url: https://github.com/<owner>/dsh-arkcodingplan-usage
category: usage
description:
  en: Compact bar beside the DSH composer that shows Volcengine Ark Coding Plan remaining quota for the 5-hour window; click to view the 5-hour, weekly and monthly windows with reset countdowns. Reads data through Ark CLI (arkcli usage plan) and appears only when the selected model uses an Ark Coding Plan provider.
  zh: 在 DSH 输入框右侧显示火山方舟 Coding Plan 近 5 小时剩余额度的进度条，点击可查看近 5 小时、近一周、近一个月三个窗口及重置倒计时。通过 Ark CLI（arkcli usage plan）读取数据，仅在所选模型属于 Ark Coding Plan 路由时显示。
```

4. 提交 Pull Request，标题例如 `Add dsh-arkcodingplan-usage`。只提交这一个 YAML 文件，不要修改 README 或其他生成文件。
5. 等待自动检查通过并被合并。目录要求仓库公开至少 1 天；合并后插件会出现在 awesome-dsh-plugin.com、dsh-market 与 DSH 的 Discover 索引中。

## 5. 发布后自检（可选）

在一台安装了 DeepSeek Harness（0.3.x）的电脑上：

```
npm install -g @volcengine/ark-cli@latest
arkcli auth login
dsh plugin --profile web add dsh-arkcodingplan-usage
```

刷新 DSH 页面，选择 Ark Coding Plan 路由下的模型，输入框右侧应出现 `5h` 进度条；点击可看到近 5 小时、近一周、近一个月三个窗口。选择其他 provider 的模型时该进度条不显示。
