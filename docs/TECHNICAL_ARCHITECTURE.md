# 《白汐折镜 / PROJECT REFRACT》技术架构文档

本文档记录《白汐折镜》跨站点 Web ARG Monorepo 的工程架构、共享包 API 契约、无后端离线回响协议、独立站点规范与可扩展部署方案。所有模块名称、路径与接口签名均与仓库代码实时一致。

---

## 1. 总体架构与 1 + N 解耦原则

《白汐折镜》采用 **pnpm Monorepo + 多独立前端站点（1 + N）+ 可插拔同步传输层** 架构：

- **1 + N 独立可玩与通关**：总站（`sites/hub-archive`）与每个子站（`sites/branch-*`）拥有独立的 Vite 构建产物、独立本地状态存储键（如 `refract.world_state.v1` 与 `refract.alpha.state.v1`）、独立时代画风与玩法机制。任意站点均可独立运行、部署与 100% 完整通关，互不卡死主线进度。
- **共享世界观与可选跨站回响**：所有站点共用 `@refract/canon` 中定义的人物、硬锚点与时间线真相，并通过 `@refract/protocol` 的确定性无状态回响编码（`RF-XX-XXXX-XXXX`）与 URL 哈希片段（`#drift=`）实现跨域彩蛋互通，无需任何中心服务器或登录账号。
- **阶段三后端无痛升级位**：`@refract/protocol` 默认运行在纯静态 `LocalAndTokenTransport` 模式；当提供环境变量 `VITE_REFRACT_API_URL` 时自动切换至 `RemoteApiTransport`，无需修改任何业务玩法代码。

```mermaid
flowchart TD
    subgraph Shared["共享工程层 (packages/*)"]
        Canon["@refract/canon<br/>世界观真理库 / 分支注册表 / 校验器"]
        Protocol["@refract/protocol<br/>WorldState / 离线签名令牌 / SyncTransport"]
        Audio["@refract/audio-fx<br/>预渲染声景/中文人声/卷积混响引擎"]
        Motion["@refract/motion<br/>阻尼弹簧物理 / 视口追踪 / HeatTypeText"]
    end

    subgraph Sites["独立可部署 Web ARG 站点 (sites/*)"]
        Hub["sites/hub-archive (:5170)<br/>总站 ·《白汐折镜》"]
        Alpha["sites/branch-alpha-bbs (:5171)<br/>独立分支 α ·《白汐热线 2004》"]
        Beta["sites/branch-beta-station (:5172)<br/>独立分支 β ·《第七潮汐观测站 2019》"]
        Future["sites/branch-gamma..N (:5173..)<br/>独立扩展分支（地方志 / 404 工单等）"]
    end

    subgraph Sync["本地存储 / 可选云端驱动"]
        Local["localStorage + BroadcastChannel<br/>LocalAndTokenTransport"]
        Remote["Cloudflare Workers / REST API<br/>RemoteApiTransport (可选)"]
    end

    Canon --> Protocol
    Canon --> Hub
    Canon --> Alpha
    Canon --> Future
    Protocol --> Hub
    Protocol --> Alpha
    Protocol --> Future
    Audio --> Hub
    Audio --> Alpha
    Motion --> Hub
    Motion --> Alpha

    Canon --> Beta
    Protocol --> Beta
    Audio --> Beta
    Motion --> Beta

    Alpha -- "#drift=RF-A1-0317-KCRF (可选彩蛋)" --> Hub
    Beta -- "#drift=RF-B2-0317-EASY (可选彩蛋)" --> Hub
    Hub --> Local
    Hub -. "VITE_REFRACT_API_URL" .-> Remote
```

---

## 2. Monorepo 目录结构与职责边界

```text
ARG/
├── pnpm-workspace.yaml              # 工作区定义 (packages/*, sites/*) & esbuild 白名单
├── tsconfig.base.json               # ES2022 + strict + noUncheckedIndexedAccess + allowImportingTsExtensions
├── package.json                     # 根脚本 (dev:*, build:*, canon:verify, protocol:verify, typecheck)
├── AGENTS.md                        # 工程美学与 1+N 规范约束
├── README.md                        # 快速上手与站点矩阵总览
├── docs/
│   ├── WORLDVIEW_BIBLE.md           # 世界观设定、人物命运与恐怖分级规范
│   ├── CLUE_MATRIX.md               # 总站独立主线与跨界暗线/彩蛋矩阵
│   ├── TECHNICAL_ARCHITECTURE.md    # 本文档：系统架构与包契约说明
│   └── ADDING_NEW_BRANCH.md         # 新增第 N 个独立子站 ARG 实操指南
├── packages/
│   ├── canon/                       # @refract/canon — 世界观唯一事实源 (SSOT)
│   │   └── src/{types,branches,entities,anchors,verify,index}.ts
│   ├── protocol/                    # @refract/protocol — 状态归约、离线令牌与存储抽象
│   │   └── src/{state,token,transport,verify,index}.ts
│   ├── audio-fx/                    # @refract/audio-fx — 预渲染声景、卷积混响与人声播放引擎
│   │   └── src/{ambient,consoleEgg,index}.ts
│   └── motion/                      # @refract/motion — 物理弹簧动画与交互反馈原语
│       └── src/{physics,hooks,index}.ts[x]
├── tools/
│   └── audio-studio/                # 离线音频生成工坊（Gemini TTS / Lyria / SciPy + FFmpeg）
│       ├── probe_api.py             # API 连通性与模型探测脚本（从 .env.local 读密钥）
│       └── build_audio.py           # 离线母带脚本（人声滤波、房间 IR、跳脸与拟音导出至 public/audio/）
└── sites/
    ├── hub-archive/                 # @refract/hub-archive (:5170) — 总站《白汐折镜》
    │   └── src/{components,data,styles,App.tsx,main.tsx}
    ├── branch-alpha-bbs/            # @refract/branch-alpha (:5171) — 分支 α《白汐热线 2004》
    │   └── src/{components,data,state,styles,App.tsx,main.tsx}
    └── branch-beta-station/         # @refract/branch-beta (:5172) — 分支 β《第七潮汐观测站 2019》
        └── src/{audio,components,data,state,styles,App.tsx,main.tsx}
```

### TypeScript 与工具链规范

- **运行时与包管理**：Node `>= 24` + `pnpm@11.28.5`（在 `pnpm-workspace.yaml` 显式允许 `esbuild` 构建脚本）。
- **严格类型检查**：[tsconfig.base.json](file:///c:/Users/20244/Desktop/ARG/tsconfig.base.json) 开启 `"strict": true` 与 `"noUncheckedIndexedAccess": true`；所有相对模块导入保留 `.ts` / `.tsx` 显式后缀（`"allowImportingTsExtensions": true`）。

---

## 3. 共享包 API 契约

### 3.1 `@refract/canon`（世界观真理库与一致性校验）

位于 [packages/canon/src/](file:///c:/Users/20244/Desktop/ARG/packages/canon/src/index.ts)：

- **`WORLD_ORIGIN`**：全局硬锚点常量（城市 `白汐市（望潮县）`、区号 `0590`、邮编 `404712`、折光时刻 `11-14 03:17`、异常总机 `0590-4040317`、异常频段 `40.4317 MHz`、真结局口令 `LIGHTHOUSE-0317`）。
- **`BRANCHES`** 与 **`UNIVERSE_SUB_BRANCHES`**：开放式 `1 + N` 分支注册表。`BranchId` 定义为 `CoreBranchId | (string & {})`，支持无限扩展新分支；`HUB_SALVAGE_BRANCH_IDS` 仅定义总站自身 0%→100% 独立调查的 4 份档案路由。
- **`CANON_ENTITIES`**：跨宇宙锚点人物集合（`林砚 / KEEPER-0412`、`沈微 / SW-1114`、`陆沉 / KEEPER-00`），记录各自在不同时间线中的化身、身份、遗留状态与档案索引号。
- **`HARD_ANCHORS`** 与 **`RESONANCE_SLOTS`**：
  - `HARD_ANCHORS`：跨站点共享的 8 组时空/编码锚点。
  - `RESONANCE_SLOTS`（`RESONANCE_SLOT_LIST`）：各子站可选附赠的世界观回响槽位（`SLOT-ALPHA`、`SLOT-BETA`、`SLOT-GAMMA`、`SLOT-DELTA`），携带 `shortCode`、`eventId` 与 `bonusLore`。
- **静态校验脚本（`pnpm canon:verify`）**：[verify.ts](file:///c:/Users/20244/Desktop/ARG/packages/canon/src/verify.ts) 启动前断言：
  1. `HUB_SALVAGE_BRANCH_IDS` 对应奖励总和严格等于 `100`（保证总站单站完整通关，不依赖任何外站）；
  2. 所有 `domain` 均包含在 `acceptedDomains` 且具备解析关键词；
  3. 所有 `RESONANCE_SLOTS`、`CANON_ENTITIES` 与 `HARD_ANCHORS` 引用的分支 ID 均合法存在，人物均跨越至少 2 条时间线。

### 3.2 `@refract/protocol`（总站状态、离线回响令牌与同步传输层）

位于 [packages/protocol/src/](file:///c:/Users/20244/Desktop/ARG/packages/protocol/src/index.ts)：

#### 总站状态机（`state.ts`）

- **`WorldState` (`version: 1`)**：持久化于总站的调查档案状态，核心字段包括 `salvagedBranches`、`verifiedResonanceSlots`、`discoveredSnapshots`、`investigatorNotes`、`reducedIntensity`、`audioMuted`、`unlockedEnding`、`auditTrail` 与 `updatedAt`。
- **`computeSyncPercent(state)`**：仅统计 `state.salvagedBranches` 在 `BRANCHES[branchId].salvage.hubSyncReward` 中的总和（封顶 `100`），严格不将 `verifiedResonanceSlots` 计入通关门槛。
- **`computeWorldStage(syncPercent)`**：按 `0` / `25` / `50` / `75` 映射为渐进异变阶段 `WorldStage`（`0 | 1 | 2 | 3`），通过 `getStageMeta(stage)` 输出阶段标题与系统状态文案。

#### 无状态离线令牌协议（`token.ts`）

```text
RF - <SHORT_CODE> - <4-CHAR-SALT> - <4-CHAR-SIG>
示例：RF-A1-0317-KCRF
```

- **双混合签名算法（`encodeSignature`）**：将固定协议胡椒串 `PROTOCOL_PEPPER`、`slotId`、`branchId`、`eventId` 与归一化 4 位盐值 `salt` 拼接后，分别以正序与逆序输入基于 FNV-1a + Murmur3 finalizer 混合函数 `mixHash(input, seed)`（种子 `0x811c9dc5` 与 `0x9e3779b1 ^ h1`），再从 34 字符安全字母表 `ALPHABET = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'`（剔除易混淆字符 `I` 与 `O`）中提取 4 位校验签名。
- **核心函数**：
  - `issueResonanceToken(slotId, rawSalt = '0317')`：由子站在玩家达成结局或隐藏节点时确定性签发短码。
  - `verifyResonanceToken(rawInput)`：在总站前端 100% 离线核验短码格式、槽位代码与双哈希签名，返回 `{ valid, slot, token, salt, reason }`。
  - `buildCrossSiteHandoffUrl(baseUrl, token)`：生成携带 `#drift=<TOKEN>` 的跨域回跳 URL；使用 URL Hash 片段可防止回响凭证泄漏至静态托管访问日志，并规避不同域名/端口间的 CORS 与 Cookie 隔离问题。
  - `extractIncomingResonanceToken(locationLike)`：总站挂载时读取 URL `#drift=` / `#sync=`（兼容 `?drift=` / `?sync=`），核验通过后调用 `window.history.replaceState` 清理地址栏。

#### 可插拔同步驱动（`transport.ts`）

- **`SyncTransport` 接口**：统一暴露 `mode`、`load()`、`save(state)`、`subscribe(listener)` 与 `reset()`。
- **`LocalAndTokenTransport`**：默认纯静态实现，将数据写入 `localStorage` 键 `refract.world_state.v1`，并通过 `BroadcastChannel('refract.sync.v1')` 与 `window.addEventListener('storage', ...)` 实现多标签页实时同步。
- **`RemoteApiTransport`**：预留远程升级驱动，向 `${endpointUrl}/state/${sessionId}` 发送 `GET` / `PUT` JSON 请求，内置本地缓存回退；当后端不可达时自动降级为离线状态，不中断玩家体验。

### 3.3 `@refract/audio-fx` 与离线音频制作工坊（`tools/audio-studio/`）

位于 [packages/audio-fx/src/](file:///c:/Users/20244/Desktop/ARG/packages/audio-fx/src/index.ts) 与 [tools/audio-studio/build_audio.py](file:///c:/Users/20244/Desktop/ARG/tools/audio-studio/build_audio.py)：

- **`ArchiveAudioEngine`**：基于 Web Audio API 的统一母带与卷积混响引擎，直接解码播放各站点 `public/audio/` 下的离线制作音频，并保留无外部音频分支的轻量合成回退：
  - **动态峰值保护与房间卷积**：内置 `DynamicsCompressorNode` 防削波限幅器与延迟加载的真实地下混凝土空间脉冲响应 `ConvolverNode`（`ir-corridor.wav`）。
  - **无缝环境声床（`ambience.mp3`）**：随 `SoundscapeStage`（`0`→`3`）与 `reducedIntensity` 动态切换增益与低通截止频率；播放剧情人声时自动把背景声床避让（ducking）至 `28%`。
  - **era-authentic 拟音与定制资产（`playCue` / `playAsset`）**：瞬间触发 `cue-{click,salvage,anomaly,error}.wav`（24 kHz 16-bit PCM WAV，零解码填充延迟），在分支 β 中另承载 `cue-cam-switch.wav`（BNC 矩阵继电器切换）、`cue-tuner-lock.wav`（水听器锁频脉冲）、`tuner-static.mp3`（调谐实时白噪底床，随接近 `40.4317 MHz` 逐渐收束聚焦）以及三段物理建模跳脸冲击声（`scare-*.mp3`）。
  - **剧情人声播放器（`toggleVoice` / `stopVoice`）**：内置防连点竞态序列号、用户手势自动解锁以及全局静音/重置同步停止；站点中点击播放语音附件时会同步显式解除静音。
  - **安全约束**：开启 `reducedIntensity`（缓和模式）后抑制尖锐高音、压低整体增益，并在分支 β 中将跳脸尖啸降级为柔和低音提示。
- **离线音频生成流水线（`tools/audio-studio/build_audio.py`）**：
  - 使用本地被 `.gitignore` 忽略的 `.env.local` 中 `GEMINI_API_KEY`（绝不入库或进入前端构建产物）驱动 `gemini-3.8-flash-tts` 合成 4 条中文惊悚剧情语音，再由 `numpy` + `scipy` + `FFmpeg` 施加水听器带通、2004 PSTN 固话载波压缩、深夜十二楼玻璃敲击与混凝土房间卷积处理：
    - 总站：`voice-log04-lchen.mp3`（`LOG-04` 陆沉深夜语音备忘录）、`ambience.mp3`
    - 分支 α：`voice-call-0590.mp3`（`0590-4040317` 半夜串线录音）、`ambience.mp3`（2004 沿海居民楼深夜声景）
    - 分支 β：`voice-sw1114-404317.mp3`（沈微 `40.4317 MHz` 水下取样）、`voice-subj0412-murmur.mp3`（`B3-0412` 脑电梦呓录音）、`ambience.mp3`、3 段跳脸母带（`scare-*.mp3`）与 `tuner-static.mp3`。
- **`emitConsoleForensics`**：向浏览器 F12 Developer Console 输出拟真归档守护进程遥测日志与隐藏线索。

### 3.4 `@refract/motion`（实时弹簧物理与微交互原语）

位于 [packages/motion/src/](file:///c:/Users/20244/Desktop/ARG/packages/motion/src/index.ts)：

- **数学原语（`physics.ts`）**：阻尼谐振子解析解 `spring(tau, zeta, omega)`、SwiftUI 校准曲线 `swiftSpring`（`smooth` / `snappy` / `bouncy`）、衰减震荡 `ring`、冲击微抖 `computeShake` 与指数快收缓动 `ease.expoOut`。
- **React Hooks 与组件（`hooks.tsx`）**：
  - `useAnimatedNumber(target, durationMs)`：按 `ease.expoOut` 逐帧滚动整数指标（如同步百分比）。
  - `useSpringIndicator(containerRef, activeKey, selector, opts)`：追踪激活标签页的 `offsetLeft` / `offsetWidth`，驱动底部滑块弹簧滑动。
  - `useCornerChase` / `useMicroShake`：四象限异步延迟追踪角标与阻尼微震变换。
  - `<HeatTypeText />`：逐字弹簧上升并伴随红/蓝热态冷却至常态墨色的文本显现组件，在 `disabled={reducedIntensity}` 时直接零动画输出纯文本。

---

## 4. 独立站点矩阵、端口规划与环境变量

| 站点 ID | 工作区目录 | 包名 | 本地开发端口 | 状态 | 独立持久化键值 | 生产域名 Env Key |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `hub` | `sites/hub-archive` | `@refract/hub-archive` | `5170` (`strictPort`) | `live` | `refract.world_state.v1` | `VITE_URL_HUB` |
| `alpha` | `sites/branch-alpha-bbs` | `@refract/branch-alpha` | `5171` (`strictPort`) | `live` | `refract.alpha.state.v1` | `VITE_URL_ALPHA` |
| `beta` | `sites/branch-beta-station` | `@refract/branch-beta` | `5172` (`strictPort`) | `live` | `refract.beta.state.v1` | `VITE_URL_BETA` |
| `gamma` | `sites/branch-gamma-chronicle` | `@refract/branch-gamma` | `5173` (`strictPort`) | `live` | `refract.gamma.state.v1` | `VITE_URL_GAMMA` |
| `delta` | `sites/branch-delta-blog` | `@refract/branch-delta` | `5174` (`strictPort`) | `live` | `refract.delta.state.v1` | `VITE_URL_DELTA` |
| `epsilon` | `sites/branch-epsilon-cable` | `@refract/branch-epsilon` | `5175` (`strictPort`) | `live` | `refract.epsilon.state.v1` | `VITE_URL_EPSILON` |
| `zeta` | `sites/branch-zeta-auction` | `@refract/branch-zeta` | `5176` (`strictPort`) | `live` | `refract.zeta.state.v1` | `VITE_URL_ZETA` |
| `eta`..`N` | 按需扩展 | `@refract/branch-*` | `5177+` | 规划中 | `refract.<id>.state.v1` | `VITE_URL_<ID>` |

### 关键环境变量与静态部署策略

- **`VITE_URL_HUB`**：在子站构建时设置（如 `https://refract.example.com`），未配置时默认回退至 `http://localhost:5170`。用于“携回响码返回总站”一键跳链生成。
- **`VITE_URL_ALPHA` / `VITE_URL_BETA` ...**：在总站构建时配置各独立子站的生产域名；总站“平行宇宙”目录页在 `branch.status === 'live'` 时自动读取对应环境变量或回退到 `devUrl`。
- **`VITE_REFRACT_API_URL`**：总站可选后端同步 API 根地址；留空即以 100% 纯静态形态部署至 Cloudflare Pages、Vercel 或 Nginx。

---

## 5. 前端视觉、矢量图形与无障碍规范

1. **SVG `<defs>` 全局 ID 隔离铁律**：所有复用性或图文双处展示的矢量插画组件，必须通过 `React.useId()`（过滤冒号后作为前缀）生成唯一 `gradient`、`pattern`、`filter` 与 `clipPath` ID，避免同一个 SVG 在封面缩略图、正文大图及全屏灯箱中因 `id` 冲突造成遮罩或渐变失效。
2. **本地字体离线打包策略**：不依赖外网 CDN（防止内网/离线或地区网络超时），每个站点均在 `public/fonts/` 内置 OFL 协议 `Inter.ttf` 与 `GeistMono.ttf`，并与系统中文字体栈 `'Noto Sans SC'`, `'Noto Serif SC'` 显式组合（注意：Windows 环境下绝不在字体栈中前置 `-apple-system` / `Segoe UI` 覆盖中文字体回退，以确保中文渲染优先命中 `Noto Sans SC` / `Noto Serif SC`）。
3. **体验安全阀（`Reduced Intensity` + `prefers-reduced-motion`）**：
   - 每个站点提供显式的护眼/缓和开关（盾牌图标），开启后停用标题/时钟异变漂移、禁用逐字打字与脉冲动画、将 CSS 动画时长压至 `0.01ms` 并大幅降低 Web Audio 增益；同时监听系统级 `@media (prefers-reduced-motion: reduce)`。
4. **反 AI 视觉堆砌与无剧透输入框规范**：严禁出现无意义的英文大写 Kicker、导航副标题 `<small>`、开发者技术黑话或每卡密集胶囊标签堆砌；所有交互输入框仅留极简中性字段名，禁止使用“例如：xxx”式剧透引导或出戏提示，将线索完全嵌入真实站点文本与细节中。

---

## 6. 阶段三后端升级契约（可选）

当未来需要跨设备云端存档、全球统计计数或服务端解密校验时，只需部署一个满足以下最小 HTTP 契约的轻量服务（如 Cloudflare Workers + D1/KV），并在总站构建环境注入 `VITE_REFRACT_API_URL` 即可无缝切换：

- **`GET /state/:sessionId`**
  - 请求头：若配置 `apiKey` 则携带 `Authorization: Bearer <apiKey>`
  - 成功响应：`200 OK`，Body 为序列化后的 `WorldState` JSON（`version: 1`）
- **`PUT /state/:sessionId`**
  - 请求头：`Content-Type: application/json`，Body 为最新 `WorldState` JSON
  - 成功响应：`200 OK` 或 `204 No Content`
- 容错行为：任意网络超时或非 `2xx` 响应均会自动回退到浏览器本地 `LocalAndTokenTransport`，不会阻断玩家游戏流程。

---

## 7. 开发、校验与构建命令手册

在仓库根目录 `c:\Users\20244\Desktop\ARG` 下执行：

```powershell
# 1. 安装依赖与建立 workspace 内部链接
pnpm install

# 2. 启动总站与已上线独立子站开发服务器
pnpm dev:hub          # http://localhost:5170 — 总站《白汐折镜》
pnpm dev:alpha        # http://localhost:5171 — 分支 α《白汐热线 · 临港社区网》
pnpm dev:beta         # http://localhost:5172 — 分支 β《第七潮汐声学与睡眠观测站》

# 3. 核心一致性校验、全仓类型检查与生产构建（提交前必跑门禁）
pnpm canon:verify     # 校验 1+N 真理库：总站独立 100% 闭环 & 跨站锚点无断链
pnpm protocol:verify  # 校验离线签名令牌签发/防篡改验证 & URL #drift 往返提取
pnpm typecheck        # 对所有 packages/* 与 sites/* 执行 tsc --noEmit
pnpm build:all        # 打包所有已上线独立站点的生产静态资源 (dist/)
```
