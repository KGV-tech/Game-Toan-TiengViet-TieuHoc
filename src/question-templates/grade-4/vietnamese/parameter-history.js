;(function (root) {
    const limit = 512;
    const memory = new Map();
    const empty = () => ({ parts: [], words: [], contexts: [] });
    const ownerKey = owner => `tv4-parameters-v1:${owner?.id || owner?.username || 'guest'}`;
    function load(owner) {
        const key = ownerKey(owner);
        if (memory.has(key)) return structuredClone(memory.get(key));
        try {
            const value = JSON.parse(root.localStorage?.getItem(key) || 'null');
            if (value && ['parts', 'words', 'contexts'].every(field => Array.isArray(value[field]) && value[field].length <= limit && value[field].every(item => typeof item === 'string'))) return value;
        } catch { /* Disabled storage or a damaged history never prevents practice. */ }
        return structuredClone(memory.get(key) || empty());
    }
    const append = (list, values) => {
        for (const value of values) {
            if (!value) continue;
            const old = list.indexOf(value);
            if (old >= 0) list.splice(old, 1);
            list.push(value);
        }
        list.splice(0, Math.max(0, list.length - limit));
    };

    function questionSignature(question) {
        if (question?.itemId) return question.itemId;
        const subquestions = question?.subquestions || [];
        if (subquestions.length && subquestions.every(part => part.generation) && root.VietnameseParameterEngine?.pairKey) {
            return root.VietnameseParameterEngine.pairKey(subquestions);
        }
        return subquestions.map(part => part.id || part.prompt).sort().join('::') || question?.q || '';
    }

    function record(state, question) {
        if (question?.itemId) {
            append(state.parts, [question.itemId]);
            append(state.contexts, [question.evidence?.excerpt]);
            return;
        }
        for (const part of question?.subquestions || []) {
            if (part.generation && part.semanticKey) {
                append(state.parts, [part.semanticKey]);
                append(state.words, part.targets || []);
                append(state.contexts, [part.evidence?.excerpt]);
            } else if (part.id) {
                append(state.parts, [part.id]);
                append(state.contexts, [part.evidence?.excerpt]);
            }
        }
    }

    function remember(question, owner) {
        if (!question?.quickPractice || root.Grade4VietnameseTemplates.validateQuestion(question)) return;
        const key = ownerKey(owner), state = load(owner);
        record(state, question);
        memory.set(key, structuredClone(state));
        try { root.localStorage?.setItem(key, JSON.stringify(state)); } catch { /* Keep the same history in memory for this session. */ }
    }

    function lessonRank(lessonId) {
        const s = String(lessonId || '');
        const n = Number(s.match(/b(\d+)$/)?.[1] || 0);
        return s.includes('-hk2-') ? 100 + n : n;
    }

    function formatOfTemplate(template) {
        const qType = String(template?.question_type || '').trim();
        if (qType === 'Kéo thả' || template?.generator_key?.includes('_keo_tha_')) return 'drag_drop';
        if (qType === 'Đúng/Sai' || template?.generator_key?.includes('_dung_sai_')) return 'true_false';
        return 'mcq';
    }

    function buildFormatSchedule(count, availableFormats) {
        const rules = root.SubjectQuestionRules?.vietnamese?.roundDistribution || { mcq: 6, drag_drop: 2, true_false: 2 };
        const hasMcq = availableFormats.mcq.length > 0;
        const hasDrag = availableFormats.drag_drop.length > 0;
        const hasTf = availableFormats.true_false.length > 0;

        if (count === 10 && hasMcq && hasDrag && hasTf) {
            // 6 Trắc nghiệm (chủ đạo) + 2 Kéo thả + 2 Đúng/Sai xen kẽ nhịp nhàng
            return ['mcq', 'mcq', 'drag_drop', 'mcq', 'true_false', 'mcq', 'drag_drop', 'mcq', 'true_false', 'mcq'];
        }

        const totalRule = (rules.mcq || 6) + (rules.drag_drop || 2) + (rules.true_false || 2);
        let dragQuota = hasDrag ? Math.round((count * (rules.drag_drop || 2)) / totalRule) : 0;
        let tfQuota = hasTf ? Math.round((count * (rules.true_false || 2)) / totalRule) : 0;
        if (count >= 5) {
            if (hasDrag && dragQuota === 0) dragQuota = 1;
            if (hasTf && tfQuota === 0) tfQuota = 1;
        }
        let mcqQuota = Math.max(0, count - dragQuota - tfQuota);
        if (!hasMcq) {
            mcqQuota = 0;
            while (dragQuota + tfQuota < count && (hasDrag || hasTf)) {
                if (hasDrag) dragQuota++;
                if (dragQuota + tfQuota < count && hasTf) tfQuota++;
            }
        }

        const schedule = [];
        let m = mcqQuota, d = dragQuota, t = tfQuota;
        while (schedule.length < count && (m > 0 || d > 0 || t > 0)) {
            if (m > 0) { schedule.push('mcq'); m--; }
            if (m > 0 && (d > 0 || t > 0)) { schedule.push('mcq'); m--; }
            if (d > 0) { schedule.push('drag_drop'); d--; }
            if (m > 0) { schedule.push('mcq'); m--; }
            if (t > 0) { schedule.push('true_false'); t--; }
        }
        return schedule.slice(0, count);
    }

    function createRound(templates, count = 10, history = empty(), random = Math.random) {
        const targetCount = Number(count) > 0
            ? Number(count)
            : (root.SubjectQuestionRules?.vietnamese?.questionsPerRound || 10);
        const state = structuredClone(history);
        const bySkill = new Map();

        for (const template of templates) {
            const isLessonLockedDocHieu = template.generator_key === 'vietnamese.hk1_doc_hieu_bai_doc'
                || template.generator_key === 'vietnamese.hk2_doc_hieu_bai_doc';
            const groupKey = isLessonLockedDocHieu ? `${template.generator_key}::${template.lesson}` : template.generator_key;
            const previous = bySkill.get(groupKey);
            if (!previous || lessonRank(template.lesson) > lessonRank(previous.lesson)) {
                bySkill.set(groupKey, template);
            }
        }

        const allPools = [...bySkill.values()].sort((a, b) => {
            const aDoc = a.generator_key.includes('_doc_hieu') ? 0 : 1;
            const bDoc = b.generator_key.includes('_doc_hieu') ? 0 : 1;
            return aDoc - bDoc;
        });

        const byFormat = {
            mcq: allPools.filter(tpl => formatOfTemplate(tpl) === 'mcq'),
            drag_drop: allPools.filter(tpl => formatOfTemplate(tpl) === 'drag_drop'),
            true_false: allPools.filter(tpl => formatOfTemplate(tpl) === 'true_false')
        };

        const cursors = { mcq: 0, drag_drop: 0, true_false: 0 };
        const schedule = buildFormatSchedule(targetCount, byFormat);
        const result = [];
        const chosen = new Set();

        const pullFromFormat = fmt => {
            const list = byFormat[fmt] || [];
            if (!list.length) return null;
            for (let attempt = 0; attempt < list.length; attempt++) {
                const idx = (cursors[fmt] + attempt) % list.length;
                const template = list[idx];
                try {
                    const q = root.Grade4VietnameseTemplates.generateForHistory(template.generator_key, template.config, state, chosen, random);
                    if (q) {
                        cursors[fmt] = (idx + 1) % list.length;
                        return q;
                    }
                } catch { /* try next skill pool */ }
            }
            return null;
        };

        for (const desiredFmt of schedule) {
            let question = pullFromFormat(desiredFmt);
            if (!question) {
                for (const fallbackFmt of ['mcq', 'drag_drop', 'true_false']) {
                    if (fallbackFmt === desiredFmt) continue;
                    question = pullFromFormat(fallbackFmt);
                    if (question) break;
                }
            }
            if (!question) break;
            chosen.add(questionSignature(question));
            result.push(question);
            record(state, question);
        }

        return result;
    }

    root.VietnameseParameterHistory = Object.freeze({ empty, load, record, remember, createRound });
})(typeof globalThis !== 'undefined' ? globalThis : this);
