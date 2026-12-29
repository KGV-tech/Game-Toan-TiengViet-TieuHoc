;(function (root, factory) {
    const shared = typeof module !== 'undefined' && module.exports ? require('./shared') : root.Grade4MathTemplateShared;
    const generators = factory(shared);
    if (typeof module !== 'undefined' && module.exports) module.exports = generators;
    root.Grade4MathTemplateGenerators = root.Grade4MathTemplateGenerators || {};
    Object.assign(root.Grade4MathTemplateGenerators, generators);
}(typeof globalThis !== 'undefined' ? globalThis : this, function ({
    randomInt,
    shuffle,
    formatNumber,
    chooseConfiguredValue,
    configuredReviewSequence,
    createFourPartMultipleChoiceQuestion
}) {

const TOPIC = '11. Phép cộng, phép trừ Phân số';
const SEMESTER = 'Học kỳ 2';
const LABELS = ['a', 'b', 'c', 'd'];

function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
        const t = x % y;
        x = y;
        y = t;
    }
    return x || 1;
}

function reduce(num, den) {
    const d = gcd(num, den);
    return [num / d, den / d];
}

function fracStr(num, den) {
    return den === 1 ? String(num) : `${num}/${den}`;
}

function uniqueParts(count, builder, keyOf) {
    const results = [];
    const seen = new Set();
    for (let attempt = 0; attempt < 900 && results.length < count; attempt += 1) {
        const candidate = builder(results.length);
        if (!candidate) continue;
        const key = keyOf(candidate);
        if (!seen.has(key)) {
            seen.add(key);
            results.push(candidate);
        }
    }
    if (results.length < count) {
        throw new Error('Không thể sinh đủ 4 ý khác nhau cho cấu hình câu hỏi Chủ đề 11.');
    }
    return results;
}

function fractionOptions(num, den, random, extras = []) {
    const [rn, rd] = reduce(num, den);
    const correct = fracStr(rn, rd);
    const set = new Set([correct]);
    for (const item of extras) {
        if (item && item !== correct) set.add(item);
        if (set.size === 4) break;
    }
    const baseDen = Math.max(2, rd);
    const fallbacks = [
        fracStr(rn + 1, baseDen),
        fracStr(Math.max(1, rn - 1), baseDen),
        fracStr(rn, baseDen + 1),
        fracStr(rn + 2, baseDen + 1),
        fracStr(rn + 1, baseDen + 2)
    ];
    for (const f of fallbacks) {
        if (f !== correct) set.add(f);
        if (set.size === 4) break;
    }
    return shuffle([...set].slice(0, 4), random);
}

function hk2FillQuestion(templateId, lesson, title, rows, explanation, extraVars = {}) {
    const normalizedRows = rows.map((row, index) => {
        const answerText = typeof row.answerText === 'string' ? row.answerText : formatNumber(row.answer);
        const display = String(row.display || row.expression || '');
        return {
            ...row,
            label: LABELS[index],
            display,
            expression: display,
            answer: answerText,
            answers: [answerText]
        };
    });
    const exercises = normalizedRows.map(row => `${row.label}) ${row.display}`).join('<br>');
    const prompt = `${title}<br>${exercises}`;
    return {
        classlevel: 'Lớp 4',
        subject: 'Toán',
        semester: SEMESTER,
        topic: TOPIC,
        lesson,
        type: 'Điền khuyết',
        templateId,
        q: prompt,
        options: [],
        ans: normalizedRows.map(row => row.answer).join(', '),
        practiceRows: normalizedRows,
        partAnswerCounts: [1, 1, 1, 1],
        explanation,
        templateVariables: { question: prompt, exercises, ...extraVars }
    };
}

function hk2McqQuestion(templateId, lesson, prompt, subquestions, explanation, extraVars = {}) {
    const base = createFourPartMultipleChoiceQuestion(
        templateId,
        prompt,
        subquestions.map((item, index) => ({ ...item, label: LABELS[index] })),
        explanation,
        { question: prompt, ...extraVars }
    );
    return {
        ...base,
        semester: SEMESTER,
        topic: TOPIC,
        lesson,
        partAnswerCounts: [1, 1, 1, 1]
    };
}

// Bài 60. Phép cộng phân số (Điền khuyết)
function generateFractionAdditionFill(config = {}, random = Math.random) {
    const denomMode = chooseConfiguredValue(
        config,
        'denomModes',
        ['same', 'divisible'],
        ['same', 'divisible'],
        random,
        'Chế độ mẫu số phép cộng phân số phải là same hoặc divisible.'
    );
    const rows = uniqueParts(4, () => {
        if (denomMode === 'same') {
            const den = randomInt(5, 17, random);
            const a = randomInt(1, den - 2, random);
            const b = randomInt(1, den - 1, random);
            const [rn, rd] = reduce(a + b, den);
            if (rd === 1) return null;
            return {
                denomMode,
                operation: '+',
                answerText: fracStr(rn, rd),
                display: `${fracStr(a, den)} + ${fracStr(b, den)} = ___`
            };
        }
        const m = randomInt(2, 8, random);
        const k = randomInt(2, 5, random);
        const M = m * k;
        const a = randomInt(1, m - 1, random);
        const c = randomInt(1, M - 1, random);
        const [rn, rd] = reduce(a * k + c, M);
        if (rd === 1) return null;
        const swap = randomInt(0, 1, random) === 0;
        const left = swap ? fracStr(c, M) : fracStr(a, m);
        const right = swap ? fracStr(a, m) : fracStr(c, M);
        return {
            denomMode,
            operation: '+',
            answerText: fracStr(rn, rd),
            display: `${left} + ${right} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-addition',
        'g4-math-hk2-b60',
        'Tính rồi rút gọn kết quả về phân số tối giản (viết dạng a/b):',
        rows,
        denomMode === 'same'
            ? 'Muốn cộng hai phân số cùng mẫu số, ta cộng hai tử số với nhau và giữ nguyên mẫu số, sau đó rút gọn về phân số tối giản.'
            : 'Muốn cộng hai phân số khác mẫu số (một mẫu chia hết cho mẫu kia), ta quy đồng mẫu số rồi cộng hai phân số cùng mẫu và rút gọn kết quả.',
        { selectedDenomMode: denomMode }
    );
}

// Bài 60. Phép cộng phân số (Trắc nghiệm)
function generateFractionAdditionMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, idx => {
        if (idx % 3 === 0) {
            const den = randomInt(5, 15, random);
            const a = randomInt(1, den - 2, random);
            const b = randomInt(1, den - 2, random);
            const [rn, rd] = reduce(a + b, den);
            return {
                kind: 'add-same',
                prompt: `Kết quả tối giản của phép cộng ${fracStr(a, den)} + ${fracStr(b, den)} là:`,
                options: fractionOptions(rn, rd, random, [fracStr(a + b, den + den), fracStr(Math.abs(a - b) || 1, den)]),
                answer: fracStr(rn, rd)
            };
        }
        if (idx % 3 === 1) {
            const m = randomInt(2, 7, random);
            const k = randomInt(2, 4, random);
            const M = m * k;
            const a = randomInt(1, m - 1, random);
            const c = randomInt(1, M - 1, random);
            const [rn, rd] = reduce(a * k + c, M);
            return {
                kind: 'add-divisible',
                prompt: `Tính ${fracStr(a, m)} + ${fracStr(c, M)} được kết quả tối giản là:`,
                options: fractionOptions(rn, rd, random, [fracStr(a + c, m + M), fracStr(a + c, M)]),
                answer: fracStr(rn, rd)
            };
        }
        const n = randomInt(1, 4, random);
        const den = randomInt(3, 9, random);
        let num = randomInt(1, den - 1, random);
        while (gcd(num, den) !== 1) num = randomInt(1, den - 1, random);
        const [rn, rd] = reduce(n * den + num, den);
        return {
            kind: 'add-natural',
            prompt: `Kết quả của phép tính ${n} + ${fracStr(num, den)} là:`,
            options: fractionOptions(rn, rd, random, [fracStr(n + num, den), fracStr(n, den + num)]),
            answer: fracStr(rn, rd)
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-addition-mcq',
        'g4-math-hk2-b60',
        'Chọn kết quả đúng cho mỗi phép cộng phân số sau:',
        parts,
        'Quy đồng mẫu số (với số tự nhiên n thì viết thành (n × mẫu)/mẫu) rồi cộng các tử số và rút gọn.'
    );
}

// Bài 61. Phép trừ phân số (Điền khuyết)
function generateFractionSubtractionFill(config = {}, random = Math.random) {
    const denomMode = chooseConfiguredValue(
        config,
        'denomModes',
        ['same', 'divisible'],
        ['same', 'divisible'],
        random,
        'Chế độ mẫu số phép trừ phân số phải là same hoặc divisible.'
    );
    const rows = uniqueParts(4, () => {
        if (denomMode === 'same') {
            const den = randomInt(5, 17, random);
            const a = randomInt(3, den + 3, random);
            const b = randomInt(1, a - 1, random);
            const [rn, rd] = reduce(a - b, den);
            if (rd === 1) return null;
            return {
                denomMode,
                operation: '-',
                answerText: fracStr(rn, rd),
                display: `${fracStr(a, den)} − ${fracStr(b, den)} = ___`
            };
        }
        const m = randomInt(2, 8, random);
        const k = randomInt(2, 5, random);
        const M = m * k;
        const a = randomInt(1, m, random);
        const c = randomInt(1, M, random);
        if (a * k === c) return null;
        const firstIsSmallDen = a * k > c;
        const diffNum = Math.abs(a * k - c);
        const [rn, rd] = reduce(diffNum, M);
        if (rd === 1) return null;
        const left = firstIsSmallDen ? fracStr(a, m) : fracStr(c, M);
        const right = firstIsSmallDen ? fracStr(c, M) : fracStr(a, m);
        return {
            denomMode,
            operation: '-',
            answerText: fracStr(rn, rd),
            display: `${left} − ${right} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-subtraction',
        'g4-math-hk2-b61',
        'Tính hiệu rồi rút gọn về phân số tối giản (viết dạng a/b):',
        rows,
        denomMode === 'same'
            ? 'Muốn trừ hai phân số cùng mẫu số, ta lấy tử số của phân số thứ nhất trừ đi tử số của phân số thứ hai và giữ nguyên mẫu số.'
            : 'Quy đồng mẫu số hai phân số rồi trừ hai phân số cùng mẫu số và rút gọn kết quả về tối giản.',
        { selectedDenomMode: denomMode }
    );
}

// Bài 61. Phép trừ phân số (Trắc nghiệm)
function generateFractionSubtractionMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, idx => {
        if (idx % 3 === 0) {
            const den = randomInt(6, 16, random);
            const a = randomInt(3, den + 2, random);
            const b = randomInt(1, a - 1, random);
            const [rn, rd] = reduce(a - b, den);
            return {
                kind: 'sub-same',
                prompt: `Kết quả tối giản của phép trừ ${fracStr(a, den)} − ${fracStr(b, den)} là:`,
                options: fractionOptions(rn, rd, random, [fracStr(a + b, den)]),
                answer: fracStr(rn, rd)
            };
        }
        if (idx % 3 === 1) {
            const m = randomInt(2, 7, random);
            const k = randomInt(2, 4, random);
            const M = m * k;
            const a = randomInt(1, m - 1, random);
            const c = randomInt(1, a * k - 1, random);
            const [rn, rd] = reduce(a * k - c, M);
            return {
                kind: 'sub-divisible',
                prompt: `Tính ${fracStr(a, m)} − ${fracStr(c, M)} được kết quả tối giản là:`,
                options: fractionOptions(rn, rd, random, [fracStr(Math.abs(a - c) || 1, M)]),
                answer: fracStr(rn, rd)
            };
        }
        const n = randomInt(1, 3, random);
        const den = randomInt(3, 10, random);
        const num = randomInt(1, den - 1, random);
        const [rn, rd] = reduce(n * den - num, den);
        return {
            kind: 'sub-from-natural',
            prompt: `Kết quả của phép tính ${n} − ${fracStr(num, den)} là:`,
            options: fractionOptions(rn, rd, random, [fracStr(Math.abs(n - num) || 1, den)]),
            answer: fracStr(rn, rd)
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-subtraction-mcq',
        'g4-math-hk2-b61',
        'Chọn kết quả đúng cho mỗi phép trừ phân số sau:',
        parts,
        'Viết số tự nhiên dưới dạng phân số cùng mẫu hoặc quy đồng mẫu số rồi thực hiện phép trừ các tử số.'
    );
}

// Bài 62. Luyện tập chung (Tìm thành phần chưa biết & Bài toán có lời văn cộng/trừ phân số)
function generateFractionAddSubWordProblem(config = {}, random = Math.random) {
    const problemKind = chooseConfiguredValue(
        config,
        'problemKinds',
        ['word_context', 'missing_term'],
        ['word_context', 'missing_term'],
        random,
        'Dạng bài luyện tập cộng trừ phân số không hợp lệ.'
    );
    const wordTemplates = [
        (f1, f2) => `Một vòi nước giờ đầu chảy được ${f1} bể, giờ thứ hai chảy được ${f2} bể. Cả hai giờ vòi đó chảy được ___ bể nước (viết phân số tối giản a/b).`,
        (f1, f2) => `Một tấm vải dài, lần đầu cắt đi ${f1} tấm vải, lần sau cắt đi ${f2} tấm vải. Cả hai lần đã cắt ___ tấm vải (viết phân số tối giản a/b).`,
        (totalF, usedF) => `Bình có ${totalF} cái bánh, Bình biếu bà ${usedF} cái bánh. Bình còn lại ___ cái bánh (viết phân số tối giản a/b).`,
        ( ONE, partF) => `Đội công nhân cần sửa một đoạn đường, ngày đầu đã sửa được ${partF} đoạn đường. Đội còn phải sửa ___ đoạn đường nữa để hoàn thành (viết phân số tối giản a/b).`
    ];

    const rows = uniqueParts(4, idx => {
        const m = randomInt(2, 6, random);
        const k = randomInt(2, 4, random);
        const M = m * k;
        if (problemKind === 'missing_term') {
            const a = randomInt(1, m - 1, random);
            const c = randomInt(a * k + 1, M + 2, random);
            const [rn, rd] = reduce(c - a * k, M);
            if (rd === 1) return null;
            const useSub = idx % 2 === 1;
            return {
                problemKind,
                answerText: fracStr(rn, rd),
                display: useSub
                    ? `Tìm phân số tối giản thích hợp (dạng a/b): ${fracStr(c, M)} − ___ = ${fracStr(a, m)}`
                    : `Tìm phân số tối giản thích hợp (dạng a/b): ___ + ${fracStr(a, m)} = ${fracStr(c, M)}`
            };
        }
        const slot = idx % 4;
        if (slot < 2) {
            const a = randomInt(1, m - 1, random);
            const maxC = M - a * k - 1;
            if (maxC < 1) return null;
            const c = randomInt(1, maxC, random);
            const [rn, rd] = reduce(a * k + c, M);
            if (rd === 1) return null;
            return {
                problemKind,
                answerText: fracStr(rn, rd),
                display: wordTemplates[slot](fracStr(a, m), fracStr(c, M))
            };
        }
        if (slot === 2) {
            const c = randomInt(3, M - 1, random);
            const a = randomInt(1, m - 1, random);
            if (c <= a * k) return null;
            const [rn, rd] = reduce(c - a * k, M);
            if (rd === 1) return null;
            return {
                problemKind,
                answerText: fracStr(rn, rd),
                display: wordTemplates[2](fracStr(c, M), fracStr(a, m))
            };
        }
        const den = randomInt(5, 13, random);
        let used = randomInt(1, den - 1, random);
        while (gcd(den - used, den) !== 1) used = randomInt(1, den - 1, random);
        return {
            problemKind,
            answerText: fracStr(den - used, den),
            display: wordTemplates[3]('1', fracStr(used, den))
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-add-sub-word-problem',
        'g4-math-hk2-b62',
        problemKind === 'missing_term'
            ? 'Tìm thành phần chưa biết trong phép cộng, phép trừ phân số:'
            : 'Giải các bài toán có lời văn về phép cộng, phép trừ phân số:',
        rows,
        'Xác định đúng phép cộng hoặc phép trừ phân số theo yêu cầu bài toán, quy đồng mẫu số và rút gọn kết quả về phân số tối giản.',
        { selectedProblemKind: problemKind }
    );
}

// Bài 62. Luyện tập chung (Ôn tập Chủ đề 11: Bài 60 - Bài 61)
const TOPIC11_SKILLS = ['b60_same', 'b60_diff', 'b61_same', 'b61_diff', 'word_add_sub'];
const TOPIC11_LESSONS = {
    b60_same: 'g4-math-hk2-b60',
    b60_diff: 'g4-math-hk2-b60',
    b61_same: 'g4-math-hk2-b61',
    b61_diff: 'g4-math-hk2-b61',
    word_add_sub: 'g4-math-hk2-b62'
};

function buildTopic11ReviewPart(skill, random) {
    if (skill === 'b60_same') {
        const den = randomInt(5, 15, random);
        const a = randomInt(1, den - 2, random);
        const b = randomInt(1, den - 2, random);
        const [rn, rd] = reduce(a + b, den);
        return {
            skill,
            lesson: TOPIC11_LESSONS[skill],
            family: 'fraction-add',
            prompt: `Tính rồi rút gọn: ${fracStr(a, den)} + ${fracStr(b, den)} = ?`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'b60_diff') {
        const m = randomInt(2, 6, random);
        const k = randomInt(2, 4, random);
        const M = m * k;
        const a = randomInt(1, m - 1, random);
        const c = randomInt(1, M - 1, random);
        const [rn, rd] = reduce(a * k + c, M);
        return {
            skill,
            lesson: TOPIC11_LESSONS[skill],
            family: 'fraction-add',
            prompt: `Kết quả tối giản của ${fracStr(a, m)} + ${fracStr(c, M)} là:`,
            options: fractionOptions(rn, rd, random, [fracStr(a + c, m + M)]),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'b61_same') {
        const den = randomInt(6, 15, random);
        const a = randomInt(3, den + 1, random);
        const b = randomInt(1, a - 1, random);
        const [rn, rd] = reduce(a - b, den);
        return {
            skill,
            lesson: TOPIC11_LESSONS[skill],
            family: 'fraction-sub',
            prompt: `Tính rồi rút gọn: ${fracStr(a, den)} − ${fracStr(b, den)} = ?`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'b61_diff') {
        const m = randomInt(2, 6, random);
        const k = randomInt(2, 4, random);
        const M = m * k;
        const a = randomInt(1, m - 1, random);
        const c = randomInt(1, a * k - 1, random);
        const [rn, rd] = reduce(a * k - c, M);
        return {
            skill,
            lesson: TOPIC11_LESSONS[skill],
            family: 'fraction-sub',
            prompt: `Kết quả tối giản của ${fracStr(a, m)} − ${fracStr(c, M)} là:`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    const den = randomInt(5, 12, random);
    const p1 = randomInt(1, Math.floor((den - 2) / 2), random);
    const p2 = randomInt(1, den - p1 - 1, random);
    const [rn, rd] = reduce(den - p1 - p2, den);
    return {
        skill: 'word_add_sub',
        lesson: TOPIC11_LESSONS.word_add_sub,
        family: 'fraction-word',
        prompt: `Một mảnh vườn dùng ${fracStr(p1, den)} diện tích trồng rau và ${fracStr(p2, den)} diện tích trồng hoa, phần còn lại trồng cây ăn quả. Phân số chỉ diện tích trồng cây ăn quả là:`,
        options: fractionOptions(rn, rd, random, [fracStr(p1 + p2, den)]),
        answer: fracStr(rn, rd)
    };
}

function generateTopic11Review(config = {}, random = Math.random) {
    const review = configuredReviewSequence(
        config,
        'skills',
        TOPIC11_SKILLS,
        TOPIC11_SKILLS,
        random,
        'Bộ ôn tập Bài 62 cần ít nhất một kỹ năng cộng/trừ phân số hợp lệ.'
    );
    const subquestions = [];
    const seen = new Set();
    for (let i = 0; i < 4; i += 1) {
        const skill = review.sequence[i];
        let part = buildTopic11ReviewPart(skill, random);
        for (let retry = 0; retry < 50 && seen.has(part.prompt); retry += 1) {
            part = buildTopic11ReviewPart(skill, random);
        }
        seen.add(part.prompt);
        subquestions.push(part);
    }
    return hk2McqQuestion(
        'fraction.hk2_review_b60_b61',
        'g4-math-hk2-b62',
        'Luyện tập chung về phép cộng và phép trừ phân số:',
        subquestions,
        'Ôn tập cộng, trừ phân số cùng mẫu số, khác mẫu số và giải bài toán thực tế có lời văn với phân số.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

return {
    'g4-m-fraction-addition': generateFractionAdditionFill,
    'g4-m-fraction-addition-mcq': generateFractionAdditionMcq,
    'g4-m-fraction-subtraction': generateFractionSubtractionFill,
    'g4-m-fraction-subtraction-mcq': generateFractionSubtractionMcq,
    'g4-m-fraction-add-sub-word-problem': generateFractionAddSubWordProblem,
    'fraction.hk2_review_b60_b61': generateTopic11Review
};
}));
