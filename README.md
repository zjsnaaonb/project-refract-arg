# 白汐折镜 / PROJECT REFRACT

围绕沿海城市「白汐市（11 月 14 日 03:17 现实折射事件）」构建的 **1 + N 独立游玩、世界观互联** 多站网页 ARG Monorepo。

每个站点均是风格与玩法截然不同的独立网页：玩家可以只玩单个站点并 100% 通关；也可以跨站追踪同一批人物与时间锚点，收集可选的跨界回响编码拼出更深层真相。

## 在线直达（GitHub Pages）

- **总站 · 白汐折镜**：https://zjsnaaonb.github.io/project-refract-arg/
- **分支 α · 白汐热线 (2004)**：https://zjsnaaonb.github.io/project-refract-arg/alpha/
- **分支 β · 第七潮汐观测站 (2019)**：https://zjsnaaonb.github.io/project-refract-arg/beta/
- **分支 γ · 白汐地方志与宗谱库 (1996/2012)**：https://zjsnaaonb.github.io/project-refract-arg/gamma/
- **分支 δ · 『晚安白汐』& 404 工单 (2009)**：https://zjsnaaonb.github.io/project-refract-arg/delta/
- **分支 ε · 白汐有线电视 (1999)**：https://zjsnaaonb.github.io/project-refract-arg/epsilon/
- **分支 ζ · 潮港旧货与法拍遗物网 (2014)**：https://zjsnaaonb.github.io/project-refract-arg/zeta/

## 站点矩阵

| 站点 | 独立定位 | 年代与视觉风格 | 核心玩法 | 本地端口 |
| :--- | :--- | :--- | :--- | :--- |
| **总站 · 白汐折镜** ([hub-archive](file:///c:/Users/20244/Desktop/ARG/sites/hub-archive/package.json)) | 主枢纽档案库（100% 独立可通关） | 明亮苹果官网式现代数字展馆 | 深层检索、版本 Diff、源码排查、路由解析与三结局抉择 | `http://localhost:5170` |
| **分支 α · 白汐热线** ([branch-alpha-bbs](file:///c:/Users/20244/Desktop/ARG/sites/branch-alpha-bbs/package.json)) | 独立子站（零跳脸细思极恐） | 2004 千禧动网/Discuz 细线表格风门户 | 停网前 72 小时论坛考古、删帖引用缓存还原、IP 交叉比对与站内信解密 | `http://localhost:5171` |
| **分支 β · 第七潮汐观测站** ([branch-beta-station](file:///c:/Users/20244/Desktop/ARG/sites/branch-beta-station/package.json)) | 独立子站（规则怪谈 + 高压跳脸） | 2019 海洋声学与临床监看终端 | 四路 CCTV 排障、矛盾《夜班守则》抉择、40.4317MHz 频谱调谐与全屏突发惊吓 | `http://localhost:5172` |
| **分支 γ · 白汐地方志与宗谱库** ([branch-gamma-chronicle](file:///c:/Users/20244/Desktop/ARG/sites/branch-gamma-chronicle/package.json)) | 独立子站（中式民俗 + 避讳反噬） | 1996 宣纸线装古籍 × 2012 县级政务数字化平台 | 查谱三忌避讳机制、沉水村 44m/03:17 枯水舆图叠合、BX-1996-07 专档调阅与第七房世系校录 | `http://localhost:5173` |
| **分支 δ · 『晚安白汐』& 404 工单** ([branch-delta-blog](file:///c:/Users/20244/Desktop/ARG/sites/branch-delta-blog/package.json)) | 独立子站（幽灵死链 + 元恐怖博弈） | 2009 怀旧 Bo-Blog 独立个人博客 + 活体 404 工单窗口 | 隐藏路径 `/draft/0317` 直达、Cookie/源码审计、反向质询 404 活体客服与 301 灯塔断链 | `http://localhost:5174` |
| **分支 ε · 白汐有线电视** ([branch-epsilon-cable](file:///c:/Users/20244/Desktop/ARG/sites/branch-epsilon-cable/package.json)) | 独立子站（模拟广播 + 调频切台） | 1999 广电银灰拟物播控台 × PM5544 测试卡与图文电视 | 五频道模拟电视切台、40.4317MHz 手动微调锁频、Teletext P317/P404 翻页与反相载波静默 | `http://localhost:5175` |
| **分支 ζ · 潮港旧货与法拍遗物网** ([branch-zeta-auction](file:///c:/Users/20244/Desktop/ARG/sites/branch-zeta-auction/package.json)) | 独立子站（物品推理 + 日常微恐） | 2014 明亮橙白经典二手交易与司法拍卖网站 | 四件港口无主遗物棚拍细节鉴定、买家异常退货交叉比对、TDK 磁带试听与跨年代快递物流追踪 | `http://localhost:5176` |
| **分支 η ~ N** | 开放式无限扩展池 | 按新站题材与年代独立设计 | 各站 100% 独立游玩、独立通关与可选跨界回响 | `5177+` |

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

# 启动分支 γ《白汐县地方志与沉水村宗谱数字化平台》 (http://localhost:5173)
pnpm dev:gamma

# 启动分支 δ《晚安白汐 2009 博客 & 404 工单》 (http://localhost:5174)
pnpm dev:delta

# 启动分支 ε《白汐有线电视 · 1999 午夜点播与播控台》 (http://localhost:5175)
pnpm dev:epsilon

# 启动分支 ζ《潮港旧货与法拍遗物网 2014》 (http://localhost:5176)
pnpm dev:zeta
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
