/* ==========================================================================
   星易秘境 · 主应用壳层、导航、路线图与个人成长档案 (app.js)
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};

  const SANDBOX_META = [
    { id: 'wuxing', name: '五行生克 & 日主', tradition: 'east', icon: '☯' },
    { id: 'bagua', name: '八卦 64 卦推演', tradition: 'east', icon: '☰' },
    { id: 'ziwei', name: '紫微三方四正盘', tradition: 'east', icon: '✦' },
    { id: 'fengshui', name: '风水九宫模拟器', tradition: 'east', icon: '🧭' },
    { id: 'astrology', name: '星盘三要素造句', tradition: 'west', icon: '☉' },
    { id: 'numerology', name: '生命灵数九宫格', tradition: 'west', icon: '⟐' },
    { id: 'runes', name: '北欧 24 卢恩石阵', tradition: 'west', icon: 'ᚠ' }
  ];

  function getWorkshopMeta() {
    const casesLen = (window.XuanXue.DATA && window.XuanXue.DATA.CASES) ? window.XuanXue.DATA.CASES.length : 112;
    return [
      { id: 'tarot', name: '78 张全副韦特塔罗工坊', icon: '🃏', desc: '全套 22 大牌 + 56 小牌、5 大牌阵与符号探照灯' },
      { id: 'iching', name: '易经古钱起卦工坊', icon: '🪙', desc: '三枚古钱六次摇卦，直观学懂本卦/动爻/变卦' },
      { id: 'cases', name: `「你来断一断」${casesLen} 案实战考场 & 模拟考`, icon: '⚖️', desc: '八大体系持续每周扩充，含举一反三变式与随机 5 题考' }
    ];
  }

  const router = {
    view: 'roadmap',       // 'roadmap' | 'lesson' | 'sandboxes' | 'workshop' | 'bridge' | 'profile'
    activeLessonId: null,
    activeSandbox: 'wuxing',
    activeWorkshop: 'tarot',
    roadmapFilter: 'all',  // 'all' | 'east' | 'west'
    roadmapSearch: '',
    discTrackTab: {},      // { [discId]: 'all' | 'base' | 'adv' | 'deep' | 'transfer' }
    discExpanded: {}       // { [discId]: boolean }
  };

  function escapeHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    let el = document.getElementById('globalToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'globalToast';
      el.className = 'global-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function openTarget(targetId) {
    const Store = window.XuanXue.Store;
    if (targetId.startsWith('workshop-')) {
      router.view = 'workshop';
      router.activeWorkshop = targetId.replace('workshop-', '');
    } else {
      router.view = 'sandboxes';
      router.activeSandbox = targetId;
      const res = Store.visitSandbox(targetId);
      if (res.firstVisit) showToast(`✨ 首次探索原理沙盒，获得 +${res.xpGained} XP！`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  }

  function openLesson(lessonId) {
    router.view = 'lesson';
    router.activeLessonId = lessonId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  }

  function findRecommendedNextLesson() {
    const DATA = window.XuanXue.DATA;
    const Store = window.XuanXue.Store;
    const done = Store.getState().completedLessons;
    for (const d of DATA.DISCIPLINES) {
      if (!Store.isStageUnlocked(d.stage)) continue;
      const list = DATA.LESSONS[d.id] || [];
      for (const l of list) {
        if (!done[l.id]) return { discipline: d, lesson: l };
      }
    }
    return { discipline: DATA.DISCIPLINES[0], lesson: DATA.LESSONS.bazi[0] };
  }

  function renderHeader() {
    const Store = window.XuanXue.Store;
    const state = Store.getState();
    const rankInfo = Store.getRank();
    const wrongCnt = state.wrongQuestions.length;

    const navItems = [
      { id: 'roadmap', label: '学习路线图', icon: '✦' },
      { id: 'sandboxes', label: '原理沙盒 (7)', icon: '⚙' },
      { id: 'workshop', label: '实战工坊', icon: '🔮' },
      { id: 'bridge', label: '东西方对照', icon: '☯' },
      { id: 'profile', label: `我的档案${wrongCnt ? ` (${wrongCnt})` : ''}`, icon: '📜' }
    ];

    document.getElementById('appHeader').innerHTML = `
      <div class="header-inner">
        <button class="brand-btn" data-nav="roadmap">
          <span class="brand-sigil">❂</span>
          <span class="brand-text">
            <strong>星易秘境</strong>
            <small>东西方玄学互动学院</small>
          </span>
        </button>

        <nav class="main-nav" aria-label="主导航">
          ${navItems.map(item => `
            <button class="nav-pill ${router.view === item.id || (router.view === 'lesson' && item.id === 'roadmap') ? 'active' : ''}" data-nav="${item.id}">
              <span>${item.icon}</span> ${item.label}
            </button>
          `).join('')}
        </nav>

        <div class="header-status" data-nav="profile" role="button" tabindex="0" title="查看我的星辉成长与勋章">
          <span class="rank-pill">${rankInfo.current.badge} ${rankInfo.current.title}</span>
          <span class="xp-pill">${state.xp} XP</span>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.onclick = () => {
        const dest = btn.getAttribute('data-nav');
        router.view = dest;
        if (dest === 'sandboxes') {
          const res = Store.visitSandbox(router.activeSandbox);
          if (res.firstVisit) showToast(`✨ 首次开启原理沙盒，获得 +${res.xpGained} XP！`);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderApp();
      };
    });
  }

  function renderRoadmapView(main) {
    const DATA = window.XuanXue.DATA;
    const Store = window.XuanXue.Store;
    const state = Store.getState();
    const rankInfo = Store.getRank();
    const totalLessons = DATA.DISCIPLINES.reduce((acc, d) => acc + (DATA.LESSONS[d.id] || []).length, 0);
    const eastLessons = DATA.DISCIPLINES.filter(d => d.tradition === 'east').reduce((acc, d) => acc + (DATA.LESSONS[d.id] || []).length, 0);
    const westLessons = DATA.DISCIPLINES.filter(d => d.tradition === 'west').reduce((acc, d) => acc + (DATA.LESSONS[d.id] || []).length, 0);
    const weeklyMeta = DATA.WEEKLY_UPDATES || { schedule: '每周日 20:00 (Asia/Shanghai)', quota: '+2 节微课 & +4 道实战案', packs: [] };
    const packs = weeklyMeta.packs || [];
    const doneCount = Object.keys(state.completedLessons).length;
    const caseDoneCount = Object.keys(state.completedCases).length;
    const rec = findRecommendedNextLesson();

    main.innerHTML = `
      <section class="hero-sanctum">
        <div class="hero-astrolabe" aria-hidden="true">
          <svg viewBox="0 0 320 320" class="astrolabe-svg">
            <circle cx="160" cy="160" r="146" fill="none" stroke="rgba(227,190,116,0.22)" stroke-dasharray="4 6"/>
            <circle cx="160" cy="160" r="118" fill="none" stroke="rgba(79,209,197,0.2)"/>
            <circle cx="160" cy="160" r="88" fill="none" stroke="rgba(167,139,250,0.25)" stroke-dasharray="8 5"/>
            <polygon points="160,22 280,230 40,230" fill="none" stroke="rgba(227,190,116,0.16)"/>
            <polygon points="160,298 280,90 40,90" fill="none" stroke="rgba(167,139,250,0.16)"/>
            <text x="160" y="34" text-anchor="middle" fill="rgba(227,190,116,0.6)" font-size="14">☰</text>
            <text x="160" y="296" text-anchor="middle" fill="rgba(227,190,116,0.6)" font-size="14">☷</text>
            <text x="28" y="165" text-anchor="middle" fill="rgba(79,209,197,0.6)" font-size="14">☉</text>
            <text x="292" y="165" text-anchor="middle" fill="rgba(167,139,250,0.6)" font-size="14">☽</text>
          </svg>
        </div>

        <div class="hero-rws-fan" id="heroRwsFan" title="点击进入 1909 经典韦特塔罗工坊">
          <img src="assets/tarot/rws-00.jpg" alt="经典韦特 愚人" class="fan-c1"/>
          <img src="assets/tarot/rws-17.jpg" alt="经典韦特 星星" class="fan-c2"/>
          <img src="assets/tarot/rws-19.jpg" alt="经典韦特 太阳" class="fan-c3"/>
          <span class="fan-caption">✦ 1909 经典韦特原画已内置</span>
        </div>

        <div class="hero-content">
          <div class="hero-top-pills">
            <div class="hero-eyebrow">✦ ${totalLessons} 节深度与举一反三微课 · 78 张全副经典韦特 · ${DATA.CASES.length} 道多步实战案例</div>
            <button type="button" class="weekly-badge-btn" id="btnOpenWeeklyLog" title="查看每周自动扩库计划与历史更新日志">
              🌱 ${packs.length ? `每周自动更新 · 已更 ${packs.length} 期（最新 ${escapeHtml(packs[0].week)}）` : '已植入每周自动扩展引擎 · 每周日 20:00 自动扩库'}
            </button>
          </div>
          <h1>在星辰与易象之间，<br/><span class="gold-grad">真正学懂东西方千年智慧</span></h1>
          <p class="hero-lead">
            告别浅尝辄止与死记硬背！用 <strong>${totalLessons} 节可视化闯关与变式微课</strong> 从入门一路学到高阶举一反三，在 <strong>7 大原理沙盒</strong> 亲手推演十神、64 卦、梅花体用、星盘相位与紫微三方，再到 <strong>78 张全副韦特工坊与 ${DATA.CASES.length} 案实战考场（含随机模拟考）</strong> 练成独立断盘功力！
          </p>

          <div class="hero-actions">
            <button class="btn btn-gold btn-lg" id="btnContinueRec">
              ▶ ${doneCount === 0 ? '从第 1 课启程' : '继续下一课'}：${rec.discipline.name} · 第 ${rec.lesson.order} 课
            </button>
            <button class="btn btn-primary btn-lg" id="btnHeroCases">⚖️ 进入 ${DATA.CASES.length} 案实战考场 & 模拟考</button>
            <button class="btn btn-ghost btn-lg" id="btnHeroWorkshop">🃏 78 张韦特塔罗工坊</button>
          </div>

          <div class="hero-metrics">
            <div class="metric-card">
              <div class="metric-val">${doneCount} / ${totalLessons}</div>
              <div class="metric-lbl">微课已通关</div>
            </div>
            <div class="metric-card">
              <div class="metric-val">${Object.keys(state.sandboxVisited).length} / 7</div>
              <div class="metric-lbl">原理沙盒点亮</div>
            </div>
            <div class="metric-card">
              <div class="metric-val">${caseDoneCount} / ${DATA.CASES.length}</div>
              <div class="metric-lbl">实战断案通关</div>
            </div>
            <div class="metric-card">
              <div class="metric-val">${rankInfo.current.badge} ${rankInfo.current.title}</div>
              <div class="metric-lbl">${rankInfo.next ? `距「${rankInfo.next.title}」还差 ${rankInfo.next.minXp - state.xp} XP` : '已臻化境 ✧'}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="roadmap-controls">
        <div class="rc-left">
          <button class="btn btn-sm ${router.roadmapFilter === 'all' ? 'btn-gold' : 'btn-ghost'}" data-rf="all">全部 8 大体系 (${totalLessons}课)</button>
          <button class="btn btn-sm ${router.roadmapFilter === 'east' ? 'btn-primary' : 'btn-ghost'}" data-rf="east">☯ 东方体系 (${eastLessons}课)</button>
          <button class="btn btn-sm ${router.roadmapFilter === 'west' ? 'btn-primary' : 'btn-ghost'}" data-rf="west">☉ 西方体系 (${westLessons}课)</button>
        </div>
        <div class="rc-search">
          <span class="si-ic">🔍</span>
          <input type="text" id="inpRoadmapSearch" value="${escapeHtml(router.roadmapSearch)}" placeholder="速查 ${totalLessons} 节微课（如：藏干、权杖、飞宫、流年、举一反三...）"/>
          ${router.roadmapSearch ? `<button type="button" class="si-clear" id="btnClearRoadmapSearch">✕</button>` : ''}
        </div>
        <div class="rc-right">
          <button class="mode-switch ${state.freeExplore ? 'is-free' : ''}" id="btnToggleExplore" title="切换分阶段闯关或自由预览全部八大体系">
            <span class="ms-dot"></span>
            <span>${state.freeExplore ? '🔓 全域探索模式（全部阶段已开放）' : '🎓 循序渐进模式（完成上阶 2 课解锁下阶）'}</span>
          </button>
        </div>
      </section>

      ${(() => {
        const q = router.roadmapSearch.trim().toLowerCase();
        if (!q) return '';
        const hits = [];
        DATA.DISCIPLINES.forEach(d => {
          const unlocked = Store.isStageUnlocked(d.stage);
          (DATA.LESSONS[d.id] || []).forEach(l => {
            const hay = `${d.name} ${l.title} ${(l.slides || []).map(s => s.title).join(' ')}`.toLowerCase();
            if (hay.includes(q)) hits.push({ d, l, unlocked });
          });
        });
        return `
          <section class="panel roadmap-search-results fade-in">
            <div class="panel-head" style="margin-bottom:10px;">
              <div><strong>🔍 微课精准检索结果（命中 ${hits.length} 节）</strong></div>
              <button type="button" class="btn btn-sm btn-ghost" id="btnCloseSearchPanel">清空搜索</button>
            </div>
            ${hits.length ? `
              <div class="search-lesson-grid">
                ${hits.slice(0, 24).map(({ d, l, unlocked }) => `
                  <button type="button" class="lesson-row-btn ${state.completedLessons[l.id] ? 'done' : ''}" data-open-lesson="${l.id}" ${!unlocked ? 'disabled' : ''}>
                    <span class="tag ${d.tradition === 'east' ? 'tag-east' : 'tag-west'}" style="flex-shrink:0;">${d.icon} ${d.name} ${l.order}</span>
                    <span class="lr-title">${escapeHtml(l.title)}</span>
                    <span class="lr-go">${!unlocked ? '🔒 需解锁' : state.completedLessons[l.id] ? '复习' : '学习 →'}</span>
                  </button>
                `).join('')}
              </div>
            ` : `<div class="muted">没有找到包含「${escapeHtml(router.roadmapSearch)}」的课程，换个关键词试试吧！</div>`}
          </section>
        `;
      })()}

      <div class="stages-stack">
        ${DATA.STAGES.map(st => {
          const prog = Store.getStageUnlockProgress(st.stage);
          const discs = DATA.DISCIPLINES.filter(d => d.stage === st.stage && (router.roadmapFilter === 'all' || d.tradition === router.roadmapFilter));
          if (!discs.length) return '';

          return `
            <section class="stage-section ${prog.unlocked ? '' : 'is-locked'}">
              <div class="stage-header">
                <div>
                  <div class="stage-title-row">
                    <span class="stage-orb" style="background:${st.color}"></span>
                    <h2>${st.name}</h2>
                    ${prog.unlocked
                      ? `<span class="tag tag-gold">已解锁</span>`
                      : `<span class="tag tag-lock">🔒 需完成第 ${st.stage - 1} 阶任意 2 课（当前 ${prog.current}/${prog.required}）</span>`
                    }
                  </div>
                  <p class="muted">${st.subtitle}</p>
                </div>
                ${!prog.unlocked ? `<button class="btn btn-sm btn-ghost" data-unlock-free="1">🔓 切换自由探索提前看</button>` : ''}
              </div>

              <div class="disciplines-grid">
                ${discs.map(d => {
                  const lessons = DATA.LESSONS[d.id] || [];
                  const dDone = lessons.filter(l => !!state.completedLessons[l.id]).length;
                  const pct = Math.round((dDone / Math.max(1, lessons.length)) * 100);
                  const tradClass = d.tradition === 'east' ? 'tag-east' : 'tag-west';
                  const tradName = d.tradition === 'east' ? '东方体系' : '西方体系';

                  return `
                    <article class="disc-card ${prog.unlocked ? '' : 'locked-card'}">
                      <div class="disc-top">
                        <div class="disc-icon" style="color:${d.accent};border-color:${d.accent}44">${d.icon}</div>
                        <div class="disc-head-meta">
                          <div class="disc-tags">
                            <span class="tag ${tradClass}">${tradName}</span>
                            <span class="mini-chip">${d.difficulty}</span>
                            <span class="mini-chip">${d.duration}</span>
                          </div>
                          <h3>${d.name} <small class="muted">${d.en}</small></h3>
                        </div>
                      </div>

                      <p class="disc-tagline">${d.tagline}</p>
                      <div class="disc-tip">💡 ${d.beginnerTip}</div>

                      <div class="disc-progress">
                        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${d.accent}"></div></div>
                        <span class="muted">${dDone}/${lessons.length} 课</span>
                      </div>

                      ${(() => {
                        const curTab = router.discTrackTab[d.id] || 'all';
                        const isExp = !!router.discExpanded[d.id];
                        let filteredLessons = lessons;
                        if (curTab === 'base') filteredLessons = lessons.filter(l => l.order <= 3);
                        else if (curTab === 'adv') filteredLessons = lessons.filter(l => l.order >= 4 && l.order <= 6);
                        else if (curTab === 'deep') filteredLessons = lessons.filter(l => l.order >= 7 && l.order <= 12);
                        else if (curTab === 'transfer') filteredLessons = lessons.filter(l => l.order >= 13);

                        const visibleLessons = (curTab === 'all' && !isExp) ? filteredLessons.slice(0, 4) : filteredLessons;
                        const hiddenCount = filteredLessons.length - visibleLessons.length;

                        return `
                          <div class="disc-track-tabs">
                            <button type="button" class="dt-pill ${curTab === 'all' ? 'active' : ''}" data-dtab="${d.id}:all">全部(${lessons.length})</button>
                            <button type="button" class="dt-pill ${curTab === 'base' ? 'active' : ''}" data-dtab="${d.id}:base">筑基 1-3</button>
                            <button type="button" class="dt-pill ${curTab === 'adv' ? 'active' : ''}" data-dtab="${d.id}:adv">进阶 4-6</button>
                            <button type="button" class="dt-pill ${curTab === 'deep' ? 'active' : ''}" data-dtab="${d.id}:deep">精研 7-12</button>
                            <button type="button" class="dt-pill ${curTab === 'transfer' ? 'active' : ''}" data-dtab="${d.id}:transfer">🔄 举一反三</button>
                          </div>

                          <div class="disc-lesson-list">
                            ${visibleLessons.map(l => {
                              const isDone = !!state.completedLessons[l.id];
                              const hasTrans = l.order >= 13 || (l.slides || []).some(s => !!s.transfer);
                              return `
                                <button type="button" class="lesson-row-btn ${isDone ? 'done' : ''}" data-open-lesson="${l.id}" ${!prog.unlocked ? 'disabled' : ''}>
                                  <span class="lr-idx">${isDone ? '✓' : l.order}</span>
                                  <span class="lr-title">${escapeHtml(l.title)}${l.weeklyPack ? ' <em class="lr-new-tag">🆕 周更</em>' : ''}${hasTrans ? ' <em class="lr-tr-tag">🔄 变式</em>' : ''}</span>
                                  <span class="lr-go">${isDone ? '复习' : '学习 →'}</span>
                                </button>
                              `;
                            }).join('')}
                          </div>

                          ${curTab === 'all' && lessons.length > 4 ? `
                            <button type="button" class="disc-expand-btn" data-dexp="${d.id}">
                              ${isExp ? '▴ 收起课节列表' : `▾ 展开剩余 ${hiddenCount} 节精深与举一反三课（共 ${lessons.length} 课）`}
                            </button>
                          ` : ''}
                        `;
                      })()}

                      <div class="disc-footer">
                        <button type="button" class="btn btn-sm btn-ghost" data-jump-target="${d.sandboxId}">
                          ⚙ 打开「${d.sandboxName}」
                        </button>
                        <button type="button" class="btn btn-sm btn-ghost" data-jump-target="workshop-cases">
                          ⚖️ ${DATA.CASES.filter(c => c.disciplineId === d.id).length} 案实战
                        </button>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>
            </section>
          `;
        }).join('')}
      </div>
    `;

    main.querySelector('#btnContinueRec').onclick = () => openLesson(rec.lesson.id);
    const heroCasesBtn = main.querySelector('#btnHeroCases');
    if (heroCasesBtn) heroCasesBtn.onclick = () => { router.view = 'workshop'; router.activeWorkshop = 'cases'; renderApp(); };
    main.querySelector('#btnHeroWorkshop').onclick = () => { router.view = 'workshop'; router.activeWorkshop = 'tarot'; renderApp(); };
    const fanEl = main.querySelector('#heroRwsFan');
    if (fanEl) fanEl.onclick = () => { router.view = 'workshop'; router.activeWorkshop = 'tarot'; renderApp(); };
    const weeklyBtn = main.querySelector('#btnOpenWeeklyLog');
    if (weeklyBtn) weeklyBtn.onclick = () => openWeeklyLogModal();

    const rmSearch = main.querySelector('#inpRoadmapSearch');
    if (rmSearch) {
      rmSearch.oninput = (e) => {
        router.roadmapSearch = e.target.value;
        renderApp();
        const restored = document.getElementById('inpRoadmapSearch');
        if (restored) {
          restored.focus();
          restored.setSelectionRange(restored.value.length, restored.value.length);
        }
      };
    }
    const clrRm = main.querySelector('#btnClearRoadmapSearch');
    if (clrRm) clrRm.onclick = () => { router.roadmapSearch = ''; renderApp(); };
    const closeSp = main.querySelector('#btnCloseSearchPanel');
    if (closeSp) closeSp.onclick = () => { router.roadmapSearch = ''; renderApp(); };

    main.querySelectorAll('[data-dtab]').forEach(btn => {
      btn.onclick = () => {
        const [did, tab] = btn.getAttribute('data-dtab').split(':');
        router.discTrackTab[did] = tab;
        renderApp();
      };
    });
    main.querySelectorAll('[data-dexp]').forEach(btn => {
      btn.onclick = () => {
        const did = btn.getAttribute('data-dexp');
        router.discExpanded[did] = !router.discExpanded[did];
        renderApp();
      };
    });
    main.querySelector('#btnToggleExplore').onclick = () => {
      const nowFree = Store.toggleFreeExplore();
      showToast(nowFree ? '🔓 已开启全域探索模式，八大体系全部课节立即开放！' : '🎓 已恢复循序渐进分阶解锁模式');
      renderApp();
    };
    main.querySelectorAll('[data-unlock-free]').forEach(btn => {
      btn.onclick = () => {
        if (!Store.getState().freeExplore) Store.toggleFreeExplore();
        showToast('🔓 已为你开放全部 4 阶课程，祝探索愉快！');
        renderApp();
      };
    });
    main.querySelectorAll('[data-rf]').forEach(btn => {
      btn.onclick = () => { router.roadmapFilter = btn.getAttribute('data-rf'); renderApp(); };
    });
    main.querySelectorAll('[data-open-lesson]').forEach(btn => {
      btn.onclick = () => openLesson(btn.getAttribute('data-open-lesson'));
    });
    main.querySelectorAll('[data-jump-target]').forEach(btn => {
      btn.onclick = () => openTarget(btn.getAttribute('data-jump-target'));
    });
  }

  function renderSandboxesView(main) {
    const Store = window.XuanXue.Store;
    const visited = Store.getState().sandboxVisited;

    main.innerHTML = `
      <div class="section-banner">
        <div>
          <h2>⚙ 可视化原理交互沙盒（共 7 座实验室）</h2>
          <p class="muted">拒绝枯燥背书！通过点击、排盘、叠加、算例与连线，直观摸透东西方玄学底层运转规律。</p>
        </div>
      </div>

      <div class="sandbox-tabs-bar">
        ${SANDBOX_META.map(sb => `
          <button class="sb-tab ${sb.id === router.activeSandbox ? 'active' : ''} ${sb.tradition}" data-sb-select="${sb.id}">
            <span class="sb-icon">${sb.icon}</span>
            <span>${sb.name}</span>
            ${visited[sb.id] ? '<span class="sb-dot" title="已体验"></span>' : ''}
          </button>
        `).join('')}
      </div>

      <div id="sandboxMount" class="fade-in"></div>
    `;

    main.querySelectorAll('[data-sb-select]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-sb-select');
        router.activeSandbox = id;
        const res = Store.visitSandbox(id);
        if (res.firstVisit) showToast(`✨ 点亮新沙盒「${btn.textContent.trim()}」，获得 +${res.xpGained} XP！`);
        renderApp();
      };
    });

    const mount = main.querySelector('#sandboxMount');
    const renderer = window.XuanXue.Sandboxes[router.activeSandbox];
    if (renderer) renderer(mount);
  }

  function renderWorkshopView(main) {
    main.innerHTML = `
      <div class="section-banner">
        <div>
          <h2>🔮 实战模拟工坊与真实断案考场</h2>
          <p class="muted">光看懂不够，亲手抽牌解牌、铜钱起卦、分析真实案例，才是真正「学会」的最后一公里！</p>
        </div>
      </div>

      <div class="workshop-switcher">
        ${getWorkshopMeta().map(w => `
          <button class="ws-tab ${w.id === router.activeWorkshop ? 'active' : ''}" data-ws-select="${w.id}">
            <div class="ws-icon">${w.icon}</div>
            <div>
              <strong>${w.name}</strong>
              <p>${w.desc}</p>
            </div>
          </button>
        `).join('')}
      </div>

      <div id="workshopMount" class="fade-in"></div>
    `;

    main.querySelectorAll('[data-ws-select]').forEach(btn => {
      btn.onclick = () => {
        router.activeWorkshop = btn.getAttribute('data-ws-select');
        renderApp();
      };
    });

    const mount = main.querySelector('#workshopMount');
    const renderer = window.XuanXue.Workshops[router.activeWorkshop];
    if (renderer) renderer(mount);
  }

  function renderBridgeView(main) {
    const BRIDGE = window.XuanXue.DATA.EAST_WEST_BRIDGE;
    const SUITS = window.XuanXue.DATA.MINOR_SUITS;

    main.innerHTML = `
      <div class="section-banner">
        <div>
          <h2>☯ 东西方智慧对照总览：一通百通的秘诀</h2>
          <p class="muted">把东方的五行、易经、紫微、风水与西方的塔罗、占星、灵数、卢恩放在同一张星图上对比，记忆效率翻倍！</p>
        </div>
      </div>

      <div class="bridge-stack">
        ${BRIDGE.map(b => `
          <div class="panel bridge-card">
            <div class="bridge-dim-tag">✦ 对照维度：${b.dimension}</div>
            <div class="bridge-cols">
              <div class="bridge-col east">
                <h4>${b.eastTitle}</h4>
                <p>${b.eastDesc}</p>
              </div>
              <div class="bridge-vs">⇄</div>
              <div class="bridge-col west">
                <h4>${b.westTitle}</h4>
                <p>${b.westDesc}</p>
              </div>
            </div>
            <div class="callout callout-gold" style="margin-top:14px;">
              <div class="callout-title">⚡ 融会贯通心法</div>
              <p>${b.bridgeInsight}</p>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="panel" style="margin-top:20px;">
        <h3>🔥💧⚔️🪙 速查卡：西方四元素（塔罗/占星）× 东方五行映射</h3>
        <div class="suits-bridge-grid">
          ${SUITS.map(s => `
            <div class="suit-bcard">
              <div class="sb-head"><strong>${s.icon} ${s.name}</strong> <span class="tag tag-west">${s.element}元素</span></div>
              <p>${s.domain}</p>
              <div class="mini-chip" style="margin:6px 0;">☯ ${s.eastBridge}</div>
              <p class="muted" style="font-size:13px;">${s.keyTip}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel" style="margin-top:20px;">
        <h3>🧭 理性学玄学：给新手的 4 条清醒铁律</h3>
        <div class="creed-grid">
          <div class="creed-item"><strong>1. 命盘是天气预报，不是判决书</strong><p class="muted">知道要下雨是为了带伞，而不是坐在雨里认命。所有体系都在帮你看见趋势与盲区。</p></div>
          <div class="creed-item"><strong>2. 远离恐吓式营销与花钱消灾</strong><p class="muted">凡是说「你冲煞/犯太岁/缺某数必有大灾，快买高价法器改运」的，一律果断拉黑。</p></div>
          <div class="creed-item"><strong>3. 先学框架规律，绝不死背词典</strong><p class="muted">掌握生克、元素×模式、上下卦意象、三方四正这些骨架，细节都能现场推理出来。</p></div>
          <div class="creed-item"><strong>4. 以己为主，落回现实行动</strong><p class="muted">每一次抽牌、起卦、看盘，最后都应沉淀为一条明天就能落地的具体小动作！</p></div>
        </div>
      </div>
    `;
  }

  function renderProfileView(main) {
    const DATA = window.XuanXue.DATA;
    const Store = window.XuanXue.Store;
    const state = Store.getState();
    const rank = Store.getRank();

    main.innerHTML = `
      <div class="panel profile-hero">
        <div class="ph-left">
          <div class="rank-emblem">${rank.current.badge}</div>
          <div>
            <div class="muted">当前修行境界</div>
            <h2 style="margin:2px 0;">${rank.current.title} · ${state.xp} XP</h2>
            <p class="muted">${rank.current.desc}</p>
            <div class="progress-track" style="max-width:340px;margin-top:8px;">
              <div class="progress-fill" style="width:${rank.progress}%"></div>
            </div>
            <small class="muted">${rank.next ? `下一境界「${rank.next.title}」需 ${rank.next.minXp} XP` : '已达到最高境界 ✧'}</small>
          </div>
        </div>
        <div class="ph-actions">
          <button class="btn btn-sm btn-ghost" id="btnExportState">⬇ 导出学习进度备份</button>
          <label class="btn btn-sm btn-ghost" style="cursor:pointer;">
            ⬆ 导入备份
            <input type="file" id="inpImportState" accept=".json" style="display:none"/>
          </label>
          <button class="btn btn-sm btn-danger-ghost" id="btnResetState">↺ 重置进度</button>
        </div>
      </div>

      <div class="panel" style="margin-top:20px;">
        <h3>🏅 秘境成就勋章墙（已解锁 ${state.unlockedBadges.length} / ${DATA.BADGES.length}）</h3>
        <div class="badges-grid">
          ${DATA.BADGES.map(b => {
            const got = state.unlockedBadges.includes(b.id);
            return `
              <div class="badge-tile ${got ? 'unlocked' : 'locked'}">
                <div class="bt-icon">${b.icon}</div>
                <strong>${b.name}</strong>
                <p class="muted">${b.desc}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="sandbox-grid two-col" style="margin-top:20px;">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>📜 我的实操手账（${state.journal.length} 篇）</h3>
              <p class="muted">你在塔罗工坊与易经起卦工坊保存的解盘记录。</p>
            </div>
            <button class="btn btn-sm btn-gold" id="btnGoWriteJournal">+ 去实操记录</button>
          </div>
          ${state.journal.length ? `
            <div class="journal-list">
              ${state.journal.map(j => `
                <div class="journal-item">
                  <div class="ji-top">
                    <span class="tag ${j.type === 'iching' ? 'tag-east' : 'tag-west'}">${j.type === 'iching' ? '易经起卦' : '塔罗解牌'}</span>
                    <small class="muted">${new Date(j.createdAt).toLocaleString('zh-CN')}</small>
                    <button class="icon-del" data-del-journal="${j.id}" title="删除记录">✕</button>
                  </div>
                  <h4>${escapeHtml(j.title)}</h4>
                  <div class="ji-summary">${escapeHtml(j.summary)}</div>
                  <p class="muted">我的感悟：${escapeHtml(j.userNote)}</p>
                </div>
              `).join('')}
            </div>
          ` : `<div class="empty-box muted">还没有实操记录！去「实战工坊」抽一次塔罗或摇一卦，写下感悟并保存就能获得 +30 XP。</div>`}
        </div>

        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>📝 随堂错题复盘本（${state.wrongQuestions.length} 题）</h3>
              <p class="muted">微课测验答错的题目会自动收集在这里，彻底看懂后点「已掌握」消掉它！</p>
            </div>
          </div>
          ${state.wrongQuestions.length ? `
            <div class="wrong-list">
              ${state.wrongQuestions.map(w => `
                <div class="wrong-item">
                  <div class="wi-head">
                    <small class="tag tag-gold">${escapeHtml(w.lessonTitle)}</small>
                    <button class="btn btn-sm btn-ghost" data-clear-wrong="${w.id}">✓ 我已掌握</button>
                  </div>
                  <p><strong>题目：</strong>${escapeHtml(w.prompt)}</p>
                  <p class="wi-ans"><strong>核心答案：</strong>${escapeHtml(w.correctText)}</p>
                  <p class="muted">${escapeHtml(w.explanation)}</p>
                </div>
              `).join('')}
            </div>
          ` : `<div class="empty-box muted">✨ 太棒了！目前错题本干干净净，继续保持高准确率闯关吧！</div>`}
        </div>
      </div>
    `;

    main.querySelector('#btnGoWriteJournal').onclick = () => {
      router.view = 'workshop';
      router.activeWorkshop = 'tarot';
      renderApp();
    };
    main.querySelectorAll('[data-del-journal]').forEach(btn => {
      btn.onclick = () => {
        Store.deleteJournalEntry(btn.getAttribute('data-del-journal'));
        renderApp();
      };
    });
    main.querySelectorAll('[data-clear-wrong]').forEach(btn => {
      btn.onclick = () => {
        Store.removeWrongQuestion(btn.getAttribute('data-clear-wrong'));
        showToast('✓ 太棒了，又消灭了一道薄弱点！');
        renderApp();
      };
    });
    main.querySelector('#btnExportState').onclick = () => {
      const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `xingyi-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('✓ 学习进度 JSON 备份已导出！');
    };
    main.querySelector('#inpImportState').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJSON(reader.result);
          showToast('✓ 备份导入成功！');
          renderApp();
        } catch (err) {
          showToast('✗ 导入失败：文件格式无效');
        }
      };
      reader.readAsText(file);
    };
    main.querySelector('#btnResetState').onclick = () => {
      if (confirm('确定要清空所有本地学习进度、经验值、手账和错题本吗？此操作无法撤销。')) {
        Store.resetAll();
        showToast('已重置为初始状态');
        renderApp();
      }
    };
  }

  function openWeeklyLogModal() {
    const old = document.getElementById('weeklyLogModalPortal');
    if (old) old.remove();

    const DATA = window.XuanXue.DATA;
    const Store = window.XuanXue.Store;
    const meta = DATA.WEEKLY_UPDATES || { schedule: '每周日 20:00 (Asia/Shanghai)', quota: '', packs: [] };
    const packs = meta.packs || [];
    const discMap = {};
    (DATA.DISCIPLINES || []).forEach(d => { discMap[d.id] = d; });

    const portal = document.createElement('div');
    portal.id = 'weeklyLogModalPortal';
    portal.className = 'rws-modal-backdrop';
    portal.innerHTML = `
      <div class="rws-modal-card weekly-modal-card" role="dialog" aria-modal="true">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
          <div>
            <span class="tag tag-gold">🌱 自动内容生长引擎</span>
            <h3 style="margin:6px 0 4px;">星易秘境 · 每周自动扩展日志</h3>
            <p class="muted" style="margin:0;font-size:0.86rem;">计划节奏：<strong>${escapeHtml(meta.schedule)}</strong> ｜ 扩充定额：${escapeHtml(meta.quota)}</p>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" id="btnCloseWeeklyModal">✕ 关闭</button>
        </div>

        <div class="weekly-packs-list">
          ${packs.length ? packs.map(p => `
            <div class="weekly-pack-card">
              <div class="wp-head">
                <span class="tag tag-east">${escapeHtml(p.week)}</span>
                <strong>${escapeHtml(p.title)}</strong>
                <small class="muted" style="margin-left:auto;">${escapeHtml(p.date)}</small>
              </div>
              <p class="muted" style="margin:6px 0 10px;font-size:0.86rem;">${escapeHtml(p.summary)}</p>
              <div class="wp-items">
                ${(p.lessons || []).map(l => {
                  const d = discMap[l.disciplineId];
                  const unlocked = !d || Store.isStageUnlocked(d.stage);
                  return `
                    <button type="button" class="mini-chip clickable wp-jump-btn" data-wp-lesson="${escapeHtml(l.id)}" ${!unlocked ? 'title="开启全域探索即可直达"' : ''}>
                      📘 ${d ? `${d.icon} ${d.name}` : l.disciplineId} · 第${l.order}课：${escapeHtml(l.title.slice(0, 22))}${l.title.length > 22 ? '…' : ''}
                    </button>
                  `;
                }).join('')}
                ${(p.cases || []).map(c => {
                  const d = discMap[c.disciplineId];
                  return `
                    <button type="button" class="mini-chip clickable wp-jump-btn chip-transfer" data-wp-case="${escapeHtml(c.id)}">
                      ⚖️ ${d ? `${d.icon} ${d.name}` : c.disciplineId}：${escapeHtml(c.title.slice(0, 20))}${c.title.length > 20 ? '…' : ''}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('') : `
            <div class="empty-box muted">
              ✨ 自动扩库引擎与校验发布脚本已全部就绪！<br/>
              启用每周日 20:00 定时任务或完成首次试跑后，第一期周更扩展包（+2 节变式微课 & +4 道多步实战案例）将立刻展示在这里。
            </div>
          `}
        </div>
      </div>
    `;

    function close() {
      portal.remove();
      document.removeEventListener('keydown', onEsc);
    }
    function onEsc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onEsc);
    portal.onclick = (e) => { if (e.target === portal) close(); };
    portal.querySelector('#btnCloseWeeklyModal').onclick = close;

    portal.querySelectorAll('[data-wp-lesson]').forEach(btn => {
      btn.onclick = () => {
        const lid = btn.getAttribute('data-wp-lesson');
        if (!Store.getState().freeExplore) {
          // 若处于未解锁阶，自动友好提示或打开
          const did = lid.split('-')[0];
          const d = discMap[did];
          if (d && !Store.isStageUnlocked(d.stage)) {
            Store.toggleFreeExplore();
            showToast('🔓 已为你自动切换「全域探索模式」，直达本期周更新课！');
          }
        }
        close();
        openLesson(lid);
      };
    });
    portal.querySelectorAll('[data-wp-case]').forEach(btn => {
      btn.onclick = () => {
        close();
        router.view = 'workshop';
        router.activeWorkshop = 'cases';
        renderApp();
      };
    });

    document.body.appendChild(portal);
  }

  function renderApp() {
    const stalePortal = document.getElementById('rwsModalPortal');
    if (stalePortal) stalePortal.remove();
    const staleWeekly = document.getElementById('weeklyLogModalPortal');
    if (staleWeekly) staleWeekly.remove();
    renderHeader();
    const main = document.getElementById('appMain');
    if (!main) return;

    if (router.view === 'roadmap') {
      renderRoadmapView(main);
    } else if (router.view === 'lesson') {
      window.XuanXue.LessonEngine.renderLesson(main, router.activeLessonId, {
        onExit: () => { router.view = 'roadmap'; renderApp(); },
        onOpenLesson: (lid) => openLesson(lid),
        onOpenTarget: (tid) => openTarget(tid)
      });
    } else if (router.view === 'sandboxes') {
      renderSandboxesView(main);
    } else if (router.view === 'workshop') {
      renderWorkshopView(main);
    } else if (router.view === 'bridge') {
      renderBridgeView(main);
    } else if (router.view === 'profile') {
      renderProfileView(main);
    }
  }

  // 生成带微弱鼠标星轨连线的沉浸式星海画布
  function initStarfield() {
    const canvas = document.getElementById('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    const mouse = { x: -999, y: -999 };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener('mouseleave', () => { mouse.x = -999; mouse.y = -999; });

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(125, Math.floor((canvas.width * canvas.height) / 13000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.08,
        vy: (Math.random() - 0.5) * 0.08,
        r: Math.random() * 1.6 + 0.4,
        a: Math.random() * 0.65 + 0.2,
        speed: Math.random() * 0.008 + 0.003,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() < 0.3 ? '227,190,116' : Math.random() < 0.55 ? '167,139,250' : '226,232,240'
      }));
    }

    let lastFrame = 0;
    function draw(t) {
      if (document.hidden) {
        requestAnimationFrame(draw);
        return;
      }
      if (t - lastFrame < 55) {
        requestAnimationFrame(draw);
        return;
      }
      lastFrame = t;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.x = (s.x + s.vx * 2.4 + canvas.width) % canvas.width;
        s.y = (s.y + s.vy * 2.4 + canvas.height) % canvas.height;
        const alpha = s.a * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint},${alpha.toFixed(3)})`;
        ctx.fill();

        // 鼠标附近轻柔点亮星轨连线
        const dx = s.x - mouse.x;
        const dy = s.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(227,190,116,${((1 - dist / 135) * 0.22).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      draw(0);
    } else {
      requestAnimationFrame(draw);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStarfield();
    window.XuanXue.Store.subscribe(() => renderHeader());
    renderApp();
  });
})();
