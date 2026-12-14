import type { HardAnchor, ResonanceSlotId, ResonanceSlotSpec } from './types.ts';

export const HARD_ANCHORS: HardAnchor[] = [
  {
    id: 'anchor-time-0317',
    label: '零点折光时刻',
    value: '11-14 03:17',
    category: 'time',
    appearsIn: ['hub', 'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta'],
    notes: '所有平行分支记录异常同步爆发的精确时间点，也是林砚机械表停止的时刻。',
  },
  {
    id: 'anchor-loc-44',
    label: '地理原点',
    value: '潮音街 44 号 / 七号防波堤',
    category: 'location',
    appearsIn: ['hub', 'alpha', 'beta', 'gamma', 'delta'],
    notes: 'α 线为海雾堤防与旧楼，β 线为地下静音设施入口，γ 线为沉水祠堂旧址，δ 线为死链坐标。',
  },
  {
    id: 'anchor-phone',
    label: '跨界总机 / 错误码',
    value: '0590-4040317',
    category: 'phone',
    appearsIn: ['hub', 'alpha', 'beta', 'gamma', 'delta'],
    notes: '同时作为旧区报修号、观测站内线、地方志旧机与幽灵站报错代码出现。',
  },
  {
    id: 'anchor-freq',
    label: '潮汐异常谐振频段',
    value: '40.4317 MHz',
    category: 'frequency',
    appearsIn: ['hub', 'alpha', 'beta', 'epsilon'],
    notes: '在旧论坛被描述为墙内杂音，在观测站为水下谐振频段，在有线电视为午夜幽灵频道。',
  },
  {
    id: 'anchor-lin-id',
    label: '林砚锚点尾号',
    value: '0412',
    category: 'person-id',
    appearsIn: ['hub', 'alpha', 'beta', 'gamma', 'delta'],
    notes: '对应 B3-0412、SUBJ-0412、POST#40412、TICKET#0412。',
  },
  {
    id: 'anchor-shen-id',
    label: '沈微工号标识',
    value: 'SW-1114',
    category: 'person-id',
    appearsIn: ['hub', 'alpha', 'beta', 'gamma', 'delta'],
    notes: '沈微在多个分支里留下加密取证标记的统一署名。',
  },
  {
    id: 'anchor-gamma-file',
    label: '沉水村迁建卷宗号',
    value: 'BX-1996-07',
    category: 'code',
    appearsIn: ['hub', 'gamma'],
    notes: '指向 1996 年蓄水淹没前被人为抹去的“沉水第七房”。',
  },
  {
    id: 'anchor-lighthouse-cmd',
    label: '隐藏真结局断链指令',
    value: 'LIGHTHOUSE-0317',
    category: 'code',
    appearsIn: ['hub', 'alpha', 'beta', 'gamma', 'delta'],
    notes: '由沈微分散埋藏于总站四份分支解锁残片中的最终保全口令。',
  },
];

/**
 * Optional Cross-World Bonus Echoes (purely optional Easter eggs for players
 * who explore multiple standalone sub-ARGs — never required to complete any site!).
 */
export const RESONANCE_SLOTS: Record<ResonanceSlotId, ResonanceSlotSpec> = {
  'SLOT-ALPHA': {
    slotId: 'SLOT-ALPHA',
    branchId: 'alpha',
    shortCode: 'A1',
    eventId: 'ALPHA_DRAFT_RECOVERED',
    title: '分支 α 回响 · 2004 停网草稿箱',
    diegeticSource: '《白汐热线 2004》隐藏结局回执',
    bonusLore:
      '【跨世界观彩蛋 · α】老林714 在草稿箱末尾多写了一句从未发出过的话：“如果未来有人做了一个收集旧网页的库，告诉他别在半夜三点十七分刷新。”',
  },
  'SLOT-BETA': {
    slotId: 'SLOT-BETA',
    branchId: 'beta',
    shortCode: 'B2',
    eventId: 'BETA_SPECTRUM_DECODED',
    title: '分支 β 回响 · 40.4317MHz 静音舱频谱',
    diegeticSource: '《第七潮汐观测站》夜班破译回执',
    bonusLore:
      '【跨世界观彩蛋 · β】工程师 SW-1114 的音频转译附注：B3-0412 门缝渗出的海水经化验与 1996 年白汐水库库底淤泥成分一致，而非外海海水。',
  },
  'SLOT-GAMMA': {
    slotId: 'SLOT-GAMMA',
    branchId: 'gamma',
    shortCode: 'G3',
    eventId: 'GAMMA_LINEAGE_RESTORED',
    title: '分支 γ 回响 · 沉水七房补录印记',
    diegeticSource: '《白汐地方志宗谱库》隐藏卷宗回执',
    bonusLore:
      '【跨世界观彩蛋 · γ】宗谱夹页手抄小字：沉水七房并非绝嗣，而是守灯塔的旁支；凡记下七房名讳者，其姓名会被自动录入另一处白汐的户籍簿。',
  },
  'SLOT-DELTA': {
    slotId: 'SLOT-DELTA',
    branchId: 'delta',
    shortCode: 'D4',
    eventId: 'DELTA_GHOST_TRACE_EXTRACTED',
    title: '分支 δ 回响 · 404 工单底稿',
    diegeticSource: '《晚安白汐 404》隐藏对话回执',
    bonusLore:
      '【跨世界观彩蛋 · δ】工单系统底层日志：陆沉离开前把总站源码镜像了一份到公共网段，以便每个误入白汐分支的人最终都能找到彼此世界观的拼图。',
  },
  'SLOT-EPSILON': {
    slotId: 'SLOT-EPSILON',
    branchId: 'epsilon',
    shortCode: 'E5',
    eventId: 'EPSILON_CARRIER_SILENCED',
    title: '分支 ε 回响 · 1999 午夜有线插播',
    diegeticSource: '《白汐有线电视 1999》反相静默回执',
    bonusLore:
      '【跨世界观彩蛋 · ε】广电六层播控日志附页：1999-11-14 凌晨的 40.4317 MHz 倒灌载波中，隐约叠加了五年后白汐热线拨号猫的握手声。',
  },
  'SLOT-ZETA': {
    slotId: 'SLOT-ZETA',
    branchId: 'zeta',
    shortCode: 'Z6',
    eventId: 'ZETA_ESTATE_SEALED',
    title: '分支 ζ 回响 · 2014 法拍遗物退件单',
    diegeticSource: '《潮港法拍遗物网 2014》海事铅封回执',
    bonusLore:
      '【跨世界观彩蛋 · ζ】海事封存库入库备注：退回的四件遗物称重比 1996 年登记时多出 44 克——打开表背发现里面夹着一张被海水泡软的潮音街旧纸条。',
  },
};

export const RESONANCE_SLOT_LIST: ResonanceSlotSpec[] = Object.values(RESONANCE_SLOTS);
