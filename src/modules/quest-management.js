/* Navigation shell: each management function owns a separate workspace.
   Supports isolated scopes:
   - 'competitions': Quản lý Thi đua (Thi đua Nhóm + Thi đua tuần)
   - 'personal-quests': Quản lý Nhiệm Vụ (mở thẳng Nhiệm vụ Cá nhân)
   - 'all': legacy combined hub for backward-compatible programmatic calls */
Object.assign(app.admin, {
    questWorkspaceOpen: false,
    questScope: 'all',
    questManagementModes: {
        personal: { name: 'Nhiệm vụ Cá nhân', icon: '✦', description: 'Giao nhiệm vụ học tập cá nhân/theo lớp và theo dõi tiến độ hoàn thành.' },
        team: { name: 'Thi đua Nhóm', icon: '⚑', description: 'Tạo trận thi đua trực tiếp và điều phối các đội nhóm trên lớp.' },
        weekly: { name: 'Thi đua tuần', icon: '★', description: 'Quản lý tổ nhóm, cộng/trừ điểm, chọn ngẫu nhiên và trình chiếu bảng thi đua tuần.' }
    },
    getScopedQuestModeEntries() {
        const entries = Object.entries(this.questManagementModes);
        if (this.questScope === 'competitions') {
            return entries.filter(([key]) => key === 'team' || key === 'weekly');
        }
        if (this.questScope === 'personal-quests') {
            return entries.filter(([key]) => key === 'personal');
        }
        return entries;
    },
    getQuestContentArea() {
        if (!document.querySelector(`.quest-management-detail--${this.questMode}`) || !this.questWorkspaceOpen) {
            this.questWorkspaceOpen = true;
            const targetTab = this.questScope === 'competitions'
                ? 'competitions'
                : (this.questScope === 'personal-quests' ? 'personal-quests' : 'quests');
            this.switchTab(targetTab);
        }
        return document.getElementById('admin-quest-subarea');
    },
    returnToQuestManagement() {
        this.exitTeamCompetitionPresentation();
        if (this.questScope === 'personal-quests') {
            app.treasure.close();
            return;
        }
        const mode = this.questMode;
        this.questWorkspaceOpen = false;
        this.renderQuests(document.getElementById('treasure-content-area'));
        document.querySelector(`[data-quest-launch="${mode}"]`)?.focus();
    },
    renderQuestManagement(box) {
        if (!box) return;
        if (this.weeklyUI?.drawing) { this.weeklyUI.drawToken = (this.weeklyUI.drawToken || 0) + 1; this.weeklyUI.drawing = false; }
        const modal = document.getElementById('treasure-modal');
        const scopedEntries = this.getScopedQuestModeEntries();
        const allowedKeys = scopedEntries.map(([key]) => key);
        const fallbackKey = allowedKeys[0] || 'personal';
        const mode = allowedKeys.includes(this.questMode) ? this.questMode : fallbackKey;
        this.questMode = mode;
        if (this.questScope === 'personal-quests') {
            this.questWorkspaceOpen = true;
        }
        const item = this.questManagementModes[mode];
        modal.toggleAttribute('data-quest-detail', this.questWorkspaceOpen);
        modal.setAttribute('aria-labelledby', this.questWorkspaceOpen ? 'quest-management-title' : 'treasure-title');
        if (!this.questWorkspaceOpen) {
            const hubClass = scopedEntries.length === 2
                ? 'quest-management-hub quest-management-hub--two-col'
                : 'quest-management-hub';
            box.innerHTML = `<section class="${hubClass}" aria-label="Chọn chức năng quản lý">${scopedEntries.map(([key, entry], index) => `<button type="button" class="quest-management-launch quest-management-launch--${key}" data-quest-launch="${key}"><span class="quest-management-launch__number">0${index + 1} · KHU VỰC ADMIN</span><span class="quest-management-mark" aria-hidden="true">${entry.icon}</span><strong>${entry.name}</strong><span>${entry.description}</span></button>`).join('')}</section>`;
            for (const button of box.querySelectorAll('[data-quest-launch]')) button.onclick = () => this.switchQuestMode(button.dataset.questLaunch);
            return;
        }
        const backLabel = this.questScope === 'personal-quests' ? '← Về Trang chủ' : '← Quay về';
        const headingTitle = this.questScope === 'personal-quests' ? 'Quản lý Nhiệm Vụ' : item.name;
        box.innerHTML = `<section class="quest-management-detail quest-management-detail--${mode}" aria-label="${item.name}"><aside class="quest-management-sidebar"><header><span class="quest-management-mark" aria-hidden="true">${item.icon}</span><div><h2 id="quest-management-title">${headingTitle}</h2><p>Khu vực Admin</p></div></header><div class="admin-theme-nav"><button type="button" class="quest-management-back" id="quest-management-back">${backLabel}</button>${app.ui.themeToggleMarkup()}</div><div id="quest-management-tools" class="quest-management-tools"></div></aside><div id="admin-quest-subarea" class="quest-workspace-content" aria-label="${item.name}"></div></section>`;
        document.getElementById('quest-management-back').onclick = () => this.returnToQuestManagement();
        const subarea = document.getElementById('admin-quest-subarea');
        if (mode === 'team') this.renderTeamCompetitions(subarea);
        else if (mode === 'weekly') this.renderWeeklyCompetition(subarea);
        else this.renderPersonalQuests(subarea);
        this.arrangeQuestManagementTools();
    },
    arrangeQuestManagementTools() {
        const tools = document.getElementById('quest-management-tools');
        const content = document.getElementById('admin-quest-subarea');
        if (!tools || !content) return;
        const selectors = this.questMode === 'weekly' ? ['.weekly-sidebar-controls', '.weekly-status'] : this.questMode === 'team' ? ['.team-dashboard-create', '.team-dashboard-overview', '.team-dashboard-notice'] : ['#btn-personal-quest-create', '.personal-quest-overview'];
        const elements = selectors.map(selector => content.querySelector(selector)).filter(Boolean);
        if (!elements.length) return;
        tools.replaceChildren(...elements);
        content.querySelector(this.questMode === 'team' ? '.team-dashboard-hero' : '.personal-quest-workspace__hero')?.remove();
    }
});
