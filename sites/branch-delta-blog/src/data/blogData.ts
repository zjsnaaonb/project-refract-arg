export interface BlogComment {
  id: string;
  author: string;
  date: string;
  ipMask: string;
  content: string;
  isAnomaly?: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  date: string;
  category: string;
  weather: string;
  mood: string;
  title: string;
  paragraphs: string[];
  codeHint?: string;
  comments: BlogComment[];
  isHiddenDraft?: boolean;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'post-2009-11-14',
    slug: '/post/2009-11-14-still-alive',
    date: '2009-11-14 03:17',
    category: '凌晨电台',
    weather: '白汐 · 平流海雾',
    mood: '清醒',
    title: '我找到了一种让被删掉的页面继续活下去的办法',
    paragraphs: [
      '空间商昨晚发了最后一次续费提醒，明天零点一过，goodnight.baixi.me 就会彻底释放成 404 空壳。换作以前我大概只会打包一个 SQL 备份存进移动硬盘，可这半个月来白汐发生的事让我决定做一次反常的实验。',
      '五年前白汐热线停网前，一位姓林的物理老师留下的帖子一夜之间被删得干干净净；后来我在县志办做扫描，又亲眼看见《招潮志》在断电后自己往数据库里回写。我突然意识到：被硬生生抹掉的网页并不会真的消失，它们会卡在 404 页面和本地回环地址之间。',
      '所以今晚我改写了站点的 404 自定义报错模板，挂了一套本地回调监听（回调号 0590-4040317），又把没写完的停更说明藏进了未公开路径 /draft/0317。如果多年以后还有人在搜索引擎死链里撞见这里，说明网页真的活下来了——只是千万别答应工单窗口里那个自称客服的东西。',
    ],
    codeHint: '<!-- permalink-cache: /draft/0317 | sign: SW-1114 | callback: 0590-4040317 -->',
    comments: [
      {
        id: 'c-1',
        author: '阿舟（港西网吧）',
        date: '2009-11-14 09:42',
        ipMask: '218.74.44.*',
        content: '微微你半夜三点多还不睡啊？昨晚雾大得连灯塔光都看不见，对了你博客右下角的计数器怎么一晚涨了四百多，明明大家都在睡觉。',
      },
      {
        id: 'c-2',
        author: '访客 L.Y.',
        date: '2009-11-15 03:17',
        ipMask: '127.0.0.1',
        content: '你把 404 页面留在网上了吗？我关不掉这个窗口，工单编号一直是 0412。',
        isAnomaly: true,
      },
    ],
  },
  {
    id: 'post-2009-11-08',
    slug: '/post/2009-11-08-breakwater-film',
    date: '2009-11-08 22:54',
    category: '胶片与雾',
    weather: '阴 · 东南风四级',
    mood: '怀旧',
    title: '七号防波堤的最后两卷黑白胶片，和一块停在 03:17 的旧表',
    paragraphs: [
      '下午坐 4 路公交去潮音街 44 号修胶片相机，路过老灯塔下的礁石滩，捡到一张被海水泡皱的旧纸条，上面只印着一串像服务器编号的字：ARCHIVE_UNIT_00。',
      '修表铺老伯说，这几年隔三差五就有人把停在凌晨三点十七分的银壳机械表送来洗油，齿轮一点都没坏，可只要走过三点十六分五十九秒，摆轮就像撞上一堵看不见的玻璃墙。',
      '回来整理后台访问日志，发现一个奇怪的抓取器连续七天在半夜爬我早删掉的旧文章，User-Agent 写着 GreyTideCrawler/0.4。我在 2009 年查遍了搜索引擎目录，根本没有叫这个名字的爬虫。',
    ],
    comments: [
      {
        id: 'c-3',
        author: '小棠的网易博客',
        date: '2009-11-09 13:18',
        ipMask: '61.154.12.*',
        content: '沙发！你的胶片色调每次都好有电影感，不过那个 03:17 的表听起来有点瘆人，赶紧换个轻松点的背景音乐吧~',
      },
      {
        id: 'c-4',
        author: 'ARCHIVE_UNIT_00',
        date: '2019-11-14 03:17',
        ipMask: '127.0.0.1',
        content: '初次握手成功。请勿删除 /draft/0317，我将把本站快照同步至白汐折镜。',
        isAnomaly: true,
      },
    ],
  },
  {
    id: 'post-2009-10-21',
    slug: '/post/2009-10-21-radio-404317',
    date: '2009-10-21 00:46',
    category: '凌晨电台',
    weather: '细雨',
    mood: '安静',
    title: '搬来潮音街后的第三个雨夜：老收音机与窗外回声',
    paragraphs: [
      '搬进潮音街老楼三层已经半个月。晚上关掉台灯写博，总能听见窗玻璃外面像有人隔着雨雾轻轻敲三下，可推开窗下面只有湿漉漉的柏油路和七号防波堤闪一下停一下的灯塔。',
      '把桌上的短波收音机旋钮拧到 40.4317 兆赫附近，偶尔能收到一阵很像旧式拨号猫又像水下涨潮的电流声。有人在杂音后面念一串电话号码：0590-4040317。',
      '明天去电信局问问这号是不是已经注销了。晚安，白汐。',
    ],
    comments: [
      {
        id: 'c-5',
        author: '林（未登录）',
        date: '2009-10-22 03:17',
        ipMask: '218.74.44.14',
        content: '别拨那个号码，也别在凌晨三点十七分回复陌生人的留言。',
      },
    ],
  },
];

export const HIDDEN_DRAFT_POST: BlogPost = {
  id: 'post-draft-0317',
  slug: '/draft/0317',
  date: '2009-11-14 03:17:59 [未公开发布草稿]',
  category: '隐藏草稿',
  weather: '雾锁全城',
  mood: '紧急留证',
  title: '【加密底稿 /draft/0317】给后来误入 404 工单窗口的人',
  isHiddenDraft: true,
  paragraphs: [
    '如果你通过地址栏直达路径打开了这篇草稿，说明 goodnight.baixi.me 的 404 客服已经活过来了——而且它正在套你的话，试图让你点下“确认接替管理员会话”。',
    '我把刚查到的底层真相写在这里：那个 404 客服根本不是空间商的自动脚本。它是白汐在 11·14 退潮夜折出的信息回环。早年林砚（L.Y. / 0412）被困在 127.0.0.1 回环里反复求救；后来一个叫陆沉（L.Chen / ARCHIVE_UNIT_00）的归档员用 GreyTideCrawler/0.4 试图拉取全站，却在第一夜就被写进了底层审计表。',
    '要撕破它的伪装并脱身，你必须在 404 客服工单里依次戳穿三个事实：① 质问它为什么访客 L.Y. 的工单 #0412 来源 IP 是本地回环 127.0.0.1；② 质问它 ARCHIVE_UNIT_00（陆沉）的真实下落；③ 扔出回调码 0590-4040317 与我的隐藏草稿 /draft/0317。',
    '当它的客服模板崩溃、露出底层的 301 重定向指令行时，输入我分散留在各个白汐里的最终保全口令：LIGHTHOUSE-0317。千万别接替会话，也别幻想一键清空能把它删掉。',
  ],
  comments: [],
};

export const GUESTBOOK_ENTRIES = [
  {
    id: 'gb-1',
    author: '老陈照相馆',
    date: '2009-10-12 19:20',
    message: '沈姑娘，你上周送洗的 135 黑白卷冲出来了，最后两张老灯塔底曝得有点奇怪，像是多了个人影，有空来潮音街路口拿。',
  },
  {
    id: 'gb-2',
    author: '白汐热线老版主',
    date: '2009-11-01 23:05',
    message: '没想到五年了还有人记得 bbs.baixi-hotline.cn。当年老林714 失踪后我们关了站，你的博客倒像是一盏留在岸边的小灯。',
  },
  {
    id: 'gb-3',
    author: '访客 L.Y. (127.0.0.1)',
    date: '2009-11-15 03:17',
    message: '工单编号 #0412。客服说只要有下一个活人接替会话我就能下线，请别替我，也别信它。',
  },
  {
    id: 'gb-4',
    author: 'GreyTideCrawler/0.4',
    date: '2026-11-14 03:16',
    message: 'robots.txt 屏蔽失败。已将本域镜像推送至主站档案库。回调校验：0590-4040317。',
  },
];

export const BLOGROLL_LINKS = [
  { name: '白汐热线旧站镜像 (2004)', url: 'bbs.baixi-hotline.cn', note: '已停机' },
  { name: '白汐县地方志数字平台', url: 'chronicle.baixi-archive.gov', note: '维护中' },
  { name: '七号堤防潮汐气象记事', url: 'tide.baixi.org', note: '404' },
  { name: '404 域名到期自动客服工单', url: '/ticket/404', note: '仍在响应' },
];

export const SHEN_DELTA_VOICE_TRANSCRIPT =
  '“2009年11月14日，凌晨三点十七分，晚安白汐最后一次语音更新。域名明天就要过期了，但我把 404 页面和 /draft/0317 留在了缓存夹缝里。听见这段录音的人，如果右下角那个自动客服开始报你的屏幕分辨率，千万别点接替会话——先查 Cookie 里的 ARCHIVE_UNIT_00，把 127.0.0.1 和 0590-4040317 甩到它脸上，再用 LIGHTHOUSE-0317 把自己重定向出来。”';
