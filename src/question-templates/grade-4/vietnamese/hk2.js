// Bộ mẫu câu hỏi Trắc nghiệm Tiếng Việt Lớp 4 · Học kỳ 2 (Tập Hai - Kết nối tri thức với cuộc sống, Bài 1–30).
// 100% ngữ liệu nguyên văn từ Vở bài tập & Đáp án VBT Tiếng Việt 4 Tập 2 (tuyệt đối không dùng dữ liệu bên ngoài).
// Tập trung 2 mạch cốt lõi: Đọc hiểu (chi tiết từng bài đọc + hình ảnh, thông điệp) & Luyện từ và câu (Câu, Chủ ngữ, Vị ngữ,
// Trạng ngữ thời gian/nơi chốn/nguyên nhân/mục đích/phương tiện, Dấu ngoặc kép, Dấu ngoặc đơn, Viết hoa cơ quan tổ chức, Lựa chọn từ ngữ).
;(function (root) {
    const definitions = [
        ['hk2_doc_hieu_bai_doc', 'TV21 · Đọc hiểu · Chi tiết, nhân vật và nội dung bài đọc (Tập 2)', 'Trắc nghiệm', 1],
        ['hk2_doc_hieu_y_nghia_thong_diep', 'TV22 · Đọc hiểu · Từ ngữ, hình ảnh và thông điệp bài đọc (Tập 2)', 'Trắc nghiệm', 1],
        ['hk2_ltvc_cau_va_kieu_cau', 'TV23 · LTVC · Nhận diện câu và các kiểu câu', 'Trắc nghiệm', 1],
        ['hk2_sentence_parts', 'TV24 · LTVC · Hai thành phần chính của câu: Chủ ngữ và Vị ngữ', 'Trắc nghiệm', 3],
        ['hk2_adverbial_time_place', 'TV25 · LTVC · Trạng ngữ và Trạng ngữ chỉ thời gian, nơi chốn', 'Trắc nghiệm', 11],
        ['hk2_adverbial_cause_purpose_means', 'TV26 · LTVC · Trạng ngữ chỉ nguyên nhân, mục đích, phương tiện', 'Trắc nghiệm', 15],
        ['hk2_punctuation_quotes_parens', 'TV27 · LTVC · Dấu ngoặc kép, dấu ngoặc đơn và dấu câu', 'Trắc nghiệm', 19],
        ['hk2_ltvc_viet_hoa_ten_rieng_to_chuc', 'TV28 · LTVC · Viết hoa tên riêng và tên cơ quan, tổ chức (Tập 2)', 'Trắc nghiệm', 23],
        ['hk2_reading_word_choice', 'TV29 · LTVC · Lựa chọn từ ngữ, nghĩa từ và biện pháp tu từ (Tập 2)', 'Trắc nghiệm', 1]
    ].map(([key, name, type, from]) => Object.freeze({ id: `vietnamese.${key}`, key, name, type, from, engine: 'vbt-mc' }));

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

    function makeQuestion(definition, lesson, parts, random) {
        const passage = parts[0].passage || '';
        const subquestions = shuffle(parts, random).map((part, index) => ({
            id: part.id,
            introducedAt: part.introducedAt,
            prompt: part.prompt,
            answer: part.answer,
            options: shuffle(part.options, random),
            explanation: part.explanation,
            passage: part.passage || '',
            evidence: part.evidence,
            label: 'ab'[index]
        }));
        const q = `${definition.name.replace(/^TV\d+ · /, '')}. Mỗi ý đúng được 0,5 điểm.`;
        return {
            classlevel: 'Lớp 4',
            subject: 'Tiếng Việt',
            semester: 'Học kỳ 2',
            topic: lesson.topic,
            lesson: lesson.id,
            templateId: definition.id,
            quickPractice: true,
            type: definition.type,
            q,
            passage,
            subquestions,
            partAnswerCounts: [1, 1],
            options: [],
            ans: subquestions.map(p => p.answer).join(' | '),
            explanation: subquestions.map(p => `${p.label}) ${p.explanation}`).join('\n'),
            source: {
                kind: 'vbt-source-verified',
                curriculum: 'Tiếng Việt 4 tập hai · Kết nối tri thức',
                recordIds: subquestions.map(p => p.id)
            },
            templateVariables: { question: q }
        };
    }

    function resolveContext(templateId, config = {}) {
        if (!root.VietnameseVbtMcCorpus) throw new Error('Thiếu kho ngữ liệu Vở bài tập Tiếng Việt 4 Tập 2 đã kiểm chứng.');
        const definition = definitions.find(d => d.id === templateId);
        const all = hk2Lessons();
        const lesson = all.find(l => l.id === config.lesson) || all.find(l => numberOf(l) >= (definition?.from || 1));
        const num = numberOf(lesson);
        if (!definition || !lesson || num < definition.from) {
            throw new Error('Template không thuộc bài học Tiếng Việt học kì II đã chọn.');
        }
        const pairs = root.VietnameseVbtMcCorpus.buildPairs('hk2', definition.key, num);
        if (!pairs.length) {
            throw new Error('Chưa đủ cặp câu hỏi trắc nghiệm đã kiểm chứng cho bài học Tiếng Việt HK2 này.');
        }
        return { definition, lesson, num, pairs };
    }

    function generateQuestion(templateId, config = {}, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        const chosen = root.VietnameseVbtMcCorpus.pickPair('hk2', ctx.definition.key, ctx.num, random)
            || ctx.pairs[Math.floor(random() * ctx.pairs.length)];
        return makeQuestion(ctx.definition, ctx.lesson, chosen, random);
    }

    function generateForHistory(templateId, config, history, chosen, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        const seenParts = new Set(history?.parts || []);
        const pairKeyOf = pair => [pair[0].id, pair[1].id].sort().join('::');
        const fresh = ctx.pairs.filter(pair => !chosen?.has(pairKeyOf(pair)));
        if (!fresh.length) return null;
        const unseen = fresh.filter(pair => !seenParts.has(pair[0].id) && !seenParts.has(pair[1].id));
        const pool = unseen.length ? unseen : fresh;
        return makeQuestion(ctx.definition, ctx.lesson, pool[Math.floor(random() * pool.length)], random);
    }

    function getQuestionVariants(templateId, config = {}, random = Math.random) {
        const ctx = resolveContext(templateId, config);
        return ctx.pairs.map(pair => makeQuestion(ctx.definition, ctx.lesson, pair, random));
    }

    function validateQuestion(question) {
        if (!root.VietnameseVbtMcCorpus) return 'Thiếu kho ngữ liệu Vở bài tập Tiếng Việt 4 Tập 2 đã kiểm chứng.';
        const definition = definitions.find(d => d.id === question?.templateId);
        const lesson = hk2Lessons().find(l => l.id === question?.lesson);
        if (!definition || !lesson || !question.quickPractice || question.type !== definition.type) {
            return 'Câu hỏi HK2 không thuộc bộ luyện tập Tiếng Việt Tập 2 đã kiểm chứng.';
        }
        if (question.classlevel !== 'Lớp 4' || question.subject !== 'Tiếng Việt' || question.semester !== 'Học kỳ 2' || question.topic !== lesson.topic) {
            return 'Thông tin chương trình HK2 không khớp.';
        }
        if (!Array.isArray(question.subquestions) || question.subquestions.length !== 2 || JSON.stringify(question.partAnswerCounts) !== '[1,1]') {
            return 'Câu hỏi Tiếng Việt HK2 cần đúng hai ý độc lập.';
        }
        if (question.ans !== question.subquestions.map(p => p.answer).join(' | ') || question.explanation !== question.subquestions.map(p => `${p.label}) ${p.explanation}`).join('\n')) {
            return 'Đáp án hoặc lời giải tổng hợp HK2 không khớp.';
        }
        if (question.subquestions[0].id === question.subquestions[1].id) {
            return 'Hai câu con HK2 bị trùng.';
        }
        const num = numberOf(lesson);
        for (const [idx, part] of question.subquestions.entries()) {
            if (part.label !== 'ab'[idx] || (part.passage || '') !== (question.passage || '')) {
                return 'Ngữ cảnh hoặc nhãn câu con HK2 không khớp.';
            }
            const issue = root.VietnameseVbtMcCorpus.validateSubquestionPart(part, 'hk2', definition.key, num);
            if (issue) return issue;
        }
        return '';
    }

    function updateQuestionWording(question) {
        return question;
    }

    const getDefaultTemplates = () => hk2Lessons().flatMap(lesson => {
        const num = numberOf(lesson);
        return definitions
            .filter(d => num >= d.from && root.VietnameseVbtMcCorpus?.buildPairs('hk2', d.key, num).length > 0)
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
                config: { lesson: lesson.id, subquestionCount: 2 },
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
