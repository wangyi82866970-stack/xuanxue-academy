/* ==========================================================================
   星易秘境 · 「你来断一断」112 案实战考场 & 随机 5 题模拟考 4.0 (workshop/caseArena.js)
   升级：112 道东西方深度案例 + 5 大生活主题筛选 + 搜索 + 举一反三变式高亮 + 随机模拟考
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};
  window.XuanXue.Workshops = window.XuanXue.Workshops || {};

  const LEGACY_TAROT_MAP = {
    'case-tarot-career': [15, 12, 14],
    'case-tarot-relationship': [18, 19],
    'case-east-west-bridge': [null, 8]
  };

  const THEMES = [
    { id: 'all', label: '全部生活主题', icon: '✦' },
    { id: 'career', label: '职场事业', icon: '💼' },
    { id: 'love', label: '感情关系', icon: '💞' },
    { id: 'wealth', label: '财富创业', icon: '💰' },
    { id: 'space', label: '生活空间', icon: '🏡' },
    { id: 'decision', label: '决策转型', icon: '🧭' }
  ];

  const THEME_LABEL_MAP = {
    career: '💼 职场事业',
    love: '💞 感情关系',
    wealth: '💰 财富创业',
    space: '🏡 生活空间',
    decision: '🧭 决策转型'
  };

  function inferTheme(c) {
    if (c.theme) return c.theme;
    const text = `${c.id} ${c.title} ${c.scenario}`;
    if (/感情|恋爱|伴侣|夫妻|婚姻|relationship|love|synastry|合盘/.test(text)) return 'love';
    if (/卧室|厨房|租房|商铺|户型|room|kitchen|shop|bazhai|空间|风水/.test(text)) return 'space';
    if (/赚钱|投资|财富|创业|开店|财务|money|startup|contract|分红|单子/.test(text)) return 'wealth';
    if (/辞职|团队|管理|职场|升职|工作|role|team|work|career|burnout|职业/.test(text)) return 'career';
    return 'decision';
  }

  function hasTransferStep(c) {
    return (c.steps || []).some(s => s.isTransfer || (s.prompt && s.prompt.includes('举一反三')));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 稳定确定性洗牌：保证每个案例步骤的 A/B/C/D 正确选项分布均匀，且重绘不抖动
  function getShuffledStepOptions(caseId, stepIdx, step) {
    const str = `${caseId}::${stepIdx}`;
    let seed = 2166136261;
    for (let i = 0; i < str.length; i++) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    const items = step.options.map((text, origIdx) => ({ text, isCorrect: origIdx === step.answer }));
    for (let i = items.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }
    const correctIdx = items.findIndex(x => x.isCorrect);
    return { options: items.map(x => x.text), answer: correctIdx };
  }

  function sampleRandom(arr, count) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  function renderCaseArena(container) {
    const DATA = window.XuanXue.DATA;
    const CASES = DATA.CASES;
    const DISCS = DATA.DISCIPLINES;
    const DECK = DATA.FULL_TAROT_DECK || DATA.MAJOR_ARCANA;
    const Store = window.XuanXue.Store;

    const discMap = {};
    DISCS.forEach(d => { discMap[d.id] = d; });

    let arenaMode = 'library'; // 'library' | 'exam'
    let filterKey = 'all';     // 'all' | 'east' | 'west' | disciplineId
    let themeFilter = 'all';
    let onlyUnsolved = false;
    let searchQuery = '';
    let showLimit = 24;

    // 单案闯关状态
    let activeCaseId = null;
    let stepIdx = 0;
    let answered = false;
    let selectedOpt = null;
    let correctCount = 0;
    let completionRes = null;

    // 随机 5 题模拟考状态
    let examScope = 'all';
    let exam = null; // { queue: [caseObj...], qIdx, stepIdx, answered, selectedOpt, caseCorrect, records: [], finished, totalXp }

    function openCase(id) {
      activeCaseId = id;
      stepIdx = 0;
      answered = false;
      selectedOpt = null;
      correctCount = 0;
      completionRes = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      draw();
    }

    function startMockExam(scope) {
      examScope = scope || examScope;
      let pool = CASES;
      if (examScope === 'east' || examScope === 'west') {
        pool = CASES.filter(c => c.tradition === examScope);
      } else if (examScope !== 'all') {
        pool = CASES.filter(c => c.disciplineId === examScope);
      }
      const picked = sampleRandom(pool, 5);
      exam = {
        scope: examScope,
        queue: picked,
        qIdx: 0,
        stepIdx: 0,
        answered: false,
        selectedOpt: null,
        caseCorrect: 0,
        records: [],
        finished: false,
        totalXp: 0,
        newBadges: []
      };
      window.scrollTo({ top: 0, behavior: 'smooth' });
      draw();
    }

    function getCaseTarotIds(c) {
      return c.tarotIds || LEGACY_TAROT_MAP[c.id] || null;
    }

    function renderModeHeader(solvedCount) {
      return `
        <div class="arena-mode-bar">
          <div>
            <h3 style="margin:0 0 4px;">⚖️ 「你来断一断」东西方 ${CASES.length} 案实战考场</h3>
            <p class="muted" style="margin:0;">八大体系每门 14 案 · 80+ 案内置「🔄 举一反三变式追问」· 已通关 <strong>${solvedCount} / ${CASES.length}</strong> 案</p>
          </div>
          <div class="arena-mode-tabs">
            <button type="button" class="btn btn-sm ${arenaMode === 'library' ? 'btn-gold' : 'btn-ghost'}" data-amode="library">📋 全库闯关 (${CASES.length})</button>
            <button type="button" class="btn btn-sm ${arenaMode === 'exam' ? 'btn-gold' : 'btn-ghost'}" data-amode="exam">🎲 随机 5 题模拟考</button>
          </div>
        </div>
      `;
    }

    function bindModeHeader() {
      container.querySelectorAll('[data-amode]').forEach(btn => {
        btn.onclick = () => {
          arenaMode = btn.getAttribute('data-amode');
          activeCaseId = null;
          draw();
        };
      });
    }

    function renderCaseWorkspace(c, opts) {
      const disc = discMap[c.disciplineId];
      const tarotIds = getCaseTarotIds(c) || [];
      const curStepIdx = opts.stepIdx;
      const step = c.steps[curStepIdx];
      const isLast = curStepIdx === c.steps.length - 1;
      const shuffled = getShuffledStepOptions(c.id, curStepIdx, step);
      const isTransfer = !!(step.isTransfer || (step.prompt && step.prompt.includes('举一反三')));
      const themeKey = inferTheme(c);

      return `
        <div class="case-workspace fade-in">
          <div class="lesson-topbar">
            <button type="button" class="btn btn-ghost btn-sm" id="btnExitCase">${opts.exitLabel}</button>
            <div class="lesson-meta-head">
              <span class="tag ${c.tradition === 'east' ? 'tag-east' : 'tag-west'}">${disc ? `${disc.icon} ${disc.name}` : ''}</span>
              <span class="mini-chip">${THEME_LABEL_MAP[themeKey] || ''}</span>
              <strong>${escapeHtml(c.title)}</strong>
            </div>
            <span class="step-pill pill-quiz">${opts.progressLabel} · 第 ${curStepIdx + 1}/${c.steps.length} 步</span>
          </div>

          <div class="sandbox-grid two-col" style="margin-top:16px;">
            <div class="panel">
              <h4>📋 问卜者档案与可视化证据板</h4>
              <div class="muted" style="margin-bottom:8px;">${escapeHtml(c.persona)}</div>
              <p style="line-height:1.8;">${escapeHtml(c.scenario)}</p>

              ${tarotIds.some(x => x !== null && DECK[x]) ? `
                <div class="case-rws-board">
                  ${c.evidence.map((ev, i) => {
                    const tid = tarotIds[i];
                    if (tid === null || tid === undefined || !DECK[tid]) return '';
                    const card = DECK[tid];
                    return `
                      <div class="case-rws-card">
                        <span class="mini-chip">${escapeHtml(ev.label)}</span>
                        <img src="${card.img}" alt="${escapeHtml(card.name)}"/>
                        <strong>${escapeHtml(card.name)}</strong>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : ''}

              <div class="evidence-list">
                ${c.evidence.map(ev => `
                  <div class="evidence-item">
                    <div class="ev-top">
                      <span class="ev-label">${escapeHtml(ev.label)}</span>
                      <strong>${escapeHtml(ev.value)}</strong>
                    </div>
                    <p class="muted">${escapeHtml(ev.detail)}</p>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="panel ${isTransfer ? 'panel-transfer-glow' : ''}">
              ${isTransfer ? `
                <div class="transfer-step-banner">
                  <span>🔄 举一反三 · 变式追问</span>
                  <small>换一个关键变量，考验你是否真正吃透底层原理！</small>
                </div>
              ` : ''}
              <h4>🎯 请你给出专业诊断（第 ${curStepIdx + 1}/${c.steps.length} 步）</h4>
              <p class="quiz-prompt" style="font-size:1.06rem;">${escapeHtml(step.prompt)}</p>

              <div class="quiz-options">
                ${shuffled.options.map((opt, idx) => {
                  let cls = 'quiz-option';
                  if (opts.answered) {
                    if (idx === shuffled.answer) cls += ' correct';
                    else if (idx === opts.selectedOpt) cls += ' wrong';
                  }
                  return `
                    <button type="button" class="${cls}" data-copt="${idx}" ${opts.answered ? 'disabled' : ''}>
                      <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                      <span class="opt-text">${escapeHtml(opt)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${opts.answered ? `
                <div class="quiz-explanation fade-in ${opts.selectedOpt === shuffled.answer ? 'is-right' : 'is-wrong'}">
                  <div class="exp-head">${opts.selectedOpt === shuffled.answer ? '✦ 断得太准了！' : '↺ 看看导师的推理抓手：'}</div>
                  <p>${escapeHtml(step.feedback)}</p>
                </div>
                <div class="lesson-nav-row" style="justify-content:flex-end;">
                  <button type="button" class="btn btn-gold" id="btnCaseNext">
                    ${isLast ? opts.lastStepLabel : '进入下一步深度推演 →'}
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }

    function drawExamMode(state) {
      const solvedCount = Object.keys(state.completedCases).length;

      // 1. 模拟考选科启动页
      if (!exam) {
        container.innerHTML = `
          <div class="panel">
            ${renderModeHeader(solvedCount)}
            <div class="exam-lobby fade-in">
              <div class="exam-hero-badge">🎲 随机 5 题实战模拟考</div>
              <h3>检验真正「举一反三」断盘功力的最佳方式！</h3>
              <p class="muted" style="max-width:640px;margin:0 auto 18px;">
                系统将从题库中随机抽取 <strong>5 道多步真实情境案（每案 2–3 步，含变量翻转追问）</strong> 连续作答，交卷后自动生成<strong>薄弱体系诊断报告</strong>并同步计入星辉经验与勋章！
              </p>

              <div class="exam-scope-grid">
                <button type="button" class="exam-scope-card ${examScope === 'all' ? 'active' : ''}" data-escope="all">
                  <span class="es-ic">🌐</span>
                  <strong>东西方全科混考</strong>
                  <small>从全部 ${CASES.length} 案中随机抽 5 案</small>
                </button>
                <button type="button" class="exam-scope-card ${examScope === 'east' ? 'active' : ''}" data-escope="east">
                  <span class="es-ic">☯</span>
                  <strong>东方四科专场</strong>
                  <small>八字 / 易经 / 紫微 / 风水 (${CASES.filter(c => c.tradition === 'east').length} 案池)</small>
                </button>
                <button type="button" class="exam-scope-card ${examScope === 'west' ? 'active' : ''}" data-escope="west">
                  <span class="es-ic">☉</span>
                  <strong>西方四科专场</strong>
                  <small>塔罗 / 占星 / 灵数 / 卢恩 (${CASES.filter(c => c.tradition === 'west').length} 案池)</small>
                </button>
              </div>

              <div class="muted" style="font-size:0.86rem;margin:14px 0 8px;">或指定单一体系精准特训（每门 14 案随机抽 5 案）：</div>
              <div class="preset-tabs" style="justify-content:center;margin-bottom:20px;">
                ${DISCS.map(d => `
                  <button type="button" class="mini-chip clickable ${examScope === d.id ? 'active-chip' : ''}" data-escope="${d.id}">${d.icon} ${d.name}专场</button>
                `).join('')}
              </div>

              <button type="button" class="btn btn-gold btn-lg" id="btnStartExam">🚀 立即抽卷开考（5 案连测）</button>
            </div>
          </div>
        `;
        bindModeHeader();
        container.querySelectorAll('[data-escope]').forEach(b => {
          b.onclick = () => { examScope = b.getAttribute('data-escope'); draw(); };
        });
        container.querySelector('#btnStartExam').onclick = () => startMockExam(examScope);
        return;
      }

      // 2. 模拟考终局成绩单
      if (exam.finished) {
        const totalSteps = exam.records.reduce((s, r) => s + r.total, 0);
        const totalRight = exam.records.reduce((s, r) => s + r.correct, 0);
        const acc = Math.round((totalRight / Math.max(1, totalSteps)) * 100);
        const grade = acc >= 90 ? 'S · 宗师级洞察' : acc >= 75 ? 'A · 资深断师' : acc >= 60 ? 'B · 实战新锐' : 'C · 潜力见习';

        // 统计各体系薄弱项
        const discPerf = {};
        exam.records.forEach(r => {
          if (!discPerf[r.disciplineId]) discPerf[r.disciplineId] = { right: 0, total: 0 };
          discPerf[r.disciplineId].right += r.correct;
          discPerf[r.disciplineId].total += r.total;
        });
        const weakList = Object.entries(discPerf)
          .map(([did, st]) => ({ disc: discMap[did], rate: Math.round((st.right / Math.max(1, st.total)) * 100), ...st }))
          .sort((a, b) => a.rate - b.rate);

        container.innerHTML = `
          <div class="lesson-card complete-card fade-in">
            <div class="complete-emblem">🏆</div>
            <h2>模拟实战考交卷成绩单</h2>
            <p class="muted">综合评级：<strong style="color:var(--gold-bright);">${grade}</strong></p>

            <div class="complete-stats">
              <div class="stat-pill"><div class="stat-num">${acc}%</div><div class="stat-lbl">总推理正确率</div></div>
              <div class="stat-pill"><div class="stat-num">${totalRight} / ${totalSteps}</div><div class="stat-lbl">精准命中步数</div></div>
              <div class="stat-pill gold"><div class="stat-num">+${exam.totalXp} XP</div><div class="stat-lbl">本场累计星辉</div></div>
            </div>

            ${exam.newBadges.length ? `
              <div class="badge-unlock-banner">
                <strong>🎉 本场新解锁勋章：</strong>
                ${exam.newBadges.map(b => `<span class="badge-chip">${b.icon} ${escapeHtml(b.name)}</span>`).join('')}
              </div>
            ` : ''}

            <div class="exam-report-list">
              ${exam.records.map((r, i) => {
                const d = discMap[r.disciplineId];
                const perfect = r.correct === r.total;
                return `
                  <div class="exam-rep-row">
                    <span class="tag ${r.tradition === 'east' ? 'tag-east' : 'tag-west'}">第 ${i + 1} 案 · ${d ? `${d.icon} ${d.name}` : ''}</span>
                    <span class="er-title">${escapeHtml(r.title)}</span>
                    <strong style="color:${perfect ? 'var(--ok)' : 'var(--gold-bright)'};">${r.correct}/${r.total} 步</strong>
                  </div>
                `;
              }).join('')}
            </div>

            ${weakList.length && weakList[0].rate < 100 ? `
              <div class="callout callout-gold" style="text-align:left;margin-top:16px;">
                <div class="callout-title">🎯 智能复盘建议</div>
                <p>本场表现相对薄弱的体系是 <strong>${weakList[0].disc ? `${weakList[0].disc.icon} ${weakList[0].disc.name}` : ''}</strong>（正确率 ${weakList[0].rate}%）。建议切换至该体系专场再练 5 题，或回路线图复习该体系第 7–13 课！</p>
              </div>
            ` : `
              <div class="callout callout-gold" style="text-align:left;margin-top:16px;">
                <div class="callout-title">✦ 满分封神表现！</div>
                <p>全部 5 案每一个步骤和举一反三变式追问全数精准命中！你的东西方实战推演直觉已经炉火纯青！</p>
              </div>
            `}

            <div class="lesson-nav-row" style="margin-top:18px;">
              <button type="button" class="btn btn-ghost" id="btnExamLobby">← 返回选科大厅</button>
              <button type="button" class="btn btn-gold" id="btnExamRetry">🎲 再抽 5 道全新模拟考 →</button>
            </div>
          </div>
        `;
        container.querySelector('#btnExamLobby').onclick = () => { exam = null; draw(); };
        container.querySelector('#btnExamRetry').onclick = () => startMockExam(exam.scope);
        return;
      }

      // 3. 正在进行模拟考的某一案
      const curCase = exam.queue[exam.qIdx];
      const curStep = curCase.steps[exam.stepIdx];
      const shuffled = getShuffledStepOptions(curCase.id, exam.stepIdx, curStep);
      const isLastCase = exam.qIdx === exam.queue.length - 1;
      const isLastStep = exam.stepIdx === curCase.steps.length - 1;

      container.innerHTML = `
        <div class="exam-banner-bar">
          <span>🎲 实战模拟考进行中：<strong>第 ${exam.qIdx + 1} / ${exam.queue.length} 案</strong></span>
          <div class="exam-dots">
            ${exam.queue.map((_, i) => `<span class="edot ${i < exam.qIdx ? 'done' : i === exam.qIdx ? 'active' : ''}"></span>`).join('')}
          </div>
          <span class="muted">本场已完成 ${exam.records.length} 案</span>
        </div>
        ${renderCaseWorkspace(curCase, {
          stepIdx: exam.stepIdx,
          answered: exam.answered,
          selectedOpt: exam.selectedOpt,
          exitLabel: '✕ 退出本场模拟考',
          progressLabel: `模拟考 ${exam.qIdx + 1}/${exam.queue.length} 案`,
          lastStepLabel: isLastCase ? '提交模拟考并查看成绩单 🏆' : `进入第 ${exam.qIdx + 2} 案 →`
        })}
      `;

      container.querySelector('#btnExitCase').onclick = () => { exam = null; draw(); };
      if (!exam.answered) {
        container.querySelectorAll('[data-copt]').forEach(btn => {
          btn.onclick = () => {
            exam.selectedOpt = Number(btn.getAttribute('data-copt'));
            exam.answered = true;
            if (exam.selectedOpt === shuffled.answer) exam.caseCorrect++;
            draw();
          };
        });
      }
      const nextBtn = container.querySelector('#btnCaseNext');
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (!isLastStep) {
            exam.stepIdx++;
            exam.answered = false;
            exam.selectedOpt = null;
            draw();
          } else {
            const res = Store.completeCase(curCase.id, exam.caseCorrect, curCase.steps.length);
            exam.totalXp += res.xpGained;
            if (res.newBadges && res.newBadges.length) {
              res.newBadges.forEach(b => {
                if (!exam.newBadges.some(x => x.id === b.id)) exam.newBadges.push(b);
              });
            }
            exam.records.push({
              id: curCase.id,
              title: curCase.title,
              disciplineId: curCase.disciplineId,
              tradition: curCase.tradition,
              correct: exam.caseCorrect,
              total: curCase.steps.length
            });
            if (!isLastCase) {
              exam.qIdx++;
              exam.stepIdx = 0;
              exam.answered = false;
              exam.selectedOpt = null;
              exam.caseCorrect = 0;
              window.scrollTo({ top: 0, behavior: 'smooth' });
              draw();
            } else {
              exam.finished = true;
              if (window.XuanXue.LessonEngine && window.XuanXue.LessonEngine.burstStardust) {
                window.XuanXue.LessonEngine.burstStardust();
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
              draw();
            }
          }
        };
      }
    }

    function draw() {
      const state = Store.getState();

      if (arenaMode === 'exam') {
        drawExamMode(state);
        return;
      }

      if (!activeCaseId) {
        const q = searchQuery.trim().toLowerCase();
        const filtered = CASES.filter(c => {
          if (filterKey === 'east' || filterKey === 'west') {
            if (c.tradition !== filterKey) return false;
          } else if (filterKey !== 'all') {
            if (c.disciplineId !== filterKey) return false;
          }
          if (themeFilter !== 'all' && inferTheme(c) !== themeFilter) return false;
          if (onlyUnsolved && state.completedCases[c.id]) return false;
          if (q) {
            const hay = `${c.title} ${c.persona} ${c.scenario} ${(c.evidence || []).map(e => `${e.label} ${e.value}`).join(' ')}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        const isFiltering = filterKey !== 'all' || themeFilter !== 'all' || onlyUnsolved || q.length > 0;
        const visibleList = isFiltering ? filtered : filtered.slice(0, showLimit);
        const solvedCount = Object.keys(state.completedCases).length;

        container.innerHTML = `
          <div class="panel">
            ${renderModeHeader(solvedCount)}

            <div class="arena-filter-box">
              <div class="arena-search-row">
                <div class="search-input-wrap">
                  <span class="si-ic">🔍</span>
                  <input type="text" id="inpCaseSearch" value="${escapeHtml(searchQuery)}" placeholder="搜索 112 道实战案关键词（如：权杖十、伤官、空宫、飞星、合盘、流年 9...）" />
                  ${searchQuery ? `<button type="button" class="si-clear" id="btnClearCaseSearch" title="清空">✕</button>` : ''}
                </div>
                <div class="preset-tabs">
                  <button type="button" class="btn btn-sm ${filterKey === 'all' ? 'btn-gold' : 'btn-ghost'}" data-cf="all">全部 (${CASES.length})</button>
                  <button type="button" class="btn btn-sm ${filterKey === 'east' ? 'btn-primary' : 'btn-ghost'}" data-cf="east">东方 (${CASES.filter(c => c.tradition === 'east').length})</button>
                  <button type="button" class="btn btn-sm ${filterKey === 'west' ? 'btn-primary' : 'btn-ghost'}" data-cf="west">西方 (${CASES.filter(c => c.tradition === 'west').length})</button>
                  <button type="button" class="btn btn-sm ${onlyUnsolved ? 'btn-gold' : 'btn-ghost'}" id="btnToggleUnsolved">${onlyUnsolved ? '✓ 仅看未通关' : '○ 仅看未通关'}</button>
                </div>
              </div>

              <div class="preset-tabs" style="margin-top:10px;">
                ${DISCS.map(d => {
                  const cnt = CASES.filter(c => c.disciplineId === d.id).length;
                  return `<button type="button" class="mini-chip clickable ${filterKey === d.id ? 'active-chip' : ''}" data-cf="${d.id}">${d.icon} ${d.name} (${cnt})</button>`;
                }).join('')}
              </div>

              <div class="preset-tabs" style="margin-top:8px;">
                ${THEMES.map(th => `
                  <button type="button" class="mini-chip clickable ${themeFilter === th.id ? 'active-chip' : ''}" data-tf="${th.id}">${th.icon} ${th.label}</button>
                `).join('')}
                <span class="muted" style="font-size:0.82rem;margin-left:auto;">匹配 <strong>${filtered.length}</strong> 道实战案</span>
              </div>
            </div>

            ${visibleList.length ? `
              <div class="cases-grid">
                ${visibleList.map(c => {
                  const disc = discMap[c.disciplineId];
                  const done = !!state.completedCases[c.id];
                  const previewTarot = getCaseTarotIds(c);
                  const th = inferTheme(c);
                  const hasTr = hasTransferStep(c);
                  return `
                    <button type="button" class="case-card ${done ? 'is-done' : ''}" data-open-case="${c.id}">
                      <div class="case-card-top">
                        <span class="tag ${c.tradition === 'east' ? 'tag-east' : 'tag-west'}">${disc ? `${disc.icon} ${disc.name}` : ''}</span>
                        <span class="mini-chip">${done ? '✓ 已通关' : `${c.difficulty} · ${c.steps.length}步`}</span>
                      </div>
                      <h4>${escapeHtml(c.title)}</h4>
                      <div class="case-meta-chips">
                        <span class="mini-chip">${THEME_LABEL_MAP[th] || ''}</span>
                        ${hasTr ? '<span class="mini-chip chip-transfer">🔄 含举一反三变式</span>' : ''}
                      </div>
                      <p class="muted" style="margin:4px 0;">${escapeHtml(c.persona)}</p>
                      ${previewTarot ? `
                        <div class="case-mini-rws-row">
                          ${previewTarot.filter(id => id !== null && DECK[id]).map(id => `<img src="${DECK[id].img}" alt="${escapeHtml(DECK[id].name)}" loading="lazy"/>`).join('')}
                        </div>
                      ` : ''}
                      <p class="case-preview">${escapeHtml(c.scenario.slice(0, 68))}...</p>
                      <div class="case-cta">${done ? '再次复盘 →' : '开始多步实战断案 →'}</div>
                    </button>
                  `;
                }).join('')}
              </div>

              ${!isFiltering && filtered.length > visibleList.length ? `
                <div style="text-align:center;margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                  <button type="button" class="btn btn-gold" id="btnLoadMoreCases">展开更多案例（已显示 ${visibleList.length} / ${filtered.length}）▾</button>
                  <button type="button" class="btn btn-ghost" id="btnShowAllCases">一次性展开全部 ${filtered.length} 案</button>
                </div>
              ` : ''}
            ` : `
              <div class="empty-box muted" style="margin-top:16px;">未找到符合当前筛选条件的案例，试着清空搜索词或切换主题吧！</div>
            `}
          </div>
        `;

        bindModeHeader();
        const inp = container.querySelector('#inpCaseSearch');
        if (inp) {
          inp.oninput = (e) => {
            searchQuery = e.target.value;
            draw();
            const restored = container.querySelector('#inpCaseSearch');
            if (restored) {
              restored.focus();
              restored.setSelectionRange(restored.value.length, restored.value.length);
            }
          };
        }
        const clearBtn = container.querySelector('#btnClearCaseSearch');
        if (clearBtn) clearBtn.onclick = () => { searchQuery = ''; draw(); };

        container.querySelectorAll('[data-cf]').forEach(btn => {
          btn.onclick = () => { filterKey = btn.getAttribute('data-cf'); showLimit = 24; draw(); };
        });
        container.querySelectorAll('[data-tf]').forEach(btn => {
          btn.onclick = () => { themeFilter = btn.getAttribute('data-tf'); showLimit = 24; draw(); };
        });
        const unBtn = container.querySelector('#btnToggleUnsolved');
        if (unBtn) unBtn.onclick = () => { onlyUnsolved = !onlyUnsolved; draw(); };
        const moreBtn = container.querySelector('#btnLoadMoreCases');
        if (moreBtn) moreBtn.onclick = () => { showLimit += 28; draw(); };
        const allBtn = container.querySelector('#btnShowAllCases');
        if (allBtn) allBtn.onclick = () => { showLimit = CASES.length; draw(); };

        container.querySelectorAll('[data-open-case]').forEach(btn => {
          btn.onclick = () => openCase(btn.getAttribute('data-open-case'));
        });
        return;
      }

      const c = CASES.find(item => item.id === activeCaseId);
      if (completionRes) {
        const sameDiscNext = CASES.find(item => item.disciplineId === c.disciplineId && !state.completedCases[item.id] && item.id !== c.id);
        const anyNext = sameDiscNext || CASES.find(item => !state.completedCases[item.id] && item.id !== c.id);
        container.innerHTML = `
          <div class="lesson-card complete-card fade-in">
            <div class="complete-emblem">⚖</div>
            <h2>实战断案通关！</h2>
            <p class="muted">${escapeHtml(c.title)}</p>
            <div class="complete-stats">
              <div class="stat-pill"><div class="stat-num">${correctCount}/${c.steps.length}</div><div class="stat-lbl">推理精准步数</div></div>
              <div class="stat-pill gold"><div class="stat-num">+${completionRes.xpGained} XP</div><div class="stat-lbl">获得实战经验</div></div>
            </div>
            ${completionRes.newBadges && completionRes.newBadges.length ? `
              <div class="badge-unlock-banner">
                <strong>🎉 解锁新勋章：</strong>
                ${completionRes.newBadges.map(b => `<span class="badge-chip">${b.icon} ${escapeHtml(b.name)}</span>`).join('')}
              </div>
            ` : ''}
            <div class="lesson-nav-row">
              <button type="button" class="btn btn-ghost" id="btnBackCases">← 返回全部 ${CASES.length} 道案例</button>
              <button type="button" class="btn btn-ghost" id="btnGoExamAfter">🎲 去考随机 5 题模拟考</button>
              ${anyNext ? `<button type="button" class="btn btn-gold" id="btnNextCase">挑战下一道：${escapeHtml(anyNext.title.slice(0, 18))}... →</button>` : ''}
            </div>
          </div>
        `;
        container.querySelector('#btnBackCases').onclick = () => { activeCaseId = null; draw(); };
        container.querySelector('#btnGoExamAfter').onclick = () => { activeCaseId = null; arenaMode = 'exam'; exam = null; draw(); };
        const nBtn = container.querySelector('#btnNextCase');
        if (nBtn && anyNext) nBtn.onclick = () => openCase(anyNext.id);
        return;
      }

      const step = c.steps[stepIdx];
      const shuffled = getShuffledStepOptions(c.id, stepIdx, step);

      container.innerHTML = renderCaseWorkspace(c, {
        stepIdx,
        answered,
        selectedOpt,
        exitLabel: '← 返回实战列表',
        progressLabel: '深度推演',
        lastStepLabel: '完成本案并领取经验 ✦'
      });

      container.querySelector('#btnExitCase').onclick = () => { activeCaseId = null; draw(); };
      if (!answered) {
        container.querySelectorAll('[data-copt]').forEach(btn => {
          btn.onclick = () => {
            selectedOpt = Number(btn.getAttribute('data-copt'));
            answered = true;
            if (selectedOpt === shuffled.answer) correctCount++;
            draw();
          };
        });
      }
      const nextBtn = container.querySelector('#btnCaseNext');
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (stepIdx < c.steps.length - 1) {
            stepIdx++;
            answered = false;
            selectedOpt = null;
            draw();
          } else {
            completionRes = Store.completeCase(c.id, correctCount, c.steps.length);
            if (window.XuanXue.LessonEngine && window.XuanXue.LessonEngine.burstStardust) {
              window.XuanXue.LessonEngine.burstStardust();
            }
            draw();
          }
        };
      }
    }

    draw();
  }

  window.XuanXue.Workshops.cases = renderCaseArena;
})();
