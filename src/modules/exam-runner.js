// Module thực thi bài kiểm tra (tách từ src/main.js - Giai đoạn 4.1)
;(function (root) {
    const app = root.app || (root.app = {});
    app.exam = {
        filters: { subject: '', period: '' },
        state: { questions: [], name: '', historyDetails: [], score: 0, adminclasslevel: '4', examId: null, questId: null, attemptId: null, finished: false },

        setAdminClass(level, btn) {
            this.state.adminclasslevel = level;
            const group = btn.parentElement;
            group.querySelectorAll('.btn-opt').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        },

        setFilter(key, val, el) {
            this.filters[key] = val;
            const group = el.parentElement;
            if (group) {
                group.querySelectorAll('.btn-opt').forEach(b => b.classList.remove('active'));
                group.querySelectorAll('.subject-box').forEach(b => b.classList.remove('active'));
                group.querySelectorAll('.btn-opt[aria-pressed], .subject-box').forEach(b => b.setAttribute('aria-pressed', 'false'));
            }
            el.classList.add('active');
            el.setAttribute('aria-pressed', 'true');
        },
        periodMatches(examPeriod, selectedPeriod) {
            const normalize = value => String(value || '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
            const examValue = normalize(examPeriod);
            const selectedValue = normalize(selectedPeriod);
            if (examValue === selectedValue) return true;
            const newScopeAliases = {
                'học kỳ 1': new Set(['giữa kỳ 1', 'cuối kỳ 1']),
                'học kỳ 2': new Set(['giữa kỳ 2', 'cuối kỳ 2'])
            };
            return Boolean(newScopeAliases[examValue]?.has(selectedValue));
        },

        getQuestionType(question) {
            if (question?.type === 'Hoàn thành Bảng') return 'Hoàn thành Bảng';
            if (question?.type === 'Chọn nhiều Đúng/Sai') return 'Chọn nhiều Đúng/Sai';
            if (Array.isArray(question?.comparisonRows)) return 'Kéo thả';
            if (Array.isArray(question?.sequenceRounds) || question?.templateId === 'number.natural_sequence') return 'Chuỗi Quy luật';
            if (Array.isArray(question?.statements) || Array.isArray(question?.vnStatements)) return 'Đúng/Sai';
            const type = String(question.type || 'Trắc nghiệm').trim().normalize('NFC');
            if (type.includes('Đúng/Sai')) return 'Đúng/Sai';
            if (type.includes('So sánh')) return 'So sánh';
            if (type.includes('Chuỗi')) return 'Chuỗi Quy luật';
            if (type.includes('Kéo thả')) return 'Kéo thả';
            if (type.includes('Đối chiếu')) return 'Đối chiếu trùng khớp';
            if (type.includes('Điền')) return 'Điền khuyết';
            return 'Trắc nghiệm';
        },
        normalizeAnswer(value) {
            return String(value || '').trim().normalize('NFC').replace(/\s+/g, ' ').toLocaleLowerCase('vi-VN');
        },
        renderSimpleChoices(index, choices) {
            return choices.map(choice => `<label class="exam-opt-label"><input type="radio" name="exam_q_${index}" value="${app.data.sanitizeHTML(choice)}"> ${app.data.sanitizeHTML(choice)}</label>`).join('');
        },
        renderVietnameseExcerpt(question) {
            const esc = value => app.data.sanitizeHTML(value ?? '');
            const titleHtml = question?.passageTitle
                ? `<div class="exam-vn-excerpt__title"><strong>${esc(question.passageTitle)}</strong></div>`
                : '';
            const paragraphs = String(question?.passage || '').split('\n').map(line => line.trim()).filter(Boolean);
            const bodyHtml = paragraphs.map(line => `<p style="margin:4px 0;">${esc(line)}</p>`).join('');
            return `<div class="exam-vn-excerpt" style="margin:8px 0 12px; padding:10px 14px; border-radius:10px; border:1.5px solid rgba(147,197,253,0.55); background:rgba(15,43,78,0.45); line-height:1.55;">${titleHtml}${bodyHtml}</div>`;
        },
        renderQuestionInput(question, index) {
            if (question?.type === 'Hoàn thành Bảng') return window.CompleteTableTemplates.markup(question,index);
            window.MultiSelectTemplates?.normalizePrompts(question);
            if (question?.type === 'Chọn nhiều Đúng/Sai') return window.MultiSelectTemplates.examMarkup(question, index);
            if (question?.authoringParts) return question.authoringParts.map((part, n) => `<fieldset class="exam-true-false-row" data-authoring-part="${index}:${n}"><legend>${app.data.sanitizeHTML(`${n + 1}. ${part.q}`)}</legend>${this.renderQuestionInput(part, `ap_${index}_${n}`)}</fieldset>`).join('');
            if (question?.quickPractice) window.Grade4VietnameseTemplates?.updateQuestionWording?.(question);
            const type = this.getQuestionType(question);
            const options = question.options || [];
            if (question?.quickPractice) {
                if (window.Grade4VietnameseTemplates?.validateQuestion?.(question)) return '<p>Câu hỏi chưa đủ căn cứ kiểm chứng.</p>';
                const esc = value => app.data.sanitizeHTML(value ?? '');
                if (question.vnFormat === 'mcq') {
                    return `${this.renderVietnameseExcerpt(question)}${this.renderSimpleChoices(`vn_mcq_${index}`, options)}`;
                }
                if (question.vnFormat === 'drag_drop') {
                    const segs = question.clozeSegments || [];
                    const tiles = question.dragTiles || [];
                    const choices = tiles.map(tile => `<option value="${esc(tile)}">${esc(tile)}</option>`).join('');
                    const titleHtml = question.passageTitle
                        ? `<div class="exam-vn-excerpt__title"><strong>${esc(question.passageTitle)}</strong></div>`
                        : '';
                    let clozeHtml = '';
                    for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
                        if (segs[slotIdx]) clozeHtml += esc(segs[slotIdx]);
                        clozeHtml += ` <select class="form-input" data-exam-vn-slot="${index}" data-slot="${slotIdx}" aria-label="Ô trống số ${slotIdx + 1}" style="display:inline-block; width:auto; min-width:140px; margin:3px 4px; padding:4px 8px;"><option value="">(${slotIdx + 1}) -- Chọn --</option>${choices}</select> `;
                    }
                    if (segs[4]) clozeHtml += esc(segs[4]);
                    const bankHtml = `<div style="margin-top:8px; font-size:0.92em; opacity:0.92;"><strong>Từ ngữ cho sẵn:</strong> ${tiles.map(t => `<span style="display:inline-block; margin:2px 4px; padding:2px 8px; border-radius:6px; border:1px solid rgba(251,191,36,0.6);">${esc(t)}</span>`).join('')}</div>`;
                    return `<div class="exam-vn-excerpt" style="margin:8px 0 12px; padding:10px 14px; border-radius:10px; border:1.5px solid rgba(147,197,253,0.55); background:rgba(15,43,78,0.45); line-height:1.8;">${titleHtml}<div>${clozeHtml}</div>${bankHtml}</div>`;
                }
                if (question.vnFormat === 'true_false') {
                    const stmts = question.vnStatements || [];
                    return `${this.renderVietnameseExcerpt(question)}${stmts.map((stmt, part) => `<fieldset class="exam-true-false-row"><legend>${esc(`${part + 1}) ${stmt.text || ''}`)}</legend>${this.renderSimpleChoices(`vn_tf_${index}_${part}`, ['Đúng', 'Sai'])}</fieldset>`).join('')}`;
                }
                if (Array.isArray(question.subquestions)) {
                    return `${question.passage ? `<p>${esc(question.passage)}</p>` : ''}${question.subquestions.map((part, i) => `<fieldset class="exam-true-false-row"><legend>${esc(`${part.label}) ${app.game.getSubquestionPrompt(question, part)}`)}</legend>${this.renderSimpleChoices(`viet_${index}_${i}`, part.options)}</fieldset>`).join('')}`;
                }
            }
            if (type === 'Trắc nghiệm' && Array.isArray(question.subquestions)) {
                return question.subquestions.map((subquestion, part) => `
                    <fieldset class="exam-true-false-row">
                        <legend>${app.data.sanitizeHTML(`${subquestion.label || String.fromCharCode(97 + part)}) ${app.game.getSubquestionPrompt(question, subquestion)}`)}</legend>
                        ${this.renderSimpleChoices(`mc_${index}_${part}`, subquestion.options || [])}
                    </fieldset>
                `).join('');
            }
            if (type === 'Trắc nghiệm') return this.renderSimpleChoices(index, options);
            if (type === 'Đúng/Sai' && Array.isArray(question.statements)) {
                return question.statements.map((statement, part) => `
                    <fieldset class="exam-true-false-row">
                        <legend>${app.data.sanitizeHTML(`${statement.label || String.fromCharCode(65 + part)}. ${statement.text || ''}`)}</legend>
                        ${this.renderSimpleChoices(`tf_${index}_${part}`, ['Đúng', 'Sai'])}
                    </fieldset>
                `).join('');
            }
            if (type === 'Đúng/Sai') return this.renderSimpleChoices(index, ['Đúng', 'Sai']);
            if (type === 'So sánh') return this.renderSimpleChoices(index, ['<', '>', '=']);
            if (type === 'Đối chiếu trùng khớp') {
                const leftItems = String(options[0] || '').split(',').map(item => item.trim()).filter(Boolean);
                const rightItems = String(options[1] || '').split(',').map(item => item.trim()).filter(Boolean);
                if (!leftItems.length || !rightItems.length) return '<p style="color:#dc2626;">Câu đối chiếu thiếu dữ liệu hai cột.</p>';
                const choices = rightItems.map(item => `<option value="${app.data.sanitizeHTML(item)}">${app.data.sanitizeHTML(item)}</option>`).join('');
                return leftItems.map((left, part) => `<label style="display:flex; gap:10px; align-items:center; margin:8px 0;"><span style="min-width:130px;">${app.data.sanitizeHTML(left)}</span><select class="form-input" data-exam-match="${index}" data-left="${app.data.sanitizeHTML(left)}"><option value="">-- Chọn --</option>${choices}</select></label>`).join('');
            }

            const blanks = (String(question.q || '').match(/___|\.\.\./g) || []).length;
            const ansCount = Array.isArray(question.statements)
                ? question.statements.length
                : app.game.getAnsArr(String(question.ans || '')).length;
            const inputCount = Math.max(1, blanks, ansCount);
            if (type === 'Kéo thả') {
                if (Array.isArray(question.comparisonRows)) {
                    return question.comparisonRows.map((row, part) => `<label style="display:flex; gap:10px; align-items:center; margin:8px 0;"><span>${app.data.sanitizeHTML(`${row.label || String.fromCharCode(97 + part)}) ${row.leftText} ___ ${row.rightText}`)}</span><select class="form-input" data-exam-part="${index}" data-part="${part}" style="max-width:180px;"><option value="">-- Chọn dấu --</option><option value=">">&gt;</option><option value="<">&lt;</option><option value="=">=</option></select></label>`).join('');
                }
                if (!options.length) return '<p style="color:#dc2626;">Câu kéo thả chưa có lựa chọn.</p>';
                const choices = options.map(item => `<option value="${app.data.sanitizeHTML(item)}">${app.data.sanitizeHTML(item)}</option>`).join('');
                return Array.from({ length: inputCount }, (_, part) => `<select class="form-input" data-exam-part="${index}" data-part="${part}" style="margin:5px; max-width:220px;"><option value="">-- Chọn đáp án ${part + 1} --</option>${choices}</select>`).join('');
            }
            return Array.from({ length: inputCount }, (_, part) => `<input type="text" class="fill-input" data-exam-part="${index}" data-part="${part}" style="max-width:400px; margin:5px;" placeholder="Nhập đáp án ${inputCount > 1 ? part + 1 : ''}">`).join('');
        },
        readQuestionAnswer(question, index) {
            if (question?.type === 'Hoàn thành Bảng') return window.CompleteTableTemplates.read(document,index);
            if (question?.type === 'Chọn nhiều Đúng/Sai') return window.MultiSelectTemplates.serialize([...document.querySelectorAll(`input[name="exam_selection_${index}"]:checked`)].map(input => input.value));
            if (question?.authoringParts) return question.authoringParts.map((part, n) => this.readQuestionAnswer(part, `ap_${index}_${n}`));
            if (question?.quickPractice) {
                if (question.vnFormat === 'mcq') {
                    return document.querySelector(`input[name="exam_q_vn_mcq_${index}"]:checked`)?.value || '';
                }
                if (question.vnFormat === 'drag_drop') {
                    return Array.from({ length: 4 }, (_, part) =>
                        document.querySelector(`[data-exam-vn-slot="${index}"][data-slot="${part}"]`)?.value?.trim() || ''
                    ).join(' | ');
                }
                if (question.vnFormat === 'true_false') {
                    return (question.vnStatements || []).map((_, part) =>
                        document.querySelector(`input[name="exam_q_vn_tf_${index}_${part}"]:checked`)?.value || ''
                    ).join(' | ');
                }
                if (Array.isArray(question.subquestions)) {
                    return question.subquestions.map((_, part) => document.querySelector(`input[name="exam_q_viet_${index}_${part}"]:checked`)?.value || '');
                }
            }
            const type = this.getQuestionType(question);
            if (type === 'Đúng/Sai' && Array.isArray(question.statements)) {
                return question.statements.map((_, part) =>
                    document.querySelector(`input[name="exam_q_tf_${index}_${part}"]:checked`)?.value || ''
                ).join(', ');
            }
            if (type === 'Trắc nghiệm' && Array.isArray(question.subquestions)) {
                return question.subquestions.map((_, part) => document.querySelector(`input[name="exam_q_mc_${index}_${part}"]:checked`)?.value || '').join(', ');
            }
            if (['Trắc nghiệm', 'Đúng/Sai', 'So sánh'].includes(type)) {
                return document.querySelector(`input[name="exam_q_${index}"]:checked`)?.value || '';
            }
            if (type === 'Đối chiếu trùng khớp') {
                return Array.from(document.querySelectorAll(`[data-exam-match="${index}"]`))
                    .map(select => `${select.dataset.left}:${select.value}`)
                    .join(', ');
            }
            return Array.from(document.querySelectorAll(`[data-exam-part="${index}"]`))
                .map(input => input.value.trim())
                .join(', ');
        },
        isAnswerCorrect(question, selected) {
            if (question?.type === 'Hoàn thành Bảng') return window.CompleteTableTemplates.score(question,selected).isCorrect;
            if (question?.type === 'Chọn nhiều Đúng/Sai') return window.MultiSelectTemplates.score(question, selected).isCorrect;
            if (question?.quickPractice) return app.game.calculateQuestionScore(question, selected).isCorrect;
            const type = this.getQuestionType(question);
            if (type === 'Đối chiếu trùng khớp') {
                const normalizePairs = value => String(value || '').split(',').map(pair => this.normalizeAnswer(pair)).filter(Boolean).sort();
                const chosen = normalizePairs(selected);
                const expected = normalizePairs(question.ans);
                return chosen.length === expected.length && chosen.every((pair, index) => pair === expected[index]);
            }
            if (['Điền khuyết', 'Chuỗi Quy luật', 'Kéo thả'].includes(type)) {
                const chosen = String(selected || '').split(',').map(value => this.normalizeAnswer(value));
                const expected = String(question.ans || '').split(',').map(value => this.normalizeAnswer(value));
                return chosen.length === expected.length && chosen.every((value, index) => value === expected[index]);
            }
            if (app.data.isSingleChoiceAnswer(question)) return app.game.calculateQuestionScore(question, selected).isCorrect;
            if (Array.isArray(question?.options) && question.options.length > 1) {
                const lowerSet = new Set(question.options.map(opt => this.normalizeAnswer(opt)));
                if (lowerSet.size < question.options.filter(Boolean).length) {
                    return String(selected || '').trim().normalize('NFC') === String(question.ans || '').trim().normalize('NFC');
                }
            }
            return this.normalizeAnswer(selected) === this.normalizeAnswer(question.ans);
        },
        applySavedAnswers(answers = []) {
            this.state.questions.forEach((question, index) => {
                if (question.type === 'Hoàn thành Bảng') { window.CompleteTableTemplates.restore(document,index,answers[index]); return; }
                if (question.type === 'Chọn nhiều Đúng/Sai') {
                    const selected = window.MultiSelectTemplates.decode(answers[index]);
                    document.querySelectorAll(`input[name="exam_selection_${index}"]`).forEach(input => {input.checked = selected.includes(input.value);});
                    return;
                }
                if (question.authoringParts) { window.AuthoringPlan.restore(question, index, answers[index]); return; }
                if (question.quickPractice) {
                    if (question.vnFormat === 'mcq') {
                        const val = Array.isArray(answers[index]) ? (answers[index][0] || '') : String(answers[index] || '');
                        document.querySelectorAll(`input[name="exam_q_vn_mcq_${index}"]`).forEach(input => { input.checked = input.value === val; });
                        return;
                    }
                    if (question.vnFormat === 'drag_drop') {
                        const parts = Array.isArray(answers[index])
                            ? answers[index]
                            : String(answers[index] || '').split('|').map(s => s.trim());
                        for (let part = 0; part < 4; part++) {
                            const sel = document.querySelector(`[data-exam-vn-slot="${index}"][data-slot="${part}"]`);
                            if (sel && parts[part]) sel.value = parts[part];
                        }
                        return;
                    }
                    if (question.vnFormat === 'true_false') {
                        const parts = Array.isArray(answers[index])
                            ? answers[index]
                            : String(answers[index] || '').split('|').map(s => s.trim());
                        (question.vnStatements || []).forEach((_, part) => {
                            const val = parts[part] || '';
                            document.querySelectorAll(`input[name="exam_q_vn_tf_${index}_${part}"]`).forEach(input => { input.checked = input.value === val; });
                        });
                        return;
                    }
                    if (Array.isArray(question.subquestions)) {
                        question.subquestions.forEach((_, part) => {
                            const selected = Array.isArray(answers[index]) ? (answers[index][part] || '') : '';
                            document.querySelectorAll(`input[name="exam_q_viet_${index}_${part}"]`).forEach(input => { input.checked = input.value === selected; });
                        });
                    }
                    return;
                }
                const selected = String(answers[index] || '');
                if (!selected) return;
                const type = this.getQuestionType(question);
                const values = selected.split(',').map(value => value.trim());
                if (type === 'Đúng/Sai' && Array.isArray(question.statements)) {
                    values.forEach((value, part) => {
                        const input = [...document.querySelectorAll(`input[name="exam_q_tf_${index}_${part}"]`)].find(item => item.value === value);
                        if (input) input.checked = true;
                    });
                } else if (type === 'Trắc nghiệm' && Array.isArray(question.subquestions)) {
                    values.forEach((value, part) => {
                        const input = [...document.querySelectorAll(`input[name="exam_q_mc_${index}_${part}"]`)].find(item => item.value === value);
                        if (input) input.checked = true;
                    });
                } else if (['Trắc nghiệm', 'Đúng/Sai', 'So sánh'].includes(type)) {
                    const input = [...document.querySelectorAll(`input[name="exam_q_${index}"]`)].find(item => item.value === selected);
                    if (input) input.checked = true;
                } else if (type === 'Đối chiếu trùng khớp') {
                    values.forEach(pair => {
                        const separator = pair.indexOf(':');
                        if (separator < 0) return;
                        const left = pair.slice(0, separator);
                        const value = pair.slice(separator + 1);
                        const select = [...document.querySelectorAll(`[data-exam-match="${index}"]`)].find(item => item.dataset.left === left);
                        if (select) select.value = value;
                    });
                } else {
                    values.forEach((value, part) => {
                        const input = document.querySelector(`[data-exam-part="${index}"][data-part="${part}"]`);
                        if (input) input.value = value;
                    });
                }
            });
        },
        saveAttemptDraft() {
            const user = app.data.currentUser;
            if (!app.game.isPersistableStudent(user) || this.state.finished || !Array.isArray(this.state.questions) || !this.state.questions.length) return false;
            const deadlineAt = Number(this.state.deadlineAt) || (Date.now() + (Number(this.state.timeLimitSeconds) || ((app.data.settings.examTimeLimit || 30) * 60)) * 1000);
            const payload = {
                version: 1,
                kind: 'exam',
                savedAt: new Date().toISOString(),
                subject: this.filters.subject,
                period: this.filters.period,
                examId: this.state.examId,
                questId: this.state.questId,
                name: this.state.name,
                questions: this.state.questions,
                historyDetails: Array.isArray(this.state.historyDetails) ? this.state.historyDetails : [],
                score: Number(this.state.score) || 0,
                attemptId: this.state.attemptId || app.data.progressEventId('exam'),
                answers: this.state.questions.map((question, index) => this.readQuestionAnswer(question, index)),
                deadlineAt
            };
            this.state.attemptId = payload.attemptId;
            this.state.deadlineAt = deadlineAt;
            this.state.timeLimitSeconds = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
            try {
                app.safeStorage?.setItem(app.game.getAttemptStorageKey('exam', user), JSON.stringify(payload));
                return Boolean(app.safeStorage?.getItem(app.game.getAttemptStorageKey('exam', user)));
            } catch (_) {
                return false;
            }
        },
        renderAttempt(remainingSeconds, answers = []) {
            document.getElementById('exam-title').textContent = this.state.name;
            document.getElementById('exam-student-name').textContent = app.data.currentUser ? app.data.currentUser.fullname : 'Khách';

            const container = document.getElementById('exam-questions-container');
            container.innerHTML = '';
            this.state.questions.forEach((q, idx) => {
                window.MultiSelectTemplates?.normalizePrompts(q);
                const qBlock = document.createElement('div');
                qBlock.className = 'exam-q-block';
                const sharedPrompt = app.game.getSharedSubquestionPrompt(q);
                const headingText = (q?.quickPractice && q?.vnFormat && q?.questionPrompt)
                    ? app.data.sanitizeHTML(q.questionPrompt)
                    : app.data.formatMathHTML(q.q);
                qBlock.innerHTML = `<div class="exam-q-text">Câu ${idx + 1} (${q.type || 'Trắc nghiệm'}): ${headingText}${sharedPrompt ? `<div class="exam-shared-prompt">${app.data.formatMathHTML(sharedPrompt)}</div>` : ''}</div>`;
                if (q.imageUrl) qBlock.innerHTML += `<img src="${app.data.sanitizeHTML(q.imageUrl)}" style="max-height:150px; margin-bottom:10px;"><br>`;

                const optsContainer = document.createElement('div');
                optsContainer.className = 'exam-options';
                optsContainer.innerHTML = this.renderQuestionInput(q, idx);
                qBlock.appendChild(optsContainer);
                container.appendChild(qBlock);
            });
            this.applySavedAnswers(answers);
            app.router.open('exam-play-screen');

            const btnBackExam = document.getElementById('exam-btn-back');
            if (btnBackExam) btnBackExam.style.display = 'none';
            const timerDisplay = document.getElementById('exam-timer-display');
            timerDisplay.style.display = 'inline';
            const existingDeadline = Number(this.state.deadlineAt);
            const deadlineAt = existingDeadline || (Date.now() + Math.max(0, Number(remainingSeconds) || 0) * 1000);
            this.state.deadlineAt = deadlineAt;
            const formatTime = seconds => {
                const m = Math.floor(seconds / 60);
                const s = seconds % 60;
                return `(${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')})`;
            };
            this.stopTimer();
            const updateTimer = () => {
                const remaining = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
                timerDisplay.textContent = formatTime(remaining);
                if (remaining <= 0) {
                    clearInterval(this.examTimer);
                    this.examTimer = null;
                    alert('Hết giờ! Hệ thống sẽ tự động nộp bài.');
                    this.submit(true);
                }
            };
            updateTimer();
            this.examTimer = setInterval(() => {
                updateTimer();
                this.saveAttemptDraft();
            }, 1000);
            this.saveAttemptDraft();
        },
        stopTimer() {
            if (this.examTimer) clearInterval(this.examTimer);
            this.examTimer = null;
        },
        restoreAttemptDraft(user = app.data.currentUser) {
            if (!app.game.isPersistableStudent(user)) return false;
            const key = app.game.getAttemptStorageKey('exam', user);
            const payload = app.game.readStoredJson(key, null);
            if (!payload || payload.version !== 1 || payload.kind !== 'exam' || !Array.isArray(payload.questions) || !payload.questions.length) return false;
            const deadlineAt = Number(payload.deadlineAt);
            if (!Number.isFinite(deadlineAt) || deadlineAt <= Date.now()) {
                app.safeStorage?.removeItem(key);
                return false;
            }
            this.filters.subject = payload.subject || '';
            this.filters.period = payload.period || '';
            this.state = {
                ...this.state,
                questions: payload.questions,
                name: payload.name || 'Đề kiểm tra',
                historyDetails: Array.isArray(payload.historyDetails) ? payload.historyDetails : [],
                score: Number(payload.score) || 0,
                examId: payload.examId || null,
                questId: payload.questId || null,
                attemptId: payload.attemptId || app.data.progressEventId('exam'),
                deadlineAt,
                timeLimitSeconds: Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000)),
                finished: false
            };
            this.renderAttempt(this.state.timeLimitSeconds, Array.isArray(payload.answers) ? payload.answers : []);
            return true;
        },
        start(forcedExamId = null, questId = null) {
            if (!this.filters.subject && app.scope?.getActiveSubjectKeys?.().length === 1) {
                this.filters.subject = app.scope.getActiveSubjectKeys()[0];
            }
            if (!this.filters.subject || !this.filters.period) {
                return alert('Vui lòng chọn môn học và thời gian!');
            }

            const isAdmin = app.data.currentUser && app.data.currentUser.role?.toLowerCase() === 'admin';
            let clLevel = isAdmin ? (this.state.adminclasslevel || app.scope?.defaultClass || '4') : (app.data.currentUser ? app.data.currentUser.classlevel : (app.scope?.defaultClass || '4'));
            clLevel = String(clLevel).replace('Lớp ', '').trim();

            const mappedSubject = this.filters.subject === 'math' ? 'Toán' : 'Tiếng Việt';

            const filtered = app.data.exams.filter(e => {
                const eSub = String(e.subject || '').trim().toLowerCase();
                const eClass = String(e.classlevel || '').trim().toLowerCase().replace('lớp ', '');
                return (eSub === mappedSubject.toLowerCase() || eSub.includes(mappedSubject.toLowerCase())) &&
                    eClass === clLevel &&
                    this.periodMatches(e.period, this.filters.period);
            });
            if (filtered.length === 0) return alert('Không tìm thấy đề kiểm tra phù hợp trong Kho Đề Kiểm tra.');

            const exam = forcedExamId
                ? filtered.find(item => item.id === forcedExamId)
                : filtered[Math.floor(Math.random() * filtered.length)];
            if (!exam) return alert('Đề kiểm tra được giao không còn phù hợp hoặc đã bị xóa.');
            if (!Array.isArray(exam.questions) || exam.questions.length === 0) return alert('Đề kiểm tra này chưa có câu hỏi.');
            const planError = window.AuthoringPlan?.validateRecord(exam);
            if (planError) return alert(planError);
            if (!window.AuthoringPlan?.isPlanned(exam) && exam.questions.length !== app.game.questionsPerRound) return alert('Đề kiểm tra phải có đúng 10 câu để chấm theo thang điểm 10.');
            const invalidQuestionIndex = exam.questions.findIndex(question => app.data.validateQuestionScoring(question));
            if (invalidQuestionIndex !== -1) return alert(`Câu ${invalidQuestionIndex + 1} của đề chưa đúng cấu trúc chấm điểm. Mỗi câu chỉ được có 1, 2 hoặc 4 câu trả lời đúng.`);

            const timeLimitMinutes = app.data.settings.examTimeLimit || 30;
            if (!confirm(`Bạn có thời gian ${timeLimitMinutes} phút để làm bài kiểm tra này.\n\nBấm OK để bắt đầu tính giờ, hoặc Cancel để hủy bỏ.`)) {
                return;
            }

            this.state.questions = exam.questions || [];
            this.state.name = exam.name;
            this.state.examId = exam.id || null;
            this.state.questId = questId;
            this.state.attemptId = app.data.progressEventId('exam');
            this.state.historyDetails = [];
            this.state.score = 0;
            this.state.finished = false;
            this.state.deadlineAt = null;
            this.state.timeLimitSeconds = timeLimitMinutes * 60;
            this.renderAttempt(this.state.timeLimitSeconds);
        },

        confirmExit() {
            if (confirm('Bạn chưa nộp bài. Tiến độ hiện tại sẽ được lưu để có thể tiếp tục sau. Bạn vẫn muốn thoát?')) {
                this.saveAttemptDraft();
                this.stopTimer();
                app.router.open('map-screen');
            }
        },

        submit(isTimeout = false) {
            if (!isTimeout && !confirm('Bạn có chắc chắn muốn nộp bài?')) return;
            this.stopTimer();
            if (this.state.finished) return;
            this.state.finished = true;

            let totalPts = 0;

            this.state.questions.forEach((q, idx) => {
                const selected = this.readQuestionAnswer(q, idx);
                const scoreResult = app.game.calculateQuestionScore(q, selected);
                if (q.authoringPlan) scoreResult.points *= 10 / this.state.questions.length;
                const isCorrect = scoreResult.isCorrect;

                totalPts += scoreResult.points;
                this.state.historyDetails.push(app.game.createHistoryDetail(q, selected, isCorrect, scoreResult));
            });

            this.state.score = Number(totalPts.toFixed(4));
            app.game.state.score = this.state.score;
            app.game.state.historyDetails = this.state.historyDetails;
            app.game.state.questions = this.state.questions;
            app.game.state.subject = this.filters.subject;
            app.game.state.examName = this.state.name;
            app.game.state.examId = this.state.examId;
            app.game.state.questId = this.state.questId;
            app.game.state.attemptId = this.state.attemptId;

            app.game.finishPlay();
        }
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
