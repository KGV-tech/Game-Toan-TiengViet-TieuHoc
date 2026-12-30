// Danh mục phân cấp Chủ đề → Bài học, tách khỏi main.js để dùng được ở
// contract test và để các màn hình Admin dùng chung một luật tra cứu.
;(function (root) {
    if (!root.app) root.app = {};

    const classNumberOf = value => {
        const match = String(value ?? '').trim().match(/^(?:Lớp\s*)?([1-5])$/i);
        return match ? match[1] : '';
    };

    const subjectKeyOf = value => {
        const normalized = String(value ?? '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
        if (normalized === 'toán' || normalized === 'math') return 'math';
        if (normalized === 'tiếng việt' || normalized === 'vietnamese') return 'vietnamese';
        return '';
    };

    const semesterKeyOf = value => {
        const normalized = String(value ?? '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
        if (normalized === 'hk1' || normalized === '1' || normalized === 'học kỳ 1') return 'hk1';
        if (normalized === 'hk2' || normalized === '2' || normalized === 'học kỳ 2') return 'hk2';
        return '';
    };

    const getCatalog = () => root.app.constants?.lessonCatalog || {};
    const normalizeText = value => String(value ?? '').trim().normalize('NFC').replace(/\s+/g, ' ').toLocaleLowerCase('vi-VN');
    const templateTopicAliases = Object.freeze({
        '1. số tự nhiên': '1. Ôn tập và bổ sung'
    });
    const canonicalTemplateTopicOf = value => {
        const topic = String(value ?? '').trim().normalize('NFC').replace(/\s+/g, ' ');
        return templateTopicAliases[normalizeText(topic)] || topic;
    };

    // Các template đã tồn tại trước khi metadata Bài học được bổ sung không có
    // config.lesson. Suy luận các generator có nội dung rõ ràng và các nhóm
    // luyện tập chung; dữ liệu không xác định vẫn để trống (= Toàn chủ đề).
    const templateLessonRules = Object.freeze({
        hk1: Object.freeze({
            '1. Ôn tập và bổ sung': Object.freeze({
                'number.match_number_words': 'g4-math-hk1-b01',
                'number.digit_at_place': 'g4-math-hk1-b01',
                'number.smallest_of_four': 'g4-math-hk1-b01',
                'number.largest_of_four': 'g4-math-hk1-b01',
                'number.min_max_of_four': 'g4-math-hk1-b01',
                'number.compose_from_places': 'g4-math-hk1-b01',
                'number.missing_expanded_addend': 'g4-math-hk1-b01',
                'number.neighbor_numbers': 'g4-math-hk1-b01',
                'number.compare_number_forms': 'g4-math-hk1-b01',
                'number.natural_sequence': 'g4-math-hk1-b01',
                'number.round_number': 'g4-math-hk1-b01',
                'number.place_value_true_false': 'g4-math-hk1-b01',
                'number.four_operations_fill_blanks': 'g4-math-hk1-b02',
                'number.four_operations_expressions': 'g4-math-hk1-b02',
                'number.four_arithmetic_blanks': 'g4-math-hk1-b02',
                'number.four_arithmetic_comparisons': 'g4-math-hk1-b02'
            }),
            '2. Góc và đơn vị đo góc': Object.freeze({
                'g4-m-angle-count-in-polygon': 'g4-math-hk1-b08',
                'g4-m-angle-drag-classify': 'g4-math-hk1-b08',
                'g4-m-angle-clock-classify': 'g4-math-hk1-b08',
                'g4-m-angle-count-eight-angles': 'g4-math-hk1-b08',
                'g4-m-angle-measure-read': 'g4-math-hk1-b07',
                'g4-m-angle-review': 'g4-math-hk1-b09'
            }),
            '3. Số có nhiều chữ số': Object.freeze({
                'number.six_digit_numbers': 'g4-math-hk1-b10',
                'number.digit_at_place': 'g4-math-hk1-b11',
                'number.safe_password_by_place_value': 'g4-math-hk1-b12',
                'number.compose_from_places': 'g4-math-hk1-b11',
                'number.missing_expanded_addend': 'g4-math-hk1-b11',
                'number.million_class': 'g4-math-hk1-b12',
                'number.round_hundred_thousands': 'g4-math-hk1-b13',
                'number.smallest_of_four': 'g4-math-hk1-b14',
                'number.largest_of_four': 'g4-math-hk1-b14',
                'number.compare_number_forms': 'g4-math-hk1-b14',
                'number.neighbor_numbers': 'g4-math-hk1-b15',
                'number.natural_sequence': 'g4-math-hk1-b15',
                'number.hk1_review_b10_b15': 'g4-math-hk1-b16',
                'number.place_value_true_false': 'g4-math-hk1-b11',
                'number.four_arithmetic_blanks': 'g4-math-hk1-b16',
                'number.four_arithmetic_comparisons': 'g4-math-hk1-b16'
            }),
            '4. Một số đơn vị đo Đại lượng': Object.freeze({
                'measurement.mass_unit_convert': 'g4-math-hk1-b17',
                'measurement.area_unit_convert': 'g4-math-hk1-b18',
                'measurement.time_unit_convert': 'g4-math-hk1-b19',
                'measurement.century_identification': 'g4-math-hk1-b19',
                'measurement.practice_cards': 'g4-math-hk1-b20',
                'measurement.hk1_review_b17_b20': 'g4-math-hk1-b21',
                'measurement.compare_units': 'g4-math-hk1-b21',
                'measurement.match_equivalences': 'g4-math-hk1-b21',
                'measurement.unit_true_false': 'g4-math-hk1-b21',
                'measurement.word_problem_units': 'g4-math-hk1-b21'
            }),
            '5. Phép cộng và phép trừ': Object.freeze({
                'g4-m-addition-property-fill': 'g4-math-hk1-b24',
                'g4-m-sum-difference-direct': 'g4-math-hk1-b25',
                'g4-m-sum-difference-context': 'g4-math-hk1-b25',
                'g4-m-add-sub-multi-digit': 'g4-math-hk1-b26',
                'g4-m-add-sub-word-problem': 'g4-math-hk1-b26',
                'g4-m-add-sub-missing-term': 'g4-math-hk1-b26',
                'g4-m-add-sub-missing-digit': 'g4-math-hk1-b26',
                'g4-m-add-sub-expression': 'g4-math-hk1-b26',
                'g4-m-add-sub-true-false': 'g4-math-hk1-b26',
                'number.hk1_review_b22_b25': 'g4-math-hk1-b26'
            }),
            '6. Đường thẳng vuông góc. Đường thẳng song song': Object.freeze({
                'g4-m-perpendicular-identify': 'g4-math-hk1-b27',
                'g4-m-perpendicular-grid-practice': 'g4-math-hk1-b28',
                'g4-m-parallel-identify': 'g4-math-hk1-b29',
                'g4-m-parallel-grid-practice': 'g4-math-hk1-b30',
                'g4-m-quad-classify': 'g4-math-hk1-b31',
                'geometry.hk1_review_b27_b31': 'g4-math-hk1-b32'
            }),
            '7. Ôn tập Học kì 1': Object.freeze({
                'number.hk1_review_b33_numbers': 'g4-math-hk1-b33',
                'number.hk1_review_b34_add_sub': 'g4-math-hk1-b34',
                'geometry.hk1_review_b35': 'g4-math-hk1-b35',
                'measurement.hk1_review_b36': 'g4-math-hk1-b36',
                'number.hk1_review_b37_full': 'g4-math-hk1-b37'
            })
        }),
        hk2: Object.freeze({
            '8. Phép nhân và phép chia': Object.freeze({
                'g4-m-b38-verify': 'g4-math-hk2-b38',
                'g4-m-b38-batch': 'g4-math-hk2-b38',
                'g4-m-b38-times': 'g4-math-hk2-b38',
                'g4-m-b38-delivery': 'g4-math-hk2-b38',
                'g4-m-b38-change': 'g4-math-hk2-b38',
                'g4-m-b38-mixed': 'g4-math-hk2-b38',
                'g4-m-b38-weights': 'g4-math-hk2-b38',
                'g4-m-b38-double': 'g4-math-hk2-b38',
                'g4-m-b39-verify': 'g4-math-hk2-b39',
                'g4-m-b39-correct': 'g4-math-hk2-b39',
                'g4-m-b39-unit': 'g4-math-hk2-b39',
                'g4-m-b39-pair': 'g4-math-hk2-b39',
                'g4-m-b39-packing': 'g4-math-hk2-b39',
                'g4-m-b39-parts': 'g4-math-hk2-b39',
                'g4-m-b39-donate': 'g4-math-hk2-b39',
                'g4-m-b39-bridge': 'g4-math-hk2-b39',
                'g4-m-b39-capacity': 'g4-math-hk2-b39',
                'g4-m-b38-factor': 'g4-math-hk2-b38',
                'g4-m-b38-copies': 'g4-math-hk2-b38',
                'g4-m-b38-repeat': 'g4-math-hk2-b38',
                'g4-m-b38-add': 'g4-math-hk2-b38',
                'g4-m-b38-subtract': 'g4-math-hk2-b38',
                'g4-m-b38-sum': 'g4-math-hk2-b38',
                'g4-m-b38-difference': 'g4-math-hk2-b38',
                'g4-m-b38-compare': 'g4-math-hk2-b38',
                'g4-m-b38-money': 'g4-math-hk2-b38',
                'g4-m-b38-stock': 'g4-math-hk2-b38',
                'g4-m-b38-distance': 'g4-math-hk2-b38',
                'g4-m-b38-rectangle': 'g4-math-hk2-b38',
                'g4-m-b38-units': 'g4-math-hk2-b38',
                'g4-m-b38-extra': 'g4-math-hk2-b38',
                'g4-m-b39-dividend': 'g4-math-hk2-b39',
                'g4-m-b39-divisor': 'g4-math-hk2-b39',
                'g4-m-b39-share': 'g4-math-hk2-b39',
                'g4-m-b39-remainder': 'g4-math-hk2-b39',
                'g4-m-b39-quotient': 'g4-math-hk2-b39',
                'g4-m-b39-restore': 'g4-math-hk2-b39',
                'g4-m-b39-boxes': 'g4-math-hk2-b39',
                'g4-m-b39-missing': 'g4-math-hk2-b39',
                'g4-m-b39-after': 'g4-math-hk2-b39',
                'g4-m-b39-before': 'g4-math-hk2-b39',
                'g4-m-b39-price': 'g4-math-hk2-b39',
                'g4-m-b39-cut': 'g4-math-hk2-b39',
                'g4-m-b39-check': 'g4-math-hk2-b39',
                'g4-m-mul-single-digit': 'g4-math-hk2-b38',
                'g4-m-div-single-digit': 'g4-math-hk2-b39',
                'g4-m-div-single-digit-remainder': 'g4-math-hk2-b39',
                ...Object.fromEntries([19,19,19,19,18,19,18,18,9].flatMap((count,index)=>
                    Array.from({length:count},(_,i)=>[
                        'g4-m-b'+(40+index)+'-practice-'+String(i+1).padStart(2,'0'),
                        'g4-math-hk2-b'+(40+index)
                    ]))),
                'g4-m-mul-properties': 'g4-math-hk2-b40',
                'g4-m-mul-div-powers-of-ten': 'g4-math-hk2-b41',
                'g4-m-distributive-property': 'g4-math-hk2-b42',
                'g4-m-mul-two-digit': 'g4-math-hk2-b43',
                'g4-m-div-two-digit': 'g4-math-hk2-b44',
                'g4-m-div-two-digit-remainder': 'g4-math-hk2-b44',
                'g4-m-estimation-practice': 'g4-math-hk2-b45',
                'g4-m-average-value': 'g4-math-hk2-b46',
                'g4-m-average-word-problem': 'g4-math-hk2-b46',
                'g4-m-unit-rate-problems': 'g4-math-hk2-b47',
                'g4-m-unit-rate-mcq': 'g4-math-hk2-b47',
                'number.hk2_review_b38_b47': 'g4-math-hk2-b48'
            }),
            '9. Làm quen với yếu tố Thống kê, Xác suất': Object.freeze({
                'g4-m-data-sequence': 'g4-math-hk2-b49',
                'g4-m-data-sequence-fill': 'g4-math-hk2-b49',
                'g4-m-bar-chart-read': 'g4-math-hk2-b50',
                'g4-m-bar-chart-fill': 'g4-math-hk2-b50',
                'g4-m-event-frequency': 'g4-math-hk2-b51',
                'g4-m-stats-true-false': 'g4-math-hk2-b52',
                'stats.hk2_review_b49_b51': 'g4-math-hk2-b52'
            }),
            '10. Phân số': Object.freeze({
                'g4-m-fraction-concept': 'g4-math-hk2-b53',
                'g4-m-fraction-division-relation': 'g4-math-hk2-b54',
                'g4-m-fraction-basic-property': 'g4-math-hk2-b55',
                'g4-m-fraction-simplify': 'g4-math-hk2-b56',
                'g4-m-fraction-simplify-mcq': 'g4-math-hk2-b56',
                'g4-m-fraction-common-denominator': 'g4-math-hk2-b57',
                'g4-m-fraction-common-denominator-fill': 'g4-math-hk2-b57',
                'g4-m-fraction-compare': 'g4-math-hk2-b58',
                'g4-m-fraction-true-false': 'g4-math-hk2-b59',
                'fraction.hk2_review_b53_b58': 'g4-math-hk2-b59'
            }),
            '11. Phép cộng, phép trừ Phân số': Object.freeze({
                'g4-m-fraction-addition': 'g4-math-hk2-b60',
                'g4-m-fraction-addition-mcq': 'g4-math-hk2-b60',
                'g4-m-fraction-subtraction': 'g4-math-hk2-b61',
                'g4-m-fraction-subtraction-mcq': 'g4-math-hk2-b61',
                'g4-m-fraction-add-sub-word-problem': 'g4-math-hk2-b62',
                'fraction.hk2_review_b60_b61': 'g4-math-hk2-b62'
            }),
            '12. Phép nhân, phép chia Phân số': Object.freeze({
                'g4-m-fraction-multiplication': 'g4-math-hk2-b63',
                'g4-m-fraction-multiplication-mcq': 'g4-math-hk2-b63',
                'g4-m-fraction-division': 'g4-math-hk2-b64',
                'g4-m-fraction-division-mcq': 'g4-math-hk2-b64',
                'g4-m-fraction-of-number': 'g4-math-hk2-b65',
                'g4-m-fraction-of-number-mcq': 'g4-math-hk2-b65',
                'g4-m-fraction-four-ops-expression': 'g4-math-hk2-b66',
                'fraction.hk2_review_b63_b65': 'g4-math-hk2-b66'
            }),
            '13. Ôn tập cuối năm': Object.freeze({
                'number.hk2_review_b67_natural_numbers': 'g4-math-hk2-b67',
                'number.hk2_review_b68_natural_operations': 'g4-math-hk2-b68',
                'fraction.hk2_review_b69_fractions': 'g4-math-hk2-b69',
                'fraction.hk2_review_b70_fraction_operations': 'g4-math-hk2-b70',
                'geometry.hk2_review_b71_geom_measure': 'g4-math-hk2-b71',
                'stats.hk2_review_b72_stats_prob': 'g4-math-hk2-b72',
                'number.hk2_review_b73_full_year': 'g4-math-hk2-b73'
            })
        })
    });

    const lessonContexts = function* () {
        for (const [classNumber, subjects] of Object.entries(getCatalog())) {
            for (const [subject, semesters] of Object.entries(subjects)) {
                for (const [semester, entries] of Object.entries(semesters)) {
                    for (const { topic, lessons } of entries) {
                        for (const lesson of lessons) yield { classNumber, subject, semester, topic, lesson };
                    }
                }
            }
        }
    };

    const findLessonContext = id => {
        const target = String(id ?? '').trim();
        if (!target) return null;
        for (const context of lessonContexts()) {
            if (context.lesson.id === target) return context;
        }
        return null;
    };

    const findLessonByValue = (value, template) => {
        const target = String(value ?? '').trim();
        if (!target) return null;
        const direct = findLessonContext(target);
        if (direct) return direct.lesson;
        const classNumber = classNumberOf(template.classlevel);
        const subject = subjectKeyOf(template.subject);
        const semester = semesterKeyOf(template.semester);
        const normalizedTarget = normalizeText(target);
        for (const context of lessonContexts()) {
            if (classNumber && context.classNumber !== classNumber) continue;
            if (subject && context.subject !== subject) continue;
            if (semester && context.semester !== semester) continue;
            if (normalizeText(context.lesson.label) === normalizedTarget) return context.lesson;
        }
        return null;
    };

    const curriculum = {
        normalizeClassNumber: classNumberOf,
        normalizeSubjectKey: subjectKeyOf,
        normalizeSemesterKey: semesterKeyOf,
        supportsLessons(classlevel, subject) {
            const subjectKey = subjectKeyOf(subject);
            return Boolean(getCatalog()[classNumberOf(classlevel)]?.[subjectKey]);
        },
        getTopicEntries({ classlevel, subject, semester } = {}) {
            if (!this.supportsLessons(classlevel, subject)) return [];
            const subjectKey = subjectKeyOf(subject);
            const semesterKey = semesterKeyOf(semester);
            const catalog = getCatalog()[classNumberOf(classlevel)]?.[subjectKey];
            if (semesterKey) return catalog?.[semesterKey] || [];
            return ['hk1', 'hk2'].flatMap(key => catalog?.[key] || []);
        },
        getTopicEntry({ classlevel, subject, semester, topic } = {}) {
            const normalizedTopic = String(topic ?? '').trim().normalize('NFC');
            return this.getTopicEntries({ classlevel, subject, semester })
                .find(entry => entry.topic === normalizedTopic) || null;
        },
        getLessons({ classlevel, subject, semester, topic } = {}) {
            return this.getTopicEntry({ classlevel, subject, semester, topic })?.lessons || [];
        },
        getAllLessons({ classlevel, subject, semester, topics } = {}) {
            const topicSet = Array.isArray(topics) && topics.length ? new Set(topics) : null;
            return this.getTopicEntries({ classlevel, subject, semester })
                .filter(entry => !topicSet || topicSet.has(entry.topic))
                .flatMap(entry => entry.lessons);
        },
        findLesson(id) {
            return findLessonContext(id)?.lesson || null;
        },
        getLessonContext(id) {
            const context = findLessonContext(id);
            if (!context) return null;
            const { subject, semester, topic, lesson } = context;
            return { subject, semester, topic, lesson };
        },
        getLessonLabel(id) {
            return this.findLesson(id)?.label || '';
        },
        getTemplateLesson(template = {}) {
            const explicit = template?.lesson || template?.config?.lesson || '';
            if (explicit) return findLessonByValue(explicit, template)?.id || String(explicit).trim();
            if (classNumberOf(template.classlevel) !== '4' || !this.supportsLessons(template.classlevel, template.subject)) return '';

            const semester = semesterKeyOf(template.semester);
            const topic = canonicalTemplateTopicOf(template.topic);
            if (!semester || !this.getTopicEntry({ classlevel: template.classlevel, subject: template.subject, semester, topic })) return '';
            return templateLessonRules[semester]?.[topic]?.[String(template.generator_key || '').trim()] || '';
        },
        isLessonValid({ classlevel, subject, semester, topic, lesson } = {}) {
            if (!lesson) return true;
            return this.getLessons({ classlevel, subject, semester, topic }).some(item => item.id === lesson);
        }
    };

    root.app.curriculum = curriculum;
})(typeof globalThis !== 'undefined' ? globalThis : this);
