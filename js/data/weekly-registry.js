/* ==========================================================================
   星易秘境 · 每周自动扩展包注册表 (js/data/weekly-registry.js)
   由 scripts/weekly_expand.py 自动维护，记录每一期周更微课与多步实战案例
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.DATA = window.XuanXue.DATA || {};

  window.XuanXue.DATA.WEEKLY_UPDATES = {
  "schedule": "每周日 20:00 (Asia/Shanghai)",
  "quota": "每周自动扩充 +2 节深度举一反三微课（东 1 + 西 1）& +4 道多步变式实战案例（东 2 + 西 2）",
  "rotationOrder": {
    "east": [
      "bazi",
      "iching",
      "ziwei",
      "fengshui"
    ],
    "west": [
      "tarot",
      "astro",
      "num",
      "runes"
    ]
  },
  "packs": [
    {
      "week": "2026-W53",
      "date": "2026-12-28",
      "title": "破局与逆转专场：从格借势、凯尔特十字与行星互容",
      "summary": "首期周更扩展包：新增八字第14课（从格与专旺格）与塔罗第14课（凯尔特十字降维速解），附带八字/易经/塔罗/占星 4 道多步举一反三实战案！",
      "file": "js/data/weekly/pack-2026-W53.js",
      "lessons": [
        {
          "id": "bazi-14",
          "disciplineId": "bazi",
          "order": 14,
          "title": "从格与专旺格深度辨析：何时打破「扶抑常识」，反向「顺势借大势」？"
        },
        {
          "id": "tarot-14",
          "disciplineId": "tarot",
          "order": 14,
          "title": "凯尔特十字十牌阵降维速解法：拆成「核心十字 + 外部权杖」3 分钟读透大局"
        }
      ],
      "cases": [
        {
          "id": "case-bazi-2026-w53-1",
          "disciplineId": "bazi",
          "title": "「为什么我单干创业连亏两年，加入头部大厂做业务合伙人反倒年入翻三倍？」—— 真从财官顺势断例"
        },
        {
          "id": "case-iching-2026-w53-2",
          "disciplineId": "iching",
          "title": "「刚空降拿了大功劳，同事隐隐眼红排挤，该高调邀功还是藏锋聚人？」—— 地山谦卦六爻皆吉心法"
        },
        {
          "id": "case-tarot-2026-w53-1",
          "disciplineId": "tarot",
          "title": "「拿到核心大项目主导权，怎么避免冲太猛翻车、稳稳落地？」—— 战车 × 宝剑国王 × 星币侍从"
        },
        {
          "id": "case-astro-2026-w53-2",
          "disciplineId": "astro",
          "title": "「排盘一看两颗重要行星都在『落陷弱位』，是不是这辈子没救了？」—— 行星互容隔空救场实战"
        }
      ]
    }
  ]
};
})();
