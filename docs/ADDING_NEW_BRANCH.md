# 扩展指南：接入第 N 个独立子站 ARG

《白汐折镜 / PROJECT REFRACT》采用 **1 + N 开放式平行宇宙架构**：每个新子站都是拥有独立目录、独立端口、独立视觉系统、独立本地存档与独立完整通关结局的纯静态 Web 应用，仅通过 `@refract/canon` 真理库与 `@refract/protocol` 可选回响编码与主宇宙产生暗线呼应。

已上线的首个子站模版见：[sites/branch-alpha-bbs/](file:///c:/Users/20244/Desktop/ARG/sites/branch-alpha-bbs/package.json)。详细包 API 与架构原理请参阅 [TECHNICAL_ARCHITECTURE.md](file:///c:/Users/20244/Desktop/ARG/docs/TECHNICAL_ARCHITECTURE.md)。

---

## 接入五步标准流程

### 第 1 步：在 `@refract/canon` 注册分支与可选回响槽位

1. 编辑 [packages/canon/src/branches.ts](file:///c:/Users/20244/Desktop/ARG/packages/canon/src/branches.ts)，在 `BRANCHES` 对象中新增或启用对应条目（如 `beta`、`epsilon` 或自定义字符串 ID）：
   - 填写 `title`、`subtitle`（伪装域名）、`eraLabel`、`horrorTier`（1–3）、`gameplaySummary` 与 `worldviewConnections`。
   - 分配顺延不冲突的 `devUrl`（例如 `http://localhost:5172`）与生产环境变量键名 `prodEnvKey`（例如 `'VITE_URL_BETA'`）。
   - 子站达到可游玩状态时，将 `status` 改为 `'live'`，总站「宇宙」目录页会自动解锁入口按钮。
2. 如需给新子站配套可选跨站彩蛋编码：
   - 若使用新增分支 ID（超出 α–δ），先在 [packages/canon/src/types.ts](file:///c:/Users/20244/Desktop/ARG/packages/canon/src/types.ts) 扩展 `ResonanceSlotId` 与 `shortCode` 类型，再在 [packages/canon/src/anchors.ts](file:///c:/Users/20244/Desktop/ARG/packages/canon/src/anchors.ts) 的 `RESONANCE_SLOTS` 注册 `slotId`、`shortCode`（两位数字字母，如 `E5`）、`eventId` 与 `bonusLore`。
   - **重要约束**：不要修改 `HUB_SALVAGE_BRANCH_IDS` 现有奖励权重分布，确保总站自身永远保持 100% 独立通关。

### 第 2 步：初始化独立站点工程目录 `sites/branch-<id>-<slug>/`

参照 [sites/branch-alpha-bbs/](file:///c:/Users/20244/Desktop/ARG/sites/branch-alpha-bbs/package.json) 建立以下基础骨架：

1. `package.json`：设置包名 `"@refract/branch-<id>"`，配置 `dev` / `preview` 端口（固定 `--port 517X`）并声明对 `@refract/canon`、`@refract/protocol`、`@refract/audio-fx`、`@refract/motion`（均为 `"workspace:*"`）以及 `react`、`react-dom` 的依赖。
2. `vite.config.ts`：固定 `server: { port: 517X, strictPort: true }` 与 `preview` 端口，避免多站联调时端口漂移。
3. `tsconfig.json`：继承 `../../tsconfig.base.json`，保持 `"jsx": "react-jsx"` 与 `"types": ["vite/client"]`。
4. `public/fonts/`：复制本地 `Inter.ttf` 与 `GeistMono.ttf`，确保站点完全离线可用。
5. `index.html`：设定符合年代伪装的网页 `<title>`（可按需埋入 1 条写实风格的 HTML 源码注释线索）。

### 第 3 步：构建独立玩法状态、安全阀与时代视觉

1. **隔离本地持久化键**：新建 `src/state/<id>State.ts`，使用专属键名（例如 `refract.beta.state.v1`）持久化本分支的剧情进度、结局与设置，**切勿覆盖总站的 `refract.world_state.v1`**。
2. **接入 `@refract/audio-fx` 与缓和模式**：
   - 页面挂载 `ArchiveAudioEngine`，默认 `audioMuted: true`，并提供显式的音量开关与 `reducedIntensity`（缓和模式）开关。
   - 在控制台调用 `emitConsoleForensics` 释放符合该分支时代语境的 F12 调试台线索。
3. **严格遵守真实网站美学与独立玩法**：
   - 每个分支必须采用契合题材的时代设计语言（2004 门户论坛、2019 内网监控终端、1996 地方志数据库、2009 幽灵个人博客等），禁止照搬总站样式，更禁止堆砌 AI 微文案与英文标签。
   - 所有自定义 `<svg>` 元件务必使用 `React.useId()` 为 `<defs>` 内每个渐变/滤镜/蒙版生成局部唯一 ID。

### 第 4 步：签发可选跨站回响码与 `#drift=` 跳转链接

当玩家在本子站达成主要或隐藏结局后，可调用 `@refract/protocol` 生成确定性跨界回响凭证（纯可选彩蛋，不强制玩家使用）：

```ts
import { issueResonanceToken, buildCrossSiteHandoffUrl } from '@refract/protocol';

const token = issueResonanceToken('SLOT-BETA', '0317');
const hubBaseUrl = (import.meta.env.VITE_URL_HUB as string | undefined) || 'http://localhost:5170';
const returnUrl = buildCrossSiteHandoffUrl(hubBaseUrl, token);
```

玩家既可以手动复制短码填入总站「宇宙 → 世界观彩蛋回响」，也可以点击 `returnUrl` 通过 URL Hash 片段 `#drift=` 自动回传。

### 第 5 步：更新根脚本并运行完整验证门禁

1. 在根目录 [package.json](file:///c:/Users/20244/Desktop/ARG/package.json) 中加入 `dev:<id>`、`build:<id>`、`preview:<id>` 并将新站点纳入 `build:all`。
2. 依次运行以下命令确认零错误：

```powershell
pnpm install
pnpm canon:verify
pnpm protocol:verify
pnpm typecheck
pnpm build:all
```

> **提示**：更新 `@refract/canon` 中任一分支的 `status` 或锚点后，若此前已开启总站 `vite dev` 进程，请重启一次总站开发服务以刷新工作区模块缓存。
