export interface KeeperLogEntry {
  id: string;
  code: string;
  title: string;
  timestamp: string;
  author: string;
  minStage: 0 | 1 | 2 | 3;
  isPhantom?: boolean;
  evidencePhotoId?: string;
  paragraphs: string[];
}

export const LOG04_VOICE_TRANSCRIPT =
  '「我把光猫网线拔了，可路由器灯还在按固定频率闪。十二楼，窗外在下雨。刚才玻璃外面，有人敲了三下……如果你看到这里，别轻易把四条路由全部接通。」';

export const KEEPER_LOGS: KeeperLogEntry[] = [
  {
    id: 'log-01',
    code: 'LOG-01',
    title: '异常 IP 段 218.74.44.x 抓取记录',
    timestamp: '2026-10-29 23:41:18',
    author: 'L.Chen（陆沉）',
    minStage: 0,
    paragraphs: [
      '建这个小站本来只是为了自用，专门抢救一些国内早期已经注销、连 Wayback Machine 都没留底的小城旧网页。前天晚上写完 0.4 版爬虫，顺手扫了一遍废弃的 218.74.44.x 滨海电信老号段。',
      '奇怪的是，系统捞回来好几个指向“白汐市”的网页。查了民政部区划和旧邮编，根本没有区号 0590、邮编 404712 的白汐市——可这些网页的 HTML 写法、图片 EXIF 和官僚通知口吻真实得可怕，绝不可能是谁闲着无聊伪造的。',
    ],
  },
  {
    id: 'log-02',
    code: 'LOG-02',
    title: '同一个网址，两个互相打架的历史',
    timestamp: '2026-11-05 01:12:40',
    author: 'L.Chen（陆沉）',
    minStage: 0,
    paragraphs: [
      '今晚比对 SNAP-001 和 SNAP-003 的时候背脊发凉。同一个地址“潮音街 44 号”，在 2004 年的港务局和晚报快照里是一片普通海雾老城区；可几分钟后爬虫抓回来的 2019 年异常回源报文里，那里居然是一整座叫“第七潮汐观测站”的地下三层静音隔离设施。',
      '我加了个【版本对比】和【源码报文】视图。如果你也在看这个站，别只扫一眼正文，一定要切进版本对比和 HTTP 源码报文里查——线索全藏在冲突的地方。',
    ],
  },
  {
    id: 'log-03',
    code: 'LOG-03',
    title: '重复出现的人名：林砚、沈微与 03:17',
    timestamp: '2026-11-11 02:55:09',
    author: 'L.Chen（陆沉）',
    minStage: 0,
    paragraphs: [
      '我把目前抓到的所有死链按域名分成了四个互相矛盾的分支（α / β / γ / δ）。它们分别属于 2004 市民论坛、2019 异常监控设施、1996 水库淹没区地方志、还有一个 2009 年停服却还在回消息的幽灵博客。',
      '最诡异的是，不管哪个分支，里面都反复出现“林砚（0412）”、“沈微（SW-1114）”，以及精确到分钟的“11 月 14 日 03:17”。我怀疑这些网站不是来自同一条历史线，而是在某个零点夜折裂出去的平行残片。',
    ],
  },
  {
    id: 'log-04',
    code: 'LOG-04',
    title: '紧急：断网后仍有回包，不要补全路由',
    timestamp: '2026-11-14 03:17:04',
    author: 'L.Chen（陆沉）',
    minStage: 0,
    evidencePhotoId: 'photo-desk-lchen',
    paragraphs: [
      '我拔掉了光猫的网线，但路由器指示灯还在按固定频率闪烁。goodnight.baixi.me 的 404 页面刚才自己刷新了一条工单，问我为什么桌面那块旧表停在 3 点 17 分——可我根本不记得自己什么时候买过那块表。',
      '窗外在下雨，我在十二楼，玻璃外面刚才传来了敲击声。我已经用手机拍了张桌面照片自动传进证物盘（见下方附件），并把 robots.txt 锁死。如果明天之后这里没有新日志，请别轻易把四条路由全部接通——',
    ],
  },
  {
    id: 'log-05-phantom',
    code: 'LOG-05 [异常修订]',
    title: '不必担心，请继续把剩下的路由对齐',
    timestamp: '最近修订：3 分钟前',
    author: 'L.Chen ?',
    minStage: 1,
    isPhantom: true,
    paragraphs: [
      '上一篇日志只是我熬夜过度产生的错觉。白汐市其实很安静，海水已经退下去了。',
      '我看到你刚才已经接通了一部分路由。继续吧，把四个网段的域名和校验词全部补全到路由表里，只要同步率达到 100%，你就能看到完整的潮音街 44 号。别去看沈微藏在注释里的东西，那些已经过期了。',
    ],
  },
  {
    id: 'log-00-truth',
    code: 'LOG-00 [底层审计曝光]',
    title: 'ARCHIVE_UNIT_00 归档确认回执',
    timestamp: '????-11-14 03:17:00',
    author: 'SYSTEM / GREY-TIDE',
    minStage: 3,
    isPhantom: true,
    paragraphs: [
      '审计核验通过：编号 ARCHIVE_UNIT_00（陆沉）已于零点事件发生当日完成镜像入库。其 2026 年的 4 篇日志系归档终端自动重播的“引导样本”，用于筛选能够同时打开多个平行网段的外部观测者。',
      '当前活跃观测者（你的浏览器会话）同步率已突破临界阈值。你与白汐市之间的路由表仅差最后一步确认。',
    ],
  },
];

export const ROGUE_INTERCEPTS: Array<{ minStage: 1 | 2 | 3; source: string; text: string }> = [
  {
    minStage: 1,
    source: '218.74.44.14 [分支α]',
    text: '老林714 正在输入……（草稿未发送：窗外的雾里有灯塔的光，但我家背对大海。）',
  },
  {
    minStage: 2,
    source: 'B3-0412 [分支β]',
    text: '静音舱遥测渗漏：门缝潮位 +1.8cm，水下听音器捕获到与你当前键盘敲击同频的回响。',
  },
  {
    minStage: 2,
    source: 'BX-1996-07 [分支γ]',
    text: '地方志自动校对提示：《招潮志》第七房空白栏已尝试写入访客终端时间。',
  },
  {
    minStage: 3,
    source: 'goodnight.baixi.me [分支δ]',
    text: '404 自动客服：你好，观测者。我把你刚才停在陆沉桌面照片上的视线也存进快照了。',
  },
];
