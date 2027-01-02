// D1: app.ui — tiện ích UI, Hệ thống điều hướng Admin Studio thống nhất, bảng, filter & xuất/nhập Excel.
;(function (root) {
    if (!root.app) root.app = {};
    const app = root.app;

    const ADMIN_STUDIO_ITEMS = [
        {
            id: 'home',
            label: 'Tổng quan',
            shortLabel: 'Trang chủ',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>'
        },
        {
            id: 'players',
            label: 'Học sinh & Tổ',
            shortLabel: 'Học sinh',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M2.5 19.5c.8-3.4 3.1-5.2 6.5-5.2s5.7 1.8 6.5 5.2"/><circle cx="17.5" cy="9" r="2.4"/><path d="M16 14.6c2.5.3 4.3 1.7 5 4.4"/></svg>'
        },
        {
            id: 'learning-path',
            label: 'Lộ trình học',
            shortLabel: 'Lộ trình',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h4l4-7 4 3 4-9"/><circle cx="4" cy="19" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="6" r="2"/></svg>'
        },
        {
            id: 'question-bank',
            label: 'Kho câu hỏi',
            shortLabel: 'Câu hỏi',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.4"/><path d="M8 9h8M8 13h5"/><circle cx="16.5" cy="14.5" r="2"/></svg>'
        },
        {
            id: 'assessments',
            label: 'Đề & Phiếu A4',
            shortLabel: 'Đề·Phiếu',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5"/><path d="M9 12h6M9 16h6"/></svg>'
        },
        {
            id: 'personal-quests',
            label: 'Giao nhiệm vụ',
            shortLabel: 'Nhiệm vụ',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v18"/><path d="M5 4h12l-2.5 4L17 12H5"/></svg>'
        },
        {
            id: 'competitions',
            label: 'Thi đua lớp',
            shortLabel: 'Thi đua',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/><path d="M12 13v4M8 20h8"/></svg>'
        },
        {
            id: 'treasure',
            label: 'Kho báu lớp',
            shortLabel: 'Kho báu',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12h18M7 8V6a5 5 0 0 1 10 0v2"/><circle cx="12" cy="12" r="1.8"/></svg>'
        },
        {
            id: 'settings',
            label: 'Cài đặt chung',
            shortLabel: 'Cài đặt',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0-4h-.2a1.7 1.7 0 0 0-1.4 1Z"/></svg>'
        },
        {
            id: 'guide',
            label: 'Hướng dẫn',
            shortLabel: 'Sổ tay',
            icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M8 7h8M8 11h6"/></svg>'
        }
    ];

    function buildRailMarkup(activeKey) {
        const itemsHtml = ADMIN_STUDIO_ITEMS.map(item => {
            const isActive = item.id === activeKey;
            return `<button type="button" class="admin-studio-rail__item${isActive ? ' is-active' : ''}" data-studio-target="${item.id}"${isActive ? ' aria-current="page"' : ''} onclick="app.ui.openAdminStudioTarget('${item.id}')" title="${item.label}">
                <span class="admin-studio-rail__icon">${item.icon}</span>
                <span class="admin-studio-rail__label" data-short="${item.shortLabel}">${item.label}</span>
            </button>`;
        }).join('');
        return `<div class="admin-studio-rail__brand" aria-hidden="true">
                <span class="admin-studio-rail__logo">✦</span>
                <span class="admin-studio-rail__brand-copy"><strong>Admin Studio</strong><small>Lớp 4</small></span>
            </div>
            <div class="admin-studio-rail__list">${itemsHtml}</div>`;
    }

    app.ui = {
        activeAdminStudioKey: 'home',
        syncAdminStudioRail(activeKey = 'home') {
            this.activeAdminStudioKey = activeKey || 'home';
            const isAdmin = app.data?.currentUser?.role?.toLowerCase() === 'admin';
            const rails = document.querySelectorAll('[data-admin-studio-rail]');
            rails.forEach(rail => {
                if (rail.id === 'admin-studio-rail-modal') {
                    const modal = document.getElementById('treasure-modal');
                    const showInModal = isAdmin
                        && modal?.dataset.uiContext === 'admin'
                        && Boolean(modal?.dataset.managementWorkspace)
                        && !modal?.classList.contains('team-board-fullscreen');
                    rail.hidden = !showInModal;
                    if (!showInModal) {
                        rail.replaceChildren();
                        return;
                    }
                }
                rail.innerHTML = buildRailMarkup(this.activeAdminStudioKey);
            });
        },
        openAdminStudioTarget(target) {
            if (app.data?.currentUser?.role?.toLowerCase() !== 'admin') return;
            const treasureModal = document.getElementById('treasure-modal');
            const closeTreasureIfOpen = () => {
                if (treasureModal && treasureModal.classList.contains('active')) {
                    app.treasure?.close?.();
                }
            };
            switch (target) {
                case 'home':
                    closeTreasureIfOpen();
                    if (document.getElementById('admin-compose-screen')?.classList.contains('active')) {
                        app.admin?.closeComposer?.();
                    } else {
                        app.admin?.renderAdminHomeDashboard?.();
                        app.router?.open?.('map-screen');
                    }
                    this.syncAdminStudioRail('home');
                    break;
                case 'players':
                    app.admin?.openAdmin?.('players');
                    break;
                case 'learning-path':
                    app.admin?.openLearningPath?.();
                    break;
                case 'question-bank':
                    app.admin?.openComposerCategory?.('question-bank');
                    break;
                case 'assessments':
                    app.admin?.openComposerCategory?.('assessments');
                    break;
                case 'personal-quests':
                    app.admin?.openAdmin?.('personal-quests');
                    break;
                case 'competitions':
                    app.admin?.openAdmin?.('competitions');
                    break;
                case 'treasure':
                    app.admin?.openTreasureManagement?.();
                    break;
                case 'settings':
                    app.admin?.openAdmin?.('settings');
                    break;
                case 'guide':
                    app.showGuide?.();
                    break;
                default:
                    break;
            }
        },
        setButtonLoading(buttonId, isLoading, loadingLabel = 'Vui lòng chờ…') {
            const button = document.getElementById(buttonId);
            if (!button) return;
            if (isLoading) {
                if (!button.dataset.originalLabel) button.dataset.originalLabel = button.innerHTML;
                button.disabled = true;
                button.setAttribute('aria-busy', 'true');
                button.classList.add('button-loading');
                button.innerHTML = `<span class="button-loading__spinner" aria-hidden="true"></span><span>${app.data.sanitizeHTML(loadingLabel)}</span>`;
                return;
            }
            button.disabled = false;
            button.removeAttribute('aria-busy');
            button.classList.remove('button-loading');
            if (button.dataset.originalLabel) {
                button.innerHTML = button.dataset.originalLabel;
                delete button.dataset.originalLabel;
            }
        },
        compactAction(label, onClick, variant = '', id = '') {
            const buttonId = id ? ` id="${id}"` : '';
            return `<button type="button"${buttonId} class="action-btn compact-admin-action ${variant}" onclick="${onClick}">${label}</button>`;
        },
        renderTabs(tabData, currentTabId, onClickFnString) {
            let html = '';
            tabData.forEach(t => {
                const activeCls = t.id === currentTabId ? 'active' : '';
                html += `<button class="tab-btn ${activeCls}" onclick="${onClickFnString}('${t.id}')">${t.label}</button>`;
            });
            document.getElementById('admin-tabs').innerHTML = html;
            document.getElementById('admin-tabs').style.display = 'flex';
        },
        renderTable(cols, data, rowRenderer, emptyMsg = "Không có dữ liệu") {
            if (!data || data.length === 0) return `<p style="text-align:center; padding: 20px;">${emptyMsg}</p>`;

            let html = `<table class="data-table"><thead><tr>`;
            cols.forEach(c => {
                html += `<th>${c.label}</th>`;
            });
            html += `</tr><tr>`;
            cols.forEach((c, idx) => {
                if (c.filterable) {
                    html += `<th><input type="text" class="filter-input" data-col="${idx}" placeholder="Tìm kiếm..." onkeyup="app.ui.filterTable(this)"></th>`;
                } else {
                    html += `<th></th>`;
                }
            });
            html += `</tr></thead><tbody>`;
            data.forEach((row, i) => {
                html += rowRenderer(row, i);
            });
            html += `</tbody></table>`;
            return html;
        },
        filterTable(inputEl) {
            const table = inputEl.closest('table');
            const tbody = table.querySelector('tbody');
            const rows = Array.from(tbody.querySelectorAll('tr'));
            const filterInputs = table.querySelectorAll('.filter-input');
            const filters = [];
            filterInputs.forEach(inp => {
                if (inp.value.trim() !== '') {
                    filters.push({ col: parseInt(inp.getAttribute('data-col')), val: inp.value.trim().toLowerCase() });
                }
            });

            let visibleCount = 0;
            rows.forEach(r => {
                let match = true;
                for (let f of filters) {
                    const cell = r.children[f.col];
                    if (!cell || !cell.textContent.toLowerCase().includes(f.val)) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    r.style.display = '';
                    visibleCount++;
                } else {
                    r.style.display = 'none';
                }
            });

            if (table.closest('#admin-q-subarea')) {
                const ind = document.getElementById('q-count-indicator');
                if (ind) {
                    if (filters.length === 0) ind.textContent = `Tổng: ${rows.length} câu`;
                    else ind.textContent = `Lọc: ${visibleCount}/${rows.length} câu`;
                }
            } else if (table.closest('#admin-e-subarea')) {
                const ind = document.getElementById('e-count-indicator');
                if (ind) {
                    if (filters.length === 0) ind.textContent = `Tổng: ${rows.length} đề`;
                    else ind.textContent = `Lọc: ${visibleCount}/${rows.length} đề`;
                }
            }
        },
        showHistoryDetails(btn) {
            const recordStr = decodeURIComponent(btn.getAttribute('data-record'));
            const record = JSON.parse(recordStr);
            const esc = v => app.data?.sanitizeHTML ? app.data.sanitizeHTML(String(v ?? '')) : String(v ?? '');
            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            const okColor = isLight ? '#15803d' : '#4ade80';
            const errColor = isLight ? '#b91c1c' : '#f87171';
            const cardBg = isLight ? '#ffffff' : 'rgba(12, 40, 66, 0.72)';
            const subColor = isLight ? '#334155' : '#cbd5e1';
            let html = `<div style="text-align:left;">
        <h3 style="margin-bottom: 10px;">Chi tiết: ${esc(record.title || record.module || 'Bài làm')}</h3>
        <p style="margin-bottom: 12px;"><strong>Ngày làm:</strong> ${esc(record.date || '')}${record.topic ? ` | <strong>Chủ đề:</strong> ${esc(record.topic)}` : ''} | <strong>Điểm:</strong> ${esc(record.score ?? 0)}/10</p>
        <div class="scroll-box" style="max-height: 430px; padding-right: 10px;">`;
            if (Array.isArray(record.details) && record.details.length > 0) {
                record.details.forEach((d, i) => {
                    const isOk = Boolean(d.isCorrect);
                    const color = isOk ? okColor : errColor;
                    const qHtml = app.game?.formatHistoryQuestion ? app.game.formatHistoryQuestion(d) : esc(d.q || '');
                    const rawSelected = d.selected !== undefined ? d.selected : d.userAns;
                    const rawCorrect = d.correct !== undefined ? d.correct : d.correctAns;
                    let chosenHtml = '';
                    if (d.quickPractice && (d.vnFormat === 'drag_drop' || d.vnFormat === 'true_false')) {
                        const parts = Array.isArray(rawSelected) ? rawSelected : String(rawSelected || '').split('|').map(s => s.trim());
                        chosenHtml = [0, 1, 2, 3].map(idx => {
                            const ok = d.partScores?.[idx] === 0.25;
                            const prefix = d.vnFormat === 'drag_drop' ? `(${idx + 1})` : `${idx + 1})`;
                            return `<span style="color:${ok ? okColor : errColor};font-weight:700;">${prefix} ${esc(parts[idx] || 'Bỏ trống')} (${ok ? '0,25đ' : '0đ'})</span>`;
                        }).join(' · ');
                    } else {
                        const chosenText = Array.isArray(rawSelected) ? rawSelected.filter(Boolean).join(' | ') : String(rawSelected ?? '').trim();
                        chosenHtml = `<span style="color:${color};font-weight:700;">${esc(chosenText || 'Bỏ trống')}</span>`;
                    }
                    const correctText = Array.isArray(rawCorrect) ? rawCorrect.join(' | ') : String(rawCorrect ?? '').trim();
                    html += `<div style="margin-bottom: 12px; padding: 12px 14px; background: ${cardBg}; border-radius: 12px; border: 1px solid ${isLight ? '#d5e4f0' : 'rgba(115, 198, 226, 0.22)'}; border-left: 5px solid ${color};">
              <div style="margin-bottom: 6px;"><strong>Câu ${i + 1}:</strong> ${qHtml}</div>
              <p style="margin: 4px 0; color: ${subColor};">Đã chọn: ${chosenHtml}</p>
              ${!isOk && correctText ? `<p style="margin: 4px 0 0; color: ${okColor}; font-weight: 700;">Đáp án đúng: ${esc(correctText)}</p>` : ''}
           </div>`;
                });
            } else {
                html += `<p>Không có dữ liệu chi tiết cho bài làm này.</p>`;
            }
            html += `</div></div>`;
            const box = document.getElementById('treasure-content-area');
            box.innerHTML = html + `<div style="margin-top:14px;"><button type="button" class="ui-btn ui-btn--cyan ui-btn--sm btn-primary" onclick="app.treasure.switchTab('history')"><span class="ui-btn__label">← Quay lại Lịch sử</span></button></div>`;
        },
        async exportToExcel(dataArray, filename) {
            if (!window.XLSX) {
                alert("Đang tải thư viện Excel, vui lòng chờ...");
                const loaded = await app.utils.loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', 'XLSX');
                if (!loaded) return alert("Thư viện Excel chưa được tải! Kiểm tra lại kết nối mạng.");
            }
            const ws = XLSX.utils.json_to_sheet(dataArray);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
            XLSX.writeFile(wb, filename);
        },
        async importFromExcel(file, callback, onError = error => alert('Không đọc được file Excel: ' + (error.message || error))) {
            try {
                if (!window.XLSX) {
                    const loaded = await app.utils.loadScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', 'XLSX');
                    if (!loaded) throw new Error('Thư viện Excel chưa được tải. Kiểm tra kết nối rồi thử lại.');
                }
                const data = new Uint8Array(await file.arrayBuffer());
                const wb = XLSX.read(data, { type: 'array' });
                const ws = wb.Sheets[wb.SheetNames[0]];
                if (!ws) throw new Error('File không có trang dữ liệu.');
                const json = XLSX.utils.sheet_to_json(ws, { raw: false });
                return await callback(json);
            } catch (error) {
                return onError(error);
            }
        },
        toggleTheme() {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const next = current === 'light' ? 'dark' : 'light';
            this.setTheme(next);
        },
        themeToggleMarkup() {
            const light = document.documentElement.getAttribute('data-theme') === 'light';
            const label = light ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng';
            return `<button type="button" class="admin-theme-toggle" data-theme-toggle onclick="app.ui.toggleTheme()" aria-label="${label}" title="${label}" aria-pressed="${light}"><span class="theme-icon" aria-hidden="true">${light ? '🌙' : '☀️'}</span></button>`;
        },
        setTheme(theme) {
            if (theme === 'light') {
                document.documentElement.setAttribute('data-theme', 'light');
            } else {
                document.documentElement.removeAttribute('data-theme');
            }
            if (app.safeStorage) {
                app.safeStorage.setItem('game_theme', theme);
            } else {
                try { localStorage.setItem('game_theme', theme); } catch (_) {}
            }
            const icons = document.querySelectorAll('.theme-icon');
            icons.forEach(icon => {
                icon.textContent = theme === 'light' ? '🌙' : '☀️';
            });
            const toggles = document.querySelectorAll('#game-theme-toggle, [data-theme-toggle]');
            toggles.forEach(btn => {
                const label = theme === 'light' ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng';
                btn.setAttribute('aria-label', label);
                btn.setAttribute('title', label);
                btn.setAttribute('aria-pressed', String(theme === 'light'));
                const text = btn.querySelector('.theme-label');
                if (text) text.textContent = theme === 'light' ? 'Tối' : 'Sáng';
            });
        },
        initTheme() {
            let saved = 'dark';
            if (app.safeStorage) {
                saved = app.safeStorage.getItem('game_theme') || 'dark';
            } else {
                try { saved = localStorage.getItem('game_theme') || 'dark'; } catch (_) {}
            }
            this.setTheme(saved);
        }
    };
})(typeof globalThis !== 'undefined' ? globalThis : this);
