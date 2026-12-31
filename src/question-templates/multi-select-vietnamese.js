// Bộ mở rộng Chọn nhiều Đúng/Sai cho Tiếng Việt Lớp 4 (selection.vietnamese) — Lưu trữ bảo quản.
// Nạp sau multi-select.js và parameter-corpus.js để kích hoạt lại selection.vietnamese.
;(function (root) {
    if (!root.MultiSelectTemplates?.registerSubjectAdapter) return;
    const integer = (min, max, random) => min + Math.floor(random() * (max - min + 1));
    const normalized = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().normalize('NFC').toLocaleLowerCase('vi-VN');

    function vietnamesePrompt(target, incorrect = false) {
        const group = target === 'person' || target === 'object';
        const label = group ? `danh từ ${target === 'person' ? 'chỉ người' : 'chỉ vật'}` : target.toLocaleLowerCase('vi-VN');
        return `Trong các từ dưới đây, hãy chọn tất cả ${incorrect ? `từ KHÔNG phải là ${label}` : label}.`;
    }

    function buildPool(lesson, random, config) {
        const corpus = root.VietnameseParameterCorpus;
        if (corpus?.reviewStatus !== 'reviewed') throw new Error('Thiếu nguồn từ đã kiểm chứng.');
        const maximumLesson = lesson.includes('-hk2-') ? 32 : Number(lesson.match(/b(\d+)$/)?.[1]);
        const atoms = corpus.atoms.filter(atom => atom.kind === 'lexeme').map(atom => corpus.resolve(atom.id)).filter(atom => atom.lesson <= maximumLesson);
        const categories = maximumLesson < 9 ? ['person', 'object'] : ['Danh từ', 'Động từ', ...(maximumLesson >= 21 ? ['Tính từ'] : [])];
        const requested = { noun: 'Danh từ', verb: 'Động từ', adjective: 'Tính từ', person: 'person', object: 'object' }[config.wordGroup];
        if (config.wordGroup && config.wordGroup !== 'mixed' && !requested) throw new Error('Nhóm từ không hợp lệ.');
        if (requested && ![...categories, 'person', 'object'].includes(requested)) throw new Error('Nhóm từ này chưa thuộc kiến thức đã học của bài đã chọn.');
        const frequentGroups = categories.filter(category => atoms.filter(atom => ['person', 'object'].includes(category) ? atom.category === category : atom.pos === category).length >= 6);
        const target = requested || frequentGroups[integer(0, frequentGroups.length - 1, random)];
        const group = target === 'person' || target === 'object';
        return {
            criterion: { kind: 'word-group', target },
            prompt: vietnamesePrompt(target),
            choices: atoms.map(atom => ({
                text: atom.word,
                correct: group ? atom.category === target : atom.pos === target,
                sourceId: atom.id,
                evidence: { recordId: atom.sourceRecord, excerpt: atom.context, pages: atom.pages }
            }))
        };
    }

    function validateSubject(question, items, ids) {
        try {
            const criterion = question.selectionCriterion;
            if (criterion?.kind !== 'word-group' || !['person', 'object', 'Danh từ', 'Động từ', 'Tính từ'].includes(criterion.target)) {
                return 'Thiếu nhóm từ đã kiểm chứng.';
            }
            if (!['correct', 'incorrect'].includes(question.selectionTarget)
                || normalized(question.q) !== normalized(vietnamesePrompt(criterion.target, question.selectionTarget === 'incorrect'))) {
                return 'Câu dẫn không khớp nhóm từ và chế độ chọn.';
            }
            const lesson = question.lesson?.includes('-hk2-') ? 32 : Number(question.lesson?.match(/b(\d+)$/)?.[1]);
            for (const item of items) {
                const atom = root.VietnameseParameterCorpus.resolve(item.sourceId);
                const matches = ['person', 'object'].includes(criterion.target) ? atom.category === criterion.target : atom.pos === criterion.target;
                const expected = question.selectionTarget === 'incorrect' ? !matches : matches;
                if (atom.lesson > lesson || atom.word !== item.text
                    || item.evidence?.recordId !== atom.sourceRecord
                    || item.evidence?.excerpt !== atom.context
                    || JSON.stringify(item.evidence?.pages) !== JSON.stringify(atom.pages)
                    || ids.includes(item.id) !== expected) {
                    return 'Từ hoặc đáp án không khớp nguồn đã kiểm chứng.';
                }
            }
            return '';
        } catch {
            return 'Nguồn từ chưa được kiểm chứng.';
        }
    }

    root.MultiSelectTemplates.registerSubjectAdapter('vietnamese', {
        defaultLesson: 'g4-vietnamese-hk1-b21',
        maxLesson: 32,
        subjectLabel: 'Tiếng Việt',
        buildPool,
        formatIncorrectPrompt: pool => vietnamesePrompt(pool.criterion.target, true),
        validateSubject
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
