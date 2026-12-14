import type { BranchId } from '@refract/canon';
import type { ArtworkId } from '../components/ArchivalArtwork.tsx';

export interface EvidencePhoto {
  id: ArtworkId;
  title: string;
  caption: string;
}

export interface DiffLine {
  type: 'context' | 'removed' | 'added';
  text: string;
}

export interface ArchiveSnapshot {
  id: string;
  url: string;
  title: string;
  branchId: BranchId;
  capturedAt: string;
  sourceIp: string;
  httpStatus: string;
  sha256Short: string;
  /** Whether visible before searching/salvaging */
  initiallyIndexed: boolean;
  /** Keywords that uncover this snapshot if hidden */
  unlockSearchTerms?: string[];
  /** Or unlocked automatically by salvaging a branch */
  unlockedByBranch?: BranchId;
  /** Requires 100% sync */
  requiresFullSync?: boolean;
  summary: string;
  bodyParagraphs: string[];
  /** Subtle eerie line mutation shown at Stage 2+ */
  stage2Mutation?: {
    replaceIndex: number;
    mutatedText: string;
  };
  diff?: {
    versionALabel: string;
    versionBLabel: string;
    lines: DiffLine[];
  };
  rawHeaders: string[];
  rawHtmlSnippet: string;
  evidencePhotoId?: ArtworkId;
  tags: string[];
}

export const EVIDENCE_PHOTOS: Record<ArtworkId, EvidencePhoto> = {
  'photo-breakwater-2004': {
    id: 'photo-breakwater-2004',
    title: '2004 · 白汐七号堤防与雾中灯塔',
    caption: '停航封控当日晨间示意图。公告称全线空无一人，灯塔基座旁却立着一道静止身影。',
  },
  'photo-corridor-2019': {
    id: 'photo-corridor-2019',
    title: '2019 · 第七观测站 B3-0412 声学走廊',
    caption: '地下三层干燥隔音舱门微开，门缝渗出潮汐涟漪与 40.4317 MHz 异常谐振波。',
  },
  'photo-ledger-1996': {
    id: 'photo-ledger-1996',
    title: '1996 · 沉水村宗谱与朱砂第七房',
    caption: '一至六房完整迁出，唯独第七房（BX-1996-07）被朱砂双线抹除，仅留 03:17 落款。',
  },
  'photo-desk-lchen': {
    id: 'photo-desk-lchen',
    title: '2026 · 03:17 折光棱镜与平行射线',
    caption: '同一道白汐时间线在 03:17 折裂为多条独立平行分支，回调编码 0590-4040317。',
  },
};

export const ARCHIVE_SNAPSHOTS: ArchiveSnapshot[] = [
  {
    id: 'SNAP-001',
    url: 'http://www.baixi-port.gov.cn/notice/2004-11-14.htm',
    title: '白汐港务局：11月14日大雾停航与七号堤防封控通告',
    branchId: 'alpha',
    capturedAt: '2004-11-14 08:10:00',
    sourceIp: '218.74.44.14',
    httpStatus: '200 OK (DRIFT-COLLISION)',
    sha256Short: '7f4e91c0',
    initiallyIndexed: true,
    summary: '同一网址抓取到两份时间戳几乎一致、正文却严重冲突的网页快照，附带 2004 年七号堤防实拍原图。',
    bodyParagraphs: [
      '【白汐港务局紧急通告 · 2004年11月14日】受昨夜突发平流海雾影响，白汐港全线客渡自今晨 04:00 起暂停营运，七号防波堤及老灯塔通道实行临时封闭。',
      '经港务巡逻队晨间 07:30 全面清查，七号堤防及潮音街沿线均无市民滞留，亦无人员伤亡报告。请广大市民切勿轻信本地论坛关于“凌晨潮声异常”的不实传言。',
      '恢复通航时间另行通知。值班咨询电话：0590-4040317。',
    ],
    stage2Mutation: {
      replaceIndex: 1,
      mutatedText:
        '经港务巡逻队晨间 07:30 清查，七号堤防表面空无一人，但灯塔下有人背对着海站了一整夜。如果你正在盯着那张照片看，他现在已经转过身了。',
    },
    diff: {
      versionALabel: '抓取版 A · 公网缓存 (2004-11-14 08:10)',
      versionBLabel: '抓取版 B · 异常节点 218.74.44.14 (同日 03:17 溢出)',
      lines: [
        { type: 'context', text: '标题：白汐港务局 11月14日紧急封控通告' },
        { type: 'removed', text: '- 经巡逻队清查，七号堤防及灯塔区域空无一人，全线秩序正常。' },
        { type: 'added', text: '+ [溢出引用 / 来源 bbs.baixi-hotline.cn] 用户「老林714」于 03:17 发帖后失联：' },
        { type: 'added', text: '+ “别关窗听，墙里的潮水声频率是 40.4317，它在喊我的名字。”' },
        { type: 'context', text: '值班电话：0590-4040317' },
      ],
    },
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'Server: Apache/1.3.29 (Unix)',
      'Date: Sun, 14 Nov 2004 00:10:04 GMT',
      'X-Archive-Node: 218.74.44.14',
      'X-Drift-Referer: http://bbs.baixi-hotline.cn/viewthread.php?tid=40412',
      'X-Reporter-Sign: SW-1114',
    ],
    rawHtmlSnippet: `<!-- Archived by GreyTideCrawler/0.4 -->
<meta name="author" content="白汐港务信息科" />
<!-- [L.Chen 批注]：同一 URL 返回了两份完全不同的 HTML。
     版 B 引用了一个 2004 年本应已经关停的本地论坛域名：bbs.baixi-hotline.cn
     发帖人 ID：老林714。请去【路由】尝试拉取该分支。 -->
<p>值班电话：0590-4040317</p>`,
    evidencePhotoId: 'photo-breakwater-2004',
    tags: ['2004', '七号堤防', '老林714', '分支α'],
  },
  {
    id: 'SNAP-002',
    url: 'http://www.baixi-daily.cn/local/2004/1115_fog.html',
    title: '《白汐晚报》简讯：昨日凌晨大雾致老城短时通信中断',
    branchId: 'hub',
    capturedAt: '2004-11-15 09:20:00',
    sourceIp: '218.74.44.08',
    httpStatus: '200 OK',
    sha256Short: '4a12e80c',
    initiallyIndexed: true,
    summary: '看似寻常的地方晚报新闻简讯，但在时间、地点与失踪人员描述上隐含多个跨分支锚点。',
    bodyParagraphs: [
      '本报讯（实习记者 沈微）11 月 14 日凌晨 3 时 17 分前后，我市临港老城区遭遇罕见浓雾，潮音街 44 号一带发生约 14 分钟的固定电话串线及有线广播静默。',
      '电信部门排查称系机房返潮引起，但多名居民反映听筒内传出类似海浪拍击防波堤的低频杂音。记者随后前往七号堤防走访，现场仅见零星积水。',
      '截至发稿，临港中学一名林姓教师因请假未到校引发同事担忧，校方表示暂无法拨通其住宅电话。',
    ],
    stage2Mutation: {
      replaceIndex: 2,
      mutatedText:
        '截至发稿，临港中学林砚老师、实习记者沈微、以及七号档案室维护者陆沉均未再返回潮音街 44 号。请核对你的本地时钟是否停在 03:17。',
    },
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'Server: Microsoft-IIS/5.0',
      'Last-Modified: Mon, 15 Nov 2004 01:20:00 GMT',
      'X-Reporter-Badge: SW-1114',
      'X-Anchor-Location: Chaoyin-St-44',
    ],
    rawHtmlSnippet: `<!-- Reporter: Shen Wei (SW-1114) -->
<article data-location="潮音街44号" data-split="03:17">
  <h1>昨日凌晨大雾致老城短时通信中断</h1>
  <!-- 备注：我把没被允许登报的原片上传到了附件镜像，查 0412 可检索后续市政档案。 -->
</article>`,
    tags: ['白汐晚报', '沈微', '潮音街44号', '03:17'],
  },
  {
    id: 'SNAP-003',
    url: 'http://const.baixi.gov.cn/archive/project-44.htm',
    title: '市政建设归档：潮音街 44 号地下防空工程移交备忘',
    branchId: 'beta',
    capturedAt: '2019-11-14 03:17:02',
    sourceIp: '10.44.7.19',
    httpStatus: '206 PARTIAL CONTENT',
    sha256Short: 'c18b4043',
    initiallyIndexed: true,
    summary: '2005 年市政档案中混入了一段来自 2019 年内部监控设施的泄漏报文，指向 B3-0412 静音观测区。',
    bodyParagraphs: [
      '【白汐市人防工程移交清单 · 编号 BX-RF-44】潮音街 44 号地下二层原民防掩体已于 2005 年底完成封存，无扩建地下三层之记录。',
      '（以下内容为协议漂移期间混入的 2019 内部日志残段）',
      '【第七潮汐声学与睡眠观测站 · 夜班交接摘要】B3-0412 静音舱门压差读数异常。受试者 SUBJ-0412 在深度睡眠期反复背诵一份 2004 年互联网论坛帖子，内容涉及七号堤防。建议立即由值班工程师核查 40.4317 MHz 滤波器。',
    ],
    diff: {
      versionALabel: '2005 市政公开归档（无地下三层）',
      versionBLabel: '2019 漂移泄漏报文（第七潮汐观测站）',
      lines: [
        { type: 'context', text: '坐标：白汐市潮音街 44 号地下结构' },
        { type: 'removed', text: '- 地下结构仅二层，已永久浇筑封堵，不再对外启用。' },
        { type: 'added', text: '+ 地下三层 B3-0412 静音观测舱启用中，承建代号：第七潮汐观测站。' },
        { type: 'added', text: '+ 内部入口：obs07.tidal-acoustic.internal (端口 4043)' },
        { type: 'added', text: '+ 音频维护签章：SW-1114（检测到门缝异常海水渗漏）' },
      ],
    },
    rawHeaders: [
      'HTTP/1.1 206 Partial Content',
      'Server: nginx/1.14.2 (Internal-Obs07)',
      'X-Drift-Origin: obs07.tidal-acoustic.internal:4043',
      'X-Engineer-Sign: SW-1114',
      'X-Chamber-Ref: B3-0412 / SUBJ-0412',
      'X-Frequency-Lock: 40.4317MHz',
    ],
    rawHtmlSnippet: `<!-- WARNING: Private RFC1918 route leaked into public crawl -->
<div class="chamber-status" data-host="obs07.tidal-acoustic.internal" data-port="4043">
  <span data-engineer="SW-1114">B3-0412: SEAWATER INGRESS DETECTED</span>
  <!-- [L.Chen 批注]：这个世界线里，潮音街 44 号根本不是居民楼，而是一整座隔离研究所！ -->
</div>`,
    evidencePhotoId: 'photo-corridor-2019',
    tags: ['2019', 'B3-0412', 'SW-1114', '分支β'],
  },
  {
    id: 'SNAP-004',
    url: 'http://water.baixi.gov.cn/relocation/1996-summary.html',
    title: '白汐水库库区移民迁建公开名录（1996 补录版）',
    branchId: 'gamma',
    capturedAt: '2012-06-18 22:41:09',
    sourceIp: '218.74.44.96',
    httpStatus: '200 OK (REDACTED)',
    sha256Short: '996a07e1',
    initiallyIndexed: true,
    summary: '水库蓄水前淹没的「沉水村」迁建名录，对比早期快照发现第 07 号房系被人为清空，附带原始台账扫描件。',
    bodyParagraphs: [
      '根据 1996 年白汐水库蓄水工程部署，库区原「沉水村」林氏一至六房共 142 户已全部完成异地迁建并入户新城区。',
      '系统校对备注：本数字化页面在 2012 年入库时曾多次出现异常增页，记录“沉水村原有七房”。经核查系扫描误差，现已将 07 号栏位屏蔽。',
      '如需调阅原始宗族迁建审批表与世系图，请凭卷宗号前往白汐县地方志数字化平台查询。',
    ],
    diff: {
      versionALabel: '1998 早期静态快照（含七房记录）',
      versionBLabel: '2012 政务数字化改版（置空屏蔽）',
      lines: [
        { type: 'context', text: '沉水村林氏迁建总表（1996年11月）' },
        { type: 'removed', text: '- 序号 07 | 卷宗 BX-1996-07 | 沉水第七房（林砚旁支）| 状态：未迁出 / 03:17 潮满失联' },
        { type: 'added', text: '+ 序号 07 | [该条目已依据地方志办公室函件置空]' },
        { type: 'added', text: '+ 归档跳转源：chronicle.baixi-archive.gov' },
      ],
    },
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'Server: Baixi-Gov-Portal/2.1',
      'X-Archive-Redirect: chronicle.baixi-archive.gov',
      'X-Dossier-Code: BX-1996-07',
      'X-Redaction-Operator: ShenWei (Resigned 2012-06-20)',
    ],
    rawHtmlSnippet: `<!-- [外聘校对 沈微 隐藏注释]：
     别信公开名录，沉水村从来都有七房。
     每逢农历十五，chronicle.baixi-archive.gov 都会自己长出一页《招潮志》。
     卷宗号 BX-1996-07 原件我偷偷扫下来了。 -->`,
    evidencePhotoId: 'photo-ledger-1996',
    tags: ['1996', '沉水村', 'BX-1996-07', '分支γ'],
  },
  {
    id: 'SNAP-005',
    url: 'http://node00.grey-tide.local/robots.txt',
    title: '本地归档爬虫屏蔽规则与死链告警清单 (robots.txt)',
    branchId: 'delta',
    capturedAt: '2026-11-14 03:16:40',
    sourceIp: '127.0.0.1',
    httpStatus: '200 OK (LOCAL)',
    sha256Short: '00404317',
    initiallyIndexed: true,
    summary: '陆沉在失联前 24 秒最后一次修改的本地爬虫配置文件，紧急拉黑了一个仍在自动回复的 404 幽灵站。',
    bodyParagraphs: [
      'User-agent: GreyTideCrawler/0.4',
      'Disallow: /goodnight.baixi.me/ticket/404',
      'Disallow: /callback/0590-4040317',
      '# [紧急停机备注 - L.Chen 03:16]: 不要再抓取 goodnight.baixi.me！它的域名早在 2009 年就过期注销了，但我刚才断开物理网线后，它依然在向我推送工单回复，而且回复里准确报出了我书桌上手表停住的时间。',
    ],
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'Content-Type: text/plain; charset=utf-8',
      'X-Local-Guard: BLOCK_GHOST_LOOPBACK',
      'X-Ghost-Host: goodnight.baixi.me',
      'X-Callback-Code: 0590-4040317',
    ],
    rawHtmlSnippet: `# GREY-TIDE EMERGENCY DISALLOW
User-agent: *
Disallow: /branch-00/origin
# Ghost Host Detected: goodnight.baixi.me
# Callback Code: 0590-4040317
# 提示：查看维护日志 LOG-04 中的陆沉书桌实拍照。`,
    tags: ['robots.txt', 'goodnight.baixi.me', '0590-4040317', '分支δ'],
  },

  // --- Hidden / Unlockable Snapshots ---
  {
    id: 'SNAP-099',
    url: 'http://node00.grey-tide.local/audit/first-handshake.log',
    title: '【隐藏档案】GreyTideCrawler 首次握手异常审计记录',
    branchId: 'hub',
    capturedAt: '2019-11-14 03:17:00',
    sourceIp: '127.0.0.1 -> 218.74.44.00',
    httpStatus: '418 DRIFT-ECHO',
    sha256Short: 'ee000317',
    initiallyIndexed: false,
    unlockSearchTerms: ['陆沉', 'l.chen', '03:17', '0317', '40.4317', '0412', '潮音街44号'],
    summary: '通过关键词检索出的未索引系统日志：暴露了爬虫首次启动时间早于陆沉购买服务器的年份。',
    bodyParagraphs: [
      '【底层审计残片】GreyTideCrawler/0.4 首次成功建立握手连接的时间戳为：2019-11-14 03:17:00。',
      '异常比对警告：根据陆沉的维护日志 #01，该服务器硬盘购置于 2026 年 10 月。系统在没有物理宿主的 7 年前就已向白汐网段发起了第一次索引请求。',
      '握手包尾注签名：`WAIT_FOR_OBSERVER // DO_NOT_COMPLETE_ROUTE`。',
    ],
    rawHeaders: [
      'HTTP/1.1 418 Drift Echo',
      'X-Keeper-Paradox: TRUE',
      'X-First-Seen: 2019-11-14T03:17:00+08:00',
    ],
    rawHtmlSnippet: `<!-- PARADOX AUDIT:
     Who registered archive_unit_00 before 2026?
     Hint: Salvage all 4 branches to unlock SNAP-104. -->`,
    tags: ['隐藏档案', '时间悖论', '陆沉'],
  },
  {
    id: 'SNAP-101',
    url: 'http://bbs.baixi-hotline.cn/viewthread.php?tid=40412',
    title: '【分支 α 打捞成功】白汐热线 2004 删帖残留：墙里的潮声',
    branchId: 'alpha',
    capturedAt: '2004-11-14 03:17:01',
    sourceIp: '218.74.44.14',
    httpStatus: '200 OK (SALVAGED)',
    sha256Short: 'a1040412',
    initiallyIndexed: false,
    unlockedByBranch: 'alpha',
    summary: '成功打捞分支 α 后截获的 2004 论坛残片，内含前往子站 01 的携带线索与沈微暗线拼图 #1。',
    bodyParagraphs: [
      '【白汐热线 · 临港夜话】楼主：老林714（发帖时间：2004-11-14 03:14）：“窗外起大雾了，整条潮音街安静得吓人，但我家卧室承重墙里一直有退潮的哗哗声。拿收音机调到 40.4317 兆赫，里面有人用我自己的声音在念门牌号。”',
      '【2楼引用残留（原楼已删）】管理员于 03:18 删除了主贴，但系统快照保留了老林714 的最后一句回复：“门外有人敲门。我从猫眼看出去，走廊灯亮着，站着的人戴着跟我一模一样停在 3 点 17 分的表。”',
      '【沈微暗线批注 #1/4】如果你要把这几个世界安全断开，请记住第一段灯塔口令词头：`LIGHT`',
    ],
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'X-Branch-Salvaged: ALPHA (2004)',
      'X-Carry-To-Subsite: 老林714 / 218.74.44.14',
      'X-Cipher-Part-1: LIGHT',
    ],
    rawHtmlSnippet: `<!-- Branch Alpha Salvaged -->
<!-- Carry into Sub-ARG 01 (bbs.baixi-hotline.cn): 老林714 / 218.74.44.14 -->
<!-- Shen Wei Seal Fragment [1/4]: LIGHT -->`,
    tags: ['分支α已打捞', '老林714', '暗线拼图1/4'],
  },
  {
    id: 'SNAP-102',
    url: 'http://obs07.tidal-acoustic.internal:4043/log/b3-0412',
    title: '【分支 β 打捞成功】第七观测站 B3-0412 睡眠口述转译',
    branchId: 'beta',
    capturedAt: '2019-11-14 03:17:09',
    sourceIp: '10.44.7.19',
    httpStatus: '200 OK (SALVAGED)',
    sha256Short: 'b2041207',
    initiallyIndexed: false,
    unlockedByBranch: 'beta',
    summary: '成功打捞分支 β 后截获的静音舱音频转译记录，揭示 2019 受试者与 2004 教师的镜像关联，含暗线拼图 #2。',
    bodyParagraphs: [
      '【B3-0412 睡眠语音转译 · 03:17】受试者 SUBJ-0412（林砚）在心率 44 bpm 状态下平稳开口：“请转告潮音街的邻居，不要在雾天上七号堤防，灯塔底下站着的不是巡逻员。”',
      '【值班工程师 SW-1114 加密旁注】受试者从未接触过互联网，却一字不差背出了一个名为 bbs.baixi-hotline.cn 的网站 IP。我怀疑这座地下观测站本身就是另一个白汐折出来的隔离舱。',
      '【沈微暗线批注 #2/4】接在第一段之后，第二段灯塔口令词根：`HOUSE`',
    ],
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'X-Branch-Salvaged: BETA (2019)',
      'X-Carry-To-Subsite: SW-1114 / B3-0412 / 40.4317MHz',
      'X-Cipher-Part-2: HOUSE',
    ],
    rawHtmlSnippet: `<!-- Branch Beta Salvaged -->
<!-- Carry into Sub-ARG 02 (Seventh Tidal Observatory): SW-1114 / B3-0412 -->
<!-- Shen Wei Seal Fragment [2/4]: HOUSE -->`,
    tags: ['分支β已打捞', 'SUBJ-0412', '暗线拼图2/4'],
  },
  {
    id: 'SNAP-103',
    url: 'http://chronicle.baixi-archive.gov/lineage/bx-1996-07',
    title: '【分支 γ 打捞成功】白汐县志异常增页：《招潮志·七房残段》',
    branchId: 'gamma',
    capturedAt: '2026-11-14 03:17:12',
    sourceIp: '218.74.44.96',
    httpStatus: '200 OK (SALVAGED)',
    sha256Short: 'g3199607',
    initiallyIndexed: false,
    unlockedByBranch: 'gamma',
    summary: '成功打捞分支 γ 后截获的异常地方志页，记载沉水七房禁忌与活人补录奇事，含暗线拼图 #3。',
    bodyParagraphs: [
      '【白汐县志 · 异常自动生成页（无录入员署名）】光绪年间记：潮退见旧基，雾起闻叩门。凡沉水第七房后人，逢十一月十四寅初刻，不可照镜、不可应门、不可查谱三遍。',
      '【2026 年异常迁坟单摘录】卷宗号 BX-1996-07 原标“1996年迁出无后”，但今晨数据库自动更新了一行朱砂小字：“户主林砚，签印日期：今日；经办联络：goodnight.baixi.me”。',
      '【沈微暗线批注 #3/4】第三段灯塔口令衔接段：`-03`',
    ],
    rawHeaders: [
      'HTTP/1.1 200 OK',
      'X-Branch-Salvaged: GAMMA (FOLKLORE)',
      'X-Carry-To-Subsite: BX-1996-07 / 沉水七房',
      'X-Cipher-Part-3: -03',
    ],
    rawHtmlSnippet: `<!-- Branch Gamma Salvaged -->
<!-- Carry into Sub-ARG 03 (Baixi Chronicle): BX-1996-07 / 沉水第七房 -->
<!-- Shen Wei Seal Fragment [3/4]: -03 -->`,
    tags: ['分支γ已打捞', '沉水七房', '暗线拼图3/4'],
  },
  {
    id: 'SNAP-104',
    url: 'http://goodnight.baixi.me/404-ticket/archive-unit-00',
    title: '【分支 δ 打捞成功】404 幽灵工单底层审计与陆沉加密底稿',
    branchId: 'delta',
    capturedAt: '2026-11-14 03:17:19',
    sourceIp: '127.0.0.1 (GHOST-LOOP)',
    httpStatus: '404 STILL-ALIVE',
    sha256Short: 'd4404317',
    initiallyIndexed: false,
    unlockedByBranch: 'delta',
    summary: '四条分支全部打捞完成！揭开陆沉与总站的第一重惊人反转，并补全沈微暗线拼图 #4。',
    bodyParagraphs: [
      '【404 自动客服工单 #0412】访客 L.Y. 留言：“请把我的网页注销，我还在里面。” 系统自动回复：“无法注销。当前活跃观测员（正在阅读本页的浏览器）已接替 ARCHIVE_UNIT_00 继续执行路由拼合。”',
      '【第一重反转 · 审计附表】系统记录显示，总站建立者「陆沉 (ARCHIVE_UNIT_00)」早在最初的 11·14 退潮夜便已被卷入夹缝。你在总站里读到的维护日志，有一半是为了引导下一个活人把四个死去的白汐重新连上线的诱饵。',
      '【沈微暗线批注 #4/4】最后一段灯塔口令后缀：`17`。四段拼合即终局保全口令——请等到四条子站共振凭证全部归位、进入 Branch-00 原点核心时再使用它，绝不要轻易点击“补全主路由表”。',
    ],
    rawHeaders: [
      'HTTP/1.1 404 Still Alive',
      'X-Branch-Salvaged: DELTA (GHOSTNET)',
      'X-Archive-Unit-00: LU_CHEN [STATUS: INSIDE]',
      'X-Cipher-Part-4: 17',
    ],
    rawHtmlSnippet: `<!-- Branch Delta Salvaged -->
<!-- WARNING: Do not trust Stage 1+ Keeper Log revisions. -->
<!-- Shen Wei Seal Fragment [4/4]: 17 -->
<!-- Combined Truth Protocol: LIGHTHOUSE-0317 -->`,
    tags: ['分支δ已打捞', '陆沉反转', '暗线拼图4/4'],
  },
  {
    id: 'SNAP-000',
    url: 'refract://branch-00.baixi/origin/0317',
    title: '【绝密原点】BRANCH-00 // 11·14 退潮夜零点原始快照',
    branchId: 'hub',
    capturedAt: '????-11-14 03:17:00',
    sourceIp: '0.0.0.0 (ORIGIN)',
    httpStatus: '100 CONVERGING',
    sha256Short: '00000317',
    initiallyIndexed: false,
    requiresFullSync: true,
    summary: '四条平行世界线共振率达 100% 后解密的原点文件：揭示白汐市分裂与协议漂移的全部底层真相。',
    bodyParagraphs: [
      '【原点重构档案 · 完整性 100%】四条分支的共振校准已完成。现在你终于看清了全貌：2004 的大雾老城、2019 的地下静音站、1996 的沉水七房宗谱、以及 2009 的死链幽灵博客，从来不是四个巧合相似的平行宇宙。',
      '它们是白汐市在最初那个 03:17 退潮夜里，为了把“第零访客”困在镜面迷宫中而强行折出的四层隔离壳。林砚、沈微与陆沉，都是在某一次隔离失效时被永远留在了折射面里的见证者。',
      '而你——屏幕前正在校准这四条路由的观测者——此刻手握主现实与白汐之间的最后一道闸门。请前往【原点】执行最终协议。',
    ],
    rawHeaders: [
      'REFRACT/1.0 100 CONVERGING',
      'X-Origin-City: BAIXI (BRANCH-00)',
      'X-Observer-Status: LIVE_BROWSER_LOCKED',
      'X-Available-Protocols: CONVERGENCE | SEVERED | [HIDDEN_SEAL]',
    ],
    rawHtmlSnippet: `<!-- BRANCH-00 ORIGIN UNLOCKED -->
<!-- Choose carefully in the Origin Core Terminal. -->
<!-- If you collected all 4 fragments from Shen Wei (SNAP-101..104), you know the hidden command. -->`,
    tags: ['BRANCH-00', '100%解锁', '终极真相'],
  },
];
