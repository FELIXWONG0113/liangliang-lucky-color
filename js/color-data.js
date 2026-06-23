/**
 * 五行穿衣颜色数据库
 *
 * 数据来源：pmdy.cn / tthuangli.com / hanyunshi.com 三大五行穿衣权威网站
 * 算法原理：每日天干地支 → 日地支五行 → 五行相生相克 → 5 个颜色等级
 *
 * 五行与颜色系对应：
 *   金 → 白色系（白、银、灰、米白、金黄）
 *   木 → 绿色系（绿、青、苍青、翠绿）
 *   水 → 黑色系（黑、蓝、藏蓝）
 *   火 → 红色系（红、紫、粉、橙红）
 *   土 → 黄色系（黄、咖、棕、米黄、驼色）
 *
 * 颜色等级（基于日地支五行 X）：
 *   1. 大吉色（贵人色）= X 所生的五行（被当日五行生）
 *   2. 次吉色（合作色）= X 同五行（与当日五行同）
 *   3. 平平色（招财色）= 克 X 的五行（克当日五行）
 *   4. 慎用色（消耗色）= 生 X 的五行（生当日五行）
 *   5. 忌用色（不利色）= X 所克的五行（被当日五行克）
 */

/* 五行名称 */
const WUXING = {
  metal: '金',
  wood:  '木',
  water: '水',
  fire:  '火',
  earth: '土'
};

/* 五行相生：A 生 B */
const SHENG = {
  wood:  'fire',   // 木生火
  fire:  'earth',  // 火生土
  earth: 'metal',  // 土生金
  metal: 'water',  // 金生水
  water: 'wood'    // 水生木
};

/* 五行相克：A 克 B */
const KE = {
  wood:  'earth',  // 木克土
  earth: 'water',  // 土克水
  water: 'fire',   // 水克火
  fire:  'metal',  // 火克金
  metal: 'wood'    // 金克木
};

/* 地支序号 → 五行（子0 丑1 寅2 卯3 辰4 巳5 午6 未7 申8 酉9 戌10 亥11） */
const ZHI_WUXING = [
  'water', // 子
  'earth', // 丑
  'wood',  // 寅
  'wood',  // 卯
  'earth', // 辰
  'fire',  // 巳
  'fire',  // 午
  'earth', // 未
  'metal', // 申
  'metal', // 酉
  'earth', // 戌
  'water'  // 亥
];

const ZHI_NAMES = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const GAN_NAMES = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];

/* 各五行对应的颜色系（含中文名、hex、寓意） */
const WUXING_COLORS = {
  metal: { // 金 — 白色系
    label: '白色系',
    colors: [
      { name: '白色',   hex: '#F8F8F8', blessing: '纯洁清新，增强决断力，易得贵人相助' },
      { name: '银色',   hex: '#C0C0C0', blessing: '高贵理性，增强判断力，事事顺心如意' },
      { name: '灰色',   hex: '#9E9E9E', blessing: '平衡稳重，显成熟，人缘异性缘佳' },
      { name: '米白',   hex: '#F5F0E6', blessing: '温暖柔和，增亲和力，魅力十足' },
      { name: '金黄',   hex: '#D4A017', blessing: '富贵辉煌，招财纳福，充分发挥才能' }
    ]
  },
  wood: { // 木 — 绿色系
    label: '绿色系',
    colors: [
      { name: '绿色',   hex: '#4CAF50', blessing: '生机勃勃，促生长，勤奋有回报' },
      { name: '青色',   hex: '#008B8B', blessing: '清新宁静，助思考，利于求财' },
      { name: '苍青',   hex: '#4A7C59', blessing: '深邃沉稳，增定力，坚持见成果' },
      { name: '翠绿',   hex: '#2E8B57', blessing: '活力充沛，招好运，丰收在望' }
    ]
  },
  water: { // 水 — 黑色系
    label: '黑色系',
    colors: [
      { name: '黑色',   hex: '#2C2C2C', blessing: '神秘深沉，藏锋芒（忌用色，建议避开）' },
      { name: '蓝色',   hex: '#1E3A5F', blessing: '深邃智慧，增冷静（忌用色，建议避开）' },
      { name: '藏蓝',   hex: '#1A237E', blessing: '沉稳内敛，显气场（忌用色，建议避开）' }
    ]
  },
  fire: { // 火 — 红色系
    label: '红色系',
    colors: [
      { name: '红色',   hex: '#E60026', blessing: '热情奔放，增活力（慎用色，易耗精力）' },
      { name: '紫色',   hex: '#6B2C91', blessing: '高贵神秘，增魅力（慎用色，易耗精力）' },
      { name: '粉色',   hex: '#FFB6C1', blessing: '温柔甜美，招桃花（慎用色，易耗精力）' },
      { name: '橙红',   hex: '#FF4500', blessing: '热烈活跃，增自信（慎用色，易耗精力）' }
    ]
  },
  earth: { // 土 — 黄色系
    label: '黄色系',
    colors: [
      { name: '黄色',   hex: '#FFD700', blessing: '光明温暖，增喜悦，幸运眷顾' },
      { name: '咖色',   hex: '#6F4E37', blessing: '沉稳内敛，显品味，利于合作谈判' },
      { name: '棕色',   hex: '#8B6914', blessing: '踏实可靠，增稳重，实现共赢' },
      { name: '米黄',   hex: '#F5DEB3', blessing: '柔和舒适，增亲和，好运相伴' },
      { name: '驼色',   hex: '#C19A6B', blessing: '经典百搭，显气质，事半功倍' }
    ]
  }
};

/* 颜色等级说明 */
const GRADE_INFO = {
  lucky:    { label: '大吉色', desc: '被当日五行生，易得贵人相助，事事顺心' },
  harmony:  { label: '次吉色', desc: '与当日五行同，幸运眷顾，利于合作共赢' },
  wealth:   { label: '招财色', desc: '克当日五行，勤奋有回报，利于求财' },
  consume:  { label: '消耗色', desc: '生当日五行，易耗精力，注意休息调整' },
  avoid:    { label: '忌用色', desc: '被当日五行克，阻力较多，建议避开' }
};
