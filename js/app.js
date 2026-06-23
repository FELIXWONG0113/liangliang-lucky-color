/**
 * 明日穿衣幸运色 - 主逻辑
 * 负责：计算明日五行幸运色 → 渲染 DOM → 绑定"换祝福"事件 → 动画控制
 *
 * 数据来源：五行穿衣算法，与 pmdy.cn / tthuangli.com / hanyunshi.com 一致
 */
(function () {
  'use strict';

  // 祝福语池（点击"换个祝福"轮换，色不变仅换文案）
  const BLESSINGS = [
    '今日宜穿搭，好运自然来',
    '穿对颜色，元气满满一整天',
    '好运色加持，事事顺心',
    '穿出好心情，遇见小确幸',
    '色彩有能量，今日你最亮',
    '一抹幸运色，点亮好运气',
    '穿搭有道，福气报到',
    '选对颜色，自信加倍'
  ];

  let blessingIndex = 0;

  // DOM 引用
  const dateBar       = document.getElementById('dateBar');
  const wuxingInfo    = document.getElementById('wuxingInfo');
  const gradeTag      = document.getElementById('gradeTag');
  const colorBlock    = document.getElementById('colorBlock');
  const colorName     = document.getElementById('colorName');
  const colorBlessing = document.getElementById('colorBlessing');
  const mainCard      = document.getElementById('mainCard');
  const altRow        = document.getElementById('altRow');
  const refreshBtn    = document.getElementById('refreshBtn');

  /** hex → {r,g,b} */
  function hexToRgb(hex) {
    return {
      r: parseInt(hex.slice(1, 3), 16),
      g: parseInt(hex.slice(3, 5), 16),
      b: parseInt(hex.slice(5, 7), 16)
    };
  }

  /** 调亮颜色（amount: 0-1，越大越亮） */
  function lighten(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const mix = v => Math.round(v + (255 - v) * amount);
    const toHex = v => v.toString(16).padStart(2, '0');
    return `#${toHex(mix(r))}${toHex(mix(g))}${toHex(mix(b))}`;
  }

  /** 渲染颜色等级标签 */
  function renderMain(color) {
    const lightColor = lighten(color.hex, 0.28);
    colorBlock.style.background = `linear-gradient(135deg, ${color.hex} 0%, ${lightColor} 100%)`;
    colorName.textContent  = color.name;
    colorBlessing.textContent = color.blessing;

    // 主题色变量（按钮、装饰跟随主色）
    document.documentElement.style.setProperty('--main-color', color.hex);
    document.documentElement.style.setProperty('--main-color-light', lightColor);

    // 背景跟随主色微染色
    const { r, g, b } = hexToRgb(color.hex);
    document.body.style.background =
      `linear-gradient(160deg, rgba(${r},${g},${b},0.10) 0%, #F0F6FF 50%, rgba(${r},${g},${b},0.06) 100%)`;
  }

  /** 渲染备选色（3 个小卡） */
  function renderAlternatives(alts) {
    altRow.innerHTML = '';
    alts.forEach(color => {
      const card  = document.createElement('div');
      card.className = 'alt-card';
      const block = document.createElement('div');
      block.className = 'alt-block';
      block.style.background = color.hex;
      const name  = document.createElement('div');
      name.className  = 'alt-name';
      name.textContent = color.name;
      card.appendChild(block);
      card.appendChild(name);
      altRow.appendChild(card);
    });
  }

  /** 渲染日期栏与干支五行信息 */
  function renderDateInfo(lucky) {
    dateBar.textContent = formatDateLabel(getTomorrowDate());
    wuxingInfo.textContent = `${lucky.ganzhi}日 · 五行属${lucky.dayWuxingName}`;
  }

  /** 渲染颜色等级标签 */
  function replayMainCardAnimation() {
    mainCard.classList.remove('replay');
    void mainCard.offsetWidth;
    mainCard.classList.add('replay');
  }

  /** 换祝福：轮换祝福语 + 重播主卡动画 */
  function refreshBlessing() {
    blessingIndex = (blessingIndex + 1) % BLESSINGS.length;
    colorBlessing.style.opacity = '0';
    setTimeout(() => {
      colorBlessing.textContent = BLESSINGS[blessingIndex];
      colorBlessing.style.opacity = '1';
    }, 220);
    replayMainCardAnimation();
  }

  /** 初始化 */
  function init() {
    const lucky = getTomorrowLucky();
    renderDateInfo(lucky);
    renderMain(lucky.main);
    renderAlternatives(lucky.alternatives);

    // 祝福语起始位置
    blessingIndex = 0;
    refreshBtn.addEventListener('click', refreshBlessing);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
