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
    const append = (list, values) => { for (const value of values) { if (!value) continue; const old = list.indexOf(value); if (old >= 0) list.splice(old, 1); list.push(value); } list.splice(0, Math.max(0, list.length - limit)); };
    function pairSignature(subquestions = []) {
        if (subquestions.every(part => part.generation) && root.VietnameseParameterEngine?.pairKey) {
            return root.VietnameseParameterEngine.pairKey(subquestions);
        }
        return subquestions.map(part => part.id || part.prompt).sort().join('::');
    }
    function record(state, question) {
        for (const part of question.subquestions || []) {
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
        const key = ownerKey(owner), state = load(owner); record(state, question); memory.set(key, structuredClone(state));
        try { root.localStorage?.setItem(key, JSON.stringify(state)); } catch { /* Keep the same history in memory for this session. */ }
    }
    function lessonRank(lessonId) {
        const s = String(lessonId || '');
        const n = Number(s.match(/b(\d+)$/)?.[1] || 0);
        return s.includes('-hk2-') ? 100 + n : n;
    }
    function createRound(templates, count, history = empty(), random = Math.random) {
        const state = structuredClone(history), bySkill = new Map();
        // Keep lesson-locked Đọc hiểu templates per lesson when multiple lessons are selected, while taking the highest selected lesson per cumulative LTVC skill
        for (const template of templates) {
            const isLessonLockedDocHieu = template.generator_key === 'vietnamese.hk1_doc_hieu_bai_doc' || template.generator_key === 'vietnamese.hk2_doc_hieu_bai_doc';
            const groupKey = isLessonLockedDocHieu ? `${template.generator_key}::${template.lesson}` : template.generator_key;
            const previous = bySkill.get(groupKey);
            if (!previous || lessonRank(template.lesson) > lessonRank(previous.lesson)) bySkill.set(groupKey, template);
        }
        // Order pools so VBT verbatim Đọc hiểu & LTVC templates lead every round before supplemental SGK templates
        const pools = [...bySkill.values()].sort((a, b) => {
            const aVbt = a.generator_key.includes('.hk1_') || a.generator_key.includes('.hk2_') ? 0 : 1;
            const bVbt = b.generator_key.includes('.hk1_') || b.generator_key.includes('.hk2_') ? 0 : 1;
            return aVbt - bVbt;
        });
        const result = [], chosen = new Set();
        for (let turn = 0; turn < count && pools.length; turn++) {
            let question = null;
            for (let offset = 0; offset < pools.length && !question; offset++) {
                const template = pools[(turn + offset) % pools.length];
                try { question = root.Grade4VietnameseTemplates.generateForHistory(template.generator_key, template.config, state, chosen, random); }
                catch { /* A skill without enough reviewed parameters stays unavailable. */ }
            }
            if (!question) break;
            chosen.add(pairSignature(question.subquestions));
            result.push(question);
            record(state, question);
        }
        return result;
    }
    root.VietnameseParameterHistory = Object.freeze({ empty, load, record, remember, createRound });
})(typeof globalThis !== 'undefined' ? globalThis : this);
