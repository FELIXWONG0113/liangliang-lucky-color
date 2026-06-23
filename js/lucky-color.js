/**
 * 明日穿衣幸运色 - 五行穿衣算法
 *
 * 核心原理：基于天干地支历法推算每日五行，再按五行相生相克关系得出颜色等级
 * 数据来源：与 pmdy.cn / tthuangli.com / hanyunshi.com 三大权威网站一致
 *
 * 算法验证：
 *   2026-06-23 = 戊辰日，辰属土
 *   大吉色 = 土生金 = 白色系 ✓ （三网站均为白色/银色/灰色）
 *   次吉色 = 同土 = 黄色系 ✓
 *   忌用色 = 土克水 = 黑色系 ✓
 */

/** 日期 → 'YYYY-MM-DD' 字符串（本地时区） */
function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * 计算公历日期对应的天干地支日柱
 * 基准日：2000-01-07 = 甲子日（干支序号 0）
 * 验证：2026-06-23 与基准相差 9664 天，9664 % 60 = 4 → 戊辰日 ✓
 */
function getDayGanZhi(date) {
  // 基准日：2000-01-07 是甲子日（六十甲子序号 0）
  const baseDate = new Date(2000, 0, 7);
  const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((targetDate - baseDate) / 86400000);

  // 六十甲子序号（0-59），处理负数情况
  const ganZhiIndex = ((diffDays % 60) + 60) % 60;

  const ganIndex = ganZhiIndex % 10;  // 天干序号
  const zhiIndex = ganZhiIndex % 12;  // 地支序号

  return {
    index: ganZhiIndex,
    gan: GAN_NAMES[ganIndex],
    zhi: ZHI_NAMES[zhiIndex],
    zhiIndex: zhiIndex,
    wuxing: ZHI_WUXING[zhiIndex]  // 日地支对应的五行
  };
}

/**
 * 根据日地支五行，推算 5 个颜色等级
 *
 * 等级关系（X = 日地支五行）：
 *   1. 大吉色 = SHENG[X]  （X 所生，被当日五行生）
 *   2. 次吉色 = X          （与当日五行同）
 *   3. 招财色 = 克X者      （克当日五行）
 *   4. 消耗色 = 生X者      （生当日五行）
 *   5. 忌用色 = KE[X]      （X 所克，被当日五行克）
 */
function getColorGrades(date) {
  const gz = getDayGanZhi(date);
  const dayWuxing = gz.wuxing; // 日地支五行

  // 反向查找：谁生 dayWuxing？谁克 dayWuxing？
  let shengDay = null; // 生当日者（消耗色）
  let keDay = null;    // 克当日者（招财色）
  for (const wx of ['metal','wood','water','fire','earth']) {
    if (SHENG[wx] === dayWuxing) shengDay = wx;  // wx 生 dayWuxing
    if (KE[wx] === dayWuxing)    keDay = wx;     // wx 克 dayWuxing
  }

  return {
    date: formatDate(date),
    ganzhi: gz,
    dayWuxing: dayWuxing,
    grades: {
      lucky:   WUXING_COLORS[SHENG[dayWuxing]],  // 大吉：被当日所生
      harmony: WUXING_COLORS[dayWuxing],          // 次吉：与当日同行
      wealth:  WUXING_COLORS[keDay],              // 招财：克当日
      consume: WUXING_COLORS[shengDay],           // 消耗：生当日
      avoid:   WUXING_COLORS[KE[dayWuxing]]       // 忌用：被当日所克
    }
  };
}

/**
 * 获取指定日期的幸运色组合
 * 主色 = 大吉色第一个；备选色 = 大吉色其余 + 次吉色前几个
 */
function getLuckyColors(targetDate) {
  const result = getColorGrades(targetDate);
  const luckyColors = result.grades.lucky.colors;     // 大吉色组
  const harmonyColors = result.grades.harmony.colors; // 次吉色组

  // 主色：大吉色第一个
  const main = luckyColors[0];

  // 备选色：大吉色第2、3个 + 次吉色第1个（共3个）
  const alternatives = [
    luckyColors[1] || harmonyColors[0],
    luckyColors[2] || harmonyColors[1],
    harmonyColors[0]
  ].filter((c, i, arr) => arr.findIndex(x => x.name === c.name) === i); // 去重

  return {
    date: result.date,
    ganzhi: result.ganzhi.gan + result.ganzhi.zhi, // 如 "戊辰"
    dayWuxing: result.dayWuxing,
    dayWuxingName: WUXING[result.dayWuxing],
    grades: result.grades,
    main: main,
    alternatives: alternatives.slice(0, 3),
    gradeInfo: GRADE_INFO
  };
}

/** 获取明日日期对象 */
function getTomorrowDate() {
  const t = new Date();
  t.setDate(t.getDate() + 1);
  return t;
}

/** 获取明日幸运色组合 */
function getTomorrowLucky() {
  return getLuckyColors(getTomorrowDate());
}

/** 格式化日期标签：明日 X月X日 星期X */
function formatDateLabel(date) {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `明日 ${date.getMonth() + 1}月${date.getDate()}日 ${weekdays[date.getDay()]}`;
}
