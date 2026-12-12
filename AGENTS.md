# 项目工作约定

面向在本仓库工作的 AI Agent 与维护者。**读完再动手。**

## 项目结构

单文件用户脚本。源码在 `src/`，`bella-gif-helper.user.js` 是 esbuild 构建产物
（仍然提交进仓库，供直接安装与 R2 分发）。

```
src/main.js          主体逻辑
src/header.txt       ==UserScript== 元数据头（@version 的唯一真实来源）
src/ui/panel.{css,html,js}   面板样式与结构（元素 ID 由 main.js 按 ID 取用，不可改名）
src/ui/controls.js   分段按钮（原生 select 的皮肤）、覆盖页、页签
src/ui/feedback.js   反馈表单
src/diagnostics.js   运行日志与反馈上报（写入 bella-live-clip 日志服务）
src/log-redaction.js 上报前脱敏（移植自 bella-live-clip）
scripts/build.mjs    构建（--release 注入日志地址，仅 CI 使用）
scripts/check-version.mjs    版本号一致性校验
tests/               测试与真实媒体素材
```

## 提交与发布

- 完成代码修改并通过验证后，立即提交并推送到当前分支的远程仓库。
- 改动 `bella-gif-helper.user.js` 时，推送前递增 `src/header.txt` 的 `@version`，
  并同步 README 的版本号（`check:version` 会强制校验）。只改 CI 或文档时不递增。
- 提交标题必须是英文，且以 `fix:` / `feat:` / `refactor:` / `docs:` / `test:` 开头；
  正文需包含 `说明：` 段落（`commit-msg` 钩子会拦截）。
- 每次提交前必须通过：
  ```bash
  npm run verify   # build + node --check + check:version + 全部测试
  ```

### 发布通道：main 即正式发布

`@updateURL` 与 R2 同步共用同一个 key，**push 到 main 的每一次提交都会通过
自动更新推送给全部安装用户**。版本号里的后缀只是命名，不影响分发范围。
这是维护者知情后的决定，不要再提议拆分 beta / stable 通道。

合并到 main 之前必须通过 `npm run verify`。
`sync-r2.yml` 里 upload job 的 `needs: test` 不得放宽或绕过。

上传到 R2 的不是仓库里提交的产物，而是 upload job 用 `npm run build -- --release` 重新构建的发布版：
它从 Secret `LOG_SERVICE_CONFIG`（与 bella-live-clip 同名、指向同一日志服务）注入日志接收地址，并在元数据头补一行
对应的 `@connect`。除此之外两者完全相同（test job 仍校验提交的产物与源码一致）。
Secret 缺失或格式不对时发布构建直接失败、不上传，不会静默发出一版没有日志的脚本。

- 日志地址**不得**写进仓库（源码、`header.txt`、提交的产物、文档都不行），只能由 CI 注入。
- 本仓库的 `LOG_SERVICE_CONFIG` Secret 只放 `{"worker":{"domain":"…"}}`——构建只读
  `worker.domain`。不要把 bella-live-clip 那份含 Cloudflare 部署凭证的完整配置复制过来。

## 红线

- 不改动 GIF 调色 / 编码 / 解码算法：`createGifEncodingSession`、
  `makeEncodingWorkerSource`、`createExportFrameSourceFromMediaApi`、
  `LiveRewindTrack` 及 fMP4 解析函数。这些是踩了 20 多个 bug 才稳下来的。
- 不升级、不替换 `@resource` 里的四个依赖版本。
- 不对产物做混淆或压缩（收益接近零，且会阻断上架与调试）。
- 不改 `@match` 列表。分发链路（upload job 以 `--release` 构建后上传到同一个 R2 key，
  见上节）除此之外不做改动。
- 不把 `@resource` 里的四个依赖自托管、镜像或内联进产物（见下节「许可边界」）。
- `makeEncodingWorkerSource()` 模板字符串里的 `catch (_) { }` **保持原样**——
  那段代码运行在 Worker 上下文，`debugLog` 不存在。

## 许可边界

本仓库自有代码是 MIT（`LICENSE`），但产物运行时会加载 GPL-2.0-only 与 MPL-2.0 代码
（清单见 `THIRD-PARTY-NOTICES.md`）。**MIT 之所以成立，只因为本项目不复制、不托管
这些组件**——`@resource` 只发布 jsDelivr 地址，由用户浏览器自行下载，分发者是上游
与 CDN，不是本项目。

以下动作会把本项目从「聚合分发」变成「分发 GPL 作品」，一旦发生，**整个
`bella-gif-helper.user.js` 必须改为以 GPL-2.0-only 发布**，`LICENSE`、`src/header.txt`
的 `@license`、README 与 `package.json` 需同步改写：

- 把 `dist/gifsicle.min.js` 或任何 Gifsicle 构建产物镜像到本项目使用的对象存储；
- 把上述组件内联、打包进 `bella-gif-helper.user.js`（包括为「离线可用」而内联）；
- 把依赖换成本项目自行编译的 Gifsicle 构建产物。

另外两条：

- Gifsicle 是 **GPL-2.0-only**，不是 `-or-later`。不要在任何文档里写成可升级到
  GPL-3.0，也不要指望靠升级许可证版本化解冲突。
- `gifsicle-wasm-browser` 的 `package.json` 只声明封装层 MIT，包内没有 GPL 声明与
  `COPYING`，但 `dist/gifsicle.min.js` 已把 GPL-2.0-only 的 Gifsicle 编译为 WASM
  并以 base64 内嵌。**不要以该包的 MIT 声明推断其整体许可证。**

升级 `@resource` 依赖版本时，必须同步复核 `THIRD-PARTY-NOTICES.md` 中的版本、
许可证标识与源码地址。

## 运行日志与反馈

上报写入 bella-live-clip 的日志服务（`POST /v1/logs`），`source` 固定为 `bella-gif-helper`，
在其 `/admin/` 页面的「来源」框填 `bella-gif-helper` 即可筛选；反馈事件沿用
`feedback_issue` / `feedback_suggestion`。协议细节（任务编号去重、5 秒心跳限流、64 KiB 上限）
见 bella-live-clip 的 `server/logs/README.md`，改动 `src/diagnostics.js` 前先读。

- 以单次制图会话（`action = 'session'`）为单位，复用同一个 `operation.id` 节流合并上报正常操作与异常（回溯含预热诊断、录制、导出、放弃/失败），由服务端覆写汇总为一条日志；页面加载时不自动上报，仅在用户主动触发脚本功能后启动会话。
- 不上报画面、文字图层内容、账号信息或可由页面链接推导的冗余元信息（如主播名、视频标题）；只记录页面路径与不可推导的时间定位（原视频起止秒数 / 直播现实时间段），新增字段一律走 `number()` / `text()` / `fact()` 白名单。
- 上报不得阻塞或打断用户操作，不得在失败时弹窗。

## 已知缺口

`parseLegacyPref()` / `migrateLegacyPrefs()` 没有单元测试。
**偏好迁移出错是静默失败**——用户设置丢了不会报错、也不会有人反馈。
在补上测试之前，每次改动偏好相关代码都必须手工验证一次「1.4.x profile 升级」这条路径。

## 关于重构

`startApp` 是一个 4200+ 行的函数。**不要主动提议把它拆开。**

2026-09-04 评估过：仓库零死函数、零死常量、资源释放全部成对，巨型函数目前
没有在制造 bug；拆分对用户收益为零，唯一实质收益是可测性，而拆分本身就是在
没有测试的情况下改动这些代码——风险在前、收益在后。

出现下列任一情况时再重新评估：

- 项目多了第二个开发者
- 维护者开始不敢碰文件里的某一块
- 某一类 bug 在同一区域反复出现（此时抽出该区域 + 补测试）
- 执行 Agent 因为单文件上下文过长开始改错东西

在那之前，需要测某段逻辑时**只抽出那一段**，由测试驱动，不做整体重排。
完整的历史评估见 git 历史中的 `OPTIMIZATION_PLAN.md`（提交 `e5cbd73` 及之前）。
