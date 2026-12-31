// Bộ sinh câu hỏi Tiếng Việt Lớp 4 · Học kỳ 2 (Tập Hai - Kết nối tri thức với cuộc sống, Bài 1–30).
// Tuân thủ chặt chẽ SubjectQuestionRules.vietnamese:
// - 1 bài làm = 10 câu độc lập (không có 4 câu con).
// - Khung xanh dương phía trên chỉ hiển thị đoạn trích / bài đọc nguyên văn liên quan đến câu hỏi (không ghi nhãn Đọc hiểu/LTVC hay điểm số).
// - 3 dạng câu hỏi chuẩn: Trắc nghiệm (chủ đạo · 1,0đ), Kéo thả (4 ô trống × 0,25đ), Đúng/Sai (4 câu × 0,25đ).
;(function (root) {
    const definitions = [
        ['hk2_doc_hieu_bai_doc', 'TV21 · Trắc nghiệm · Chi tiết, nhân vật và nội dung bài đọc (Tập 2)', 'Trắc nghiệm', 1],
        ['hk2_doc_hieu_y_nghia_thong_diep', 'TV22 · Trắc nghiệm · Từ ngữ, hình ảnh và thông điệp bài đọc (Tập 2)', 'Trắc nghiệm', 1],
        ['hk2_ltvc_cau_va_kieu_cau', 'TV23 · Trắc nghiệm · Nhận diện câu và các kiểu câu', 'Trắc nghiệm', 1],
        ['hk2_sentence_parts', 'TV24 · Trắc nghiệm · Hai thành phần chính của câu: Chủ ngữ và Vị ngữ', 'Trắc nghiệm', 3],
        ['hk2_adverbial_time_place', 'TV25 · Trắc nghiệm · Trạng ngữ và Trạng ngữ chỉ thời gian, nơi chốn', 'Trắc nghiệm', 11],
        ['hk2_adverbial_cause_purpose_means', 'TV26 · Trắc nghiệm · Trạng ngữ chỉ nguyên nhân, mục đích, phương tiện', 'Trắc nghiệm', 15],
        ['hk2_punctuation_quotes_parens', 'TV27 · Trắc nghiệm · Dấu ngoặc kép, dấu ngoặc đơn và dấu câu', 'Trắc nghiệm', 19],
        ['hk2_ltvc_viet_hoa_ten_rieng_to_chuc', 'TV28 · Trắc nghiệm · Viết hoa tên riêng và tên cơ quan, tổ chức (Tập 2)', 'Trắc nghiệm', 23],
        ['hk2_reading_word_choice', 'TV29 · Trắc nghiệm · Lựa chọn từ ngữ, nghĩa từ và biện pháp tu từ (Tập 2)', 'Trắc nghiệm', 1],
        ['hk2_keo_tha_doc_hieu', 'TV34 · Kéo thả · Hoàn thành 4 ô trống trong đoạn văn bài đọc (Tập 2)', 'Kéo thả', 1],
        ['hk2_keo_tha_ltvc', 'TV35 · Kéo thả · Điền 4 từ ngữ, thành phần câu vào đoạn văn (Tập 2)', 'Kéo thả', 1],
        ['hk2_dung_sai_doc_hieu', 'TV36 · Đúng/Sai · 4 câu nhận định nội dung bài đọc (Tập 2)', 'Đúng/Sai', 1],
        ['hk2_dung_sai_ltvc', 'TV37 · Đúng/Sai · 4 câu nhận định ngữ pháp và dấu câu (Tập 2)', 'Đúng/Sai', 1]
    ].map(([key, name, type, from]) => Object.freeze({ id: `vietnamese.${key}`, key, name, type, from, engine: 'vbt-single' }));

    const hk2Lessons = () => (root.app?.constants?.lessonCatalog?.['4']?.vietnamese?.hk2 || [])
        .flatMap(entry => entry.lessons.map(lesson => ({ ...lesson, topic: entry.topic })));

    const numberOf = lesson => Number(String(lesson?.id || lesson || '').match(/-hk2-b(\d+)$/)?.[1] || 0);

    const shuffle = (values, random) => {
        const copy = [...values];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };

    function shuffleDistinctOrder(values, random) {
        const mixed = shuffle(values, random);
        if (mixed.length > 1 && mixed.every((val, idx) => val === values[idx])) {
            return [...mixed.slice(1), mixed[0]];
        }
        return mixed;
    }

    function makeQuestion(definition, lesson, record, random) {
        const q = record.topBoxText;
        const base = {
            classlevel: 'Lớp 4',
            subject: 'Tiếng Việt',
            semester: 'Học kỳ 2',
            topic: lesson.topic,
            lesson: lesson.id,
            templateId: definition.id,
            quickPractice: true,
            vnFormat: record.format,
            type: record.type,
            itemId: record.id,
            introducedAt: record.introducedAt,
            q,
            passageTitle: record.passageTitle || '',
            passage: record.passage,
            questionPrompt: record.questionPrompt,
            evidence: record.evidence,
            source: {
                kind: 'vbt-source-verified',
                curriculum: 'Tiếng Việt 4 tập hai · Kết nối tri thức',
                recordIds: [record.id]
            },
            templateVariables: { question: q }
        };

        if (record.format === 'mcq') {
            return {
                ...base,
                options: shuffle(record.options, random),
                partAnswerCounts: [1],
                ans: record.answer,
                explanation: record.explanation
            };
        }

        if (record.format === 'drag_drop') {
            return {
                ...base,
                clozeSegments: [...record.clozeSegments],
                blanks: [...record.blanks],
                dragTiles: shuffleDistinctOrder(record.blanks, random),
                options: [],
                partAnswerCounts: [1, 1, 1, 1],
                ans: record.answer,
                explanation: record.explanation
            };
        }

        const vnStatements = shuffle(record.statements, random).map((stmt, idx) => ({
            label: String(idx + 1),
            text: stmt.text,
            answer: stmt.answer,
            explanation: stmt.explanation
        }));
        return {
            ...base,
            vnStatements,
            options: [],
            partAnswerCounts: [1, 1, 1, 1],
            ans: vnStatements.map(s => s.answer).join(' | '),
            explanation: vnStatements.map((s, idx) => `${idx + 1}) ${s.answer}: ${s.explanation}`).join('\n')
        };
    }

    function resolveContext(templateId, config = {}) {
        if (!root.VietnameseVbtMcCorpus) throw new Error('Thiếu kho ngữ liệu Tiếng Việt 4 Tập 2 đã kiểm chứng.');
        const definition = definitions.find(d => d.id === templateId);
        const all = hk2Lessons();
        const lesson = all.find(l => l.id === config.lesson) || all.find(l => numberOf(l) >= (definition?.from || 1));
        const num = numberOf(lesson);
        if (!definition || !lesson || num < definition.from) {
            throw new Error('Template không thuộc bài học Tiếng Việt học kì II đã chọn.');
        }
        const items = root.VietnameseVbtMcCorpus.getEligibleItems('hk2', definition.key, num);
        if (!items.length) {
            throw new Error('Chưa có câu hỏi đã kiểm chứng cho bài học Tiếng Việt HK2 này.');
        }
        return { definition, lesson, num, items };
    }

    function generateQuestion(templateId, config = {}, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        const picked = root.VietnameseVbtMcCorpus.pickItem('hk2', ctx.definition.key, ctx.num, random)
            || ctx.items[Math.floor(random() * ctx.items.length)];
        return makeQuestion(ctx.definition, ctx.lesson, picked, random);
    }

    function generateForHistory(templateId, config, history, chosen, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        const seenParts = new Set(history?.parts || []);
        const fresh = ctx.items.filter(item => !chosen?.has(item.id));
        if (!fresh.length) return null;
        const unseenCurrent = fresh.filter(item => item.lesson === ctx.num && !seenParts.has(item.id));
        const currentPool = fresh.filter(item => item.lesson === ctx.num);
        const unseenAny = fresh.filter(item => !seenParts.has(item.id));
        const pool = unseenCurrent.length
            ? unseenCurrent
            : (currentPool.length && random() < 0.8 ? currentPool : (unseenAny.length ? unseenAny : fresh));
        return makeQuestion(ctx.definition, ctx.lesson, pool[Math.floor(random() * pool.length)], random);
    }

    function getQuestionVariants(templateId, config = {}, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        return ctx.items.map(record => makeQuestion(ctx.definition, ctx.lesson, record, random));
    }

    function validateQuestion(question) {
        if (!root.VietnameseVbtMcCorpus) return 'Thiếu kho ngữ liệu Tiếng Việt 4 Tập 2 đã kiểm chứng.';
        const definition = definitions.find(d => d.id === question?.templateId);
        const lesson = hk2Lessons().find(l => l.id === question?.lesson);
        if (!definition || !lesson || !question.quickPractice || question.type !== definition.type) {
            return 'Câu hỏi HK2 không thuộc bộ luyện tập Tiếng Việt Tập 2 đã kiểm chứng.';
        }
        const allowedFields = [
            'classlevel', 'subject', 'semester', 'topic', 'lesson', 'templateId', 'quickPractice',
            'vnFormat', 'type', 'itemId', 'introducedAt', 'q', 'passageTitle', 'passage', 'questionPrompt',
            'options', 'clozeSegments', 'blanks', 'dragTiles', 'vnStatements', 'partAnswerCounts',
            'ans', 'explanation', 'evidence', 'source', 'templateVariables', 'id', 'created_at', 'difficulty'
        ];
        if (Object.keys(question).some(key => !allowedFields.includes(key))) {
            return 'Câu hỏi Tiếng Việt HK2 chứa trường hiển thị chưa được kiểm chứng.';
        }
        if (question.classlevel !== 'Lớp 4' || question.subject !== 'Tiếng Việt' || question.semester !== 'Học kỳ 2' || question.topic !== lesson.topic) {
            return 'Thông tin chương trình HK2 không khớp.';
        }
        const issue = root.VietnameseVbtMcCorpus.validateSingleQuestion(question, 'hk2', definition.key, numberOf(lesson));
        if (issue) return issue;
        if (question.source?.kind !== 'vbt-source-verified'
            || question.source.curriculum !== 'Tiếng Việt 4 tập hai · Kết nối tri thức'
            || JSON.stringify(question.source.recordIds) !== JSON.stringify([question.itemId])
            || question.templateVariables?.question !== question.q) {
            return 'Thông tin nguồn hoặc biến hiển thị HK2 không khớp.';
        }
        return '';
    }

    function updateQuestionWording(question) {
        return question;
    }

    const getDefaultTemplates = () => hk2Lessons().flatMap(lesson => {
        const num = numberOf(lesson);
        return definitions
            .filter(d => num >= d.from && (root.VietnameseVbtMcCorpus?.getEligibleItems('hk2', d.key, num).length || 0) > 0)
            .map(d => ({
                id: `built-in-${d.id}-${lesson.id}`,
                name: `[${lesson.label}] ${d.name}`,
                classlevel: 'Lớp 4',
                subject: 'Tiếng Việt',
                semester: 'Học kỳ 2',
                topic: lesson.topic,
                lesson: lesson.id,
                question_type: d.type,
                generator_key: d.id,
                prompt_template: '{question}',
                config: { lesson: lesson.id, singleQuestion: true },
                is_active: true
            }));
    });

    root.Grade4VietnameseHK2 = Object.freeze({
        templateIds: definitions.map(d => d.id),
        definitions,
        generateQuestion,
        generateForHistory,
        getQuestionVariants,
        getDefaultTemplates,
        validateQuestion,
        updateQuestionWording
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
