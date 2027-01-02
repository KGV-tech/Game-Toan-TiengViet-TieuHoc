// Module Nhiệm vụ học tập của học sinh (tách từ src/main.js - Giai đoạn 4.1)
;(function (root) {
    const app = root.app || (root.app = {});
    app.quest = {
        init() { },
        matchesAssignment(quest, user) {
            if (!quest || !user) return false;
            const classlevel = app.data.normalizeClassLevel(user.classlevel);
            const targetClasslevel = app.data.normalizeClassLevel(quest.target_classlevel);
            if (targetClasslevel && targetClasslevel !== classlevel) return false;

            if (quest.assign_type === 'all') return true;
            if (quest.assign_type === 'user') return String(quest.assign_target || '').trim() === String(user.username || '').trim();
            if (quest.assign_type === 'class') {
                const className = app.data.normalizeClassName(user.class_name);
                const target = app.data.normalizeClassName(quest.assign_target);
                return Boolean(target) && (target === className || target === classlevel);
            }
            return false;
        },
        isWithinSchedule(quest, now = Date.now()) {
            const start = Date.parse(String(quest?.start_at || ''));
            const end = Date.parse(String(quest?.end_at || ''));
            if (Number.isFinite(start) && now < start) return false;
            if (Number.isFinite(end) && now >= end) return false;
            return true;
        },
        isQuestAvailableForUser(quest, user, now = Date.now()) {
            return Boolean(quest) && quest.is_active !== false && this.isWithinSchedule(quest, now) && this.matchesAssignment(quest, user);
        },
        open() {
            const modal = document.getElementById('quest-modal');
            modal.dataset.uiContext = 'student';
            modal.style.display = 'flex';
            modal.classList.add('active');
            app.modal?.open(modal, {
                initialFocus: '.utility-close-button',
                onEscape: () => this.close()
            });
            this.render();
        },
        close() {
            const modal = document.getElementById('quest-modal');
            if (!modal) return;
            app.modal?.close(modal);
            modal.style.display = 'none';
            modal.classList.remove('active');
        },
        render() {
            const container = document.getElementById('quest-list-container');
            const user = app.data.currentUser;
            if (!user || String(user.role || '').toLowerCase() === 'admin') return;

            const activeQuests = (app.data.quests || []).filter(q => this.isQuestAvailableForUser(q, user));

            const activeTeamMatches = app.teamCompetition?.getActiveForUser?.(user.username) || [];
            let teamCompetitionHtml = '';
            activeTeamMatches.forEach(match => {
                const team = app.teamCompetition.getTeamsForUser(match, user.username)[0];
                if (!team) return;
                const attempt = app.teamCompetition.attemptStore.get(match.id, team.id);
                const isLeader = String(team.leaderUsername) === String(user.username);
                let action = '<span class="team-student-status">Theo dõi kết quả nhóm</span>';
                if (isLeader && !attempt) action = `<button type="button" class="btn-success" onclick="app.teamCompetition.openLeaderAttempt(decodeURIComponent('${encodeURIComponent(String(match.id))}'))">Vào lượt trưởng nhóm</button>`;
                else if (isLeader && attempt?.status === app.teamCompetition.ATTEMPT_STATUS.ACTIVE) action = `<button type="button" class="btn-primary" onclick="app.teamCompetition.openLeaderAttempt(decodeURIComponent('${encodeURIComponent(String(match.id))}'))">Tiếp tục lượt nhóm</button>`;
                else if (isLeader && attempt) action = `<span class="team-student-status">${attempt.status === app.teamCompetition.ATTEMPT_STATUS.LOCKED ? 'Lượt đã khóa' : 'Đã hoàn thành'}</span>`;
                const rank = app.teamCompetition.getTeamRank(match, team.id);
                const score = Number(team.score || 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
                teamCompetitionHtml += `<article class="student-team-competition-card"><div><p class="student-team-competition-kicker">Thi đua theo nhóm · ${app.teamCompetition.STATUS_LABELS[match.status]}</p><h4>${app.data.sanitizeHTML(match.name)}</h4><p>Nhóm của bạn: <strong>${app.data.sanitizeHTML(team.name)}</strong> · ${team.memberUsernames.length} thành viên · ${isLeader ? 'Bạn là trưởng nhóm' : 'Bạn tham gia cùng nhóm'}</p><p class="student-team-competition-score">Điểm nhóm: <strong>${score}/10</strong> · Hạng: <strong>${rank}</strong></p></div><div>${action}</div></article>`;
            });

            // Hộp quà hằng ngày hiển thị trong trạm Nhiệm vụ
            let giftBoxHtml = '';
            if (!app.daily.giftClaimedToday(user)) {
                giftBoxHtml = `
                    <div class="quest-gift-box">
                        <img src="./public/star-gold-3d.svg" alt="Sao vàng" class="quest-gift-star">
                        <div class="quest-gift-info">
                            <h4>Hộp Quà Hằng Ngày 🎁</h4>
                            <p>Vào và làm ít nhất 1 lượt luyện tập hôm nay để nhận 1 Sao. Mở hộp quà để nhận phần quà hôm nay!</p>
                        </div>
                        <button type="button" class="btn-claim-star ui-btn ui-btn--emerald ui-btn--sm" onclick="app.daily.claimDailyGift()"><span class="ui-btn__label">Nhận Quà 🎁</span></button>
                    </div>`;
            }

            if (activeQuests.length === 0) {
                container.innerHTML = giftBoxHtml + teamCompetitionHtml + (teamCompetitionHtml ? '' : '<p style="text-align:center; padding: 20px;">Hiện tại chưa có nhiệm vụ nào.</p>');
                return;
            }

            let html = '';
            activeQuests.forEach(q => {
                let uq = (app.data.userQuests || []).find(x => x.quest_id === q.id);
                let progress = uq ? uq.progress : 0;
                let isCompleted = uq ? uq.is_completed : false;

                let btnHtml = '';
                if (isCompleted) {
                    btnHtml = `<button type="button" class="btn-success ui-btn ui-btn--emerald ui-btn--sm" disabled><span class="ui-btn__label">Đã nhận ✓</span></button>`;
                } else if (progress >= q.target_count) {
                    btnHtml = `<button type="button" class="btn-claim-star ui-btn ui-btn--emerald ui-btn--sm" onclick="app.quest.claimReward('${q.id}')" aria-label="Nhận ${q.reward_stars} sao"><span class="ui-btn__label">Nhận ${q.reward_stars} Sao ⭐</span></button>`;
                } else {
                    btnHtml = q.exam_id
                        ? `<button type="button" class="ui-btn ui-btn--gold ui-btn--sm quest-action-btn" onclick="app.quest.startExam('${q.id}')" aria-label="Làm đề, tiến độ ${progress}/${q.target_count}"><span class="ui-btn__label">Làm đề ngay</span></button>`
                        : `<button type="button" class="btn-primary ui-btn ui-btn--cyan ui-btn--sm" disabled><span class="ui-btn__label">Tiến độ ${progress}/${q.target_count}</span></button>`;
                }

                const questExam = q.exam_id ? app.data.exams.find(exam => exam.id === q.exam_id) : null;
                const rawTargetScore = Number(q.target_score ?? 0);
                const displayTargetScore = rawTargetScore > 10 ? Number((rawTargetScore / 10).toFixed(2)) : rawTargetScore;
                const cur = q.curriculum || {};
                const scopeParts = [
                    cur.semester,
                    cur.topic,
                    cur.lesson ? (app.curriculum?.getLessonLabel(cur.lesson) || cur.lesson) : ''
                ].filter(Boolean).map(v => app.data.sanitizeHTML(v));
                const scopeSuffix = scopeParts.length ? ` (${scopeParts.join(' · ')})` : '';
                const requirement = questExam
                    ? `Làm đề: ${app.data.sanitizeHTML(questExam?.name || 'Đề đã bị xóa')} đạt >= ${displayTargetScore} điểm`
                    : `Yêu cầu: ${q.target_subject === 'any' ? 'Môn bất kỳ' : (q.target_subject === 'math' ? 'Môn Toán' : 'Môn Tiếng Việt')}${scopeSuffix} đạt >= ${displayTargetScore} điểm`;

                html += `<article class="quest-item-card">
                <div class="quest-item-card__copy">
                    <h4 class="quest-item-card__title">${app.data.sanitizeHTML(q.title)}</h4>
                    <p class="quest-item-card__requirement">${requirement}</p>
                </div>
                <div class="quest-item-card__actions">
                    ${btnHtml}
                </div>
            </article>`;
            });
            container.innerHTML = giftBoxHtml + teamCompetitionHtml + html;
        },
        startExam(questId) {
            const quest = app.data.quests.find(item => item.id === questId);
            const exam = quest?.exam_id && app.data.exams.find(item => item.id === quest.exam_id);
            if (!quest || !exam) return alert('Không tìm thấy đề kiểm tra của nhiệm vụ này.');
            this.close();
            app.exam.filters.subject = exam.subject === 'Toán' ? 'math' : 'vietnamese';
            app.exam.filters.period = exam.period;
            app.exam.start(exam.id, quest.id);
        },
        async claimReward(questId) {
            const user = app.data.currentUser;
            if (!user) return;

            const q = app.data.quests.find(x => x.id === questId);
            if (!q) return;
            if (!this.isQuestAvailableForUser(q, user)) return;

            let uq = app.data.userQuests.find(x => x.quest_id === questId);
            if (!uq || uq.is_completed || uq.progress < q.target_count) return;

            if (window.supabase && user.id) {
                const result = await app.data.claimQuestReward(questId);
                if (result.error) {
                    console.error('Không thể nhận thưởng nhiệm vụ:', result.error);
                    alert('Không thể nhận thưởng nhiệm vụ. Vui lòng thử lại.');
                    return;
                }
                if (!result.data?.claimed) {
                    this.render();
                    return;
                }
                uq.is_completed = true;
            } else {
                uq.is_completed = true;
                app.daily.addStars(user, q.reward_stars);
            }
            app.auth.updateHeader();

            // Hiệu ứng pháo hoa
            if (!window.confetti) {
                app.utils.loadScript('https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js', 'confetti').then(() => {
                    if (window.confetti) confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                });
            } else {
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            }

            this.render();
            if (!window.supabase) await app.data.saveUsers();
        },
        async updateProgress(subject, score, examId = null, questId = null, context = {}) {
            const user = app.data.currentUser;
            if (!user || String(user.role || '').toLowerCase() === 'admin') return;
            // A completed online round updates quest progress in the same
            // transaction as history/stars. Keep this method for offline mode.
            if (window.supabase) return;

            const clLvl = String(user.classlevel || app.scope?.defaultClass || '4').replace('Lớp ', '').trim();
            const same = (left, right) => app.data.normalizeQuestionPart(left) === app.data.normalizeQuestionPart(right);
            const playedTopics = Array.isArray(context.topics) ? context.topics : [];
            const playedLessons = Array.isArray(context.lessons) ? context.lessons : [];
            const activeQuests = (app.data.quests || []).filter(q => {
                if (!this.isQuestAvailableForUser(q, user)) return false;
                if (q.exam_id && (q.id !== questId || q.exam_id !== examId)) return false;
                if (!q.exam_id && questId) return false;
                if (q.target_subject === 'any' || q.target_subject === subject) {
                    const curriculum = q.curriculum || {};
                    if (curriculum.classlevel && app.curriculum?.normalizeClassNumber(curriculum.classlevel) !== clLvl) return false;
                    if (curriculum.topic && !playedTopics.some(topic => same(topic, curriculum.topic))) return false;
                    if (curriculum.lesson && !playedLessons.some(lesson => same(lesson, curriculum.lesson))) return false;
                    const targetScore = Number(q.target_score) > 10 ? Number(q.target_score) / 10 : Number(q.target_score || 0);
                    if (score >= targetScore) return true;
                }
                return false;
            });

            for (const q of activeQuests) {
                let uq = app.data.userQuests.find(x => x.quest_id === q.id);
                if (uq && uq.is_completed) continue;

                if (uq) {
                    uq.progress += 1;
                } else {
                    uq = { user_username: user.username, quest_id: q.id, progress: 1, is_completed: false };
                    uq.id = 'temp_' + new Date().getTime();
                    app.data.userQuests.push(uq);
                }
            }
            await app.data.saveUsers();
        }
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
