export interface ChronicleNotice {
  id: string;
  date: string;
  department: string;
  docCode: string;
  title: string;
  summary: string;
  paragraphs: string[];
  footnote?: string;
}

export interface ClanHouseRecord {
  id: string;
  houseNumber: number;
  name: string;
  dossierCode: string;
  households1996: string;
  relocationDest: string;
  status1996: string;
  gen15: string;
  gen16: string;
  gen17: string;
  notes: string;
  isSeventh?: boolean;
}

export interface MapSurveySite {
  id: string;
  name: string;
  coordX: number;
  coordY: number;
  elevationM: number;
  eraTag: string;
  /** Minimum condition to reveal cleanly: 'normal' | 'submerged' | 'low-tide' */
  revealMode: 'normal' | 'submerged' | 'low-tide';
  summary: string;
  details: string[];
  inscription?: string;
}

export interface ArchivalDossier {
  id: string;
  code: string;
  title: string;
  year: string;
  classification: string;
  operator: string;
  paragraphs: string[];
  redInkNote?: string;
}

export const CHRONICLE_NOTICES: ChronicleNotice[] = [
  {
    id: 'notice-1996-move',
    date: '1996-10-28',
    department: '白汐县水库移民办公室',
    docCode: '白移发〔1996〕44号',
    title: '关于望潮上游沉水村林氏一至六房整村迁建及蓄水清库通告',
    summary: '1996 年 11 月 14 日前完成库区高程 44.0 米以下民宅与祠堂清拆。',
    paragraphs: [
      '为配合白汐水库一期蓄水工程，原望潮县沉水村（高程 44.0 米淹没线以下区域）林氏一房至六房共 142 户 518 人，已按《白汐库区移民安置细则》分批迁入新城区望潮新村及港西街道。',
      '原村口石拱桥、林氏大宗祠及六房祖宅须于 1996 年 11 月 14 日凌晨蓄水放闸前完成清表与牌位迁出。涉迁卷宗统一归入县地方志办库区专档，公开接受亲属核验。',
      '值班咨询及旧籍补录联络电话：0590-4040317。',
    ],
    footnote: '注：本通告电子版依据 1996 年铅印原件于 2012 年 6 月扫描录入。',
  },
  {
    id: 'notice-2012-redact',
    date: '2012-06-18',
    department: '白汐县地方志办公室',
    docCode: '白志函〔2012〕07号',
    title: '关于宗谱数字化系统屏蔽「沉水第七房」异常增页的校对说明',
    summary: '核查认定 1996 年原卷并无第七房迁出记录，责令外聘录入员置空 07 号栏位。',
    paragraphs: [
      '近日接群众与档案室反映，我办古籍数字化平台在扫描《沉水林氏宗谱》时，多次于夜间 03 时 17 分自行生成名为《招潮志》的附页，并列明「沉水第七房 · 卷宗 BX-1996-07」。',
      '经核对 1996 年移民清册，沉水村仅有一至六房。所谓第七房系旧式木刻版心重影及扫描仪故障所致。现已由外聘数字化校对员沈微（工号 SW-1114）协助将 07 号栏位屏蔽，后续查阅请以公开六房世系为准。',
      '查谱须知：古籍扫描件易损，严禁在未履行审批手续前反复调阅屏蔽页；尤其切忌连续查验残缺宗支三次以上，以免触发旧索引回写异常。',
    ],
    footnote: '校对经办：SW-1114（已于 2012-06-20 办理离职交接）。',
  },
  {
    id: 'notice-1898-custom',
    date: '光绪廿四年补刻',
    department: '《望潮县旧志 · 风俗篇》',
    docCode: '古籍微卷 WZ-04',
    title: '沉水立村旧俗与《招潮忌》摘录',
    summary: '旧志载沉水村原分七房，前六房耕渔居谷底，唯第七房专司临海守灯与听潮记更。',
    paragraphs: [
      '望潮上游有潭曰沉水，与东海暗礁通脉。明末林氏避倭迁此，分作七房：一至六房环祠而居，第七房独迁海口潮音街四十四号，世守白汐老灯塔，不入谷内税籍，唯逢大潮祭祖方归宗唱名。',
      '老辈传有《招潮三忌》：一忌十一月十四寅初刻应门，二忌对镜报己名讳，三忌一夕之内连翻七房残谱三遍。违者墨迹自润，朱砂倒写生卒，活人姓名反入水底旧簿。',
      '若逢水库枯退见碑，唯以「寅初封灯」旧印封存坐标而不录生人名讳，方保两岸无涉。',
    ],
  },
];

export const CLAN_HOUSES: ClanHouseRecord[] = [
  {
    id: 'house-1',
    houseNumber: 1,
    name: '沉水一房 · 承泽堂',
    dossierCode: 'BX-1996-01',
    households1996: '28 户 / 104 人',
    relocationDest: '新城区望潮新村一区',
    status1996: '已迁出 · 牌位归祠',
    gen15: '林明德',
    gen16: '林国栋',
    gen17: '林志远',
    notes: '1996 年 10 月首批签字搬迁，祖宅基石现位于水库 29 米深处。',
  },
  {
    id: 'house-2',
    houseNumber: 2,
    name: '沉水二房 · 怀潮堂',
    dossierCode: 'BX-1996-02',
    households1996: '24 户 / 89 人',
    relocationDest: '新城区望潮新村二区',
    status1996: '已迁出 · 户籍已转',
    gen15: '林明礼',
    gen16: '林建华',
    gen17: '林海生',
    notes: '原居石拱桥北侧，迁建档案与补偿单据齐全。',
  },
  {
    id: 'house-3',
    houseNumber: 3,
    name: '沉水三房 · 润木堂',
    dossierCode: 'BX-1996-03',
    households1996: '21 户 / 76 人',
    relocationDest: '港西街道海安里',
    status1996: '已迁出 · 户籍已转',
    gen15: '林明信',
    gen16: '林永安',
    gen17: '林文涛',
    notes: '原掌管沉水村渡口竹筏与谷仓，1996 年 11 月 2 日清户完毕。',
  },
  {
    id: 'house-4',
    houseNumber: 4,
    name: '沉水四房 · 敬业堂',
    dossierCode: 'BX-1996-04',
    households1996: '25 户 / 92 人',
    relocationDest: '港西街道海安里',
    status1996: '已迁出 · 户籍已转',
    gen15: '林明义',
    gen16: '林守城',
    gen17: '林晓峰',
    notes: '大宗祠东厢原修谱主笔支脉，存有 1982 年重修手抄本副本。',
  },
  {
    id: 'house-5',
    houseNumber: 5,
    name: '沉水五房 · 观澜堂',
    dossierCode: 'BX-1996-05',
    households1996: '23 户 / 84 人',
    relocationDest: '白汐老城南门街',
    status1996: '已迁出 · 户籍已转',
    gen15: '林明智',
    gen16: '林启明',
    gen17: '林瑞平',
    notes: '迁入老城后仍保留农历冬月十四祭海习俗。',
  },
  {
    id: 'house-6',
    houseNumber: 6,
    name: '沉水六房 · 听松堂',
    dossierCode: 'BX-1996-06',
    households1996: '21 户 / 73 人',
    relocationDest: '白汐老城南门街',
    status1996: '已迁出 · 户籍已转',
    gen15: '林明诚',
    gen16: '林松年',
    gen17: '林清和',
    notes: '蓄水前最后一批撤离谷底的居民，留存有旧村地形手绘图。',
  },
  {
    id: 'house-7',
    houseNumber: 7,
    name: '沉水七房 · [按函件置空]',
    dossierCode: 'BX-1996-07',
    households1996: '原注：1 户 / 迁出无后（朱砂涂改）',
    relocationDest: '[原栏被朱砂双线划销]',
    status1996: '档案屏蔽 · 农历十五异常回写',
    gen15: '林明汐（守灯）',
    gen16: '林镇海（失载）',
    gen17: '[待核验补录]',
    notes:
      '原木刻谱页被朱砂连划两道。底部留有细小蓝黑钢笔夹注：“高程 44.0 米蓄水未没其基，勿连翻三遍——SW-1114”。',
    isSeventh: true,
  },
];

export const MAP_SURVEY_SITES: MapSurveySite[] = [
  {
    id: 'site-shrine',
    name: '林氏大宗祠旧址',
    coordX: 590,
    coordY: 294,
    elevationM: 24.5,
    eraTag: '1996 已沉没',
    revealMode: 'normal',
    summary: '位于沉水谷底中心，蓄水后没于 19.5 米水下。',
    details: [
      '测绘高程：24.5 米。1996 年 11 月 12 日牌位迁出时，清点发现神龛最末位多出一块无名柏木牌，背面以朱砂刻着「寅初勿应门」。',
      '2012 年声呐巡检显示，大宗祠照壁在水底保存完好，偶尔向周边水体反射 40.4317 MHz 级别的异常低频驻波。',
    ],
  },
  {
    id: 'site-bridge',
    name: '望潮石拱桥',
    coordX: 468,
    coordY: 374,
    elevationM: 28.2,
    eraTag: '1996 淹没界标',
    revealMode: 'normal',
    summary: '一至六房通往外县的唯一旧石桥，桥墩刻有历代水尺。',
    details: [
      '测绘高程：28.2 米。桥墩阴刻水尺最高止于 44.0 米。',
      '六房老人回忆，1996 年蓄水放闸那夜起了罕见浓海雾，桥面在凌晨 03:17 尚未漫水时，却已听见桥下传来咸腥海水拍岸声。',
    ],
  },
  {
    id: 'site-house7',
    name: '第七房旧宅基 · 干洼孤岛',
    coordX: 734,
    coordY: 196,
    elevationM: 44.0,
    eraTag: '异常未淹坐标',
    revealMode: 'submerged',
    summary: '恰处于 44.0 米蓄水等高线边缘，测绘叠图显示水面在此处诡异凹陷。',
    details: [
      '测绘高程：44.0 米。按水利计算，正常蓄水位下该院落应完全浸没；但 1998 与 2012 两次航测叠加均显示院基四周有一圈无法合拢的等高线空洞。',
      '卷宗关联编号：BX-1996-07。沈微在地图背面用铅笔批注：“七房其实从未住在谷底，这里只是一块对着海口潮音街 44 号的镜面旧基。”',
    ],
  },
  {
    id: 'site-stele',
    name: '库底界碑 · 守灯石刻',
    coordX: 602,
    coordY: 428,
    elevationM: 12.0,
    eraTag: '仅 03:17 异常退潮露底',
    revealMode: 'low-tide',
    summary: '深藏于沉水潭最底部的暗礁界碑，唯有将水位退至 03:17 异常枯水位方显碑文。',
    details: [
      '测绘高程：12.0 米（暗潭底岩）。碑石为沿海玄武岩，与七号防波堤老灯塔基座石料完全同源。',
      '碑阴刻有守灯旁支历代断潮法诀，并记录了 1996 封库时校对员核验密印。',
    ],
    inscription:
      '【碑阴拓文】潮退见旧基，雾起闻叩门。七房守灯于潮音街四十四号，十七代林砚停表寅初。凡封卷者，切忌录活人名，唯印「寅初封灯」四字以断招潮。',
  },
];

export const SEALED_DOSSIERS: ArchivalDossier[] = [
  {
    id: 'dossier-bx-1996-07',
    code: 'BX-1996-07',
    title: '沉水村第七房迁建原始审批原件（1996）与 2026 异常复写单',
    year: '1996 / 2026',
    classification: '馆藏封存 · 朱砂改写异常',
    operator: '外聘校对 SW-1114（沈微）私存副本',
    paragraphs: [
      '【1996-11-14 原件抄录】户主栏原以墨笔工整书写「沉水第七房 · 守灯旁支 · 未迁出，留守潮音街四十四号」。但在归档入库次日，该行被不明朱砂连划双线，旁注「迁出无后」。',
      '【2026-11-14 异常自动复写】系统在无管理员登录的情况下，于今日凌晨 03:17 自动生成一份《库区迁坟及祖籍复核审批单》：申请人签名处赫然出现「林砚」二字，并加盖白汐七房方印，附注联络域名：goodnight.baixi.me。',
      '【化验附件摘录】附页夹带一纸潮湿纸屑，2019 年曾有匿名声学工程师比对过同类淤泥样本，证实其咸度来自白汐外海七号堤防而非上游淡水库。',
    ],
    redInkNote:
      '【沈微离职前朱砂夹页】如果你用 BX-1996-07 与我的工号 SW-1114 打开了这份底稿，说明系统的农历十五增页又开始了。记住：林砚不是绝嗣，他是十七代守灯旁支，表停在 03:17。别按县志办的话直接销户（那会把查谱人的名字顶替进去），也别把全谱公开发布。去地图把水位退到 03:17 找库底碑文，然后把宗谱修补好，用碑上的四字旧法封卷。',
  },
  {
    id: 'dossier-zhaochao',
    code: 'ZC-15-0317',
    title: '《招潮志》自动增生孤页影印本（农历十五凌晨 03:17 生成）',
    year: '自动回写',
    classification: '异常文本 · 无录入员',
    operator: 'SYSTEM_SCANNER_DAEMON (GreyTide/0.4 曾抓取)',
    paragraphs: [
      '凡查沉水第七房者，谱纸记其眉目，水底听其足音。',
      '一查识名，二查引潮，三查入籍。寅初刻（03:17）雾起，老灯塔熄而潭水生波；凡将七房名讳与他处白汐相接者，两岸门户自开。',
      '附录审计行：上次外部抓取记录来自 218.74.44.96（User-Agent: GreyTideCrawler/0.4，操作员归档代号 L.Chen）。',
    ],
  },
];

export const LINEAGE_REPAIR_OPTIONS = {
  branchTitle: [
    { value: '绝嗣空房', label: '绝嗣空房（按 2012 函件置空）' },
    { value: '守灯旁支', label: '守灯旁支（依旧志与碑文归正）' },
    { value: '耕渔主脉', label: '耕渔主脉（归并入沉水一房）' },
  ],
  relocationFate: [
    { value: '已迁入望潮新村', label: '已迁入望潮新村' },
    { value: '全户淹没失载', label: '全户淹没失载' },
    { value: '未迁出 · 留守潮音街四十四号', label: '未迁出 · 留守潮音街四十四号' },
  ],
  gen17Entry: [
    { value: '无后（销户）', label: '无后（销户）' },
    { value: '林砚（停表寅初）', label: '林砚（停表寅初）' },
    { value: '陆沉（归档代记）', label: '陆沉（归档代记）' },
  ],
} as const;

export const CORRECT_LINEAGE = {
  branchTitle: '守灯旁支',
  relocationFate: '未迁出 · 留守潮音街四十四号',
  gen17Entry: '林砚（停表寅初）',
} as const;

export const SHEN_VOICE_TRANSCRIPT =
  '“2012年6月19日凌晨三点十七分，地方志办档案室。扫描仪明明断电了，刚才自己吐出第八遍《招潮志》……第七房那一栏被朱砂划掉的名字下面，压着林砚的签印。我把 BX-1996-07 原件藏进了封存索引，工号 SW-1114。后来调卷的人听好：千万别连查七房三遍，把库区舆图的水位退到三点十七分，照碑阴那四个字封灯。”';
