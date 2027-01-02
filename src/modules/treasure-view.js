// Module Kho báu, Bảng thành tích, Lịch sử & Hồ sơ học sinh (tách từ src/main.js - Giai đoạn 4.1)
;(function (root) {
    const app = root.app || (root.app = {});
    app.treasure = {
        studentProfileDetails: {},
        open() {
            const modal = document.getElementById('treasure-modal');
            const u = app.data.currentUser;
            const isAdmin = u?.role?.toLowerCase() === 'admin';
            if (isAdmin) {
                app.admin.currentContext = 'admin-treasure';
                app.admin?.syncManagementHeader('treasure');
                modal.dataset.uiContext = 'admin';
                modal.dataset.adminMode = 'treasure';
            } else {
                app.admin?.syncManagementHeader();
                modal.dataset.uiContext = 'student';
                delete modal.dataset.adminMode;
            delete modal.dataset.managementWorkspace;
            }
            modal.style.display = 'flex';
            modal.classList.add('active');
            app.modal?.open(modal, {
                initialFocus: isAdmin ? '#admin-management-back' : '.utility-close-button',
                onEscape: () => this.close()
            });
            document.getElementById('treasure-title').textContent = isAdmin ? 'Quản lý Kho báu' : 'Kho Báu';
            document.getElementById('treasure-close-button')?.setAttribute('aria-label', isAdmin ? 'Đóng Quản lý Kho báu' : 'Đóng Kho báu');
            const adminTabs = document.getElementById('admin-tabs');
            if (adminTabs) adminTabs.style.display = 'flex';

            if (!u) return;

            if (isAdmin) {
                this.activeAdminTreasureTab = 'leaderboard';
                this.switchTab('leaderboard');
                if (window.supabase && !app.data.adminDataLoaded) {
                    void app.data.ensureAdminDataLoaded().then(loaded => {
                        if (loaded && modal.classList.contains('active') && app.admin?.currentContext === 'admin-treasure') {
                            this.switchTab(this.activeAdminTreasureTab || 'leaderboard');
                            app.admin?.renderAdminHomeDashboard?.();
                        }
                    });
                }
            } else {
                this.switchTab('my_treasure');
            }
        },
        close() {
            if (app.admin) {
                app.admin.currentContext = null;
                app.admin.renderAdminHomeDashboard?.();
            }
            const modal = document.getElementById('treasure-modal');
            if (!modal) return;
            app.modal?.close(modal);
            modal.style.display = 'none';
            modal.classList.remove('active');
            modal.classList.remove('team-board-fullscreen');
            delete modal.dataset.adminMode;
            delete modal.dataset.managementWorkspace;
            delete modal.dataset.learningSubject;
            const mgmtTabs = document.getElementById('admin-management-tabs');
            if (mgmtTabs) { mgmtTabs.style.display = 'none'; mgmtTabs.innerHTML = ''; }
        },
        switchTab(tab) {
            const u = app.data.currentUser;
            const box = document.getElementById('treasure-content-area');

            if (u.role?.toLowerCase() === 'admin') {
                this.activeAdminTreasureTab = tab;
                const adminTabs = document.getElementById('admin-tabs');
                if (adminTabs) adminTabs.style.display = 'flex';
                const tabs = [
                    { id: 'leaderboard', label: 'Bảng thành tích' },
                    { id: 'history', label: 'Lịch sử làm bài' },
                    { id: 'student-profile', label: 'Hồ sơ học sinh' }
                ];
                app.ui.renderTabs(tabs, tab, 'app.treasure.switchTab');

                if (tab === 'leaderboard') this.renderAdminLeaderboard(box);
                else if (tab === 'history') this.renderAdminHistory(box);
                else if (tab === 'student-profile') this.renderStudentProfile(box);
            } else {
                const tabs = [
                    { id: 'my_treasure', label: 'Thành tích' },
                    { id: 'history', label: 'Lịch sử làm bài' }
                ];
                app.ui.renderTabs(tabs, tab, 'app.treasure.switchTab');

                if (tab === 'my_treasure') this.renderStudentTreasure(box, u);
                else if (tab === 'history') this.renderStudentHistory(box, u);
            }
        },
        detectRoundSubjectKey(round) {
            const raw = String(round?.subject || round?.title || round?.module || '').normalize('NFC').toLocaleLowerCase('vi-VN');
            if (raw.includes('tiếng việt') || raw === 'vietnamese') return 'vietnamese';
            if (raw.includes('toán') || raw === 'math') return 'math';
            const lesson = String(round?.lesson || round?.details?.[0]?.lesson || '');
            if (lesson.includes('-vietnamese-')) return 'vietnamese';
            if (lesson.includes('-math-')) return 'math';
            return '';
        },
        applyFilters(type, updateTableOnly = false) {
            const box = document.getElementById('treasure-content-area');
            if (type === 'leaderboard') {
                const cls = document.getElementById('admin-lb-class')?.value || 'Tất cả';
                const lim = document.getElementById('admin-lb-limit')?.value || 'Tất cả theo cấp lớp';
                const from = document.getElementById('admin-lb-from')?.value || '';
                const to = document.getElementById('admin-lb-to')?.value || '';
                const sub = document.getElementById('admin-lb-subject')?.value || 'all';
                this.renderAdminLeaderboard(box, cls, lim, from, to, updateTableOnly, sub);
            } else {
                const cls = document.getElementById('admin-hist-class')?.value || 'Tất cả';
                const stu = document.getElementById('admin-hist-student')?.value || '';
                const from = document.getElementById('admin-hist-from')?.value || '';
                const to = document.getElementById('admin-hist-to')?.value || '';
                const sub = document.getElementById('admin-hist-subject')?.value || 'all';
                this.renderAdminHistory(box, cls, stu, from, to, updateTableOnly, sub);
            }
        },
        showPrintModal(type) {
            window.printContext = type; // Save context for the buttons
            const modal = document.getElementById('print-modal');
            modal.style.display = 'flex';
            modal.classList.add('active');
            app.modal?.open(modal, {
                initialFocus: 'input[name="print_mode"]:checked',
                onEscape: () => this.closePrintModal()
            });
        },
        closePrintModal() {
            const modal = document.getElementById('print-modal');
            if (!modal) return;
            app.modal?.close(modal);
            modal.style.display = 'none';
            modal.classList.remove('active');
        },
        async executePrint() {
            const mode = document.querySelector('input[name="print_mode"]:checked').value;
            this.exportToImage(mode);
        },
        renderAdminLeaderboard(box, classFilter = 'Tất cả', limitFilter = 'Tất cả theo cấp lớp', fromDate = '', toDate = '', updateTableOnly = false, subjectFilter = 'all') {
            const cols = [
                { label: 'Hạng', filterable: false },
                { label: 'Học sinh', filterable: false },
                { label: 'Số bài đã làm', filterable: false },
                { label: 'Điểm', filterable: false },
                { label: 'Sao', filterable: false }
            ];
            let students = app.data.users.filter(u => u.role?.toLowerCase() !== 'admin' && u.approved === true);

            if (classFilter !== 'Tất cả') {
                const cls = classFilter.replace('Lớp ', '');
                students = students.filter(u => String(u.classlevel) === cls);
            }

            let fromTime = fromDate ? new Date(fromDate).getTime() : 0;
            let toTime = toDate ? new Date(toDate).getTime() + 86400000 - 1 : Infinity;

            let lbData = students.map(s => {
                let hist = s.history || [];
                if (subjectFilter === 'math' || subjectFilter === 'vietnamese') {
                    hist = hist.filter(h => this.detectRoundSubjectKey(h) === subjectFilter);
                }
                if (fromDate || toDate) {
                    hist = hist.filter(h => {
                        let ht = new Date(h.date).getTime();
                        return ht >= fromTime && ht <= toTime;
                    });
                }
                let totalscore = Number(hist.reduce((sum, h) => sum + parseFloat(h.score || 0), 0).toFixed(2));
                return { ...s, filteredHistory: hist, filteredScore: totalscore };
            });

            if (fromDate || toDate) {
                lbData = lbData.filter(s => s.filteredHistory.length > 0);
            }

            lbData.sort((a, b) => b.filteredScore - a.filteredScore);

            if (limitFilter === 'Top 10') lbData = lbData.slice(0, 10);
            else if (limitFilter === 'Top 20') lbData = lbData.slice(0, 20);

            if (!updateTableOnly) {
                const subjectButtons = [['all', 'Tất cả môn'], ['math', 'Toán'], ['vietnamese', 'Tiếng Việt']]
                    .map(([val, lbl]) => `<button type="button" class="${val === subjectFilter ? 'btn-primary' : 'btn-opt'}" onclick="document.getElementById('admin-lb-subject').value='${val}'; app.treasure.applyFilters('leaderboard', false)">${lbl}</button>`).join('');
                let html = `<div class="admin-control-panel">
             <button class="acp-btn" onclick="app.treasure.renderAdminLeaderboard(document.getElementById('treasure-content-area'))">Tất cả</button>
             <div class="acp-center">
                 <div class="acp-row">
                     <input type="hidden" id="admin-lb-class" value="${classFilter}">
                     ${(app.scope?.getActiveClassLabels?.() || ['Lớp 4']).map(c => `<button class="${c === classFilter ? 'btn-primary' : 'btn-opt'}" onclick="document.getElementById('admin-lb-class').value='${c}'; app.treasure.applyFilters('leaderboard', false)">${c}</button>`).join('')}
                     <input type="hidden" id="admin-lb-subject" value="${subjectFilter}">
                     ${subjectButtons}
                 </div>
                 <div class="acp-row">
                     <input type="hidden" id="admin-lb-limit" value="${limitFilter}">
                     ${['Top 10', 'Top 20', 'Tất cả theo cấp lớp'].map(l => `<button class="${l === limitFilter ? 'btn-primary' : 'btn-opt'}" onclick="document.getElementById('admin-lb-limit').value='${l}'; app.treasure.applyFilters('leaderboard', false)">${l}</button>`).join('')}
                 </div>
                 <div class="acp-row" style="margin-top:5px;">
                     <label>Từ ngày:</label><input type="date" id="admin-lb-from" value="${fromDate}" class="form-input" style="padding:5px;" onchange="app.treasure.applyFilters('leaderboard', true)">
                     <label>Đến ngày:</label><input type="date" id="admin-lb-to" value="${toDate}" class="form-input" style="padding:5px;" onchange="app.treasure.applyFilters('leaderboard', true)">
                 </div>
             </div>
             <button class="acp-btn btn-success" onclick="app.treasure.showPrintModal('leaderboard')">In danh sách</button>
          </div>
          <div id="admin-lb-table-container"></div>`;
                box.innerHTML = html;
            }

            const tableHtml = app.ui.renderTable(cols, lbData, (s, i) => {
                const totalExams = s.filteredHistory.length;
                const maxScore = totalExams * 10;
                const scoreDisplay = `${s.filteredScore}/${maxScore}`;
                return `<tr><td>${i + 1}</td><td>${app.data.sanitizeHTML(s.fullname)}</td><td>${totalExams}</td><td>${scoreDisplay}</td><td>${s.stars || 0}</td></tr>`;
            });

            const container = document.getElementById('admin-lb-table-container');
            if (container) container.innerHTML = tableHtml;
        },
        renderAdminHistory(box, classFilter = 'Tất cả', studentFilter = '', fromDate = '', toDate = '', updateTableOnly = false, subjectFilter = 'all') {
            const cols = [
                { label: 'Cấp lớp', filterable: false },
                { label: 'Học sinh', filterable: false },
                { label: 'Bài làm', filterable: false },
                { label: 'Chủ đề', filterable: false },
                { label: 'Độ khó', filterable: false },
                { label: 'Số câu', filterable: false },
                { label: 'Điểm', filterable: false },
                { label: 'Ngày', filterable: false },
                { label: 'Chi tiết', filterable: false }
            ];
            let allHist = [];
            app.data.users.filter(u => u.role?.toLowerCase() !== 'admin' && u.approved === true).forEach(u => {
                (u.history || []).forEach(h => {
                    allHist.push({ ...h, studentName: app.data.sanitizeHTML(u.fullname), username: u.username, classlevel: u.classlevel || '' });
                });
            });
            allHist.sort((a, b) => new Date(b.date) - new Date(a.date));

            let classFilteredUsers = app.data.users.filter(u => u.role?.toLowerCase() !== 'admin' && u.approved === true);

            if (classFilter !== 'Tất cả') {
                const cls = classFilter.replace('Lớp ', '');
                allHist = allHist.filter(h => String(h.classlevel) === cls);
                classFilteredUsers = classFilteredUsers.filter(u => String(u.classlevel) === cls);
            }
            if (subjectFilter === 'math' || subjectFilter === 'vietnamese') {
                allHist = allHist.filter(h => this.detectRoundSubjectKey(h) === subjectFilter);
            }

            let searchStr = studentFilter.trim().toLowerCase();
            if (searchStr) {
                allHist = allHist.filter(h =>
                    h.studentName && h.studentName.toLowerCase().includes(searchStr)
                );
            }

            if (fromDate) {
                const fromTime = new Date(fromDate).getTime();
                allHist = allHist.filter(h => new Date(h.date).getTime() >= fromTime);
            }
            if (toDate) {
                const toTime = new Date(toDate).getTime() + 86400000 - 1; // End of the day
                allHist = allHist.filter(h => new Date(h.date).getTime() <= toTime);
            }

            const studentOptions = classFilteredUsers.map(u =>
                `<option value="${u.fullname}"></option>`
            ).join('');

            if (!updateTableOnly) {
                let html = `<div class="admin-control-panel">
             <button class="acp-btn" onclick="app.treasure.renderAdminHistory(document.getElementById('treasure-content-area'))">Tất cả</button>
             <div class="acp-center">
                 <div class="acp-row">
                     <input type="hidden" id="admin-hist-class" value="${classFilter}">
                     ${(app.scope?.getActiveClassLabels?.() || ['Lớp 4']).map(c => `<button class="${c === classFilter ? 'btn-primary' : 'btn-opt'}" onclick="document.getElementById('admin-hist-class').value='${c}'; document.getElementById('admin-hist-student').value=''; app.treasure.applyFilters('history', false)">${c}</button>`).join('')}
                     <input type="hidden" id="admin-hist-subject" value="${subjectFilter}">
                     ${[['all', 'Tất cả môn'], ['math', 'Toán'], ['vietnamese', 'Tiếng Việt']].map(([val, lbl]) => `<button type="button" class="${val === subjectFilter ? 'btn-primary' : 'btn-opt'}" onclick="document.getElementById('admin-hist-subject').value='${val}'; app.treasure.applyFilters('history', false)">${lbl}</button>`).join('')}
                 </div>
                 <div class="acp-row">
                     <input list="admin-hist-student-list" id="admin-hist-student" class="form-input" placeholder="🔍 Nhập tìm kiếm học sinh..." value="${studentFilter}" style="width:100%; max-width:300px; padding:5px;" oninput="app.treasure.applyFilters('history', true)">
                     <datalist id="admin-hist-student-list">
                         ${studentOptions}
                     </datalist>
                 </div>
                 <div class="acp-row" style="margin-top:5px;">
                     <label>Từ ngày:</label><input type="date" id="admin-hist-from" value="${fromDate}" class="form-input" style="padding:5px;" onchange="app.treasure.applyFilters('history', true)">
                     <label>Đến ngày:</label><input type="date" id="admin-hist-to" value="${toDate}" class="form-input" style="padding:5px;" onchange="app.treasure.applyFilters('history', true)">
                 </div>
             </div>
             <button class="acp-btn btn-success" onclick="app.treasure.showPrintModal('history')">In danh sách</button>
          </div>
          <div id="admin-hist-table-container"></div>`;
                box.innerHTML = html;
            }

            const tableHtml = app.ui.renderTable(cols, allHist, (h, i) => {
                const encoded = encodeURIComponent(JSON.stringify(h));
                const s = parseFloat(h.score || 0);
                let scoreColor = '#fff';
                let scoreStyle = '';
                let star = '';

                if (s < 5) scoreColor = '#ef4444'; // Red
                else if (s >= 5 && s < 8) scoreColor = '#facc15'; // Yellow
                else if (s >= 8 && s < 10) scoreColor = '#4ade80'; // Green
                else if (s === 10) {
                    scoreColor = '#22c55e'; // Bold Green
                    scoreStyle = 'font-weight:bold; font-size:1.1em;';
                    star = ' ⭐';
                }

                const scoreHtml = `<span style="color: ${scoreColor}; ${scoreStyle}">${s}/10${star}</span>`;
                const clsDisplay = h.classlevel ? (String(h.classlevel).includes('Lớp') ? h.classlevel : 'Lớp ' + h.classlevel) : '';

                return `<tr><td>${clsDisplay}</td><td>${h.studentName}</td><td>${h.title || h.module || 'Bài tập'}</td><td>${h.topic || '---'}</td><td>${h.difficulty || '---'}</td><td>${h.questionCount || h.details?.length || 10}</td><td>${scoreHtml}</td><td>${h.date}</td>
         <td><button class="btn-success action-btn" data-record="${encoded}" onclick="app.ui.showHistoryDetails(this)">Xem</button></td></tr>`;
            });

            const container = document.getElementById('admin-hist-table-container');
            if (container) container.innerHTML = tableHtml;
        },
        renderStudentProfile(box) {
            const students = app.data.sortUsersByVietnameseName(app.data.users.filter(user => user.role?.toLowerCase() !== 'admin'));
            const options = students.map(user => `<option value="${app.data.sanitizeHTML(user.username)}">${app.data.sanitizeHTML(`${user.fullname} — ${app.data.getStudentClassLabel(user)} (${user.username})`)}</option>`).join('');
            box.innerHTML = `
                <div class="admin-control-panel" style="align-items:center;">
                    <div class="acp-center" style="max-width:620px; width:100%;">
                        <label for="student-profile-select" style="font-weight:bold;">Chọn học sinh:</label>
                        <select id="student-profile-select" class="form-input" style="width:100%; margin-top:8px;" onchange="app.treasure.loadStudentProfile(this.value)">
                            <option value="">-- Chọn học sinh để xem hồ sơ --</option>
                            ${options}
                        </select>
                    </div>
                </div>
                <div id="student-profile-detail" style="margin-top:15px;"><p style="text-align:center; padding:25px;">Chọn một học sinh để xem toàn bộ hồ sơ và xuất Excel riêng.</p></div>`;
        },
        async getStudentProfileData(username) {
            const student = app.data.users.find(user => user.username === username && user.role?.toLowerCase() !== 'admin');
            if (!student) return null;
            if (!window.supabase) {
                return {
                    student,
                    pets: (app.data.userPets || []).filter(item => item.user_username === username),
                    quests: (app.data.userQuests || []).filter(item => item.user_username === username),
                    seenQuestions: []
                };
            }
            const supabaseClient = app.data.getSupabaseClient ? app.data.getSupabaseClient() : app.data.supabaseClient;
            const SUPABASE_LIST_PROJECTIONS = app.data.SUPABASE_LIST_PROJECTIONS;
            const [petsResult, questsResult, seenResult] = await Promise.all([
                supabaseClient.from('user_pets').select(SUPABASE_LIST_PROJECTIONS.user_pets).eq('user_username', username),
                supabaseClient.from('user_quests').select(SUPABASE_LIST_PROJECTIONS.user_quests).eq('user_username', username),
                supabaseClient.from('user_question_history').select('question_key,last_seen_at').eq('user_username', username)
            ]);
            const failures = [petsResult, questsResult, seenResult].filter(result => result.error);
            if (failures.length) console.error('Không thể tải đủ dữ liệu hồ sơ học sinh:', failures.map(result => result.error));
            return {
                student,
                pets: petsResult.data || [],
                quests: questsResult.data || [],
                seenQuestions: seenResult.data || []
            };
        },
        getStudentLearningSummary(history) {
            const attempts = history || [];
            const totalScore = attempts.reduce((sum, item) => sum + Number(item.score || 0), 0);
            const mathAttempts = attempts.filter(item => this.detectRoundSubjectKey(item) === 'math');
            const vnAttempts = attempts.filter(item => this.detectRoundSubjectKey(item) === 'vietnamese');
            const avgOf = list => list.length ? (list.reduce((s, x) => s + Number(x.score || 0), 0) / list.length).toFixed(1) : '0';
            const weakTopics = {};
            attempts.forEach(item => {
                if (Number(item.score || 0) < 8) {
                    const subTag = this.detectRoundSubjectKey(item) === 'vietnamese' ? 'Tiếng Việt · ' : (this.detectRoundSubjectKey(item) === 'math' ? 'Toán · ' : '');
                    const topic = `${subTag}${item.topic || 'Đề kiểm tra/Tổng hợp'}`;
                    weakTopics[topic] = (weakTopics[topic] || 0) + 1;
                }
            });
            return {
                attempts: attempts.length,
                average: attempts.length ? (totalScore / attempts.length).toFixed(1) : '0',
                mathCount: mathAttempts.length,
                mathAvg: avgOf(mathAttempts),
                vnCount: vnAttempts.length,
                vnAvg: avgOf(vnAttempts),
                lastAttempt: attempts[0]?.date || 'Chưa có',
                weakTopics: Object.entries(weakTopics).sort((left, right) => right[1] - left[1]).slice(0, 5)
            };
        },
        async loadStudentProfile(username) {
            const detail = document.getElementById('student-profile-detail');
            if (!username) {
                if (detail) detail.innerHTML = '<p style="text-align:center; padding:25px;">Chọn một học sinh để xem hồ sơ.</p>';
                return;
            }
            if (detail) detail.innerHTML = '<p style="text-align:center; padding:25px;">Đang tải hồ sơ học sinh...</p>';
            const profile = await this.getStudentProfileData(username);
            if (!profile || !detail) return;
            this.studentProfileDetails[username] = profile;
            const { student, pets, quests, seenQuestions } = profile;
            const history = [...(student.history || [])].sort((left, right) => new Date(right.date) - new Date(left.date));
            const summary = this.getStudentLearningSummary(history);
            const questRows = quests.map(progress => {
                const quest = (app.data.quests || []).find(item => item.id === progress.quest_id);
                return `<li>${app.data.sanitizeHTML(quest?.title || 'Nhiệm vụ đã xóa')}: ${progress.progress || 0}/${quest?.target_count || '?'}${progress.is_completed ? ' — Đã nhận thưởng' : ''}</li>`;
            }).join('') || '<li>Chưa có tiến độ nhiệm vụ.</li>';
            const petRows = pets.map(pet => app.data.sanitizeHTML(pet.pet_name || pet.name || 'Thú cưng')).join(', ') || 'Chưa có';
            const historyRows = history.map((item, index) => `<tr><td>${index + 1}</td><td>${app.data.sanitizeHTML(item.title || item.module || 'Bài tập')}</td><td>${app.data.sanitizeHTML(item.topic || '---')}</td><td>${item.questionCount || item.details?.length || 0}</td><td>${item.score || 0}/10</td><td>${app.data.sanitizeHTML(item.date || '')}</td></tr>`).join('') || '<tr><td colspan="6" style="text-align:center;">Chưa có lịch sử làm bài.</td></tr>';
            const encodedUsername = encodeURIComponent(student.username);
            detail.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:15px; flex-wrap:wrap; margin-bottom:15px;">
                    <h3 style="margin:0;">Hồ sơ: ${app.data.sanitizeHTML(student.fullname)}</h3>
                    ${app.ui.compactAction('Xuất Excel hồ sơ này', `app.treasure.exportStudentProfile(decodeURIComponent('${encodedUsername}'))`, 'compact-admin-action--save')}
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px;">
                    <div class="glass-container" style="padding:14px;"><h4>Thông tin tài khoản</h4><p>Username: <b>${app.data.sanitizeHTML(student.username)}</b><br>Mật khẩu: <b>Không hiển thị (có thể đặt lại)</b><br>Phân lớp: <b>${app.data.sanitizeHTML(app.data.getStudentClassLabel(student))}</b><br>Giới tính: <b>${app.data.sanitizeHTML(app.data.genderLabel(student.gender))}</b><br>Trạng thái: <b>${student.approved ? 'Đã duyệt' : 'Chờ duyệt'}</b>${window.supabase && !student.auth_user_id ? '<br><span style="color:#f59e0b;font-weight:700;">⚠ Chưa liên kết Auth</span>' : ''}</p></div>
                    <div class="glass-container" style="padding:14px;"><h4>Học tập</h4><p>Tổng số bài: <b>${summary.attempts}</b> (TB: <b>${summary.average}/10</b>)<br>Toán: <b>${summary.mathCount} bài</b> (${summary.mathAvg}/10)<br>Tiếng Việt: <b>${summary.vnCount} bài</b> (${summary.vnAvg}/10)<br>Lần gần nhất: <b>${app.data.sanitizeHTML(summary.lastAttempt)}</b><br>Câu đã gặp: <b>${seenQuestions.length}</b></p></div>
                    <div class="glass-container" style="padding:14px;"><h4>Phần thưởng</h4><p>Sao hiện có: <b>${student.stars || 0}</b><br>Thú cưng: ${petRows}</p></div>
                    <div class="glass-container" style="padding:14px;"><h4>Nội dung cần bồi dưỡng</h4><p>${summary.weakTopics.length ? summary.weakTopics.map(([topic, count]) => `${app.data.sanitizeHTML(topic)} (${count} lượt dưới 8 điểm)`).join('<br>') : 'Chưa có dữ liệu cần bồi dưỡng.'}</p></div>
                </div>
                <div class="glass-container" style="padding:14px; margin-top:15px;"><h4>Tiến độ nhiệm vụ</h4><ul style="margin:0; padding-left:20px;">${questRows}</ul></div>
                <div style="overflow:auto; margin-top:15px;"><table class="data-table"><thead><tr><th>#</th><th>Bài làm</th><th>Chủ đề</th><th>Số câu</th><th>Điểm</th><th>Ngày</th></tr></thead><tbody>${historyRows}</tbody></table></div>`;
        },
        async exportStudentProfile(username) {
            const profile = this.studentProfileDetails[username] || await this.getStudentProfileData(username);
            if (!profile) return alert('Không tìm thấy hồ sơ học sinh.');
            this.studentProfileDetails[username] = profile;
            const { student, pets, quests, seenQuestions } = profile;
            const rows = [
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Họ tên', 'Giá trị': student.fullname || '' },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Username', 'Giá trị': student.username || '' },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Mật khẩu', 'Giá trị': 'Không xuất vì mật khẩu được bảo mật' },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Lớp', 'Giá trị': student.classlevel || '' },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Lớp con', 'Giá trị': student.class_name || '' },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Giới tính', 'Giá trị': app.data.genderLabel(student.gender) },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Sao hiện có', 'Giá trị': student.stars || 0 },
                { 'Nhóm dữ liệu': 'Thông tin', 'Nội dung': 'Câu đã gặp', 'Giá trị': seenQuestions.length }
            ];
            (student.history || []).forEach(item => {
                rows.push({ 'Nhóm dữ liệu': 'Lịch sử làm bài', 'Nội dung': item.title || item.module || 'Bài tập', 'Chủ đề': item.topic || '', 'Điểm': item.score || 0, 'Số câu': item.questionCount || item.details?.length || 0, 'Ngày': item.date || '' });
                (item.details || []).filter(detail => !detail.isCorrect).forEach(detail => {
                    const qContent = [detail.q, detail.questionPrompt].filter(Boolean).join(' — ');
                    const selVal = Array.isArray(detail.selected) ? detail.selected.join(' | ') : (detail.selected ?? detail.userAns ?? '');
                    const corVal = Array.isArray(detail.correct) ? detail.correct.join(' | ') : (detail.correct ?? detail.correctAns ?? '');
                    rows.push({ 'Nhóm dữ liệu': 'Câu cần bồi dưỡng', 'Nội dung': qContent, 'Đã chọn': selVal, 'Đáp án đúng': corVal, 'Ngày': item.date || '' });
                });
            });
            pets.forEach(pet => rows.push({ 'Nhóm dữ liệu': 'Thú cưng', 'Nội dung': pet.pet_name || pet.name || '', 'Ngày': pet.obtained_at || '' }));
            quests.forEach(progress => {
                const quest = (app.data.quests || []).find(item => item.id === progress.quest_id);
                rows.push({ 'Nhóm dữ liệu': 'Nhiệm vụ', 'Nội dung': quest?.title || 'Nhiệm vụ đã xóa', 'Tiến độ': `${progress.progress || 0}/${quest?.target_count || '?'}`, 'Trạng thái': progress.is_completed ? 'Đã nhận thưởng' : 'Đang thực hiện' });
            });
            const safeName = String(student.fullname || student.username || 'hoc_sinh').replace(/[\\/:*?"<>|]/g, '_');
            await app.ui.exportToExcel(rows, `Ho_so_${safeName}.xlsx`);
        },
        renderStudentTreasure(box, u) {
            const stars = u.stars || 0;
            let html = `<section class="student-treasure-overview">
         <div class="student-treasure-overview__heading">
           <span class="station-kicker">Kho báu cá nhân</span>
           <h3>Kho báu của ${app.data.sanitizeHTML(u.fullname)}</h3>
           <p>Tổng điểm: <strong>${u.totalscore || 0}</strong></p>
         </div>
         <div class="student-treasure-stars" aria-label="${stars} sao đã tích lũy">`;
            if (stars === 0) html += `<p class="student-treasure-stars__empty">Bạn chưa có sao nào. Hãy hoàn thành bài để nhận sao nhé!</p>`;
            for (let i = 0; i < stars; i++) html += '<img src="./public/star-gold-3d.svg" style="width:50px; margin:2px;" class="bounce">';
            html += '</div></section>';
            box.innerHTML = html;
        },
        renderStudentHistory(box, u) {
            const cols = [
                { label: 'Bài làm', filterable: true },
                { label: 'Chủ đề', filterable: true },
                { label: 'Độ khó', filterable: true },
                { label: 'Số câu', filterable: false },
                { label: 'Điểm', filterable: false },
                { label: 'Ngày', filterable: true },
                { label: 'Chi tiết', filterable: false }
            ];
            let myHist = [...(u.history || [])];
            myHist.sort((a, b) => new Date(b.date) - new Date(a.date));
            box.innerHTML = app.ui.renderTable(cols, myHist, (h, i) => {
                const encoded = encodeURIComponent(JSON.stringify(h));
                const esc = v => app.data.sanitizeHTML(v ?? '');
                const s = parseFloat(h.score || 0);
                const isLight = document.documentElement?.dataset?.theme === 'light';
                let scoreColor = isLight ? '#334155' : '#e2e8f0';
                let scoreStyle = 'font-weight:700;';
                let star = '';
                if (s < 5) scoreColor = isLight ? '#dc2626' : '#ef4444';
                else if (s >= 5 && s < 8) scoreColor = isLight ? '#b45309' : '#facc15';
                else if (s >= 8 && s < 10) scoreColor = isLight ? '#15803d' : '#4ade80';
                else if (s >= 10) { scoreColor = isLight ? '#15803d' : '#22c55e'; scoreStyle = 'font-weight:800; font-size:1.1em;'; star = ' ⭐'; }
                const scoreHtml = `<span style="color: ${scoreColor}; ${scoreStyle}">${s}/10${star}</span>`;
                return `<tr><td>${esc(h.title || h.module || 'Bài tập')}</td><td>${esc(h.topic || '---')}</td><td>${esc(h.difficulty || '---')}</td><td>${esc(h.questionCount || h.details?.length || 10)}</td><td>${scoreHtml}</td><td>${esc(h.date || '')}</td>
         <td><button class="btn-success action-btn" data-record="${encoded}" onclick="app.ui.showHistoryDetails(this)">Xem</button></td></tr>`;
            }, "Chưa có dữ liệu lịch sử");
        },
        async exportToImage(mode) {
            this.closePrintModal();
            const type = window.printContext; // 'leaderboard' or 'history'

            let fromDate = '', toDate = '', classFilter = 'Tất cả', subjectFilter = 'Tất cả';
            let studentNameStr = '';

            if (type === 'leaderboard') {
                classFilter = document.getElementById('admin-lb-class')?.value || 'Tất cả';
                subjectFilter = document.getElementById('admin-lb-subject')?.value || 'Tất cả';
                fromDate = document.getElementById('admin-lb-from')?.value || '';
                toDate = document.getElementById('admin-lb-to')?.value || '';
            } else {
                classFilter = document.getElementById('admin-hist-class')?.value || 'Tất cả';
                subjectFilter = document.getElementById('admin-hist-subject')?.value || 'Tất cả';
                fromDate = document.getElementById('admin-hist-from')?.value || '';
                toDate = document.getElementById('admin-hist-to')?.value || '';
                const stu = document.getElementById('admin-hist-student')?.value || '';
                if (stu) {
                    studentNameStr = stu.includes(' - ') ? stu.split(' - ')[0] : stu;
                }
            }

            const dateStr = (fromDate || toDate) ? `Từ ngày ${fromDate || '...'} đến ngày ${toDate || '...'}` : 'Tất cả thời gian';
            const subjStr = subjectFilter === 'math' ? 'Môn Toán' : (subjectFilter === 'vietnamese' ? 'Môn Tiếng Việt' : 'Tất cả môn');
            const classStr = `${classFilter !== 'Tất cả' ? `Cấp ${classFilter}` : 'Tất cả cấp lớp'} · ${subjStr}`;

            // Setup simple print vs graphic print
            if (mode === 'simple') {
                const tableHTML = document.querySelector('#treasure-content-area .data-table').outerHTML;
                const printWin = window.open('', '_blank');
                printWin.document.write(`
                <html><head><title>In danh sách</title>
                <style>
                    body { font-family: sans-serif; padding: 20px; }
                    h2, h3 { text-align: center; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
                    th { background-color: #f2f2f2; }
                </style>
                </head><body>
                <h2>${type === 'leaderboard' ? 'BẢNG THÀNH TÍCH' : 'LỊCH SỬ LÀM BÀI'}</h2>
                <h3>${dateStr}</h3>
                <h3>${classStr}</h3>
                ${studentNameStr ? `<h3>Họ tên: ${studentNameStr}</h3>` : ''}
                ${tableHTML}
                </body></html>
            `);
                printWin.document.close();
                setTimeout(() => { printWin.print(); }, 500);
                return;
            }

            // Graphic print (2K)
            const container = document.getElementById('print-2k-container');
            const content = document.getElementById('print-2k-content');
            const dateEl = document.getElementById('print-2k-date');
            const classEl = document.getElementById('print-2k-class');
            const studentEl = document.getElementById('print-2k-student');
            const tableArea = document.getElementById('print-2k-table-area');

            if (type === 'leaderboard') {
                container.style.background = 'url("./public/station_treasure_temple_bg.webp") no-repeat center center';
                content.style.paddingTop = '600px';
            } else {
                container.style.background = 'url("./public/station_treasure_temple_bg.webp") no-repeat center center';
                content.style.paddingTop = '400px';
            }
            container.style.backgroundSize = 'cover';

            dateEl.textContent = dateStr;
            classEl.textContent = classStr;
            if (studentNameStr) {
                studentEl.style.display = 'block';
                studentEl.textContent = `Họ tên: ${studentNameStr}`;
            } else {
                studentEl.style.display = 'none';
            }

            // Clone table and apply huge font styling for 2K
            const sourceTable = document.querySelector('#treasure-content-area .data-table');
            if (!sourceTable) return alert("Không có dữ liệu để in.");

            const clonedTable = sourceTable.cloneNode(true);
            clonedTable.style.width = '100%';
            clonedTable.style.background = 'transparent';
            clonedTable.style.color = '#fff';
            clonedTable.style.fontSize = '2rem';
            clonedTable.style.borderCollapse = 'collapse';

            // Remove Action column (Chi tiết / Xem) if exists
            const headerRow = clonedTable.querySelector('thead tr');
            if (headerRow && headerRow.children.length > 0) {
                const lastHeader = headerRow.children[headerRow.children.length - 1];
                if (lastHeader.textContent.includes('Chi tiết') || lastHeader.textContent.includes('Hành động')) {
                    lastHeader.remove();
                    clonedTable.querySelectorAll('tbody tr').forEach(row => {
                        if (row.children.length > 0) row.children[row.children.length - 1].remove();
                    });
                }
            }

            // Style cells
            clonedTable.querySelectorAll('th, td').forEach(cell => {
                cell.style.padding = '15px';
                cell.style.borderBottom = '1px solid rgba(255,255,255,0.2)';
                cell.style.textAlign = 'center';
                if (cell.tagName === 'TH') {
                    cell.style.color = '#ffd700';
                    cell.style.fontWeight = 'bold';
                    cell.style.borderBottom = '3px solid rgba(255,215,0,0.5)';
                }
            });

            tableArea.innerHTML = '';
            tableArea.appendChild(clonedTable);

            // Render canvas
            if (!window.html2canvas) {
                alert("Đang tải thư viện xuất ảnh, vui lòng chờ...");
                const loaded = await app.utils.loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'html2canvas');
                if (!loaded) return alert("Lỗi: Không tìm thấy thư viện html2canvas. Hãy kiểm tra kết nối mạng.");
            }

            alert("Hệ thống đang trích xuất ảnh 2K, vui lòng chờ trong giây lát...");

            html2canvas(container, {
                scale: 1,
                useCORS: true,
                backgroundColor: null
            }).then(canvas => {
                const link = document.createElement('a');
                link.download = `${type}_${new Date().getTime()}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            }).catch(err => {
                console.error("Lỗi xuất ảnh:", err);
                alert("Đã xảy ra lỗi khi tạo ảnh.");
            });
        }
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
