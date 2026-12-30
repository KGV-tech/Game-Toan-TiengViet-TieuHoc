/* Navigation shell: each management function owns a separate workspace.
   Supports isolated scopes:
   - 'competitions': Quản lý Thi đua (Thi đua Nhóm + Thi đua tuần)
   - 'personal-quests': Quản lý Nhiệm Vụ (mở thẳng Nhiệm vụ Cá nhân)
   - 'all': legacy combined hub for backward-compatible programmatic calls */
Object.assign(app.admin, {
    questWorkspaceOpen: false,
    questScope: 'all',
    classroomUniquePalettes: [
        ["#c80069", "#9e0017", "#532300", "#ffe1d1", "#ff9bba", "#ffecf1", "#ffc8ab", "#c13c3b", "#400407", "#672c00", 115],
        ["#007b80", "#00436e", "#6a34cf", "#e8e4ff", "#00d7e0", "#d0fcfe", "#d6cfff", "#0076be", "#00213a", "#46238b", 138],
        ["#258200", "#404400", "#785c00", "#ffe5a8", "#8bd47b", "#e2fadd", "#f3d283", "#717900", "#1f2200", "#503d00", 160],
        ["#7144df", "#032aa7", "#006896", "#d1ecff", "#bcb2ff", "#f1f0ff", "#abddff", "#3c6ad3", "#081b49", "#004566", 138],
        ["#ca0e00", "#69006e", "#0650da", "#dce9ff", "#ffa191", "#ffedea", "#c0d7ff", "#a246a6", "#330a35", "#063592", 100],
        ["#002869", "#7c0087", "#d0020f", "#dbe9ff", "#ffa194", "#bfd7ff", "#ffedea", "#a047a8", "#330a37", "#00388d", 100],
        ["#7e6f00", "#932600", "#590052", "#ffdbf9", "#d3bf46", "#f8f3d1", "#ffbdf5", "#c0401c", "#3e0a00", "#6b0864", 100],
        ["#a94e00", "#404400", "#007160", "#9afee8", "#ffa571", "#ffeee5", "#82edd6", "#717900", "#1f2200", "#004b40", 115],
        ["#50004d", "#6618a2", "#5952e9", "#ffdbfb", "#aeb8ff", "#febdf7", "#eef1ff", "#8851c0", "#290f41", "#6a0a66", 100],
        ["#007e84", "#00614f", "#003f14", "#bafbc2", "#00d7e0", "#d0fcfe", "#a6e9af", "#00856d", "#00261e", "#004e1b", 138],
        ["#003915", "#624900", "#cf002e", "#b8fbc5", "#ffa09c", "#a3eab1", "#ffedec", "#8f6c00", "#2a1d00", "#004e20", 138],
        ["#005b88", "#3a0096", "#360032", "#ffdbf9", "#76c7ff", "#e6f4ff", "#ffbdf5", "#6d5cce", "#1e1447", "#6b0864", 115],
        ["#5a0020", "#694400", "#348300", "#ffdfe2", "#90d378", "#ffc4cc", "#e4fadc", "#996500", "#2d1b00", "#7a002d", 160],
        ["#9233c8", "#6e0061", "#b0005c", "#ffdee7", "#d9a4ff", "#f7edff", "#ffc3d4", "#aa4298", "#370830", "#78003c", 160],
        ["#5c0300", "#900042", "#b71d9a", "#ffe0da", "#f799dd", "#ffc6bc", "#ffebf8", "#bd3a66", "#3e031a", "#7c0500", 138],
        ["#59002b", "#5c1faa", "#0079a3", "#ffdee7", "#60cbff", "#ffc3d4", "#e3f5ff", "#7d56c8", "#241244", "#78003c", 160],
        ["#450064", "#005184", "#008173", "#f1e0ff", "#1bdac4", "#e7c7ff", "#d2fcf4", "#0076be", "#00213a", "#59187d", 138],
        ["#268500", "#6f4a00", "#640021", "#ffdfe1", "#8bd47b", "#e2fadd", "#ffc4ca", "#986600", "#2d1b00", "#7a002a", 100],
        ["#ca0e00", "#633000", "#7e5900", "#ffe4b8", "#ffa191", "#ffedea", "#facf84", "#ac5700", "#341600", "#553a00", 160],
        ["#833cd5", "#790037", "#885300", "#ffe2c5", "#c9acff", "#f4efff", "#ffcb93", "#bd3a66", "#3e031a", "#5b3600", 138],
        ["#0b3800", "#005c41", "#00807b", "#c5f9b9", "#00d9d1", "#b1e7a5", "#d0fcf8", "#008660", "#002719", "#134e00", 100],
        ["#9d0051", "#620057", "#2c0046", "#f0e1ff", "#ff9bba", "#ffecf1", "#e4c8ff", "#a9429a", "#360830", "#57197f", 100],
        ["#0060e5", "#3f13a2", "#8623ba", "#f1e0ff", "#98bfff", "#ebf2ff", "#e7c7ff", "#6b5dcf", "#1d1547", "#59187d", 138],
        ["#007c77", "#334800", "#8d4f00", "#ffe2ca", "#00d9d1", "#d0fcf8", "#ffca9c", "#5d7f00", "#182400", "#5f3300", 100],
        ["#570036", "#92002e", "#bb4000", "#ffddec", "#ffa383", "#ffc1dd", "#ffeee8", "#c03a51", "#400311", "#75004b", 115],
        ["#cc0051", "#714900", "#143e00", "#c7f8b7", "#ff9dac", "#ffedef", "#b4e7a3", "#996500", "#2d1b00", "#1b4d00", 138],
        ["#0063eb", "#830b8e", "#660003", "#ffe0db", "#98bfff", "#ebf2ff", "#ffc6be", "#a047a8", "#330a37", "#7d0005", 160],
        ["#cf0f00", "#990047", "#5b004b", "#ffdcf4", "#ffa191", "#ffedea", "#ffbfeb", "#bd3a66", "#3e031a", "#6f025c", 115],
        ["#886b00", "#784400", "#5c1800", "#ffe0d7", "#e1b942", "#fdf1d0", "#ffc7b6", "#a35f00", "#311900", "#711f00", 160],
        ["#955e00", "#790034", "#7a2bc5", "#ede2ff", "#f7ac4d", "#ffefdd", "#dfcbff", "#bd3962", "#3f0319", "#511d84", 100],
        ["#707100", "#244b00", "#00734a", "#acfdd1", "#c3c54f", "#f3f5d3", "#96ecbe", "#438500", "#0f2600", "#004d30", 160],
        ["#85009d", "#43008c", "#080063", "#dee8ff", "#e59ff6", "#fbecff", "#c5d5ff", "#7a57c9", "#231245", "#1e3292", 100],
        ["#002869", "#6915a0", "#c3097c", "#dbe9ff", "#ff98c7", "#bfd7ff", "#ffecf3", "#8b50be", "#2a0f40", "#00388d", 138],
        ["#4b0059", "#940018", "#896a00", "#f9ddff", "#e3b842", "#f3c1ff", "#fef1d0", "#c13b3d", "#400408", "#621272", 138],
        ["#007d8d", "#005a7e", "#002d73", "#dbe9ff", "#00d5ef", "#d8f9ff", "#bfd7ff", "#007bab", "#002334", "#00388d", 138],
        ["#531700", "#840072", "#4858eb", "#ffe0d6", "#a7baff", "#ffc7b4", "#edf1ff", "#ab4197", "#37082f", "#6f2200", 160],
        ["#be037d", "#570091", "#005dbc", "#d9e9ff", "#ff98ca", "#ffecf4", "#bcd8ff", "#8752c1", "#281041", "#003d80", 138],
        ["#007f62", "#004f0a", "#5b6800", "#e1f2a5", "#43dab0", "#d5fced", "#cfe08f", "#148922", "#002803", "#3c4500", 138],
        ["#9e5700", "#761700", "#b2004b", "#ffdee3", "#ffa659", "#ffeee2", "#ffc4cd", "#c03f23", "#3f0800", "#790031", 160],
        ["#531700", "#6f4000", "#886b00", "#ffe0d6", "#e1b942", "#ffc7b4", "#fdf1d0", "#a26000", "#301900", "#6f2200", 138],
        ["#8e0089", "#69003b", "#3e0009", "#ffdfde", "#f09be8", "#ffeafc", "#ffc5c4", "#b83b76", "#3d0421", "#7c001c", 100],
        ["#00769d", "#2f1da5", "#9515a8", "#fbdcff", "#58ccff", "#e2f5ff", "#f7bfff", "#5a62d2", "#161749", "#641070", 115],
        ["#c80069", "#77189e", "#0a009f", "#dde8ff", "#ff9bba", "#ffecf1", "#c3d6ff", "#934cb7", "#2e0d3d", "#183392", 100],
        ["#280084", "#004c93", "#007a9e", "#e3e6ff", "#4fcdff", "#cdd2ff", "#e2f6ff", "#0c71d1", "#001f42", "#352a90", 160],
        ["#0b3800", "#4d5200", "#896a00", "#c5f9b9", "#e3b842", "#b1e7a5", "#fef1d0", "#717900", "#1f2200", "#134e00", 115],
        ["#873d00", "#6e000f", "#3b001d", "#ffdee8", "#ffa571", "#ffeee5", "#ffc2d6", "#c13b3d", "#400408", "#77003f", 115],
        ["#b61492", "#6c2700", "#676400", "#eeee9e", "#f999da", "#ffebf7", "#dcdb88", "#ba4900", "#391100", "#444200", 138],
        ["#4b0059", "#890063", "#cc0051", "#f9ddff", "#ff9dac", "#f3c1ff", "#ffedef", "#b23e88", "#3a0629", "#621272", 138],
        ["#00769d", "#4c069b", "#af0060", "#ffdee8", "#58ccff", "#e2f5ff", "#ffc2d6", "#7a57c9", "#231245", "#77003f", 160],
        ["#5c26c3", "#560071", "#38002b", "#ffdcf2", "#bcb2ff", "#f1f0ff", "#ffbfe9", "#964bb4", "#2f0d3c", "#710159", 100],
        ["#531700", "#554f00", "#008262", "#ffe0d6", "#49daac", "#ffc7b4", "#d6fcec", "#7d7400", "#232000", "#6f2200", 138],
        ["#cf0035", "#7b159a", "#003361", "#d8eaff", "#ff9f9f", "#ffedec", "#b8d9ff", "#974bb3", "#2f0c3b", "#004078", 100],
        ["#923000", "#620054", "#0f0060", "#e0e7ff", "#ffa383", "#ffeee8", "#c7d4ff", "#ab4197", "#37082f", "#272f92", 100],
        ["#b61492", "#790035", "#b60c00", "#ffe0da", "#f999da", "#ffebf7", "#ffc6bc", "#bd3964", "#3f0319", "#7c0500", 138],
        ["#008455", "#625200", "#620b00", "#ffe0d9", "#5ed99e", "#d9fce8", "#ffc6bb", "#857000", "#261f00", "#791000", 138],
        ["#007e84", "#1442be", "#570057", "#ffdafd", "#00d7e0", "#d0fcfe", "#fcbdf9", "#3c6ad3", "#081b49", "#680b69", 115]
    ],
    classroomCardToneAttrs(index = 0) {
        const idx = Math.max(0, Number(index) || 0);
        const list = this.classroomUniquePalettes;
        if (idx < list.length) {
            const [c0, cm, c1, acc, bdr, l0, l1, lbdr, link, lacc, ang] = list[idx];
            return `data-tone="${idx}" style="--team-grad:linear-gradient(${ang}deg,${c0} 0%,${cm} 50%,${c1} 100%);--team-accent:${acc};--team-border:${bdr}cc;--team-glow:${bdr}66;--team-light-grad:linear-gradient(${ang}deg,${l0} 0%,${l1} 100%);--team-light-border:${lbdr};--team-light-ink:${link};--team-light-accent:${lacc};"`;
        }
        const h1 = Math.round((idx * 137.507764 + 19) % 360);
        const span = (idx % 2 === 0 ? 1 : -1) * (58 + (idx % 5) * 14);
        const h2 = (h1 + span + 360) % 360;
        const hm = Math.round((h1 + span * 0.5 + 360) % 360);
        const ang = 105 + ((idx * 19) % 58);
        const rev = idx % 3 === 1;
        const [lA, lC] = rev ? [21, 36] : [36, 21];
        return `data-tone="${idx}" style="--team-grad:linear-gradient(${ang}deg,hsl(${h1} 78% ${lA}%) 0%,hsl(${hm} 76% 28%) 50%,hsl(${h2} 78% ${lC}%) 100%);--team-accent:hsl(${h2} 92% 85%);--team-border:hsl(${h1} 82% 72% / 0.78);--team-glow:hsl(${h1} 85% 60% / 0.38);--team-light-grad:linear-gradient(${ang}deg,hsl(${h1} 88% ${rev ? 86 : 95}%) 0%,hsl(${h2} 82% ${rev ? 95 : 86}%) 100%);--team-light-border:hsl(${hm} 70% 42%);--team-light-ink:hsl(${hm} 68% 16%);--team-light-accent:hsl(${h2} 74% 28%);"`;
    },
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
        if (modal) {
            modal.dataset.managementWorkspace = 'quests';
            modal.classList.remove('team-board-fullscreen', 'team-board-fullscreen-mode');
        }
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
            box.innerHTML = `<section class="${hubClass}" aria-label="Chọn chức năng quản lý">${scopedEntries.map(([key, entry], index) => `<button type="button" class="quest-management-launch quest-management-launch--${key}" data-quest-launch="${key}"><span class="quest-management-mark" aria-hidden="true">${entry.icon}</span><strong>${entry.name}</strong><span>${entry.description}</span></button>`).join('')}</section>`;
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
