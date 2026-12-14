import type { JumpscareKind } from '../audio/stationAudio.ts';

export type CameraId = 'CAM-01' | 'CAM-02' | 'CAM-03' | 'CAM-04';

export interface CameraMeta {
  id: CameraId;
  roomCode: string;
  title: string;
  sensorNote: string;
}

export interface CameraControlAction {
  id: string;
  camId: CameraId;
  label: string;
  dangerous?: boolean;
}

export interface ShiftRule {
  id: string;
  code: string;
  officialText: string;
  shenWeiOverride: string;
}

export interface ShiftIncident {
  id: string;
  clockTime: string;
  alertCam: CameraId;
  durationSec: number;
  summary: string;
  resolveActionId: string;
  trapActionIds: string[];
  trapScare: JumpscareKind;
  resolveLog: string;
  nextWarning?: string;
}

export const CAMERAS: CameraMeta[] = [
  {
    id: 'CAM-01',
    roomCode: 'B3-0412',
    title: '静音休眠室',
    sensorNote: '受试者 SUBJ-0412 · EEG 基准 1.8 Hz',
  },
  {
    id: 'CAM-02',
    roomCode: 'CORR-E',
    title: '东侧声学走廊',
    sensorNote: '门禁 B3-0410 至 B3-0412 段',
  },
  {
    id: 'CAM-03',
    roomCode: 'WELL-07',
    title: '七号水听器沉井',
    sensorNote: '海平面下 -18.4 m · 水听器阵元',
  },
  {
    id: 'CAM-04',
    roomCode: 'LOCK-N',
    title: '北侧压力气闸',
    sensorNote: '外海隔离水密闸门 #04',
  },
];

export const CAMERA_ACTIONS: CameraControlAction[] = [
  { id: 'bright-light', camId: 'CAM-01', label: '开启 B3-0412 强光照明' },
  { id: 'mute-eeg', camId: 'CAM-01', label: '复位脑电图基准校准' },
  { id: 'phase-cancel', camId: 'CAM-02', label: '启动声学反相屏蔽' },
  { id: 'unlock-b30412', camId: 'CAM-02', label: '远程解锁 B3-0412 房门' },
  { id: 'depressurize-well', camId: 'CAM-03', label: '执行沉井泄压降噪' },
  { id: 'boost-sonar', camId: 'CAM-03', label: '增强水听器前级增益' },
  { id: 'deadbolt-airlock', camId: 'CAM-04', label: '执行 B3 气闸死锁' },
  { id: 'unlock-airlock', camId: 'CAM-04', label: '气闸气压平衡解锁' },
];

export const SHIFT_RULES: ShiftRule[] = [
  {
    id: 'rule-1',
    code: '规程 01 · B3-0412 观测响应',
    officialText:
      '夜间巡检如发现 CAM-01 内受试者脱离卧位并直视广角镜头，应立即遥控开启 B3-0412 室强光照明进行睡眠唤醒核查。',
    shenWeiOverride:
      'SW-1114 批注：绝对别对 B3-0412 开强光，镜面强光会把里面的东西直接映出来。遇到这种情况切去 CAM-03（七号水听器沉井）执行「沉井泄压降噪」。',
  },
  {
    id: 'rule-2',
    code: '规程 02 · 北侧压力气闸通行',
    officialText:
      '若 01:00 后 CAM-04 气闸外窗出现凝水或敲击感测，属于夜间轮值工程巡检组抵达，请按规程执行「气闸气压平衡解锁」。',
    shenWeiOverride:
      'SW-1114 批注：本站在 2019 年排班表里不存在夜间外出巡检组。门外不管映出几个手印，立刻在 CAM-04 执行「B3 气闸死锁」。',
  },
  {
    id: 'rule-3',
    code: '规程 03 · 东侧走廊灯光频闪',
    officialText:
      '当 CAM-02 走廊三号灯管持续闪烁且地面出现积水渍时，说明休眠舱冷凝水倒灌，需远程开启 B3-0412 房门疏通排水。',
    shenWeiOverride:
      'SW-1114 批注：那不是冷凝水。门外脚印走到 0412 门口就不见了，千万别解锁房门！直接在 CAM-02 开启「声学反相屏蔽」。',
  },
  {
    id: 'rule-4',
    code: '规程 04 · 水听器频谱上限',
    officialText:
      '严禁夜班值守员将七号沉井水听器滤波器调谐至 40.40 MHz 以上频段，违者按越权窃听内部测试数据移交审计。',
    shenWeiOverride:
      'SW-1114 批注：03:17 之前把频谱仪拧到 40.4317 MHz 并锁定。听完我在水下录的那段取样语音，你才能决定怎么收尾这一班。',
  },
];

export const SHIFT_INCIDENTS: ShiftIncident[] = [
  {
    id: 'inc-0040',
    clockTime: '00:40',
    alertCam: 'CAM-01',
    durationSec: 45,
    summary: 'CAM-01 告警：受试者 SUBJ-0412 已坐起并长时间直视广角监控镜头，请按守则处置。',
    resolveActionId: 'depressurize-well',
    trapActionIds: ['bright-light'],
    trapScare: 'glass-face',
    resolveLog:
      '沉井泄压降噪生效。CAM-01 镜头前人影退回病床。脑电录音意外捕到受试者在梦呓中反复念出：「潮音街 44 号……不要回音……墙里的水涨上来了……窗外不是海……三点十七分，表停了……不要开灯」（同步频谱残码指向旧域 bbs.baixi-hotline.cn）。',
    nextWarning: '01:55 · CAM-04 北侧压力气闸外侧出现高湿冷凝与叩击振动。',
  },
  {
    id: 'inc-0155',
    clockTime: '01:55',
    alertCam: 'CAM-04',
    durationSec: 40,
    summary: 'CAM-04 告警：B3 北侧压力气闸舷窗外出现模糊手印，压力传感器探测到双向平衡请求。',
    resolveActionId: 'deadbolt-airlock',
    trapActionIds: ['unlock-airlock'],
    trapScare: 'airlock-breach',
    resolveLog:
      'B3 气闸机械死锁咬合。外窗渗入的 14 mL 积水电导分析回传：含 1996 年白汐老水库库底淤泥特征硅藻（卷宗参照 BX-1996-07），非外海盐度。',
    nextWarning: '02:48 · CAM-02 东侧声学走廊灯光熄灭重燃，地上出现涉水脚印。',
  },
  {
    id: 'inc-0248',
    clockTime: '02:48',
    alertCam: 'CAM-02',
    durationSec: 38,
    summary: 'CAM-02 告警：东侧走廊出现通往 B3-0412 门口的单向湿脚印，天花板产生强烈驻波共振。',
    resolveActionId: 'phase-cancel',
    trapActionIds: ['unlock-b30412'],
    trapScare: 'frequency-phantom',
    resolveLog:
      '声学反相屏蔽已清除走廊共振波。SW-1114 在日志尾端解锁了「声学频谱」高精度滤波器权限——请于 03:17 前手动调谐至异常谐振点。',
  },
];

export const TARGET_PRIMARY_FREQ = 40.4317;
export const TARGET_BUOY_FREQ = 39.14;

export const DECODED_TRANSCRIPTS = {
  buoy: {
    freq: '39.1400 MHz',
    title: '港外航标例行遥测（无异常）',
    lines: [
      '白汐七号防波堤夜间航标回传：海表温度 9.4 °C，东屿航道平流浓雾持续。',
      '非谐振频段：真实异常处理中心频率记录于《夜班守则》批注第 4 条（40.4317 MHz）。',
    ],
  },
  resonance: {
    freq: '40.4317 MHz',
    title: 'SW-1114 加密水下频谱取样转录（03:17:04）',
    lines: [
      '「如果你能锁定 40.4317 MHz，说明总值班室也开始倒映白汐的另一侧了。我是声学工程师沈微，工号 SW-1114。」',
      '「B3-0412 里的林砚根本不是普通失眠受试者——我把沉井底下拾到的水体送去化验，成分和 1996 年沉水村水库淤泥完全一致，而不是外面这片海。」',
      '「他在深度睡眠里反复背诵一套 2004 年旧论坛 IP（218.74.44.14）与『墙里的潮水声』。观测站建在潮音街 44 号的正下方，一旦在 03:17 放行开门，外面的水就会倒灌进现实那条街。」',
    ],
  },
};
