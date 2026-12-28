/* ==========================================================================
   星易秘境 · 本地状态存储与进度引擎 (store.js)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};

  const STORAGE_KEY = 'xingyi_academy_state_v1';

  const RANKS = [
    { minXp: 0, title: '星尘学徒', badge: '✦', desc: '初窥门径，正在建立东西方符号直觉' },
    { minXp: 250, title: '观象入室', badge: '☽', desc: '掌握底层五行与元素规律，开始自主推演' },
    { minXp: 700, title: '推演行者', badge: '◈', desc: '熟悉卦象、牌阵与星盘结构，能拆解常见议题' },
    { minXp: 1500, title: '易星通悟', badge: '❂', desc: '融会东西方脉络，具备独立复盘与判读能力' },
    { minXp: 3000, title: '变式断师', badge: '⚖', desc: '擅长举一反三与多步综合断案，洞悉变量翻转' },
    { minXp: 5500, title: '秘境大宗师', badge: '✧', desc: '贯通八大体系百课百案，以理观象，破迷开悟' }
  ];

  const DEFAULT_STATE = {
    xp: 0,
    freeExplore: false, // false = 分阶段解锁，true = 自由探索全部8大体系
    completedLessons: {}, // { lessonId: { score, total, completedAt } }
    completedCases: {},   // { caseId: { score, total, completedAt } }
    sandboxVisited: {},   // { sandboxId: true }
    wrongQuestions: [],   // [{ id, lessonId, lessonTitle, prompt, explanation, addedAt }]
    journal: [],          // [{ id, type: 'tarot'|'iching', title, summary, userNote, createdAt }]
    unlockedBadges: [],   // [badgeId]
    streakDays: 1,
    lastActiveDate: null
  };

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const init = JSON.parse(JSON.stringify(DEFAULT_STATE));
        init.lastActiveDate = todayStr();
        return init;
      }
      const parsed = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  let state = load();
  const listeners = new Set();

  function updateStreak() {
    const today = todayStr();
    if (!state.lastActiveDate) {
      state.lastActiveDate = today;
      state.streakDays = 1;
      return;
    }
    if (state.lastActiveDate !== today) {
      const prev = new Date(state.lastActiveDate);
      const curr = new Date(today);
      const diffDays = Math.round((curr - prev) / 86400000);
      state.streakDays = diffDays === 1 ? (state.streakDays || 1) + 1 : 1;
      state.lastActiveDate = today;
    }
  }
  updateStreak();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
    listeners.forEach(fn => {
      try { fn(state); } catch (err) { console.error(err); }
    });
  }

  function evaluateBadges() {
    const newBadges = [];
    const data = window.XuanXue.DATA;
    if (!data || !data.BADGES) return newBadges;

    const doneIds = Object.keys(state.completedLessons);
    const doneEast = doneIds.filter(id => id.startsWith('bazi-') || id.startsWith('iching-') || id.startsWith('ziwei-') || id.startsWith('fengshui-')).length;
    const doneWest = doneIds.filter(id => id.startsWith('tarot-') || id.startsWith('astro-') || id.startsWith('num-') || id.startsWith('runes-')).length;
    const caseCount = Object.keys(state.completedCases).length;
    const sandboxCount = Object.keys(state.sandboxVisited).length;
    const journalCount = state.journal.length;

    const checks = {
      first_lesson: doneIds.length >= 1,
      east_west_bridge: doneEast >= 1 && doneWest >= 1,
      stage1_clear: doneIds.filter(id => id.startsWith('bazi-') || id.startsWith('tarot-')).length >= 6,
      sandbox_explorer: sandboxCount >= 3,
      sandbox_master: sandboxCount >= 7,
      practitioner: journalCount >= 1,
      case_solver: caseCount >= 3,
      case_master: caseCount >= 20,
      transfer_adept: caseCount >= 50,
      case_legend: caseCount >= 100,
      scholar_12: doneIds.length >= 52,
      grand_master: doneIds.length >= 104
    };

    data.BADGES.forEach(b => {
      if (checks[b.id] && !state.unlockedBadges.includes(b.id)) {
        state.unlockedBadges.push(b.id);
        newBadges.push(b);
      }
    });
    return newBadges;
  }

  function isStageUnlocked(stageNum) {
    if (stageNum <= 1 || state.freeExplore) return true;
    const data = window.XuanXue.DATA;
    if (!data || !data.DISCIPLINES) return true;
    const prevStageDiscs = data.DISCIPLINES.filter(d => d.stage === stageNum - 1).map(d => d.id);
    const completedInPrev = Object.keys(state.completedLessons).filter(lid =>
      prevStageDiscs.some(did => lid.startsWith(did + '-'))
    ).length;
    return completedInPrev >= 2;
  }

  function getStageUnlockProgress(stageNum) {
    if (stageNum <= 1) return { current: 2, required: 2, unlocked: true };
    const data = window.XuanXue.DATA;
    const prevStageDiscs = data.DISCIPLINES.filter(d => d.stage === stageNum - 1).map(d => d.id);
    const completedInPrev = Object.keys(state.completedLessons).filter(lid =>
      prevStageDiscs.some(did => lid.startsWith(did + '-'))
    ).length;
    return {
      current: Math.min(completedInPrev, 2),
      required: 2,
      unlocked: state.freeExplore || completedInPrev >= 2
    };
  }

  function getRank() {
    let current = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (state.xp >= RANKS[i].minXp) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    const progress = next
      ? Math.min(100, Math.round(((state.xp - current.minXp) / (next.minXp - current.minXp)) * 100))
      : 100;
    return { current, next, progress };
  }

  window.XuanXue.Store = {
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getRank,
    isStageUnlocked,
    getStageUnlockProgress,
    toggleFreeExplore() {
      state.freeExplore = !state.freeExplore;
      save();
      return state.freeExplore;
    },
    completeLesson(lessonId, score, total) {
      const alreadyDone = !!state.completedLessons[lessonId];
      const bonus = alreadyDone ? 15 : 60 + Math.round((score / Math.max(1, total)) * 40);
      state.completedLessons[lessonId] = {
        score: Math.max(score, alreadyDone ? state.completedLessons[lessonId].score : 0),
        total,
        completedAt: Date.now()
      };
      state.xp += bonus;
      const newBadges = evaluateBadges();
      save();
      return { xpGained: bonus, alreadyDone, newBadges };
    },
    completeCase(caseId, score, total) {
      const alreadyDone = !!state.completedCases[caseId];
      const bonus = alreadyDone ? 20 : 80 + Math.round((score / Math.max(1, total)) * 40);
      state.completedCases[caseId] = {
        score: Math.max(score, alreadyDone ? state.completedCases[caseId].score : 0),
        total,
        completedAt: Date.now()
      };
      state.xp += bonus;
      const newBadges = evaluateBadges();
      save();
      return { xpGained: bonus, alreadyDone, newBadges };
    },
    visitSandbox(sandboxId) {
      if (!state.sandboxVisited[sandboxId]) {
        state.sandboxVisited[sandboxId] = true;
        state.xp += 25;
        const newBadges = evaluateBadges();
        save();
        return { firstVisit: true, xpGained: 25, newBadges };
      }
      return { firstVisit: false, xpGained: 0, newBadges: [] };
    },
    addWrongQuestion(item) {
      const exists = state.wrongQuestions.some(w => w.id === item.id);
      if (!exists) {
        state.wrongQuestions.unshift(Object.assign({}, item, { addedAt: Date.now() }));
        if (state.wrongQuestions.length > 60) state.wrongQuestions.pop();
        save();
      }
    },
    removeWrongQuestion(id) {
      state.wrongQuestions = state.wrongQuestions.filter(w => w.id !== id);
      save();
    },
    addJournalEntry(entry) {
      const item = Object.assign({ id: 'j_' + Date.now(), createdAt: Date.now() }, entry);
      state.journal.unshift(item);
      if (state.journal.length > 80) state.journal.pop();
      state.xp += 30;
      const newBadges = evaluateBadges();
      save();
      return { item, xpGained: 30, newBadges };
    },
    deleteJournalEntry(id) {
      state.journal = state.journal.filter(j => j.id !== id);
      save();
    },
    exportJSON() {
      return JSON.stringify(state, null, 2);
    },
    importJSON(raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) throw new Error('无效备份格式');
      state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
      save();
    },
    resetAll() {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      state.lastActiveDate = todayStr();
      save();
    }
  };
})();
