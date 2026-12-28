/* ==========================================================================
   星易秘境 · 闯关式微课与多题型随堂测验引擎 2.0 (lessonEngine.js)
   升级：内置每页专属动态可视化教具 + 配对连线 + 庆贺星尘粒子特效
   ========================================================================== */
(function () {
  window.XuanXue = window.XuanXue || {};

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function burstStardust() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#f5d896', '#e3be74', '#4fd1c5', '#a78bfa', '#fb7185'];
    const wrap = document.createElement('div');
    wrap.className = 'stardust-burst';
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('span');
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.3;
      const dist = 60 + Math.random() * 140;
      p.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
      p.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 40)}px`);
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = `${(Math.random() * 0.14).toFixed(2)}s`;
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1150);
  }

  function renderLesson(container, lessonId, callbacks) {
    const DATA = window.XuanXue.DATA;
    const Store = window.XuanXue.Store;
    const Visuals = window.XuanXue.LessonVisuals;

    let lesson = null;
    let discipline = null;
    let disciplineLessons = [];

    for (const d of DATA.DISCIPLINES) {
      const list = DATA.LESSONS[d.id] || [];
      const found = list.find(l => l.id === lessonId);
      if (found) {
        lesson = found;
        discipline = d;
        disciplineLessons = list;
        break;
      }
    }

    if (!lesson || !discipline) {
      container.innerHTML = `<div class="panel"><p>未找到课程：${escapeHtml(lessonId)}</p></div>`;
      return;
    }

    const totalSteps = lesson.slides.length + lesson.quizzes.length;
    const session = {
      phase: 'slides',
      slideIdx: 0,
      quizIdx: 0,
      correctCount: 0,
      quizAnswered: false,
      matchState: null,
      completionResult: null,
      transferTab: 'both' // 'both' | 'base' | 'twist'
    };

    function initMatchState(q) {
      const rightItems = shuffle(q.pairs.map((p, idx) => ({ idx, text: p.right })));
      session.matchState = {
        selectedLeft: null,
        matched: {},
        rightItems,
        hadMistake: false,
        feedbackMsg: ''
      };
    }

    function currentProgressPct() {
      if (session.phase === 'complete') return 100;
      const done = session.phase === 'slides'
        ? session.slideIdx
        : lesson.slides.length + session.quizIdx + (session.quizAnswered ? 1 : 0);
      return Math.round((done / totalSteps) * 100);
    }

    function draw() {
      const pct = currentProgressPct();
      const tradLabel = discipline.tradition === 'east' ? '东方玄学' : '西方神秘学';
      const tradClass = discipline.tradition === 'east' ? 'tag-east' : 'tag-west';

      let bodyHtml = '';

      if (session.phase === 'slides') {
        const slide = lesson.slides[session.slideIdx];
        const isLastSlide = session.slideIdx === lesson.slides.length - 1;

        bodyHtml = `
          <div class="lesson-card fade-in">
            <div class="lesson-step-label">
              <span class="step-pill">图解微课 ${session.slideIdx + 1} / ${lesson.slides.length}</span>
              <span class="muted">先玩上方互动图解，再扫一眼精华要点 · 预计 ${escapeHtml(lesson.duration)}</span>
            </div>
            <h2 class="lesson-slide-title">${escapeHtml(slide.title)}</h2>
            <p class="lesson-lead">${escapeHtml(slide.body)}</p>

            <!-- 专属动态可视化互动教具区 -->
            <div id="lessonVisualSlot" class="lesson-visual-slot"></div>

            <div class="lesson-points visual-grid">
              ${slide.points.map((pt, idx) => `
                <div class="lesson-point">
                  <div class="lesson-point-label"><span class="lp-num">${idx + 1}</span> ${escapeHtml(pt.label)}</div>
                  <div class="lesson-point-text">${escapeHtml(pt.text)}</div>
                </div>
              `).join('')}
            </div>

            ${slide.transfer ? `
              <div class="transfer-lab-box fade-in">
                <div class="tl-head">
                  <div class="tl-title">🔄 举一反三 · 变式对比推演</div>
                  <div class="tl-tabs">
                    <button type="button" class="tl-tab ${session.transferTab === 'both' ? 'active' : ''}" data-ttab="both">双栏对照</button>
                    <button type="button" class="tl-tab ${session.transferTab === 'base' ? 'active' : ''}" data-ttab="base">原题情境</button>
                    <button type="button" class="tl-tab ${session.transferTab === 'twist' ? 'active' : ''}" data-ttab="twist">⚡ 变量翻转</button>
                  </div>
                </div>
                <div class="tl-grid ${session.transferTab === 'both' ? 'two-col' : 'single-col'}">
                  ${session.transferTab !== 'twist' ? `
                    <div class="tl-card tl-base">
                      <span class="tl-badge">📌 原题基准</span>
                      <p>${escapeHtml(slide.transfer.base)}</p>
                    </div>
                  ` : ''}
                  ${session.transferTab !== 'base' ? `
                    <div class="tl-card tl-twist">
                      <span class="tl-badge twist">⚡ 换一个变量瞬间翻转</span>
                      <p>${escapeHtml(slide.transfer.twist)}</p>
                    </div>
                  ` : ''}
                </div>
              </div>
            ` : ''}

            ${slide.mnemonic ? `
              <div class="callout callout-gold">
                <div class="callout-title">✦ 一句话记忆口诀</div>
                <p>${escapeHtml(slide.mnemonic)}</p>
              </div>
            ` : ''}

            ${slide.pitfall ? `
              <div class="callout callout-warn">
                <div class="callout-title">⚑ 新手避坑指南</div>
                <p>${escapeHtml(slide.pitfall)}</p>
              </div>
            ` : ''}

            <div class="lesson-nav-row">
              <button class="btn btn-ghost" id="btnPrevSlide" ${session.slideIdx === 0 ? 'disabled' : ''}>← 上一页</button>
              <div class="slide-dots">
                ${lesson.slides.map((_, i) => `<span class="dot ${i === session.slideIdx ? 'active' : i < session.slideIdx ? 'done' : ''}"></span>`).join('')}
              </div>
              <button class="btn btn-primary" id="btnNextSlide">
                ${isLastSlide ? '进入随堂小练 →' : '下一页 →'}
              </button>
            </div>
          </div>
        `;
      } else if (session.phase === 'quiz') {
        const q = lesson.quizzes[session.quizIdx];
        const isLastQuiz = session.quizIdx === lesson.quizzes.length - 1;
        const typeLabel = q.type === 'match' ? '互动配对连线' : q.type === 'tf' ? '正误辨析' : '场景理解题';

        let quizBody = '';

        if (q.type === 'choice') {
          quizBody = `
            <div class="quiz-options">
              ${q.options.map((opt, idx) => {
                let cls = 'quiz-option';
                if (session.quizAnswered) {
                  if (idx === q.answer) cls += ' correct';
                  else if (idx === session.selectedOption) cls += ' wrong';
                }
                return `
                  <button class="${cls}" data-opt="${idx}" ${session.quizAnswered ? 'disabled' : ''}>
                    <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                    <span class="opt-text">${escapeHtml(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          `;
        } else if (q.type === 'tf') {
          const tfOpts = [
            { val: true, label: '✓ 正确（符合规律）' },
            { val: false, label: '✗ 错误（新手常见误区）' }
          ];
          quizBody = `
            <div class="quiz-tf-grid">
              ${tfOpts.map(item => {
                let cls = 'quiz-tf-btn';
                if (session.quizAnswered) {
                  if (item.val === q.answer) cls += ' correct';
                  else if (item.val === session.selectedOption) cls += ' wrong';
                }
                return `<button class="${cls}" data-tf="${item.val}" ${session.quizAnswered ? 'disabled' : ''}>${item.label}</button>`;
              }).join('')}
            </div>
          `;
        } else if (q.type === 'match') {
          if (!session.matchState) initMatchState(q);
          const ms = session.matchState;
          const allMatched = Object.keys(ms.matched).length === q.pairs.length;
          quizBody = `
            <div class="match-hint muted">先点击左侧一个概念，再点击右侧对应的解释完成配对：</div>
            <div class="match-grid">
              <div class="match-col">
                ${q.pairs.map((p, idx) => {
                  const isDone = !!ms.matched[idx];
                  const isSel = ms.selectedLeft === idx;
                  return `
                    <button class="match-chip ${isDone ? 'matched' : ''} ${isSel ? 'selected' : ''}" data-left="${idx}" ${isDone ? 'disabled' : ''}>
                      <span>${escapeHtml(p.left)}</span>
                      ${isDone ? '<span class="match-check">✓</span>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>
              <div class="match-col">
                ${ms.rightItems.map(item => {
                  const isDone = !!ms.matched[item.idx];
                  return `
                    <button class="match-chip ${isDone ? 'matched' : ''}" data-right="${item.idx}" ${isDone ? 'disabled' : ''}>
                      <span>${escapeHtml(item.text)}</span>
                      ${isDone ? '<span class="match-check">✓</span>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
            ${ms.feedbackMsg ? `<div class="match-feedback ${ms.feedbackType || ''}">${escapeHtml(ms.feedbackMsg)}</div>` : ''}
            ${!allMatched ? `<div class="match-tools"><button class="btn btn-sm btn-ghost" id="btnMatchHint">💡 提示一对</button></div>` : ''}
          `;
        }

        bodyHtml = `
          <div class="lesson-card fade-in">
            <div class="lesson-step-label">
              <span class="step-pill pill-quiz">随堂检验 ${session.quizIdx + 1} / ${lesson.quizzes.length} · ${typeLabel}</span>
              <span class="muted">答错也不怕，随时看详解！</span>
            </div>
            <h2 class="quiz-prompt">${escapeHtml(q.prompt)}</h2>
            ${quizBody}

            ${session.quizAnswered ? `
              <div class="quiz-explanation fade-in ${session.lastCorrect ? 'is-right' : 'is-wrong'}">
                <div class="exp-head">
                  ${session.lastCorrect ? '✦ 回答正确，完全抓住了核心逻辑！' : '↺ 差一点点！已为你记入错题本，看懂底层原理就赚到了：'}
                </div>
                <p>${escapeHtml(q.explanation)}</p>
              </div>
              <div class="lesson-nav-row" style="justify-content:flex-end;">
                <button class="btn btn-primary" id="btnNextQuiz">
                  ${isLastQuiz ? '完成本节微课并领取经验 ✦' : '下一题 →'}
                </button>
              </div>
            ` : ''}
          </div>
        `;
      } else if (session.phase === 'complete') {
        const res = session.completionResult;
        const acc = Math.round((session.correctCount / Math.max(1, lesson.quizzes.length)) * 100);
        const nextLesson = disciplineLessons.find(l => l.order === lesson.order + 1);

        bodyHtml = `
          <div class="lesson-card complete-card fade-in">
            <div class="complete-emblem">✦</div>
            <h2>恭喜通关本节微课！</h2>
            <p class="muted">${escapeHtml(discipline.name)} · 第 ${lesson.order} 课《${escapeHtml(lesson.title)}》</p>

            <div class="complete-stats">
              <div class="stat-pill">
                <div class="stat-num">${acc}%</div>
                <div class="stat-lbl">随堂正确率</div>
              </div>
              <div class="stat-pill gold">
                <div class="stat-num">+${res.xpGained} XP</div>
                <div class="stat-lbl">获得星辉经验</div>
              </div>
              <div class="stat-pill">
                <div class="stat-num">${session.correctCount}/${lesson.quizzes.length}</div>
                <div class="stat-lbl">一次答对题数</div>
              </div>
            </div>

            ${res.newBadges && res.newBadges.length ? `
              <div class="badge-unlock-banner">
                <strong>🎉 解锁新成就勋章：</strong>
                ${res.newBadges.map(b => `<span class="badge-chip">${b.icon} ${escapeHtml(b.name)}</span>`).join('')}
              </div>
            ` : ''}

            <div class="complete-next-box">
              <div class="callout callout-gold">
                <div class="callout-title">⚡ 趁热打铁：马上动手练才会真正记住！</div>
                <p>看懂原理只是第一步，去对应的交互沙盒或实战工坊亲手点一遍，记忆留存率立刻提升 3 倍。</p>
                <div style="margin-top:12px;">
                  <button class="btn btn-gold" id="btnGoSandbox">✨ ${escapeHtml(lesson.sandboxHint ? lesson.sandboxHint.label : '打开配套交互沙盒')}</button>
                </div>
              </div>
            </div>

            <div class="lesson-nav-row">
              <button class="btn btn-ghost" id="btnBackHome">← 返回学习路线图</button>
              ${nextLesson
                ? `<button class="btn btn-primary" id="btnNextLesson">继续下一课：${escapeHtml(nextLesson.title)} →</button>`
                : `<button class="btn btn-primary" id="btnGoCases">去「你来断一断」实战考场检验 →</button>`
              }
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="lesson-shell">
          <div class="lesson-topbar">
            <button class="btn btn-ghost btn-sm" id="btnExitLesson">← 返回路线图</button>
            <div class="lesson-meta-head">
              <span class="tag ${tradClass}">${tradLabel}</span>
              <span class="lesson-disc-name">${discipline.icon} ${escapeHtml(discipline.name)} · 第 ${lesson.order} 课</span>
            </div>
            <div class="lesson-progress-wrap">
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <span class="progress-pct">${pct}%</span>
            </div>
          </div>
          ${bodyHtml}
        </div>
      `;

      // 挂载本页专属互动图解教具
      if (session.phase === 'slides' && Visuals) {
        const slot = container.querySelector('#lessonVisualSlot');
        Visuals.mountVisual(slot, lesson.id, session.slideIdx);
      }

      bindEvents();
    }

    function bindEvents() {
      const exitBtn = container.querySelector('#btnExitLesson');
      if (exitBtn) exitBtn.onclick = () => callbacks.onExit();

      if (session.phase === 'slides') {
        const prev = container.querySelector('#btnPrevSlide');
        const next = container.querySelector('#btnNextSlide');
        if (prev) prev.onclick = () => {
          if (session.slideIdx > 0) {
            session.slideIdx--;
            session.transferTab = 'both';
            draw();
          }
        };
        if (next) next.onclick = () => {
          if (session.slideIdx < lesson.slides.length - 1) {
            session.slideIdx++;
            session.transferTab = 'both';
          } else {
            session.phase = 'quiz';
            session.quizIdx = 0;
            session.quizAnswered = false;
            session.matchState = null;
          }
          draw();
        };
        container.querySelectorAll('[data-ttab]').forEach(btn => {
          btn.onclick = () => {
            session.transferTab = btn.getAttribute('data-ttab');
            draw();
          };
        });
      } else if (session.phase === 'quiz') {
        const q = lesson.quizzes[session.quizIdx];

        if (q.type === 'choice' && !session.quizAnswered) {
          container.querySelectorAll('[data-opt]').forEach(btn => {
            btn.onclick = () => {
              const idx = Number(btn.getAttribute('data-opt'));
              session.selectedOption = idx;
              session.quizAnswered = true;
              session.lastCorrect = idx === q.answer;
              if (session.lastCorrect) {
                session.correctCount++;
              } else {
                Store.addWrongQuestion({
                  id: q.id,
                  lessonId: lesson.id,
                  lessonTitle: `${discipline.name} · ${lesson.title}`,
                  prompt: q.prompt,
                  correctText: q.options[q.answer],
                  explanation: q.explanation
                });
              }
              draw();
            };
          });
        }

        if (q.type === 'tf' && !session.quizAnswered) {
          container.querySelectorAll('[data-tf]').forEach(btn => {
            btn.onclick = () => {
              const val = btn.getAttribute('data-tf') === 'true';
              session.selectedOption = val;
              session.quizAnswered = true;
              session.lastCorrect = val === q.answer;
              if (session.lastCorrect) {
                session.correctCount++;
              } else {
                Store.addWrongQuestion({
                  id: q.id,
                  lessonId: lesson.id,
                  lessonTitle: `${discipline.name} · ${lesson.title}`,
                  prompt: q.prompt,
                  correctText: q.answer ? '正确' : '错误',
                  explanation: q.explanation
                });
              }
              draw();
            };
          });
        }

        if (q.type === 'match' && !session.quizAnswered) {
          const ms = session.matchState;
          container.querySelectorAll('[data-left]').forEach(btn => {
            btn.onclick = () => {
              ms.selectedLeft = Number(btn.getAttribute('data-left'));
              ms.feedbackMsg = '';
              draw();
            };
          });
          container.querySelectorAll('[data-right]').forEach(btn => {
            btn.onclick = () => {
              if (ms.selectedLeft === null) {
                ms.feedbackMsg = '请先在左侧点选一个概念，再点右侧对应解释哦！';
                ms.feedbackType = 'warn';
                draw();
                return;
              }
              const rightIdx = Number(btn.getAttribute('data-right'));
              if (rightIdx === ms.selectedLeft) {
                ms.matched[rightIdx] = true;
                ms.selectedLeft = null;
                ms.feedbackMsg = '✓ 配对成功！';
                ms.feedbackType = 'ok';
                if (Object.keys(ms.matched).length === q.pairs.length) {
                  session.quizAnswered = true;
                  session.lastCorrect = !ms.hadMistake;
                  if (!ms.hadMistake) {
                    session.correctCount++;
                  } else {
                    Store.addWrongQuestion({
                      id: q.id,
                      lessonId: lesson.id,
                      lessonTitle: `${discipline.name} · ${lesson.title}`,
                      prompt: q.prompt,
                      correctText: q.pairs.map(p => `${p.left} ↔ ${p.right}`).join('；'),
                      explanation: q.explanation
                    });
                  }
                }
              } else {
                ms.hadMistake = true;
                ms.feedbackMsg = '✗ 这对不太匹配，再想想它对应的自然意象或核心作用！';
                ms.feedbackType = 'err';
              }
              draw();
            };
          });
          const hintBtn = container.querySelector('#btnMatchHint');
          if (hintBtn) {
            hintBtn.onclick = () => {
              const unmatched = q.pairs.findIndex((_, i) => !ms.matched[i]);
              if (unmatched >= 0) {
                ms.matched[unmatched] = true;
                ms.selectedLeft = null;
                ms.feedbackMsg = `💡 已帮你连好：「${q.pairs[unmatched].left}」↔「${q.pairs[unmatched].right}」`;
                ms.feedbackType = 'ok';
                if (Object.keys(ms.matched).length === q.pairs.length) {
                  session.quizAnswered = true;
                  session.lastCorrect = true;
                  session.correctCount++;
                }
                draw();
              }
            };
          }
        }

        const nextQuiz = container.querySelector('#btnNextQuiz');
        if (nextQuiz) {
          nextQuiz.onclick = () => {
            if (session.quizIdx < lesson.quizzes.length - 1) {
              session.quizIdx++;
              session.quizAnswered = false;
              session.selectedOption = null;
              session.matchState = null;
              draw();
            } else {
              session.completionResult = Store.completeLesson(lesson.id, session.correctCount, lesson.quizzes.length);
              session.phase = 'complete';
              burstStardust();
              draw();
            }
          };
        }
      } else if (session.phase === 'complete') {
        const backBtn = container.querySelector('#btnBackHome');
        if (backBtn) backBtn.onclick = () => callbacks.onExit();

        const sandboxBtn = container.querySelector('#btnGoSandbox');
        if (sandboxBtn) {
          sandboxBtn.onclick = () => {
            const target = lesson.sandboxHint ? lesson.sandboxHint.id : discipline.sandboxId;
            callbacks.onOpenTarget(target);
          };
        }

        const nextLessonBtn = container.querySelector('#btnNextLesson');
        if (nextLessonBtn) {
          const nextLesson = disciplineLessons.find(l => l.order === lesson.order + 1);
          nextLessonBtn.onclick = () => callbacks.onOpenLesson(nextLesson.id);
        }

        const casesBtn = container.querySelector('#btnGoCases');
        if (casesBtn) casesBtn.onclick = () => callbacks.onOpenTarget('workshop-cases');
      }
    }

    draw();
  }

  window.XuanXue.LessonEngine = { renderLesson, burstStardust };
})();
