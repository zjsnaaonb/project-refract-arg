# 白汐折镜 / PROJECT REFRACT

围绕沿海城市「白汐市（11 月 14 日 03:17 现实折射事件）」构建的 **1 + N 独立游玩、世界观互联** 多站网页 ARG Monorepo。

每个站点均是风格与玩法截然不同的独立网页：玩家可以只玩单个站点并 100% 通关；也可以跨站追踪同一批人物与时间锚点，收集可选的跨界回响编码拼出更深层真相。

## 站点矩阵

| 站点 | 独立定位 | 年代与视觉风格 | 核心玩法 | 本地端口 |
| :--- | :--- | :--- | :--- | :--- |
| **总站 · 白汐折镜** ([hub-archive](file:///c:/Users/20244/Desktop/ARG/sites/hub-archive/package.json)) | 主枢纽档案库（100% 独立可通关） | 明亮苹果官网式现代数字展馆 | 深层检索、版本 Diff、源码排查、路由解析与三结局抉择 | `http://localhost:5170` |
| **分支 α · 白汐热线** ([branch-alpha-bbs](file:///c:/Users/20244/Desktop/ARG/sites/branch-alpha-bbs/package.json)) | 独立子站（零跳脸细思极恐） | 2004 千禧动网/Discuz 细线表格风门户 | 停网前 72 小时论坛考古、删帖引用缓存还原、IP 交叉比对与站内信解密 | `http://localhost:5171` |
| **分支 β · 第七潮汐观测站** ([branch-beta-station](file:///c:/Users/20244/Desktop/ARG/sites/branch-beta-station/package.json)) | 独立子站（规则怪谈 + 高压跳脸） | 2019 海洋声学与临床监看终端 | 四路 CCTV 排障、矛盾《夜班守则》抉择、40.4317MHz 频谱调谐与全屏突发惊吓 | `http://localhost:5172` |
| **分支 γ ~ N** | 持续扩展中 | 1996 地方志宗谱 / 2009 幽灵工单等 | 各站完全独立交互与独立结局 | `5173+` |

## 快速启动

```powershell
# 安装全仓库依赖
pnpm install

# 启动总站《白汐折镜》 (http://localhost:5170)
pnpm dev:hub

# 启动分支 α《白汐热线 · 临港社区网》 (http://localhost:5171)
pnpm dev:alpha

# 启动分支 β《第七潮汐声学观测站》 (http://localhost:5172)
pnpm dev:beta
```

## 校验与构建

```powershell
pnpm canon:verify      # 校验世界观真理库、总站 100% 独立进度与锚点完整性
pnpm protocol:verify   # 校验离线签名令牌签发/核验与 #drift 跳转提取
pnpm typecheck         # 全工作区 TypeScript 严格检查
pnpm build:all         # 打包所有已上线独立站点的生产构建产物
```

## 项目文档

- 技术架构与包契约：[TECHNICAL_ARCHITECTURE.md](file:///c:/Users/20244/Desktop/ARG/docs/TECHNICAL_ARCHITECTURE.md)
- 新增第 N 个独立子站实操指南：[ADDING_NEW_BRANCH.md](file:///c:/Users/20244/Desktop/ARG/docs/ADDING_NEW_BRANCH.md)
- 世界观圣经与恐怖美学规范：[WORLDVIEW_BIBLE.md](file:///c:/Users/20244/Desktop/ARG/docs/WORLDVIEW_BIBLE.md)
- 线索与回响矩阵：[CLUE_MATRIX.md](file:///c:/Users/20244/Desktop/ARG/docs/CLUE_MATRIX.md)
