;(function (root) {
    const legacyDefinitions = [
        ['word_type', 'TV01 · Nhận biết từ loại (SGK)', 'Trắc nghiệm', 1, 9],
        ['word_groups', 'TV02 · Phân nhóm từ (SGK)', 'Trắc nghiệm', 1, 9],
        ['capitalization', 'TV03 · Viết hoa đúng (SGK)', 'Trắc nghiệm', 3, 18],
        ['word_meaning', 'TV04 · Ghép từ với nghĩa', 'Đối chiếu trùng khớp', 2, 13],
        ['context_fill', 'TV05 · Điền từ vào câu (SGK)', 'Trắc nghiệm', 1, 9],
        ['personification', 'TV06 · Nhận diện nhân hoá', 'Đúng/Sai', 17, 78],
        ['dash_usage', 'TV07 · Công dụng dấu gạch ngang', 'Đối chiếu trùng khớp', 27, 119],
        ['reading_detail', 'TV08 · Tìm chi tiết đọc hiểu (SGK)', 'Trắc nghiệm', 1, 9],
        ['character_detail', 'TV09 · Ghép nhân vật với chi tiết', 'Đối chiếu trùng khớp', 2, 13],
        ['topic_sentence', 'TV10 · Nhận biết câu chủ đề', 'Trắc nghiệm', 1, 10]
    ].map(([key, name, type, from, page]) => Object.freeze({ id: `vietnamese.${key}`, key, name, type, from, page, engine: 'sgk' }));

    const vbtDefinitions = [
        ['hk1_doc_hieu_bai_doc', 'TV11 · Đọc hiểu · Chi tiết, nhân vật và nội dung bài đọc (Tập 1)', 'Trắc nghiệm', 1, 4],
        ['hk1_doc_hieu_y_nghia_thong_diep', 'TV12 · Đọc hiểu · Từ ngữ, hình ảnh và thông điệp bài đọc (Tập 1)', 'Trắc nghiệm', 1, 4],
        ['hk1_ltvc_danh_tu', 'TV13 · LTVC · Danh từ và phân loại danh từ', 'Trắc nghiệm', 1, 4],
        ['hk1_ltvc_danh_tu_chung_rieng_viet_hoa', 'TV14 · LTVC · Danh từ chung, danh từ riêng và quy tắc viết hoa', 'Trắc nghiệm', 3, 10],
        ['hk1_ltvc_dong_tu', 'TV15 · LTVC · Động từ chỉ hoạt động và trạng thái, cảm xúc', 'Trắc nghiệm', 9, 26],
        ['hk1_ltvc_tu_ngu_nghia_tu_thanh_ngu', 'TV16 · LTVC · Nghĩa từ ngữ, từ điển và thành ngữ', 'Trắc nghiệm', 6, 19],
        ['hk1_ltvc_nhan_hoa', 'TV17 · LTVC · Biện pháp nhân hoá và các cách nhân hoá', 'Trắc nghiệm', 17, 53],
        ['hk1_ltvc_tinh_tu_muc_do', 'TV18 · LTVC · Tính từ và mức độ của tính từ', 'Trắc nghiệm', 21, 63],
        ['hk1_ltvc_dau_cau_hk1', 'TV19 · LTVC · Công dụng dấu hai chấm và dấu gạch ngang', 'Trắc nghiệm', 14, 40],
        ['hk1_ltvc_tong_hop_tu_loai', 'TV20 · LTVC · Tổng hợp Danh từ, Động từ, Tính từ trong ngữ cảnh', 'Trắc nghiệm', 21, 63]
    ].map(([key, name, type, from, page]) => Object.freeze({ id: `vietnamese.${key}`, key, name, type, from, page, engine: 'vbt-mc' }));

    // Put the comprehensive VBT Multiple-Choice templates (Đọc hiểu & LTVC) first, followed by SGK definitions.
    const definitions = Object.freeze([...vbtDefinitions, ...legacyDefinitions]);
    const vbtKeySet = new Set(vbtDefinitions.map(d => d.key));
    const activeMcLegacyKeys = new Set(['word_type', 'word_groups', 'capitalization', 'context_fill', 'reading_detail']);

    const lessons = () => (root.app?.constants?.lessonCatalog?.['4']?.vietnamese?.hk1 || [])
        .flatMap(entry => entry.lessons.map(lesson => ({ ...lesson, topic: entry.topic })));
    const numberOf = lesson => Number(String(lesson?.id || lesson || '').match(/b(\d+)$/)?.[1]);
    const shuffle = (values, random) => {
        const copy = [...values];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };

    function makeVbtQuestion(definition, lesson, parts, random) {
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
            semester: 'Học kỳ 1',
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
                curriculum: 'Tiếng Việt 4 tập một · Kết nối tri thức',
                recordIds: subquestions.map(p => p.id)
            },
            templateVariables: { question: q }
        };
    }

    function verifiedContext(templateId, config, legacy = false) {
        const definition = definitions.find(d => d.id === templateId);
        const all = lessons();
        const lesson = all.find(l => l.id === config.lesson) || (definition?.engine === 'vbt-mc' ? all.find(l => numberOf(l) >= definition.from) : null);
        if (!definition || !lesson || numberOf(lesson) < definition.from) throw new Error('Template không thuộc bài học Tiếng Việt học kì I đã chọn.');
        if (definition.engine === 'vbt-mc') {
            if (!root.VietnameseVbtMcCorpus) throw new Error('Thiếu kho ngữ liệu Vở bài tập Tiếng Việt 4 đã kiểm chứng.');
            const pairs = root.VietnameseVbtMcCorpus.buildPairs('hk1', definition.key, numberOf(lesson));
            if (!pairs.length) throw new Error('Chưa đủ hai câu trắc nghiệm đã kiểm chứng cho bài học này.');
            return { definition, lesson, pairs };
        }
        if (root.VietnameseParameterEngine && !legacy) {
            const pairs = root.VietnameseParameterEngine.pairs(definition.key, numberOf(lesson));
            if (!pairs.length) throw new Error('Chưa đủ tham số đã kiểm chứng cho kỹ năng này.');
            return { definition, lesson, pairs };
        }
        const { items } = root.VietnamesePracticeContent.getItems(definition.key, numberOf(lesson));
        const verified = items.filter(entry => root.VietnameseContentVerification.check(entry, numberOf(lesson)) === '');
        const pairs = [];
        for (let i = 0; i < verified.length; i++) {
            for (let j = i + 1; j < verified.length; j++) {
                if ((verified[i].passage || '') === (verified[j].passage || '')) pairs.push([verified[i], verified[j]]);
            }
        }
        if (!pairs.length) throw new Error('Chưa đủ hai câu con đã kiểm chứng cùng ngữ cảnh cho bài học này.');
        return { definition, lesson, pairs };
    }

    function makeQuestion({ definition, lesson }, parts, random) {
        if (definition.engine === 'vbt-mc') return makeVbtQuestion(definition, lesson, parts, random);
        const passage = parts[0].passage || '';
        const subquestions = shuffle(parts, random).map((part, index) => ({
            ...part, label: 'ab'[index], options: shuffle(part.options, random)
        }));
        const q = `${definition.name.replace(/^TV\d+ · /, '').replace(/ \(SGK\)$/, '')}. Mỗi ý đúng được 0,5 điểm.`;
        return {
            classlevel: 'Lớp 4', subject: 'Tiếng Việt', semester: 'Học kỳ 1', topic: lesson.topic, lesson: lesson.id,
            templateId: definition.id, quickPractice: true, type: definition.type, q, passage, subquestions,
            partAnswerCounts: [1, 1], options: [], ans: subquestions.map(p => p.answer).join(' | '),
            explanation: subquestions.map(p => `${p.label}) ${p.explanation}`).join('\n'),
            source: { kind: parts[0].generation ? 'parameter-generated' : 'reviewed-practice', curriculum: 'Tiếng Việt 4 tập một · Kết nối tri thức', recordIds: subquestions.map(p => p.id) },
            templateVariables: { question: q }
        };
    }

    function generateQuestion(templateId, config = {}, random = Math.random) {
        if (root.Grade4VietnameseHK2?.templateIds?.includes(templateId)) {
            return root.Grade4VietnameseHK2.generateQuestion(templateId, config, random);
        }
        const context = verifiedContext(templateId, config);
        if (context.definition.engine === 'vbt-mc') {
            const pair = root.VietnameseVbtMcCorpus.pickPair('hk1', context.definition.key, numberOf(context.lesson), random)
                || context.pairs[Math.floor(random() * context.pairs.length)];
            return makeVbtQuestion(context.definition, context.lesson, pair, random);
        }
        if (config.parameters !== undefined) {
            if (!root.VietnameseParameterEngine || !Array.isArray(config.parameters) || config.parameters.length !== 2) throw new Error('Cần đúng hai bộ tham số câu con.');
            const parts = config.parameters.map(params => root.VietnameseParameterEngine.materialize(context.definition.key, params, numberOf(context.lesson)));
            if (!root.VietnameseParameterEngine.independent(...parts)) throw new Error('Hai bộ tham số phải tạo hai ý độc lập cùng ngữ cảnh.');
            return makeQuestion(context, parts, random);
        }
        return makeQuestion(context, context.pairs[Math.floor(random() * context.pairs.length)], random);
    }

    function getQuestionVariants(templateId, config = {}, random = Math.random) {
        if (root.Grade4VietnameseHK2?.templateIds?.includes(templateId)) {
            return root.Grade4VietnameseHK2.getQuestionVariants(templateId, config, random);
        }
        if (config.parameters !== undefined) return [generateQuestion(templateId, config, random)];
        const context = verifiedContext(templateId, config);
        return context.pairs.map(parts => makeQuestion(context, parts, random));
    }

    function getLegacyQuestionVariants(templateId, config = {}, random = Math.random) {
        const context = verifiedContext(templateId, config, true);
        return context.pairs.map(parts => makeQuestion(context, parts, random));
    }

    function generateForHistory(templateId, config, history, chosen, random = Math.random) {
        if (root.Grade4VietnameseHK2?.templateIds?.includes(templateId)) {
            return root.Grade4VietnameseHK2.generateForHistory(templateId, config, history, chosen, random);
        }
        const context = verifiedContext(templateId, config);
        if (context.definition.engine === 'vbt-mc') {
            const seenParts = new Set(history?.parts || []);
            const pairKeyOf = pair => [pair[0].id, pair[1].id].sort().join('::');
            const fresh = context.pairs.filter(pair => !chosen?.has(pairKeyOf(pair)));
            if (!fresh.length) return null;
            const unseen = fresh.filter(pair => !seenParts.has(pair[0].id) && !seenParts.has(pair[1].id));
            const pool = unseen.length ? unseen : fresh;
            const selected = pool[Math.floor(random() * pool.length)];
            return makeVbtQuestion(context.definition, context.lesson, selected, random);
        }
        const parts = root.VietnameseParameterEngine.selectParts(context.definition.key, numberOf(context.lesson), history, chosen, random);
        return parts ? makeQuestion(context, parts, random) : null;
    }

    function validateQuestion(question) {
        if (question?.type === root.MultiSelectTemplates?.TYPE && question?.subject === 'Tiếng Việt') return root.MultiSelectTemplates.validate(question);
        if (root.Grade4VietnameseHK2?.templateIds?.includes(question?.templateId)) {
            return root.Grade4VietnameseHK2.validateQuestion(question);
        }
        const definition = definitions.find(d => d.id === question?.templateId);
        const lesson = lessons().find(l => l.id === question?.lesson);
        const legacyType = { word_groups: 'Kéo thả', context_fill: 'Điền khuyết' }[definition?.key];
        if (!definition || !lesson || !question.quickPractice || (question.type !== definition.type && (!legacyType || question.type !== legacyType)) || !Array.isArray(question.subquestions) || question.subquestions.length !== 2 || question.subquestions.some(part => !part || typeof part !== 'object')) return 'Câu hỏi không thuộc bộ luyện tập đã kiểm chứng.';
        const allowedFields = ['classlevel', 'subject', 'semester', 'topic', 'lesson', 'templateId', 'quickPractice', 'type', 'q', 'passage', 'subquestions', 'partAnswerCounts', 'options', 'ans', 'explanation', 'source', 'templateVariables', 'id', 'created_at', 'difficulty', 'sharedPrompt'];
        if (Object.keys(question).some(key => !allowedFields.includes(key))) return 'Câu chính chứa trường hiển thị chưa được kiểm chứng.';
        if (question.subject !== 'Tiếng Việt' || question.classlevel !== 'Lớp 4' || question.semester !== 'Học kỳ 1' || question.topic !== lesson.topic) return 'Thông tin chương trình không khớp.';
        const expectedHeading = `${definition.name.replace(/^TV\d+ · /, '').replace(/ \(SGK\)$/, '')}. Mỗi ý đúng được 0,5 điểm.`;
        const expectedRawHeading = `${definition.name.replace(/^TV\d+ · /, '')}. Mỗi ý đúng được 0,5 điểm.`;
        const commonPrompts = question.subquestions.map(part => String(part.prompt || '').split(/<br\s*\/?\s*>/i)[0].trim());
        const derivedCommon = question.sharedPrompt === true && commonPrompts[0] && commonPrompts.every(prompt => prompt === commonPrompts[0]) && question.q === commonPrompts[0];
        if (Object.prototype.hasOwnProperty.call(question, 'sharedPrompt') && !derivedCommon) return 'Câu dẫn chung chưa được kiểm chứng.';
        if (!derivedCommon && question.q !== expectedHeading && question.q !== expectedRawHeading) return 'Câu dẫn đã thay đổi sau kiểm chứng.';
        if (question.ans !== question.subquestions.map(p => p.answer).join(' | ') || question.explanation !== question.subquestions.map(p => `${p.label}) ${p.explanation}`).join('\n')) return 'Đáp án hoặc lời giải tổng hợp không khớp.';
        if (JSON.stringify(question.partAnswerCounts) !== '[1,1]') return 'Cần đúng hai ý độc lập.';

        if (vbtKeySet.has(definition.key)) {
            if (!root.VietnameseVbtMcCorpus) return 'Thiếu kho ngữ liệu Vở bài tập Tiếng Việt 4 đã kiểm chứng.';
            if (question.subquestions[0].id === question.subquestions[1].id) return 'Hai câu con bị trùng.';
            for (const [index, part] of question.subquestions.entries()) {
                if (part.label !== 'ab'[index] || (part.passage || '') !== (question.passage || '')) return 'Ngữ cảnh hoặc nhãn câu con không khớp.';
                const issue = root.VietnameseVbtMcCorpus.validateSubquestionPart(part, 'hk1', definition.key, numberOf(lesson));
                if (issue) return issue;
            }
            if (question.source?.kind !== 'vbt-source-verified' || question.source.curriculum !== 'Tiếng Việt 4 tập một · Kết nối tri thức'
                || JSON.stringify(question.source.recordIds) !== JSON.stringify(question.subquestions.map(part => part.id))
                || JSON.stringify(question.options) !== '[]' || question.templateVariables?.question !== question.q) {
                return 'Thông tin nguồn hoặc trường hiển thị không khớp.';
            }
            return '';
        }

        if (question.subquestions.some(part => part.generation)) {
            if (question.type !== definition.type) return 'Kiểu tương tác không khớp template có tham số.';
            if (!root.VietnameseParameterEngine || !root.VietnameseParameterEngine.independent(...question.subquestions)) return 'Hai tham số câu con phải độc lập.';
            for (const [index, part] of question.subquestions.entries()) {
                if (part.label !== 'ab'[index] || part.passage !== question.passage) return 'Ngữ cảnh hoặc nhãn câu con không khớp.';
                const issue = root.VietnameseParameterEngine.check(part, definition.key, numberOf(lesson));
                if (issue) return issue;
            }
            if (question.source?.kind !== 'parameter-generated' || question.source.curriculum !== 'Tiếng Việt 4 tập một · Kết nối tri thức'
                || JSON.stringify(question.source.recordIds) !== JSON.stringify(question.subquestions.map(part => part.id)) || Object.keys(question.source).length !== 3
                || JSON.stringify(question.options) !== '[]' || question.templateVariables?.question !== question.q || Object.keys(question.templateVariables).length !== 1) return 'Thông tin nguồn hoặc trường hiển thị không khớp.';
            return '';
        }
        const available = new Set(root.VietnamesePracticeContent.getItems(definition.key, numberOf(lesson), () => 0).items.map(p => p.id));
        root.VietnamesePracticeContent.getItems(definition.key, numberOf(lesson), () => 0.9).items.forEach(p => available.add(p.id));
        if (question.subquestions[0].id === question.subquestions[1].id) return 'Hai câu con bị trùng.';
        for (const [index, part] of question.subquestions.entries()) {
            if (part.label !== 'ab'[index] || Object.keys(part).some(key => !['id', 'introducedAt', 'prompt', 'answer', 'options', 'explanation', 'passage', 'evidence', 'label'].includes(key))) return 'Câu con chứa trường chưa được kiểm chứng.';
            if (!available.has(part.id) || (part.passage || '') !== (question.passage || '')) return 'Nội dung không khớp bài học hoặc đoạn đọc.';
            const issue = root.VietnameseContentVerification.check(part, numberOf(lesson));
            if (issue) return issue;
        }
        return '';
    }

    function updateQuestionWording(question) {
        if (root.Grade4VietnameseHK2?.templateIds?.includes(question?.templateId)) {
            return root.Grade4VietnameseHK2.updateQuestionWording ? root.Grade4VietnameseHK2.updateQuestionWording(question) : question;
        }
        if (validateQuestion(question) || !question.subquestions?.every(part => part.generation)) return question;
        const skill = definitions.find(d => d.id === question.templateId).key;
        question.subquestions = question.subquestions.map(part => ({
            ...root.VietnameseParameterEngine.materialize(skill, part.generation, numberOf({ id: question.lesson })),
            label: part.label, options: [...part.options]
        }));
        question.explanation = question.subquestions.map(part => `${part.label}) ${part.explanation}`).join('\n');
        return question;
    }

    // Active default catalog focuses strictly on Multiple-Choice ("Trắc nghiệm") across Đọc hiểu & Luyện từ và câu for all 32 HK1 lessons.
    const getDefaultTemplates = () => lessons().flatMap(lesson => {
        const lnum = numberOf(lesson);
        return definitions
            .filter(d => d.type === 'Trắc nghiệm' && lnum >= d.from && (d.engine === 'vbt-mc' || activeMcLegacyKeys.has(d.key)))
            .filter(d => {
                if (d.engine === 'vbt-mc') {
                    return root.VietnameseVbtMcCorpus ? root.VietnameseVbtMcCorpus.buildPairs('hk1', d.key, lnum).length > 0 : false;
                }
                return root.VietnameseParameterEngine ? root.VietnameseParameterEngine.pairs(d.key, lnum).length > 0 : true;
            })
            .map(d => ({
                id: `built-in-${d.id}-${lesson.id}`,
                name: `[${lesson.label}] ${d.name}`,
                classlevel: 'Lớp 4',
                subject: 'Tiếng Việt',
                semester: 'Học kỳ 1',
                topic: lesson.topic,
                lesson: lesson.id,
                question_type: d.type,
                generator_key: d.id,
                prompt_template: '{question}',
                config: { lesson: lesson.id, subquestionCount: 2 },
                is_active: true
            }));
    });

    root.Grade4VietnameseTemplates = Object.freeze({
        templateIds: definitions.map(d => d.id),
        definitions,
        generateQuestion,
        generateForHistory,
        getQuestionVariants,
        getLegacyQuestionVariants,
        getDefaultTemplates,
        validateQuestion,
        updateQuestionWording
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
