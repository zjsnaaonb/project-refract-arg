export type RelicArtId = 'watch' | 'ferry-key' | 'cassette' | 'camera';

export interface BuyerReview {
  id: string;
  buyer: string;
  date: string;
  verdict: '已退货' | '追评异常' | '咨询留言';
  content: string;
  sellerReply?: string;
}

export interface AuctionLot {
  id: string;
  lotCode: string;
  artId: RelicArtId;
  title: string;
  priceYuan: number;
  originTag: string;
  condition: string;
  returnCount: number;
  sellerName: string;
  sellerLocation: string;
  warehouseBin: string;
  specs: Array<{ label: string; value: string }>;
  description: string[];
  reviews: BuyerReview[];
  hasAudioPreview?: boolean;
}

export interface WaybillEvent {
  timestamp: string;
  location: string;
  detail: string;
  anomaly?: boolean;
}

export const AUCTION_LOTS: AuctionLot[] = [
  {
    id: 'lot-watch',
    lotCode: 'CG-0412',
    artId: 'watch',
    title: '八十年代海鸥银壳机械男表（指针停在 03:17 · 表底刻潮音44）',
    priceYuan: 140,
    originTag: '港口无主寄存柜法拍',
    condition: '七成新 · 机芯停摆（已退货 3 次）',
    returnCount: 3,
    sellerName: '潮港老仓库直拍店',
    sellerLocation: '白汐老港 · 望潮路仓库',
    warehouseBin: '无主仓 B3-0412 号箱',
    specs: [
      { label: '拍品编号', value: 'CG-0412' },
      { label: '表底刻字', value: '0412 / 潮音街 44' },
      { label: '停走时间', value: '03:17:00（洗油后仍卡死于此）' },
      { label: '随箱运单', value: 'CG0590404317（异常退件单）' },
    ],
    description: [
      '从白汐港客运站 2004 年遗留寄存柜清出，连同旧皮表带一并起拍。成色实拍，表镜右上角有轻微海盐结晶划痕。',
      '特别说明：前三位买家均以“夜间异响”为由七天无理由退货，本店请老表匠拆开看过，摆轮和发条完全正常，只是每到凌晨三点十七分必停。介意者请勿拍下，谢绝中差评。',
    ],
    reviews: [
      {
        id: 'r-w1',
        buyer: 'a***7（上海）',
        date: '2014-08-19',
        verdict: '已退货',
        content:
          '收到当晚放在床头柜上，半夜三点十七分表没响，但我家卧室承重墙里传出哗哗的退潮声，楼上楼下根本没开水龙头！吓得天亮就按箱内旧运单号 CG0590404317 顺手查了下物流，这表怎么是从已经拆迁的地方发出来的？',
        sellerReply: '亲，退货款已退。运单号 CG0590404317 是港口移交时夹在盒底的旧底单，我们也不知道怎么还在系统里跳。',
      },
      {
        id: 'r-w2',
        buyer: '修表老周（宁波）',
        date: '2014-10-02',
        verdict: '已退货',
        content:
          '冲着老海鸥机芯拍的，洗完油走得挺准，可凌晨 03:17 准点卡死，而且表壳摸着冰凉还带股水库淤泥腥气。劝卖家直接退回海事部门封存，别再往外流转了。',
      },
    ],
  },
  {
    id: 'lot-ferry',
    lotCode: 'CG-1996',
    artId: 'ferry-key',
    title: '1996 年白汐港务客渡旧月票（潮音—七号堤防）附黄铜灯塔钥匙',
    priceYuan: 65,
    originTag: '港口库区清仓遗物',
    condition: '旧纸泛黄 · 含水渍印记',
    returnCount: 1,
    sellerName: '潮港老仓库直拍店',
    sellerLocation: '白汐老港 · 望潮路仓库',
    warehouseBin: '无主仓 BX-1996-07 夹袋',
    specs: [
      { label: '拍品编号', value: 'CG-1996' },
      { label: '票面航线', value: '潮音码头 — 七号防波堤老灯塔' },
      { label: '发行日期', value: '1996 年 11 月（持票人：林）' },
      { label: '附带物品', value: '七号灯塔门锁旧铜钥匙一把' },
    ],
    description: [
      '老收藏夹袋整套出售：包含一张 1996 年 11 月份白汐港务局客渡月票及一枚刻着「七房守灯」字样的沉重黄铜钥匙。',
      '塑料封套内侧总是有擦不干的细密水珠，但拆开擦干后半小时又会出现，疑似海边高湿天气导致。适合地方交通史藏家。',
    ],
    reviews: [
      {
        id: 'r-f1',
        buyer: '文史收藏客（杭州）',
        date: '2014-09-14',
        verdict: '追评异常',
        content:
          '我查过白汐地方志，1996 年 11 月 14 日上游沉水村蓄水搬迁，七号防波堤当时根本没开客渡专线。而且月票背面用蓝黑钢笔写着一行很小的字：“SW-1114，发现这批东西请务必查快递轨迹并找封条码”。',
      },
    ],
  },
  {
    id: 'lot-cassette',
    lotCode: 'CG-2004',
    artId: 'cassette',
    title: 'TDK D-60 空白录音磁带（贴纸手写：2004.11.14 晚报备份 / SW-1114）',
    priceYuan: 38,
    originTag: '老城旧书摊整箱收货',
    condition: '盒壳微裂 · 磁带可播放',
    returnCount: 2,
    sellerName: '潮港老仓库直拍店',
    sellerLocation: '白汐老港 · 望潮路仓库',
    warehouseBin: '无主仓 B3-0412 号箱',
    hasAudioPreview: true,
    specs: [
      { label: '拍品编号', value: 'CG-2004' },
      { label: '磁带型号', value: 'TDK Dynamic 60min (Type I)' },
      { label: '手写标签', value: '2004-11-14 晚报备份 / SW-1114' },
      { label: '试听状态', value: '已转录前段音频（可在线试听）' },
    ],
    description: [
      '收老书时从潮音街废品站旧铁盒里翻出的 TDK 六十分钟磁带，原以为是空白带，用收录机试了一下发现 A 面开头录了一段急促的叮嘱，后面全是长达五十分钟的海浪与低频蜂鸣声。',
      '本店已将开头人声转录为 MP3 附在下方供拍前试听，内容仅供参考。',
    ],
    reviews: [
      {
        id: 'r-c1',
        buyer: '磁带机发烧友（苏州）',
        date: '2014-10-28',
        verdict: '已退货',
        content:
          '磁带里那个女声念的数字我拿频谱仪扫了一下，底噪稳稳卡在 40.4317 附近，最邪门的是她提到了白汐仓储封存码，让我别买赶紧封箱。退了退了，运费我自己出。',
      },
    ],
  },
  {
    id: 'lot-camera',
    lotCode: 'CG-2009',
    artId: 'camera',
    title: '故障尼康 FM2 胶片单反机身（后盖卡死 · 内含半卷未冲黑白胶片）',
    priceYuan: 280,
    originTag: '退件滞留包裹法拍',
    condition: '故障当配件出 · 不可退换',
    returnCount: 2,
    sellerName: '潮港老仓库直拍店',
    sellerLocation: '白汐老港 · 望潮路仓库',
    warehouseBin: '退件异常柜 #0317',
    specs: [
      { label: '拍品编号', value: 'CG-2009' },
      { label: '卷片计数', value: '停留在第 14 张' },
      { label: '原寄件栏', value: 'goodnight.baixi.me / 0590-4040317' },
      { label: '异常退件备注', value: '收件人潮音街 44 号凌晨 03:17 签收后原件退回' },
    ],
    description: [
      '2009 年末寄往白汐市潮音街 44 号的一件无主退回包裹，快递公司在仓库压了五年按无主滞留件交由本店法拍。',
      '后盖卡槽微微裂开，隐约可见底片上拍着雾夜里的防波堤灯塔轮廓。寄件单联系电话填写为 0590-4040317（空号）。',
    ],
    reviews: [
      {
        id: 'r-k1',
        buyer: '胶片玩家阿铭（厦门）',
        date: '2014-11-05',
        verdict: '咨询留言',
        content:
          '老板，我看包裹签收照片上，那个收件地址在卫星地图里是一片空地，凌晨三点十七分是谁签的「林砚」两个字啊？',
        sellerReply: '亲，这件是总仓配发的法拍货，具体物流您可以点顶部「快递单号追踪」查 CG0590404317 自己看。',
      },
    ],
  },
];

export const WAYBILL_NUMBER = 'CG0590404317';

export const WAYBILL_TIMELINE: WaybillEvent[] = [
  {
    timestamp: '1996-11-14 03:17',
    location: '望潮县沉水村渡口代收点',
    detail: '【异常早年揽收记录】系统归档导入：发件方「沉水七房守灯处」，内件含机械表与黄铜钥匙。',
    anomaly: true,
  },
  {
    timestamp: '2004-11-14 03:17',
    location: '白汐市潮音街 44 号 · 临港中学门卫室',
    detail: '派送失败：整条街起平流浓雾，门卫室电话 0590-4040317 持续忙音，包裹暂存港务局寄存柜 B3-0412。',
  },
  {
    timestamp: '2009-11-14 03:17',
    location: '白汐老港邮局退件分拣中心',
    detail: '发件人沈微（SW-1114）提交拦截申请：“此箱遗物带有 03:17 折光回声，请勿流入二手市场，凭封条核销码 SEAL-44-0317 退回老灯塔海事封存库。”',
    anomaly: true,
  },
  {
    timestamp: '2014-11-13 21:40',
    location: '潮港旧货与法拍遗物中心仓',
    detail: '超时未认领，自动转入线上法拍上架清单（拍品 CG-0412 / 1996 / 2004 / 2009）。',
  },
  {
    timestamp: '2014-11-14 03:17',
    location: '白汐市潮音街 44 号（无建筑坐标）',
    detail: '【正在异常派送】终端自动回传电子签收单——签收人手写签名：「林砚」。备注：若未及时铅封退库，将于今晚 03:17 自动转寄给当前浏览本页的买家。',
    anomaly: true,
  },
];

export const CASSETTE_VOICE_TRANSCRIPT =
  '“……咔哒……这里是沈微，工号 SW-1114。如果你在二手网站或者旧货仓库听见这盘 TDK 磁带，说明装在 B3-0412 号箱里的遗物还是流出来了。千万别拍下它们，也别以为举报下架就能清掉——那块停在三点十七分的表会沿着物流单自己找新买家。去查运单号 CG0590404317，把仓库封条核销码 SEAL-44-0317 提交到托管封存处，原箱退回老灯塔库房……”';
