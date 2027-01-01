// Bộ hiển thị, tương tác & chấm điểm riêng cho môn Tiếng Việt Lớp 4 (SubjectQuestionRules.vietnamese):
// - Khung xanh dương phía trên (#game-question-container): chỉ hiển thị đoạn trích / bài đọc nguyên văn liên quan đến câu hỏi
//   (hoặc đoạn văn có 4 ô trống trực tuyến (1)..(4) đối với dạng Kéo thả), không ghi nhãn Đọc hiểu/LTVC hay điểm số.
// - Khu vực tương tác phía dưới (#game-options-container):
//   1) Trắc nghiệm: 1 câu hỏi đơn + 3–4 đáp án chọn -> 1,0 điểm.
//   2) Kéo thả: 4 ô từ ngữ bên dưới để kéo/thả (chuột, cảm ứng trực tiếp, hoặc chạm chọn) vào đúng 4 ô trống trong đoạn văn phía trên -> đúng 1 ô được 0,25 điểm.
//   3) Đúng/Sai: 4 câu nhận định chọn Đ / S -> mỗi câu đúng được 0,25 điểm.
;(function (root) {
    const normalize = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
    const escapeHtml = value => String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    function formatPoint(points) {
        const rounded = Number(Number(points || 0).toFixed(2));
        return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace('.', ',');
    }

    function score(question, selected) {
        if (question?.vnFormat === 'mcq') {
            const chosen = Array.isArray(selected) ? selected[0] : selected;
            const ok = normalize(chosen) === normalize(question.ans);
            return {
                answerCount: 1,
                correctCount: ok ? 1 : 0,
                points: ok ? 1 : 0,
                isCorrect: ok,
                partScores: [ok ? 1 : 0]
            };
        }

        if (question?.vnFormat === 'drag_drop') {
            const blanks = question.blanks || [];
            if (blanks.length !== 4) throw new Error('Câu Kéo thả Tiếng Việt cần đúng 4 ô trống.');
            const answers = Array.isArray(selected) ? selected : String(selected || '').split('|').map(s => s.trim());
            const partScores = blanks.map((expected, idx) => normalize(answers[idx]) === normalize(expected) ? 0.25 : 0);
            const correctCount = partScores.filter(p => p > 0).length;
            return {
                answerCount: 4,
                correctCount,
                points: Number((correctCount * 0.25).toFixed(2)),
                isCorrect: correctCount === 4,
                partScores
            };
        }

        if (question?.vnFormat === 'true_false') {
            const stmts = question.vnStatements || [];
            if (stmts.length !== 4) throw new Error('Câu Đúng/Sai Tiếng Việt cần đúng 4 câu nhận định.');
            const answers = Array.isArray(selected) ? selected : String(selected || '').split('|').map(s => s.trim());
            const partScores = stmts.map((stmt, idx) => normalize(answers[idx]) === normalize(stmt.answer) ? 0.25 : 0);
            const correctCount = partScores.filter(p => p > 0).length;
            return {
                answerCount: 4,
                correctCount,
                points: Number((correctCount * 0.25).toFixed(2)),
                isCorrect: correctCount === 4,
                partScores
            };
        }

        // Legacy fallback for archived 2-subquestion records
        const parts = question?.subquestions || [];
        if (parts.length !== 2) throw new Error('Câu hỏi Tiếng Việt không khớp định dạng đã kiểm chứng.');
        const answers = Array.isArray(selected) ? selected : [];
        const partScores = parts.map((p, i) => normalize(answers[i]) === normalize(p.answer) ? 0.5 : 0);
        const correctCount = partScores.filter(points => points > 0).length;
        return { answerCount: 2, correctCount, points: correctCount * 0.5, isCorrect: correctCount === 2, partScores };
    }

    function node(tag, className, text) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text;
        return el;
    }

    function appendFormattedParagraphs(host, rawText) {
        const lines = String(rawText || '').split('\n').map(line => line.trim()).filter(Boolean);
        lines.forEach(line => {
            const p = node('p', 'vn-top-excerpt__para', line);
            host.append(p);
        });
    }

    function renderTopBox(question, questionContainer) {
        if (!questionContainer || !question?.vnFormat) return false;
        questionContainer.replaceChildren();
        questionContainer.classList.add('question-box--vn-excerpt');
        questionContainer.classList.toggle('question-box--vn-cloze', question.vnFormat === 'drag_drop');

        const wrapper = node('div', 'vn-top-excerpt');
        if (question.passageTitle) {
            const titleEl = node('div', 'vn-top-excerpt__title', question.passageTitle);
            wrapper.append(titleEl);
        }

        if (question.vnFormat === 'drag_drop') {
            const body = node('div', 'vn-top-excerpt__body vn-top-excerpt__body--cloze');
            const para = node('p', 'vn-top-excerpt__para vn-top-excerpt__para--cloze');
            const segs = question.clozeSegments || [];
            for (let i = 0; i < 4; i++) {
                if (segs[i]) para.append(document.createTextNode(segs[i]));
                const slotWrap = node('span', 'vn-drop-slot-wrap');
                const slot = node('button', 'vn-drop-slot');
                slot.type = 'button';
                slot.dataset.slotIndex = String(i);
                slot.setAttribute('aria-label', `Ô trống số ${i + 1}`);
                const badge = node('span', 'vn-drop-slot__num', `(${i + 1})`);
                const val = node('span', 'vn-drop-slot__value', '......');
                slot.append(badge, val);
                slotWrap.append(slot);
                para.append(slotWrap);
            }
            if (segs[4]) para.append(document.createTextNode(segs[4]));
            body.append(para);
            wrapper.append(body);
        } else {
            const body = node('div', 'vn-top-excerpt__body');
            appendFormattedParagraphs(body, question.passage);
            wrapper.append(body);
        }

        questionContainer.append(wrapper);
        return true;
    }

    function renderMcq(question, container, state, checkButton) {
        container.className = 'vietnamese-practice vietnamese-practice--single-mcq';
        state.multipleChoiceSelections = [''];
        state.selectedAns = '';

        const card = node('section', 'vn-interaction-card vn-interaction-card--mcq');
        const prompt = node('h3', 'vn-question-lead', question.questionPrompt);
        prompt.id = 'vn-single-question-lead';
        card.setAttribute('aria-labelledby', prompt.id);

        const hasLongOptions = (question.options || []).some(opt => String(opt || '').length > 54) || (question.options || []).length === 3;
        const choices = node('div', `vn-mcq-grid${hasLongOptions ? ' vn-mcq-grid--stack' : ''}`);
        const feedback = node('p', 'vietnamese-feedback');
        feedback.setAttribute('role', 'status');

        (question.options || []).forEach((option, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const btn = node('button', 'vn-choice-card');
            btn.type = 'button';
            btn.dataset.optionIndex = String(idx);
            btn.setAttribute('aria-pressed', 'false');

            const badge = node('span', 'vn-choice-card__badge', letter);
            const text = node('span', 'vn-choice-card__text', option);
            btn.append(badge, text);

            btn.onclick = () => {
                if (state.answerSubmitted) return;
                state.multipleChoiceSelections = [option];
                state.selectedAns = option;
                choices.querySelectorAll('.vn-choice-card').forEach(other => {
                    const active = other === btn;
                    other.classList.toggle('selected', active);
                    other.setAttribute('aria-pressed', String(active));
                });
                checkButton.disabled = false;
                root.app?.game?.updateProgressPanel?.();
            };
            choices.append(btn);
        });

        card.append(prompt, choices, feedback);
        container.append(card);
        root.app?.game?.updateProgressPanel?.();
    }

    function renderDragDrop(question, container, state, checkButton) {
        container.className = 'vietnamese-practice vietnamese-practice--drag-drop';
        state.multipleChoiceSelections = ['', '', '', ''];
        state.selectedAns = '';

        const questionContainer = container.closest('.play-center')?.querySelector('#game-question-container')
            || document.getElementById('game-question-container');
        if (questionContainer && !questionContainer.querySelector('.vn-drop-slot')) {
            renderTopBox(question, questionContainer);
        }
        const slots = [...(questionContainer?.querySelectorAll('.vn-drop-slot') || [])];

        const card = node('section', 'vn-interaction-card vn-interaction-card--drag');
        const prompt = node('h3', 'vn-question-lead', question.questionPrompt);
        const tray = node('div', 'vn-drag-tray');
        tray.setAttribute('aria-label', 'Các ô từ ngữ để kéo thả');
        const feedback = node('p', 'vietnamese-feedback');
        feedback.setAttribute('role', 'status');

        const slotAssignment = [-1, -1, -1, -1];
        let armedTileIndex = -1;
        let suppressNextClick = false;

        const tileButtons = (question.dragTiles || []).map((word, tileIdx) => {
            const tile = node('button', 'vn-drag-tile');
            tile.type = 'button';
            tile.draggable = true;
            tile.dataset.tileIndex = String(tileIdx);
            tile.dataset.word = word;
            const grip = node('span', 'vn-drag-tile__grip', '⋮⋮');
            grip.setAttribute('aria-hidden', 'true');
            const label = node('span', 'vn-drag-tile__text', word);
            const tag = node('span', 'vn-drag-tile__slot-tag', '');
            tile.append(grip, label, tag);
            tray.append(tile);
            return tile;
        });

        const syncUi = () => {
            const words = slotAssignment.map(tIdx => (tIdx >= 0 ? question.dragTiles[tIdx] : ''));
            state.multipleChoiceSelections = words;
            state.selectedAns = words.every(Boolean) ? words.join(' | ') : '';
            checkButton.disabled = !words.every(Boolean);

            slots.forEach((slot, sIdx) => {
                const tIdx = slotAssignment[sIdx];
                const filled = tIdx >= 0;
                slot.classList.toggle('filled', filled);
                slot.classList.toggle('is-targetable', armedTileIndex >= 0 && !state.answerSubmitted);
                const valEl = slot.querySelector('.vn-drop-slot__value');
                if (valEl) valEl.textContent = filled ? question.dragTiles[tIdx] : '......';
            });

            tileButtons.forEach((tile, tIdx) => {
                const usedAtSlot = slotAssignment.indexOf(tIdx);
                const isUsed = usedAtSlot >= 0;
                tile.classList.toggle('is-placed', isUsed);
                tile.classList.toggle('is-armed', armedTileIndex === tIdx);
                tile.setAttribute('aria-pressed', String(armedTileIndex === tIdx));
                const tagEl = tile.querySelector('.vn-drag-tile__slot-tag');
                if (tagEl) tagEl.textContent = isUsed ? `(${usedAtSlot + 1})` : '';
            });
            root.app?.game?.updateProgressPanel?.();
        };

        const placeTileIntoSlot = (tileIdx, slotIdx) => {
            if (state.answerSubmitted || tileIdx < 0 || slotIdx < 0 || slotIdx >= 4) return;
            const prevSlotOfTile = slotAssignment.indexOf(tileIdx);
            const existingTileAtTarget = slotAssignment[slotIdx];
            if (prevSlotOfTile >= 0 && prevSlotOfTile !== slotIdx) {
                slotAssignment[prevSlotOfTile] = existingTileAtTarget;
            }
            slotAssignment[slotIdx] = tileIdx;
            armedTileIndex = -1;
            syncUi();
        };

        // Built-in offline-capable touch/pen drag fallback for iPad & tablets
        const bindTouchPointerDrag = (el, getDragSpec) => {
            let activeDrag = null;
            const cleanupDrag = () => {
                if (!activeDrag) return;
                activeDrag.ghost?.remove();
                slots.forEach(s => s.classList.remove('is-dragover'));
                el.classList.remove('is-dragging');
                activeDrag = null;
            };

            el.addEventListener('pointerdown', event => {
                if (state.answerSubmitted || (event.pointerType !== 'touch' && event.pointerType !== 'pen')) return;
                const spec = getDragSpec();
                if (!spec) return;
                activeDrag = {
                    pointerId: event.pointerId,
                    startX: event.clientX,
                    startY: event.clientY,
                    moved: false,
                    ghost: null,
                    hoverSlot: null,
                    ...spec
                };
                try { el.setPointerCapture?.(event.pointerId); } catch { /* ignore */ }
            });

            el.addEventListener('pointermove', event => {
                if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
                const dx = event.clientX - activeDrag.startX;
                const dy = event.clientY - activeDrag.startY;
                if (!activeDrag.moved && Math.hypot(dx, dy) < 8) return;
                if (!activeDrag.moved) {
                    activeDrag.moved = true;
                    el.classList.add('is-dragging');
                    const ghost = node('div', 'vn-touch-drag-ghost', activeDrag.word);
                    document.body.appendChild(ghost);
                    activeDrag.ghost = ghost;
                }
                event.preventDefault();
                if (activeDrag.ghost) {
                    activeDrag.ghost.style.left = `${event.clientX}px`;
                    activeDrag.ghost.style.top = `${event.clientY}px`;
                }
                const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.vn-drop-slot');
                activeDrag.hoverSlot = hit && slots.includes(hit) ? hit : null;
                slots.forEach(s => s.classList.toggle('is-dragover', s === activeDrag.hoverSlot));
            });

            el.addEventListener('pointerup', event => {
                if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
                const wasMoved = activeDrag.moved;
                const targetSlot = activeDrag.hoverSlot;
                const spec = activeDrag;
                cleanupDrag();
                if (!wasMoved) return;
                suppressNextClick = true;
                setTimeout(() => { suppressNextClick = false; }, 120);
                if (!targetSlot) return;
                const targetIdx = Number(targetSlot.dataset.slotIndex);
                if (spec.kind === 'tile') {
                    placeTileIntoSlot(spec.tileIdx, targetIdx);
                } else if (spec.kind === 'slot' && spec.slotIdx !== targetIdx) {
                    const tmp = slotAssignment[targetIdx];
                    slotAssignment[targetIdx] = slotAssignment[spec.slotIdx];
                    slotAssignment[spec.slotIdx] = tmp;
                    armedTileIndex = -1;
                    syncUi();
                }
            });

            el.addEventListener('pointercancel', cleanupDrag);
        };

        tileButtons.forEach((tile, tIdx) => {
            tile.addEventListener('dragstart', event => {
                if (state.answerSubmitted) { event.preventDefault(); return; }
                armedTileIndex = tIdx;
                tile.classList.add('is-dragging');
                event.dataTransfer?.setData('text/plain', `tile:${tIdx}`);
                if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
            });
            tile.addEventListener('dragend', () => {
                tile.classList.remove('is-dragging');
            });
            bindTouchPointerDrag(tile, () => ({
                kind: 'tile',
                tileIdx: tIdx,
                word: question.dragTiles[tIdx]
            }));
            tile.onclick = () => {
                if (state.answerSubmitted || suppressNextClick) return;
                const usedAt = slotAssignment.indexOf(tIdx);
                if (usedAt >= 0 && armedTileIndex !== tIdx) {
                    slotAssignment[usedAt] = -1;
                    armedTileIndex = tIdx;
                    syncUi();
                    return;
                }
                if (armedTileIndex === tIdx) {
                    const firstEmpty = slotAssignment.indexOf(-1);
                    if (firstEmpty >= 0) {
                        placeTileIntoSlot(tIdx, firstEmpty);
                    } else {
                        armedTileIndex = -1;
                        syncUi();
                    }
                    return;
                }
                armedTileIndex = tIdx;
                syncUi();
            };
        });

        slots.forEach((slot, sIdx) => {
            slot.draggable = true;
            slot.addEventListener('dragstart', event => {
                const tIdx = slotAssignment[sIdx];
                if (state.answerSubmitted || tIdx < 0) { event.preventDefault(); return; }
                event.dataTransfer?.setData('text/plain', `slot:${sIdx}`);
                if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
            });
            slot.addEventListener('dragover', event => {
                if (state.answerSubmitted) return;
                event.preventDefault();
                slot.classList.add('is-dragover');
            });
            slot.addEventListener('dragleave', () => {
                slot.classList.remove('is-dragover');
            });
            slot.addEventListener('drop', event => {
                if (state.answerSubmitted) return;
                event.preventDefault();
                slot.classList.remove('is-dragover');
                const payload = event.dataTransfer?.getData('text/plain') || '';
                if (payload.startsWith('tile:')) {
                    placeTileIntoSlot(Number(payload.slice(5)), sIdx);
                } else if (payload.startsWith('slot:')) {
                    const fromSlot = Number(payload.slice(5));
                    if (fromSlot >= 0 && fromSlot < 4 && fromSlot !== sIdx) {
                        const tmp = slotAssignment[sIdx];
                        slotAssignment[sIdx] = slotAssignment[fromSlot];
                        slotAssignment[fromSlot] = tmp;
                        armedTileIndex = -1;
                        syncUi();
                    }
                } else if (armedTileIndex >= 0) {
                    placeTileIntoSlot(armedTileIndex, sIdx);
                }
            });
            bindTouchPointerDrag(slot, () => {
                const tIdx = slotAssignment[sIdx];
                return tIdx >= 0 ? { kind: 'slot', slotIdx: sIdx, word: question.dragTiles[tIdx] } : null;
            });
            slot.onclick = () => {
                if (state.answerSubmitted || suppressNextClick) return;
                if (armedTileIndex >= 0) {
                    placeTileIntoSlot(armedTileIndex, sIdx);
                } else if (slotAssignment[sIdx] >= 0) {
                    slotAssignment[sIdx] = -1;
                    syncUi();
                }
            };
        });

        card.append(prompt, tray, feedback);
        container.append(card);
        syncUi();
    }

    function renderTrueFalse(question, container, state, checkButton) {
        container.className = 'vietnamese-practice vietnamese-practice--true-false';
        state.multipleChoiceSelections = ['', '', '', ''];
        state.selectedAns = '';

        const card = node('section', 'vn-interaction-card vn-interaction-card--tf');
        const prompt = node('h3', 'vn-question-lead', question.questionPrompt);
        const list = node('div', 'vn-tf-list');
        const feedback = node('p', 'vietnamese-feedback');
        feedback.setAttribute('role', 'status');

        (question.vnStatements || []).forEach((stmt, idx) => {
            const row = node('div', 'vn-tf-row');
            row.dataset.rowIndex = String(idx);

            const num = node('span', 'vn-tf-row__num', `${idx + 1}`);
            const text = node('span', 'vn-tf-row__text', stmt.text);
            const controls = node('div', 'vn-tf-row__controls');

            [['Đúng', 'Đ', 'vn-tf-btn--true'], ['Sai', 'S', 'vn-tf-btn--false']].forEach(([val, shortLabel, extraClass]) => {
                const btn = node('button', `vn-tf-btn ${extraClass}`, shortLabel);
                btn.type = 'button';
                btn.dataset.choice = val;
                btn.setAttribute('aria-label', `Câu ${idx + 1}: ${val}`);
                btn.setAttribute('aria-pressed', 'false');
                btn.onclick = () => {
                    if (state.answerSubmitted) return;
                    state.multipleChoiceSelections[idx] = val;
                    state.selectedAns = state.multipleChoiceSelections.every(Boolean)
                        ? state.multipleChoiceSelections.join(' | ')
                        : '';
                    controls.querySelectorAll('.vn-tf-btn').forEach(other => {
                        const active = other === btn;
                        other.classList.toggle('selected', active);
                        other.setAttribute('aria-pressed', String(active));
                    });
                    checkButton.disabled = state.multipleChoiceSelections.some(v => !v);
                    root.app?.game?.updateProgressPanel?.();
                };
                controls.append(btn);
            });

            row.append(num, text, controls);
            list.append(row);
        });

        card.append(prompt, list, feedback);
        container.append(card);
        root.app?.game?.updateProgressPanel?.();
    }

    function render(question, container, state, checkButton) {
        if (question?.vnFormat === 'mcq') return renderMcq(question, container, state, checkButton);
        if (question?.vnFormat === 'drag_drop') return renderDragDrop(question, container, state, checkButton);
        if (question?.vnFormat === 'true_false') return renderTrueFalse(question, container, state, checkButton);

        // Legacy fallback for archived 2-subquestion records
        container.className = 'multi-choice-subquestions vietnamese-practice';
        state.multipleChoiceSelections = ['', ''];
        if (question.passage) {
            const passage = node('aside', 'vietnamese-passage', question.passage);
            passage.setAttribute('aria-label', 'Đoạn đọc luyện tập');
            container.append(passage);
        }
        question.subquestions.forEach((part, index) => {
            const row = node('section', `multi-choice-subquestion vietnamese-part multi-choice-subquestion--tone-${index}`);
            row.dataset.index = index;
            const heading = node('h3', '', `${part.label}) ${root.app.game.getSubquestionPrompt(question, part)}`);
            heading.id = `vietnamese-part-${index}`;
            row.setAttribute('aria-labelledby', heading.id);
            const choices = node('div', 'multi-choice-subquestion__options');
            const feedback = node('p', 'vietnamese-feedback');
            feedback.setAttribute('role', 'status');
            row.append(heading, choices, feedback);
            part.options.forEach((option, i) => {
                const button = node('button', 'multi-choice-subquestion__option', option);
                button.type = 'button';
                button.dataset.choiceId = `${index}:${i}`;
                button.setAttribute('aria-pressed', 'false');
                button.onclick = () => {
                    if (state.answerSubmitted) return;
                    state.multipleChoiceSelections[index] = option;
                    state.selectedAns = [...state.multipleChoiceSelections];
                    choices.querySelectorAll('button').forEach(b => {
                        const active = b === button;
                        b.classList.toggle('selected', active);
                        b.setAttribute('aria-pressed', String(active));
                    });
                    checkButton.disabled = state.multipleChoiceSelections.some(value => !value);
                    root.app?.game?.updateProgressPanel?.();
                };
                choices.append(button);
            });
            container.append(row);
        });
        root.app?.game?.updateProgressPanel?.();
    }

    function reveal(question, container, selected) {
        if (question?.vnFormat === 'mcq') {
            const result = score(question, selected);
            const chosen = Array.isArray(selected) ? selected[0] : selected;
            container.querySelectorAll('.vn-choice-card').forEach(btn => {
                const idx = Number(btn.dataset.optionIndex);
                const opt = question.options[idx];
                const isRight = normalize(opt) === normalize(question.ans);
                btn.classList.toggle('correct', isRight);
                btn.classList.toggle('wrong', !isRight && normalize(opt) === normalize(chosen));
                btn.disabled = true;
            });
            const fb = container.querySelector('.vietnamese-feedback');
            if (fb) {
                if (result.isCorrect) {
                    fb.textContent = 'Chính xác! +1 điểm';
                    fb.classList.add('is-correct');
                } else {
                    fb.textContent = 'Chưa đúng. Đáp án đúng: ';
                    fb.classList.add('is-wrong');
                    const corr = node('span', 'answer-correction', question.ans);
                    fb.append(corr);
                }
            }
            return;
        }

        if (question?.vnFormat === 'drag_drop') {
            const result = score(question, selected);
            const answers = Array.isArray(selected) ? selected : String(selected || '').split('|').map(s => s.trim());
            const questionContainer = container.closest('.play-center')?.querySelector('#game-question-container')
                || document.getElementById('game-question-container');
            const slots = [...(questionContainer?.querySelectorAll('.vn-drop-slot') || [])];
            slots.forEach((slot, idx) => {
                const expected = question.blanks[idx];
                const ok = normalize(answers[idx]) === normalize(expected);
                slot.classList.toggle('is-correct', ok);
                slot.classList.toggle('is-wrong', !ok);
                slot.disabled = true;
                slot.draggable = false;
                if (!ok && slot.parentElement) {
                    const corr = node('span', 'answer-correction vn-slot-correction', expected);
                    corr.setAttribute('aria-label', `Ô (${idx + 1}) đúng là: ${expected}`);
                    slot.parentElement.append(corr);
                }
            });
            container.querySelectorAll('.vn-drag-tile').forEach(tile => {
                tile.disabled = true;
                tile.draggable = false;
            });
            const fb = container.querySelector('.vietnamese-feedback');
            if (fb) {
                fb.textContent = result.isCorrect
                    ? 'Tuyệt vời! Bạn ghép đúng cả 4/4 ô trống (+1 điểm).'
                    : `Đúng ${result.correctCount}/4 ô trống (+${formatPoint(result.points)} điểm).`;
                fb.classList.add(result.isCorrect ? 'is-correct' : 'is-partial');
            }
            return;
        }

        if (question?.vnFormat === 'true_false') {
            const result = score(question, selected);
            const answers = Array.isArray(selected) ? selected : String(selected || '').split('|').map(s => s.trim());
            container.querySelectorAll('.vn-tf-row').forEach((row, idx) => {
                const expected = question.vnStatements[idx]?.answer;
                const ok = normalize(answers[idx]) === normalize(expected);
                row.classList.toggle('is-correct', ok);
                row.classList.toggle('is-wrong', !ok);
                row.querySelectorAll('.vn-tf-btn').forEach(btn => {
                    const val = btn.dataset.choice;
                    const isPicked = normalize(val) === normalize(answers[idx]);
                    btn.classList.toggle('selected', isPicked);
                    btn.classList.toggle('correct', val === expected);
                    btn.classList.toggle('wrong', val !== expected && isPicked);
                    btn.disabled = true;
                });
            });
            const fb = container.querySelector('.vietnamese-feedback');
            if (fb) {
                fb.textContent = result.isCorrect
                    ? 'Chính xác cả 4/4 câu nhận định (+1 điểm)!'
                    : `Đúng ${result.correctCount}/4 câu nhận định (+${formatPoint(result.points)} điểm).`;
                fb.classList.add(result.isCorrect ? 'is-correct' : 'is-partial');
            }
            return;
        }

        // Legacy fallback
        container.querySelectorAll('.vietnamese-part').forEach((row, i) => {
            const part = question.subquestions[i];
            const correct = normalize(selected?.[i]) === normalize(part.answer);
            row.classList.add(correct ? 'vietnamese-part--correct' : 'vietnamese-part--wrong');
            row.querySelector('.vietnamese-feedback').textContent = correct
                ? 'Đúng · 0,5 điểm' : `Chưa đúng · 0 điểm. Đáp án: ${part.answer}`;
            row.querySelectorAll('.multi-choice-subquestion__option').forEach(button => {
                const option = part.options[Number(button.dataset.choiceId.split(':')[1])];
                button.classList.toggle('correct', option === part.answer);
                button.classList.toggle('wrong', option !== part.answer && normalize(option) === normalize(selected?.[i]));
            });
            row.querySelectorAll('button, select').forEach(el => { el.disabled = true; el.draggable = false; });
        });
    }

    function previewMarkup(question) {
        if (!question?.vnFormat) return '';
        const lessonNum = Number(String(question.lesson || '').match(/b(\d+)$/)?.[1] || 0);
        const ruleBadge = question.vnFormat === 'mcq'
            ? '1 câu Trắc nghiệm · 1 điểm'
            : (question.vnFormat === 'drag_drop' ? 'Kéo thả 4 ô trống · 0,25 điểm/ô' : 'Đúng/Sai 4 câu · 0,25 điểm/câu');
        const titleHtml = question.passageTitle
            ? `<div class="vn-preview-excerpt__title">${escapeHtml(question.passageTitle)}</div>`
            : '';
        const excerptHtml = escapeHtml(question.passage || '').replace(/\n/g, '<br>');

        let bodyHtml = '';
        if (question.vnFormat === 'mcq') {
            bodyHtml = `<div class="template-preview__question">${escapeHtml(question.questionPrompt)}</div>
                <div class="template-preview__choices">${(question.options || []).map((opt, idx) =>
                    `<span><b>${String.fromCharCode(65 + idx)}</b>${escapeHtml(opt)}</span>`
                ).join('')}</div>`;
        } else if (question.vnFormat === 'drag_drop') {
            bodyHtml = `<div class="template-preview__question">${escapeHtml(question.questionPrompt)}</div>
                <div class="template-preview__choices">${(question.dragTiles || []).map(tile =>
                    `<span><b>⋮⋮</b>${escapeHtml(tile)}</span>`
                ).join('')}</div>`;
        } else {
            bodyHtml = `<div class="template-preview__question">${escapeHtml(question.questionPrompt)}</div>
                <div class="template-preview__true-false">${(question.vnStatements || []).map((stmt, idx) =>
                    `<div><b>${idx + 1}.</b><span>${escapeHtml(stmt.text)}</span><em>Đ</em><i>S</i></div>`
                ).join('')}</div>`;
        }

        return `<section class="template-preview__canvas template-preview--multiple-choice" aria-label="Khung câu hỏi Tiếng Việt">
            <div class="template-preview__topbar"><span>Tiếng Việt · Bài ${lessonNum || '—'}</span><span>${ruleBadge}</span></div>
            <div class="vn-preview-excerpt">${titleHtml}<div>${excerptHtml}</div></div>
            ${bodyHtml}
        </section>`;
    }

    function printMarkup(question) {
        if (!question?.vnFormat) return '';
        const titleHtml = question.passageTitle
            ? `<div class="exam-print__vn-excerpt-title"><strong>${escapeHtml(question.passageTitle)}</strong></div>`
            : '';
        const paragraphs = String(question.passage || '')
            .split('\n')
            .map(line => line.trim())
            .filter(Boolean);
        const excerptHtml = `<div class="exam-print__vn-excerpt">${titleHtml}${paragraphs.map(line => `<p class="exam-print__vn-excerpt-para">${escapeHtml(line)}</p>`).join('')}</div>`;

        if (question.vnFormat === 'mcq') {
            const opts = question.options || [];
            const cols = opts.every(o => String(o || '').length <= 24) && opts.length === 4 ? 4 : 2;
            return `${excerptHtml}<div class="exam-print__generic-options exam-print__generic-options--${cols}">${opts.map((opt, idx) =>
                `<span><strong>${String.fromCharCode(65 + idx)}.</strong> ${escapeHtml(opt)}</span>`
            ).join('')}</div>`;
        }
        if (question.vnFormat === 'drag_drop') {
            return `${excerptHtml}<div class="exam-print__vn-wordbank"><strong>Từ ngữ cho sẵn:</strong> ${(question.dragTiles || []).map(tile =>
                `<span class="exam-print__vn-chip">[ ${escapeHtml(tile)} ]</span>`
            ).join(' ')}</div>`;
        }
        return `${excerptHtml}<div class="exam-print__parts">${(question.vnStatements || []).map((stmt, idx) =>
            `<div class="exam-print__statement"><span class="exam-print__statement-text"><strong>${idx + 1})</strong> ${escapeHtml(stmt.text)}</span><span class="exam-print__statement-choices">[ Đ ] &nbsp; [ S ]</span></div>`
        ).join('')}</div>`;
    }

    function appendCatalog(host, filters = {}) {
        if (filters?.subject && filters.subject !== 'Tiếng Việt') return;
        const allTemplates = [
            ...(root.Grade4VietnameseTemplates?.getDefaultTemplates?.() || []),
            ...(root.Grade4VietnameseHK2?.getDefaultTemplates?.() || [])
        ];
        const templates = allTemplates.filter(t =>
            (!filters?.classlevel || filters.classlevel === t.classlevel)
            && (!filters?.topic || filters.topic === t.topic)
            && (!filters?.lesson || filters.lesson === t.lesson)
            && (!filters?.questionType || filters.questionType === t.question_type)
            && (!filters?.generatorKey || filters.generatorKey === t.generator_key)
        );
        if (!templates.length) return;
        const section = document.createElement('section');
        section.className = 'vietnamese-catalog template-selection-library';
        section.setAttribute('aria-label', 'Bộ quy tắc & Template Tiếng Việt đã kiểm chứng');
        section.innerHTML = '<h3>Tiếng Việt Lớp 4 · Tập 1 & Tập 2 (62 Bài Học · 3 Dạng Câu Hỏi Chuẩn)</h3>'
            + '<p>Quy tắc riêng môn Tiếng Việt: <b>1 bài làm = 10 câu độc lập</b> (không có 4 câu con) · Khung xanh trên hiển thị trực tiếp đoạn trích bài đọc · 3 dạng: <b>Trắc nghiệm</b> (1,0đ), <b>Kéo thả</b> (4 ô trống × 0,25đ), <b>Đúng/Sai</b> (4 câu × 0,25đ).</p>'
            + '<label>Bài đang học <select class="form-input" id="vn-builtin-lesson" aria-label="Bài Tiếng Việt"></select></label>'
            + '<label>Dạng & Kỹ năng <select class="form-input" id="vn-builtin-skill" aria-label="Kỹ năng Tiếng Việt"></select></label>'
            + '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0;">'
            + '<button type="button" class="btn btn-primary" data-vn-action="preview">Sinh câu mẫu khác</button>'
            + '<button type="button" class="btn btn-opt" data-vn-action="customize">Xem và tùy chỉnh mẫu</button>'
            + '</div>'
            + '<div class="vietnamese-catalog-preview"></div>'
            + '<p class="vietnamese-catalog-evidence"></p>';
        const [lessonSelect, skillSelect] = section.querySelectorAll('select');
        const lessonIds = [...new Set(templates.map(t => t.lesson))];
        lessonIds.forEach(id => {
            const semPrefix = id.includes('-hk2-') ? '[HK2 · Tập 2] ' : '[HK1 · Tập 1] ';
            lessonSelect.add(new Option(semPrefix + (root.app?.admin?.lessonLabel?.(id) || id), id));
        });
        const currentTemplate = () => templates.find(t => t.lesson === lessonSelect.value && t.generator_key === skillSelect.value);
        const preview = () => {
            const template = currentTemplate();
            if (!template) return;
            let question;
            try { question = root.Grade4VietnameseTemplates.generateQuestion(template.generator_key, template.config); }
            catch (error) {
                section.querySelector('.vietnamese-catalog-preview').textContent = error.message;
                section.querySelector('.vietnamese-catalog-evidence').replaceChildren();
                return;
            }
            section.querySelector('.vietnamese-catalog-preview').innerHTML = previewMarkup(question);
            const evidence = section.querySelector('.vietnamese-catalog-evidence');
            evidence.replaceChildren();
            const details = document.createElement('details');
            details.open = true;
            const summary = document.createElement('summary');
            const ev = question.evidence || {};
            const pagesText = ev.pages?.length ? `tr. ${ev.pages.join(', ')}` : '';
            summary.textContent = `${question.itemId} (${question.type}): ${ev.sourceLabel || 'Tài liệu nguồn Tiếng Việt 4'} ${pagesText}`;
            const source = document.createElement('p');
            source.textContent = `Dẫn chứng nguồn nguyên văn: ${ev.excerpt || ''}`;
            const ansLine = document.createElement('p');
            ansLine.textContent = `Đáp án chuẩn: ${question.ans}`;
            details.append(summary, source, ansLine);
            evidence.append(details);
        };
        lessonSelect.onchange = () => {
            skillSelect.replaceChildren();
            templates.filter(t => t.lesson === lessonSelect.value).forEach(t => {
                skillSelect.add(new Option(`${t.name.replace(/^\[.*?\] /, '')} (${t.question_type})`, t.generator_key));
            });
            preview();
        };
        skillSelect.onchange = preview;
        section.querySelector('[data-vn-action="preview"]').onclick = preview;
        section.querySelector('[data-vn-action="customize"]').onclick = () => {
            const tpl = currentTemplate();
            if (tpl && root.app?.admin?.openVietnameseBuiltinTemplate) {
                root.app.admin.openVietnameseBuiltinTemplate(tpl);
            }
        };
        host.append(section);
        lessonSelect.onchange();
    }

    root.VietnameseQuickPractice = Object.freeze({
        score,
        renderTopBox,
        render,
        reveal,
        previewMarkup,
        printMarkup,
        appendCatalog
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
