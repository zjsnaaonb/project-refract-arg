import type { CableChannelId } from '../state/epsilonState.ts';

export interface CableChannelSpec {
  id: CableChannelId;
  presetNo: string;
  name: string;
  freqLabel: string;
  scheduleNote: string;
  programGuide: Array<{ time: string; title: string; status: string }>;
  marquee: string;
}

export interface TeletextPage {
  code: string;
  title: string;
  updatedAt: string;
  category: string;
  lines: string[];
  highlight?: string;
}

export const TARGET_GHOST_FREQ = 40.4317;

export const CABLE_CHANNELS: CableChannelSpec[] = [
  {
    id: 'CH01',
    presetNo: '01',
    name: '白汐有线一套',
    freqLabel: '49.7500 MHz (DS-1)',
    scheduleNote: '每日 00:30–06:00 播出标准彩条停播测试卡',
    programGuide: [
      { time: '22:00', title: '白汐新闻联播重播', status: '已播毕' },
      { time: '23:15', title: '海港影院：旧船厂往事', status: '已播毕' },
      { time: '00:30', title: '全网停播检验图 (PM5544)', status: '播出中' },
      { time: '03:17', title: '[未排期信号覆盖 · 异常回波]', status: '待核查' },
    ],
    marquee: '白汐有线电视一套：晚间节目已播映完毕，请检查天线接口。故障报修电话：0590-4040317。',
  },
  {
    id: 'CH04',
    presetNo: '04',
    name: '港务气象与潮汐',
    freqLabel: '77.2500 MHz (DS-4)',
    scheduleNote: '白汐港务局与气象台联合发布 24 小时图文轮播',
    programGuide: [
      { time: '全天', title: '东海近岸平流雾监测图', status: '红色预警' },
      { time: '02:00', title: '白汐港客渡停航通告', status: '播出中' },
      { time: '03:17', title: '七号防波堤异常低潮观测', status: '读数异常' },
    ],
    marquee: '气象台 1999-11-14 03:00 警报：临港老城区及潮音街一带能见度低于 15 米。更多停航图文请按遥控器查询图文页 P317。',
  },
  {
    id: 'CH07',
    presetNo: '07',
    name: '午夜点播热线',
    freqLabel: '175.2500 MHz (DS-7)',
    scheduleNote: '声讯电话自动点歌与文字滚动字幕频道',
    programGuide: [
      { time: '00:00', title: '今夜星光点播台', status: '自动值守' },
      { time: '03:14', title: '潮音街 44 号来电点播 (#0412)', status: '单曲循环' },
      { time: '03:17', title: '播控值班插播备忘 (#1114)', status: '置顶字幕' },
    ],
    marquee: '【点播 #0412 潮音街林先生】：“墙里的潮水声越来越大，手表停在 03:17，请不要应门。”  【播控备忘 #1114】：“请把手动微调旋至 40.4317 MHz，并在图文信息台调阅 P404。”',
  },
  {
    id: 'CH14',
    presetNo: '14',
    name: '应急广播测试',
    freqLabel: '479.2500 MHz (DS-14)',
    scheduleNote: '白汐市人防与广电局联合防汛防雾应急通道',
    programGuide: [
      { time: '常驻', title: '应急广播静默检验卡', status: '待命' },
      { time: '03:17', title: '防波堤雾夜戒严语音预案', status: '拦截异常' },
    ],
    marquee: '白汐市广电局应急频道：如遇凌晨异常同频串台，播控室须在图文页 P404 核对反相载波密令后执行静默覆写。',
  },
  {
    id: 'TUNER',
    presetNo: '00',
    name: '模拟微调波段',
    freqLabel: '38.0000–43.0000 MHz',
    scheduleNote: '非标 VHF 低端检修频段，需手动细调锁定异常载波',
    programGuide: [
      { time: '未知', title: '非标载波搜台监视', status: '手动调谐' },
      { time: '03:17', title: '七号防波堤老灯塔单色监控残影', status: '需锁频' },
    ],
    marquee: '工程检修波段：无正规广播牌照频点。请调节右侧微调频率滑块，追踪凌晨 03:17 泄漏载波。',
  },
];

export const TELETEXT_PAGES: Record<string, TeletextPage> = {
  '100': {
    code: '100',
    title: '白汐有线图文信息台 · 总目录 (1999-11-14)',
    updatedAt: '1999-11-14 03:17',
    category: '主索引',
    lines: [
      'P100  图文信息台首页索引与值班说明',
      'P108  白汐市水库水位与城区供水公告',
      'P317  11月14日凌晨广电发射塔异常串频简报',
      'P404  [播控技师留存] 40.4317 MHz 幽灵载波反相切断手册',
      '------------------------------------------------------',
      '客服与有线电视安装报修热线：0590-4040317',
      '地址：白汐市望潮路广电大楼六层播控中心',
    ],
  },
  '108': {
    code: '108',
    title: '市政便民 · 白汐水库与临港老城公告',
    updatedAt: '1999-11-13 18:00',
    category: '便民资讯',
    lines: [
      '1. 上游白汐水库当前蓄水位 43.8 米，原沉水村旧址库区严禁夜间垂钓。',
      '2. 临港中学通知：近期老城潮音街一带多浓雾，晚自习请家长按时接送。',
      '3. 白汐电信提醒：若深夜座机听筒出现海浪杂音，请挂机十分钟后再拨。',
    ],
  },
  '317': {
    code: '317',
    title: '发射塔异常播控简报 · 11·14 03:17 事件',
    updatedAt: '1999-11-14 03:17',
    category: '内部通报',
    lines: [
      '03:14  本台 CH-07 午夜点播热线接到潮音街 44 号自动重拨来电（编号 0412），机房录音仅录到潮水声与低声报时。',
      '03:16  主发射机突发 40.4317 MHz 强谐波倒灌，信号源并非来自本市微波站，而是从七号防波堤地下电缆井反向渗入。',
      '03:17  值班长尝试拉断发射机总闸，但机房监视器显像管在断电后仍靠余辉显示老灯塔画面，屏幕下沿出现非本台字库文本。',
    ],
    highlight: '技术注记：物理断电无法消除该频率驻波，请速查阅 P404 执行反相载波覆写。',
  },
  '404': {
    code: '404',
    title: '播控室保密备忘 · 幽灵载波反相静默步骤',
    updatedAt: '1999-11-14 03:17 (经办: SW-1114)',
    category: '播控操作',
    lines: [
      '我是夜班信号维护员沈微（SW-1114）。如果你已经在微调频道锁定了 40.4317 MHz 的防波堤黑白画面，说明那个无源信号正在借有线网同轴电缆寻找接收机。',
      '1. 绝不要点击播控台的「全城并网转播」，那会把 40.4317 MHz 同步推送到三万户居民的客厅。',
      '2. 也不要盲目「物理拉闸停播」——1999 年的老发射塔断电后，残余电磁回波会把播控终端反向锁死。',
      '3. 正确做法：在下方播控裁决栏输入反相静默密令 EBS-0317-OFF（或跨站通用保全口令 LIGHTHOUSE-0317），向全网注入 1kHz 标准彩条反相波，把 03:17 的画面压回雾里。',
    ],
    highlight: '反相静默覆写密令：EBS-0317-OFF',
  },
};

export const BROADCAST_VOICE_TRANSCRIPT =
  '“……滋啦……白汐市应急广播插播，现在时间一九九九年十一月十四日凌晨三点十七分。四十点四三一七兆赫非标载波已接入同轴干线。请潮音街四十四号附近居民立即关闭电视机，不要直视测试卡中心，不要回应敲门声……播控室如有人值守，请立即输入 EBS-0317-OFF 执行反相静默……”';
