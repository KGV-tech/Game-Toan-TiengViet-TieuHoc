// D1: app.ui — tiện ích UI (nút, bảng, filter, xuất Excel) tách khỏi main.js.
;(function (root) {
    if (!root.app) root.app = {};
    const app = root.app;
    app.ui = {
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
            // Calculate all filters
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
            const cardBg = isLight ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.08)';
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
                    html += `<div style="margin-bottom: 12px; padding: 12px 14px; background: ${cardBg}; border-radius: 12px; border-left: 5px solid ${color};">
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
            box.innerHTML = html + `<div style="margin-top:14px;"><button type="button" class="btn-primary" onclick="app.treasure.switchTab('history')">← Quay lại Lịch sử</button></div>`;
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
