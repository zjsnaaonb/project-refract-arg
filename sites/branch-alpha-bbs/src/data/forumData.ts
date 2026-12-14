import type { BoardId } from '../state/alphaState.ts';

export type ExhibitId = 'ferry-notice' | 'breakwater-sketch';

export interface ForumUser {
  id: string;
  username: string;
  uid: string;
  group: string;
  joined: string;
  posts: number;
  lastIp: string;
  signature: string;
  securityHint?: string;
  note?: string;
}

export interface DeletedFloorPrompt {
  cacheId: string;
  hint: string;
  placeholder: string;
  acceptedKeywords: string[];
  errorHint: string;
}

export interface ForumFloor {
  floorNo: number;
  id: string;
  authorId: string;
  createdAt: string;
  ip: string;
  paragraphs: string[];
  quoteOf?: {
    floorNo: number;
    authorName: string;
    excerpt: string;
  };
  exhibitId?: ExhibitId;
  exhibitCaption?: string;
  audioClip?: {
    file: string;
    label: string;
    duration: string;
  };
  isAnomaly?: boolean;
  /** Present on moderated/deleted floors that can be restored via cached quotes */
  deletedRecovery?: DeletedFloorPrompt;
}

export interface ForumThread {
  id: string;
  board: Exclude<BoardId, 'all'>;
  title: string;
  authorId: string;
  pinned?: boolean;
  hot?: boolean;
  hasCacheRecovery?: boolean;
  views: number;
  lastReplyAt: string;
  lastReplier: string;
  floors: ForumFloor[];
}

export interface PrivateMessage {
  id: string;
  fromName: string;
  fromUid: string;
  sentAt: string;
  subject: string;
  paragraphs: string[];
}

export const BOARD_META: Array<{ id: BoardId; label: string }> = [
  { id: 'all', label: '全部帖子' },
  { id: 'livelihood', label: '临港民生' },
  { id: 'nighttalk', label: '夜班奇谈' },
  { id: 'archive', label: '站务公告' },
];

export const FORUM_USERS: Record<string, ForumUser> = {
  'user-ahai': {
    id: 'user-ahai',
    username: '站长阿海',
    uid: 'UID 0001',
    group: '论坛管理员',
    joined: '2001-06-18',
    posts: 412,
    lastIp: '218.74.44.2',
    signature: '白汐电信机房 4M 光纤托管 · 有事请发站内短消息',
  },
  'user-laozhou': {
    id: 'user-laozhou',
    username: '渡口老周',
    uid: 'UID 0108',
    group: '临港老居民',
    joined: '2002-04-09',
    posts: 187,
    lastIp: '218.74.45.88',
    signature: '早上五点半东屿渡轮准点开船，大雾天除外',
  },
  'user-oldchen': {
    id: 'user-oldchen',
    username: '潮音街老陈',
    uid: 'UID 0219',
    group: '注册会员',
    joined: '2002-11-23',
    posts: 64,
    lastIp: '218.74.44.91',
    signature: '潮音街五金水暖，配钥匙修老挂钟',
  },
  'user-laolin': {
    id: 'user-laolin',
    username: '老林714',
    uid: 'UID 0412',
    group: '版面常客',
    joined: '2003-03-17',
    posts: 39,
    lastIp: '218.74.44.14',
    signature: '临港中学物理组 · 潮音街 44 号住户',
    securityHint: '表停住的那个时间',
    note: '最后一次活动记录：2004-11-14 03:17:04 保存未发送草稿，随后离线。',
  },
  'user-laowu': {
    id: 'user-laowu',
    username: '夜班货车老吴',
    uid: 'UID 0355',
    group: '注册会员',
    joined: '2003-08-12',
    posts: 93,
    lastIp: '218.74.48.203',
    signature: '跑宁江—白汐夜线，车厢收音机老自己跳台',
  },
  'user-shenwei': {
    id: 'user-shenwei',
    username: '沈微_SW1114',
    uid: 'UID 0688',
    group: '白汐晚报记者',
    joined: '2004-09-02',
    posts: 11,
    lastIp: '218.74.46.77',
    signature: '夜线跑口，投稿请联系晚报社会部或带工作编号 SW-1114',
  },
  'user-xiaochen': {
    id: 'user-xiaochen',
    username: '临港高二小陈',
    uid: 'UID 0892',
    group: '注册会员',
    joined: '2004-09-14',
    posts: 27,
    lastIp: '218.74.44.116',
    signature: '晚自习下课偷偷去网吧包夜别让我班主任知道',
  },
  'user-visitor': {
    id: 'user-visitor',
    username: '访客_0412',
    uid: '未分配 UID',
    group: '临时匿名席位',
    joined: '2004-11-14',
    posts: 1,
    lastIp: '218.74.44.14',
    signature: '无签名档',
    note: '系统备注：该临时席位发言时使用的宽带出口 IP（218.74.44.14）与潮音街 44 号「老林714」完全一致。',
  },
  'user-xiaozhou': {
    id: 'user-xiaozhou',
    username: '小周值班中',
    uid: 'UID 0517',
    group: '白汐电信机务',
    joined: '2003-10-05',
    posts: 52,
    lastIp: '218.74.44.63',
    signature: '白汐分局交换机房夜班，三点半最困',
  },
  'user-duty0590': {
    id: 'user-duty0590',
    username: '0590机房老杨',
    uid: 'UID 0144',
    group: '白汐电信老值班',
    joined: '2002-01-30',
    posts: 109,
    lastIp: '218.74.44.5',
    signature: '96年老水库还没蓄水的时候我就在拉电话线了',
  },
};

export const FORUM_THREADS: ForumThread[] = [
  {
    id: 'POST#40406',
    board: 'livelihood',
    title: '【置顶】11月14日起白汐—东屿渡轮因平流浓雾临时停航公告',
    authorId: 'user-ahai',
    pinned: true,
    views: 1248,
    lastReplyAt: '2004-11-14 00:18',
    lastReplier: '渡口老周',
    floors: [
      {
        floorNo: 1,
        id: 'f-40406-1',
        authorId: 'user-ahai',
        createdAt: '2004-11-13 21:40',
        ip: '218.74.44.2',
        paragraphs: [
          '接白汐港务调度站来电通知：今晚22时起港外海域出现罕见平流浓雾，能见度不足二十米。为确保夜间航运安全，明晨11月14日05:30头班渡轮起全线停航，复航时间另行通知。',
          '我把今天下午拍的港务站时刻表底稿传上来一份，大家明天一早别白跑七号防波堤码头。',
        ],
        exhibitId: 'ferry-notice',
        exhibitCaption: '白汐港客运站 11 月 14 日手抄/打印班次对照底稿（注意最末一行）',
      },
      {
        floorNo: 2,
        id: 'f-40406-2',
        authorId: 'user-laozhou',
        createdAt: '2004-11-14 00:18',
        ip: '218.74.45.88',
        paragraphs: [
          '阿海你这表哪里找的？底下红笔补的那一趟「03:17 七号防波堤→白汐旧埠」肯定是哪个糊涂调度写错了——白汐旧埠1996年老水库蓄水的时候就已经淹到水底下了，哪来的码头。',
        ],
      },
    ],
  },
  {
    id: 'POST#40412',
    board: 'nighttalk',
    title: '【热】今晚家里墙里像有潮水声，只有我听见吗？',
    authorId: 'user-laolin',
    hot: true,
    hasCacheRecovery: true,
    views: 842,
    lastReplyAt: '2004-11-14 03:17',
    lastReplier: '访客_0412',
    floors: [
      {
        floorNo: 1,
        id: 'f-40412-1',
        authorId: 'user-laolin',
        createdAt: '2004-11-14 01:42',
        ip: '218.74.44.14',
        paragraphs: [
          '睡不着上来问一句。我住在潮音街 44 号老筒子楼三楼，按理说这栋楼背对大海，卧室窗户朝着内陆巷子，平时半夜只听得见楼下野猫叫。',
          '可从一点多开始，西面那堵石灰墙里面一直在响，哗啦一下、退下去，隔大概四秒又来一次，跟七号防波堤底下退潮一模一样。手摸墙皮还是潮的。',
          '顺便吐槽一下，我床头那块机械表昨天也坏了，怎么拧发条都不走，指针卡死在三点十七分。家里就我一个人住，搞得心里有点发毛。',
        ],
      },
      {
        floorNo: 2,
        id: 'f-40412-2',
        authorId: 'user-laowu',
        createdAt: '2004-11-14 02:05',
        ip: '218.74.48.203',
        paragraphs: [
          '林老师你多半是老楼上水管憋气产生的水锤，我们老小区前年夜里也咚咚响，后来水工来放了半桶黑水就好了。不过我刚才开车路过潮音街口，雾真是邪门，路灯照出去三米全白。',
        ],
      },
      {
        floorNo: 3,
        id: 'f-40412-3',
        authorId: 'user-shenwei',
        createdAt: '2004-11-14 02:41',
        ip: '218.74.46.77',
        quoteOf: {
          floorNo: 1,
          authorName: '老林714',
          excerpt: '……卧室窗户朝着内陆巷子……指针卡死在三点十七分。',
        },
        paragraphs: [
          '【站内引用缓存已还原】林老师先别靠墙睡！我就是今晚去七号防波堤蹲停航新闻的晚报记者沈微（编外证号 SW-1114）。',
          '刚才一点半我在堤防尽头想拍张灯塔雾景，取景框里明明一片黑，只有海面上飘来半段对讲机一样的潮声。回来洗小样之前我把数码机预览图传到电脑上放大看——镜头角落根本不是礁石，倒像是有人屋里反出来的窗口。',
          '我把几条压在报社里不让刊发的旧址核对记录打包发到你【站内信】了。你赶紧登录看看，无论三点十七分谁在走廊拍门，千万别开。',
        ],
        exhibitId: 'breakwater-sketch',
        exhibitCaption: '沈微 02:41 随楼上传的七号防波堤现场光学反照测绘草图',
        deletedRecovery: {
          cacheId: 'floor-40412-3',
          hint: '该楼层已被屏蔽，引用缓存需凭关联词条检索调出。',
          placeholder: '检索词',
          acceptedKeywords: ['sw-1114', 'sw1114', '沈微', '七号防波堤', '40412'],
          errorHint: '未命中对应缓存索引。',
        },
      },
      {
        floorNo: 4,
        id: 'f-40412-4',
        authorId: 'user-xiaochen',
        createdAt: '2004-11-14 02:56',
        ip: '218.74.44.116',
        quoteOf: {
          floorNo: 3,
          authorName: '沈微_SW1114',
          excerpt: '……把几条压在报社里不让刊发的旧址核对记录打包发到你站内信了……',
        },
        paragraphs: [
          '哇林老师我半夜偷溜出来包夜刷个论坛都能撞见你！你今天晚自习怎么没来？刚才看你个人资料还是 UID 0412，这号买得挺早啊。记者姐姐发的图片怎么刷不出来了？',
        ],
      },
      {
        floorNo: 5,
        id: 'f-40412-5',
        authorId: 'user-visitor',
        createdAt: '2004-11-14 03:17:00',
        ip: '218.74.44.14',
        isAnomaly: true,
        paragraphs: [
          '别回头，你客厅里开着灯，但窗玻璃上照出来的不是客厅。',
        ],
      },
    ],
  },
  {
    id: 'POST#40419',
    board: 'livelihood',
    title: '昨晚谁去七号防波堤看雾了？碰到个扛相机的晚报女记者',
    authorId: 'user-laozhou',
    views: 416,
    lastReplyAt: '2004-11-14 02:28',
    lastReplier: '夜班货车老吴',
    floors: [
      {
        floorNo: 1,
        id: 'f-40419-1',
        authorId: 'user-laozhou',
        createdAt: '2004-11-14 02:10',
        ip: '218.74.45.88',
        paragraphs: [
          '停航公告发完以后我不死心，骑车去七号防波堤路口看了眼。大雾里碰到个年轻姑娘，胸前挂着白汐晚报的工作牌，好像叫沈微，编号隐约看见是 SW-1114。',
          '她问我认不认识潮音街 44 号的林老师，说刚在论坛「夜班奇谈」看见那栋楼半夜墙里响潮水声的帖子，急着赶回网吧给林老师回帖呢。',
        ],
      },
      {
        floorNo: 2,
        id: 'f-40419-2',
        authorId: 'user-laowu',
        createdAt: '2004-11-14 02:28',
        ip: '218.74.48.203',
        paragraphs: [
          '那多半就是 40412 那贴的 3 楼了，刚看还在，转眼怎么变成「该楼层已屏蔽」了？大概提了防波堤禁区照片吧。',
        ],
      },
    ],
  },
  {
    id: 'POST#40408',
    board: 'livelihood',
    title: '家里座机半夜响一声就挂，来电显示 0590-4040317 是哪个单位？',
    authorId: 'user-oldchen',
    views: 539,
    lastReplyAt: '2004-11-14 02:19',
    lastReplier: '小周值班中',
    floors: [
      {
        floorNo: 1,
        id: 'f-40408-1',
        authorId: 'user-oldchen',
        createdAt: '2004-11-13 23:45',
        ip: '218.74.44.91',
        paragraphs: [
          '最近这三天只要过了半夜两点，我铺子里的固定电话准会叮铃响半声，屏幕亮起来清清楚楚写着 0590-4040317，抓起来全是滋啦滋啦的风水声，还夹着谁在背什么房间号。',
          '我拨 114 查号台问过了，人家说白汐市 404 局向早在九六年老水库合闸那会儿就注销成空号了，根本没有 0590-4040317 这部机子。',
        ],
        audioClip: {
          file: 'voice-call-0590.mp3',
          label: '0590-4040317 半夜来电录音留样（WAV 转录）',
          duration: '00:27',
        },
      },
      {
        floorNo: 2,
        id: 'f-40408-2',
        authorId: 'user-xiaozhou',
        createdAt: '2004-11-14 02:19',
        ip: '218.74.44.63',
        paragraphs: [
          '陈叔你别紧张，今晚机房总配线架也不对劲，老号码段一直有低频串音。我已经发帖问老杨头了，真不是骚扰电话。',
        ],
      },
    ],
  },
  {
    id: 'POST#40425',
    board: 'nighttalk',
    title: '电信局值夜班的进来一下，凌晨总机串线老听见水底下有人说话',
    authorId: 'user-xiaozhou',
    hasCacheRecovery: true,
    views: 371,
    lastReplyAt: '2004-11-14 03:18',
    lastReplier: '0590机房老杨',
    floors: [
      {
        floorNo: 1,
        id: 'f-40425-1',
        authorId: 'user-xiaozhou',
        createdAt: '2004-11-14 02:33',
        ip: '218.74.44.63',
        paragraphs: [
          '今晚在白汐分局交换机房值后半夜，三号机架的故障灯一直在慢闪。拿监听耳机搭上去听，明明全是早已拆线的旧水库沿线局号，里面居然有稳定的载波声。',
          '最离谱的是每隔十几秒就能听见一个男声，一字不差地照着念帖子里的原话，像是把「潮音街 44 号」那栋楼里的网线和水管接在了一起。',
        ],
      },
      {
        floorNo: 2,
        id: 'f-40425-2',
        authorId: 'user-duty0590',
        createdAt: '2004-11-14 02:51',
        ip: '218.74.44.5',
        paragraphs: [
          '小周你用频谱仪扫一下载波中心频点是不是压在 40.4317 MHz 上？如果是那个数，别往上报故障单了，直接把那路告警的测试号码贴上来看一眼是不是以前水库底下的旧线号。',
        ],
      },
      {
        floorNo: 3,
        id: 'f-40425-3',
        authorId: 'user-duty0590',
        createdAt: '2004-11-14 03:18',
        ip: '218.74.44.5',
        isAnomaly: true,
        paragraphs: [
          '【机房日志自动转存缓存】刚核完日志，那条线在公网上已经对应到不存在的局向号码 0590-4040317。更怪的是波形里还夹着一串不该出现在 2004 年的房间编号「B3-0412」，以及老林714的宽带账号正在草稿箱执行写入的脉冲……',
          '三点十七分整的时候，潮音街 44 号这一整段猫线同时丢了载波。但如果谁能用「老林714」那块停住的机械表时间登进他站内信，应该还能赶在缓存清空前看见他没来得及发出去的东西。',
        ],
        audioClip: {
          file: 'voice-call-0590.mp3',
          label: '白汐电信三号机架载波截获音频',
          duration: '00:27',
        },
        deletedRecovery: {
          cacheId: 'floor-40425-3',
          hint: '该条记录因 03:18 链路中断转入离线缓存，凭关联词条可尝试调出。',
          placeholder: '检索词',
          acceptedKeywords: ['0590-4040317', '4040317', '40.4317', '40.4317mhz', 'b3-0412'],
          errorHint: '未命中对应缓存索引。',
        },
      },
    ],
  },
  {
    id: 'POST#40399',
    board: 'archive',
    title: '关于近期数据库夜间出现奇怪访问来源记录的技术说明',
    authorId: 'user-ahai',
    views: 294,
    lastReplyAt: '2004-11-13 22:15',
    lastReplier: '站长阿海',
    floors: [
      {
        floorNo: 1,
        id: 'f-40399-1',
        authorId: 'user-ahai',
        createdAt: '2004-11-13 22:15',
        ip: '218.74.44.2',
        paragraphs: [
          '有几位细心的老会员反映最近论坛夜里偶尔访问变慢。我今晚查了服务器 Nginx 前置日志，发现半夜总是有一个不认识的抓取程序反复拉取 `POST#40412` 附近这几个帖子的静态副本。',
          '它的标识写着 `GreyTideCrawler/0.4`，最离奇的是数据包头自带的系统时钟签章写的是 `2026-11-14`。多半是谁写错本机时间的采集器，我已经加上限流，明天再接着查。',
        ],
      },
    ],
  },
  {
    id: 'POST#40401',
    board: 'archive',
    title: '【使用说明】如何取回旧版站内短消息与未发送草稿箱',
    authorId: 'user-ahai',
    views: 608,
    lastReplyAt: '2004-11-12 16:04',
    lastReplier: '站长阿海',
    floors: [
      {
        floorNo: 1,
        id: 'f-40401-1',
        authorId: 'user-ahai',
        createdAt: '2004-11-12 16:04',
        ip: '218.74.44.2',
        paragraphs: [
          '应广大网友要求，社区昨晚升级了站内信模块：即使遇到机房临时割接或主帖被版主屏蔽，您的私人收件箱与「未发送草稿箱」依然保留在离线缓存区。',
          '点击顶部导航栏「站内信」，输入发帖【用户名】及您在个人资料里设置好的【四位数字密保】即可进入收件箱。忘了密保的会员，点击自己或他人用户名打开【会员档案卡片】即可查看密保提示语。',
        ],
      },
    ],
  },
];

export const LAOLIN_INBOX: PrivateMessage[] = [
  {
    id: 'pm-ahai-crawler',
    fromName: '站长阿海',
    fromUid: 'UID 0001',
    sentAt: '2004-11-13 22:40',
    subject: '老林，我把 218.74.44.14 的异常记录单独截给你了',
    paragraphs: [
      '林老师：今天整理日志的时候发现一件很邪门的事。你家那条宽带 IP `218.74.44.14` 这几天不仅正常上论坛，凌晨居然还有一个不带 Cookie 的陌生幽灵会话一直挂在同一条线上。',
      '还有那个叫 `GreyTideCrawler/0.4` 的东西——它只爬取跟「潮音街 44 号」「03:17」有关的页面。你明天要是有空，去我置顶帖那边留言一声，确认账号没被盗用。',
    ],
  },
  {
    id: 'pm-shenwei-archive',
    fromName: '沈微_SW1114',
    fromUid: 'UID 0688',
    sentAt: '2004-11-14 02:44',
    subject: '潮音街 44 号与 1996 年《沉水七房》的对照记录（别外传）',
    paragraphs: [
      '林老师，刚才在 #40412 的回帖刚发出几分钟就被港务那边打招呼屏蔽了，幸好小陈 4 楼还截到了半句引用。',
      '我在报社资料室翻老胶片的时候核出了一件事：今天你家墙里响水声的「潮音街 44 号」，当年修路重新编门牌之前，旧址正好压在一九九六年蓄水淹没前那卷《BX-1996-07 · 沉水七房》拆迁红线图正上方。而且登记薄里你那一脉旁支……写的是「未随迁」。',
      '如果三点十七分门口或者窗外传来敲玻璃的声音，记住那是镜面错位。千万别回应，也不要在帖子里确认任何来自水底的访客。',
    ],
  },
  {
    id: 'pm-self-0317',
    fromName: '老林714（同一 IP 缓存写入）',
    fromUid: 'UID 0412',
    sentAt: '2004-11-14 03:17:04',
    subject: '别给门开锁',
    paragraphs: [
      '我刚在客厅转身看见防盗门锁舌自己在转动，但我钥匙明明放在书桌上。',
      '窗口照出来的果然不是巷子，是一盏离我很近的黄色雾灯，旁边好像还站着一个跟我长得很像、戴着银色机械表的人。',
      '我在草稿箱写好了最后几句话。如果天亮以后还有人从别的网页打开这面镜子，请你替我决定要不要把这段草稿发进 #40412。',
    ],
  },
];

export const LAOLIN_DRAFT = {
  id: 'DRAFT-0317',
  targetThreadId: 'POST#40412',
  title: '给天亮后还能打开这个帖子的人',
  savedAt: '2004-11-14 03:17:04',
  paragraphs: [
    '写到这里的时候表针彻底停住了，墙里面的水声也停在了三点十七分零四秒。刚才 5 楼那个 `访客_0412` 并不是别人，它用的就是我这台电脑的 IP，只是它站在玻璃对面。',
    '如果你是在很久以后才看到这篇草稿——也许你们那个时代已经建起了收集所有断网旧网页的档案库。请记住一件事：不要在凌晨三点十七分去对齐两边的地址。',
    '因为海雾里的灯塔照不见港外的大海，它只负责把我们这些背对大海的人照回门里。',
  ],
};
