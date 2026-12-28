/* ==========================================================================
   星易秘境 · 每周自动扩展包注册表 (js/data/weekly-registry.js)
   由 scripts/weekly_expand.py 自动维护，记录每一期周更微课与多步实战案例
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.DATA = window.XuanXue.DATA || {};

  window.XuanXue.DATA.WEEKLY_UPDATES = {
    schedule: '每周日 20:00 (Asia/Shanghai)',
    quota: '每周自动扩充 +2 节深度举一反三微课（东 1 + 西 1）& +4 道多步变式实战案例（东 2 + 西 2）',
    rotationOrder: {
      east: ['bazi', 'iching', 'ziwei', 'fengshui'],
      west: ['tarot', 'astro', 'num', 'runes']
    },
    packs: []
  };
})();
