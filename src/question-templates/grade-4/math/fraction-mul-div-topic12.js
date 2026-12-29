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
    numericOptions,
    chooseConfiguredValue,
    configuredReviewSequence,
    createFourPartMultipleChoiceQuestion
}) {

const TOPIC = '12. Phép nhân, phép chia Phân số';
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
        throw new Error('Không thể sinh đủ 4 ý khác nhau cho cấu hình câu hỏi Chủ đề 12.');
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

// Bài 63. Phép nhân phân số (Điền khuyết)
function generateFractionMultiplicationFill(config = {}, random = Math.random) {
    const mulKind = chooseConfiguredValue(
        config,
        'mulKinds',
        ['two_fractions', 'with_natural'],
        ['two_fractions', 'with_natural'],
        random,
        'Dạng phép nhân phân số phải là two_fractions hoặc with_natural.'
    );
    const rows = uniqueParts(4, () => {
        if (mulKind === 'two_fractions') {
            const b = randomInt(2, 9, random);
            const a = randomInt(1, b + 1, random);
            const d = randomInt(2, 9, random);
            const c = randomInt(1, d + 1, random);
            if (a === b || c === d) return null;
            const [rn, rd] = reduce(a * c, b * d);
            if (rd === 1) return null;
            return {
                mulKind,
                operation: '*',
                answerText: fracStr(rn, rd),
                display: `${fracStr(a, b)} × ${fracStr(c, d)} = ___`
            };
        }
        const den = randomInt(3, 12, random);
        const num = randomInt(1, den - 1, random);
        const k = randomInt(2, 8, random);
        const [rn, rd] = reduce(num * k, den);
        if (rd === 1) return null;
        const naturalFirst = randomInt(0, 1, random) === 0;
        return {
            mulKind,
            operation: '*',
            answerText: fracStr(rn, rd),
            display: naturalFirst
                ? `${k} × ${fracStr(num, den)} = ___`
                : `${fracStr(num, den)} × ${k} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-multiplication',
        'g4-math-hk2-b63',
        'Tính tích rồi rút gọn về phân số tối giản (viết dạng a/b):',
        rows,
        'Muốn nhân hai phân số, ta lấy tử số nhân với tử số, mẫu số nhân với mẫu số rồi rút gọn về phân số tối giản.',
        { selectedMulKind: mulKind }
    );
}

// Bài 63. Phép nhân phân số (Trắc nghiệm)
function generateFractionMultiplicationMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, idx => {
        if (idx % 3 === 0) {
            const b = randomInt(3, 9, random);
            const a = randomInt(1, b - 1, random);
            const d = randomInt(3, 9, random);
            const c = randomInt(1, d - 1, random);
            const [rn, rd] = reduce(a * c, b * d);
            return {
                kind: 'mul-direct',
                prompt: `Kết quả tối giản của phép nhân ${fracStr(a, b)} × ${fracStr(c, d)} là:`,
                options: fractionOptions(rn, rd, random, [fracStr(a + c, b + d), fracStr(a * d, b * c)]),
                answer: fracStr(rn, rd)
            };
        }
        if (idx % 3 === 1) {
            const b = randomInt(3, 8, random);
            const a = randomInt(2, b + 2, random);
            if (a === b) return null;
            const d = randomInt(3, 8, random);
            const c = randomInt(1, d - 1, random);
            const [rn, rd] = reduce(a * c, b * d);
            const opts = fractionOptions(rn, rd, random).map(v => `${v} m²`);
            return {
                kind: 'rectangle-area',
                prompt: `Một hình chữ nhật có chiều dài ${fracStr(a, b)} m và chiều rộng ${fracStr(c, d)} m. Diện tích hình chữ nhật đó là:`,
                options: opts,
                answer: `${fracStr(rn, rd)} m²`
            };
        }
        const den1 = randomInt(3, 9, random);
        const num1 = randomInt(1, den1 - 1, random);
        const den2 = randomInt(4, 10, random);
        const p1 = randomInt(1, den2 - 1, random);
        const p2 = den2 - p1;
        const [rn, rd] = reduce(num1, den1);
        return {
            kind: 'mul-distributive',
            prompt: `Tính bằng cách thuận tiện: ${fracStr(num1, den1)} × ${fracStr(p1, den2)} + ${fracStr(num1, den1)} × ${fracStr(p2, den2)} = ?`,
            options: fractionOptions(rn, rd, random, ['1', fracStr(num1 * 2, den1)]),
            answer: fracStr(rn, rd)
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-multiplication-mcq',
        'g4-math-hk2-b63',
        'Chọn kết quả đúng cho mỗi bài toán phép nhân phân số:',
        parts,
        'Nhân tử số với tử số, mẫu số với mẫu số; với diện tích hình chữ nhật ta lấy chiều dài nhân với chiều rộng (cùng đơn vị đo).'
    );
}

// Bài 64. Phép chia phân số (Điền khuyết)
function generateFractionDivisionFill(config = {}, random = Math.random) {
    const divKind = chooseConfiguredValue(
        config,
        'divKinds',
        ['two_fractions', 'with_natural'],
        ['two_fractions', 'with_natural'],
        random,
        'Dạng phép chia phân số phải là two_fractions hoặc with_natural.'
    );
    const rows = uniqueParts(4, () => {
        if (divKind === 'two_fractions') {
            const b = randomInt(2, 9, random);
            const a = randomInt(1, b + 1, random);
            const d = randomInt(2, 9, random);
            const c = randomInt(1, d + 1, random);
            if (a === b || c === d) return null;
            const [rn, rd] = reduce(a * d, b * c);
            if (rd === 1) return null;
            return {
                divKind,
                operation: '/',
                answerText: fracStr(rn, rd),
                display: `${fracStr(a, b)} : ${fracStr(c, d)} = ___`
            };
        }
        const b = randomInt(3, 10, random);
        const a = randomInt(1, b - 1, random);
        const k = randomInt(2, 7, random);
        const fracDivNatural = randomInt(0, 1, random) === 0;
        const [rn, rd] = fracDivNatural ? reduce(a, b * k) : reduce(k * b, a);
        if (rd === 1) return null;
        return {
            divKind,
            operation: '/',
            answerText: fracStr(rn, rd),
            display: fracDivNatural
                ? `${fracStr(a, b)} : ${k} = ___`
                : `${k} : ${fracStr(a, b)} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-division',
        'g4-math-hk2-b64',
        'Tính thương rồi rút gọn về phân số tối giản (viết dạng a/b):',
        rows,
        'Muốn thực hiện phép chia hai phân số, ta lấy phân số thứ nhất nhân với phân số đảo ngược của phân số thứ hai rồi rút gọn kết quả.',
        { selectedDivKind: divKind }
    );
}

// Bài 64. Phép chia phân số (Trắc nghiệm)
function generateFractionDivisionMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, idx => {
        if (idx % 3 === 0) {
            const b = randomInt(3, 9, random);
            const a = randomInt(1, b - 1, random);
            const d = randomInt(3, 9, random);
            const c = randomInt(1, d - 1, random);
            const [rn, rd] = reduce(a * d, b * c);
            return {
                kind: 'div-direct',
                prompt: `Kết quả tối giản của phép chia ${fracStr(a, b)} : ${fracStr(c, d)} là:`,
                options: fractionOptions(rn, rd, random, [fracStr(a * c, b * d)]),
                answer: fracStr(rn, rd)
            };
        }
        if (idx % 3 === 1) {
            let p = randomInt(2, 9, random);
            let q = randomInt(3, 10, random);
            while (p === q || gcd(p, q) !== 1) {
                p = randomInt(2, 9, random);
                q = randomInt(3, 10, random);
            }
            return {
                kind: 'reciprocal',
                prompt: `Phân số đảo ngược của phân số ${fracStr(p, q)} là:`,
                options: fractionOptions(q, p, random, [fracStr(p, q), fracStr(q - 1 || 1, p)]),
                answer: fracStr(q, p)
            };
        }
        const b = randomInt(3, 8, random);
        const a = randomInt(2, b + 1, random);
        if (a === b) return null;
        const d = randomInt(3, 8, random);
        const c = randomInt(1, d - 1, random);
        const [areaN, areaD] = reduce(a * c, b * d);
        if (areaD === 1) return null;
        const [lenN, lenD] = reduce(a, b);
        const opts = fractionOptions(lenN, lenD, random).map(v => `${v} m`);
        return {
            kind: 'rectangle-missing-side',
            prompt: `Một hình chữ nhật có diện tích ${fracStr(areaN, areaD)} m² và chiều rộng ${fracStr(c, d)} m. Chiều dài hình chữ nhật đó là:`,
            options: opts,
            answer: `${fracStr(lenN, lenD)} m`
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-division-mcq',
        'g4-math-hk2-b64',
        'Chọn đáp án đúng về phân số đảo ngược và phép chia phân số:',
        parts,
        'Phân số đảo ngược của a/b (a, b khác 0) là b/a; muốn tìm chiều dài hình chữ nhật ta lấy diện tích chia cho chiều rộng.'
    );
}

// Bài 65. Tìm phân số của một số (Điền khuyết - kết quả luôn là số tự nhiên nguyên dương)
function generateFractionOfNumberFill(config = {}, random = Math.random) {
    const contextMode = chooseConfiguredValue(
        config,
        'contextModes',
        ['direct', 'word'],
        ['direct', 'word'],
        random,
        'Chế độ bài tìm phân số của một số phải là direct hoặc word.'
    );
    const wordContexts = [
        (f, total) => `Lớp 4A có ${formatNumber(total)} học sinh, trong đó số học sinh giỏi chiếm ${f} số học sinh cả lớp. Lớp 4A có ___ học sinh giỏi.`,
        (f, total) => `Một kho thóc có ${formatNumber(total)} tạ thóc, người ta đã xuất đi ${f} số thóc trong kho. Đã xuất đi ___ tạ thóc.`,
        (f, total) => `Quãng đường từ nhà đến trường dài ${formatNumber(total)} m, An đã đi được ${f} quãng đường đó. An đã đi được ___ m.`,
        (f, total) => `Một rổ cam có ${formatNumber(total)} quả, mẹ biếu bà ${f} số cam trong rổ. Mẹ đã biếu bà ___ quả cam.`
    ];

    const rows = uniqueParts(4, idx => {
        const den = randomInt(3, 9, random);
        let num = randomInt(1, den - 1, random);
        while (gcd(num, den) !== 1) num = randomInt(1, den - 1, random);
        const multiplier = contextMode === 'word' && idx === 2 ? randomInt(40, 180, random) : randomInt(4, 24, random);
        const total = den * multiplier;
        const result = num * multiplier;
        if (contextMode === 'direct') {
            return {
                contextMode,
                answer: result,
                display: `${fracStr(num, den)} của ${formatNumber(total)} là ___`
            };
        }
        return {
            contextMode,
            answer: result,
            display: wordContexts[idx % wordContexts.length](fracStr(num, den), total)
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-of-number',
        'g4-math-hk2-b65',
        contextMode === 'direct'
            ? 'Tìm phân số của một số (điền số thích hợp vào chỗ trống):'
            : 'Giải các bài toán tìm phân số của một số:',
        rows,
        'Muốn tìm phân số a/b của một số cho trước, ta lấy số đó nhân với phân số a/b (hoặc lấy số đó chia cho b rồi nhân với a).',
        { selectedContextMode: contextMode }
    );
}

// Bài 65. Tìm phân số của một số (Trắc nghiệm)
function generateFractionOfNumberMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, idx => {
        const den = randomInt(3, 9, random);
        let num = randomInt(1, den - 1, random);
        while (gcd(num, den) !== 1) num = randomInt(1, den - 1, random);
        if (idx % 2 === 0) {
            const mult = randomInt(5, 25, random);
            const total = den * mult;
            const ans = num * mult;
            return {
                kind: 'direct-mcq',
                prompt: `${fracStr(num, den)} của ${formatNumber(total)} kg là:`,
                options: numericOptions(ans, 2, total + 40, random, [mult, num, den, 5]).map(v => `${v} kg`),
                answer: `${formatNumber(ans)} kg`
            };
        }
        const mult = randomInt(6, 20, random);
        const total = den * mult;
        const used = num * mult;
        const remain = total - used;
        return {
            kind: 'remaining-mcq',
            prompt: `Một cuốn truyện dày ${formatNumber(total)} trang, Hà đã đọc được ${fracStr(num, den)} số trang sách. Hỏi Hà còn phải đọc bao nhiêu trang nữa mới hết cuốn truyện?`,
            options: numericOptions(remain, 2, total + 20, random, [used === remain ? mult : Math.abs(used - remain), mult, 4, 10]).map(v => `${v} trang`),
            answer: `${formatNumber(remain)} trang`
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-of-number-mcq',
        'g4-math-hk2-b65',
        'Chọn đáp án đúng cho mỗi bài toán tìm phân số của một số:',
        parts,
        'Tính giá trị phân số của số đã cho bằng phép nhân với phân số; nếu hỏi phần còn lại thì lấy tổng ban đầu trừ đi phần đã thực hiện.'
    );
}

// Bài 66. Luyện tập chung (Biểu thức có hai phép tính với phân số - Điền khuyết)
function generateFractionFourOpsExpression(config = {}, random = Math.random) {
    const exprKind = chooseConfiguredValue(
        config,
        'exprKinds',
        ['add_mul', 'paren_div'],
        ['add_mul', 'paren_div'],
        random,
        'Dạng biểu thức phân số không hợp lệ.'
    );
    const rows = uniqueParts(4, () => {
        if (exprKind === 'add_mul') {
            const b = randomInt(3, 7, random);
            const a = randomInt(1, b - 1, random);
            const c = randomInt(1, b - 1, random);
            const e = randomInt(2, 5, random);
            const d = randomInt(1, e - 1, random);
            // a/b + (c/b) * (d/e) = (a*e + c*d) / (b*e)
            const [rn, rd] = reduce(a * e + c * d, b * e);
            if (rd === 1) return null;
            return {
                exprKind,
                answerText: fracStr(rn, rd),
                display: `${fracStr(a, b)} + ${fracStr(c, b)} × ${fracStr(d, e)} = ___`
            };
        }
        const b = randomInt(4, 9, random);
        const a = randomInt(1, b - 2, random);
        const c = randomInt(1, b - a - 1, random);
        const e = randomInt(2, 6, random);
        const d = randomInt(1, e - 1, random);
        // (a/b + c/b) : (d/e) = ((a+c)*e) / (b*d)
        const [rn, rd] = reduce((a + c) * e, b * d);
        if (rd === 1) return null;
        return {
            exprKind,
            answerText: fracStr(rn, rd),
            display: `(${fracStr(a, b)} + ${fracStr(c, b)}) : ${fracStr(d, e)} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-four-ops-expression',
        'g4-math-hk2-b66',
        'Tính giá trị biểu thức phân số (viết kết quả tối giản dạng a/b):',
        rows,
        'Thực hiện phép tính trong ngoặc trước, hoặc nhân chia trước cộng trừ sau, rồi rút gọn kết quả về phân số tối giản.',
        { selectedExprKind: exprKind }
    );
}

// Bài 66. Luyện tập chung (Ôn tập Chủ đề 12: Bài 63 - Bài 65)
const TOPIC12_SKILLS = ['b63', 'b64', 'b65', 'expr'];
const TOPIC12_LESSONS = {
    b63: 'g4-math-hk2-b63',
    b64: 'g4-math-hk2-b64',
    b65: 'g4-math-hk2-b65',
    expr: 'g4-math-hk2-b66'
};

function buildTopic12ReviewPart(skill, random) {
    if (skill === 'b63') {
        const b = randomInt(3, 8, random);
        const a = randomInt(1, b - 1, random);
        const d = randomInt(3, 8, random);
        const c = randomInt(1, d - 1, random);
        const [rn, rd] = reduce(a * c, b * d);
        return {
            skill,
            lesson: TOPIC12_LESSONS.b63,
            family: 'fraction-mul',
            prompt: `Kết quả tối giản của phép nhân ${fracStr(a, b)} × ${fracStr(c, d)} là:`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'b64') {
        const b = randomInt(3, 8, random);
        const a = randomInt(1, b - 1, random);
        const d = randomInt(3, 8, random);
        const c = randomInt(1, d - 1, random);
        const [rn, rd] = reduce(a * d, b * c);
        return {
            skill,
            lesson: TOPIC12_LESSONS.b64,
            family: 'fraction-div',
            prompt: `Kết quả tối giản của phép chia ${fracStr(a, b)} : ${fracStr(c, d)} là:`,
            options: fractionOptions(rn, rd, random, [fracStr(a * c, b * d)]),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'b65') {
        const den = randomInt(3, 9, random);
        const num = randomInt(1, den - 1, random);
        const mult = randomInt(5, 18, random);
        const total = den * mult;
        const ans = num * mult;
        return {
            skill,
            lesson: TOPIC12_LESSONS.b65,
            family: 'fraction-of-number',
            prompt: `${fracStr(num, den)} của ${formatNumber(total)} m là bao nhiêu mét?`,
            options: numericOptions(ans, 2, total + 30, random, [mult, den, 4, 8]).map(v => `${v} m`),
            answer: `${formatNumber(ans)} m`
        };
    }
    const b = randomInt(3, 7, random);
    const a = randomInt(1, b - 1, random);
    const d = randomInt(3, 6, random);
    const c = randomInt(1, d - 1, random);
    const [rn, rd] = reduce(a * d + c * d, b * d);
    return {
        skill: 'expr',
        lesson: TOPIC12_LESSONS.expr,
        family: 'fraction-expression',
        prompt: `Giá trị của biểu thức ${fracStr(a, b)} + ${fracStr(c, b)} × 1 là:`,
        options: fractionOptions(rn, rd, random),
        answer: fracStr(rn, rd)
    };
}

function generateTopic12Review(config = {}, random = Math.random) {
    const review = configuredReviewSequence(
        config,
        'skills',
        TOPIC12_SKILLS,
        TOPIC12_SKILLS,
        random,
        'Bộ ôn tập Bài 66 cần ít nhất một kỹ năng nhân/chia phân số hợp lệ.'
    );
    const subquestions = [];
    const seen = new Set();
    for (let i = 0; i < 4; i += 1) {
        const skill = review.sequence[i];
        let part = buildTopic12ReviewPart(skill, random);
        for (let retry = 0; retry < 50 && seen.has(part.prompt); retry += 1) {
            part = buildTopic12ReviewPart(skill, random);
        }
        seen.add(part.prompt);
        subquestions.push(part);
    }
    return hk2McqQuestion(
        'fraction.hk2_review_b63_b65',
        'g4-math-hk2-b66',
        'Luyện tập chung về phép nhân và phép chia phân số:',
        subquestions,
        'Ôn tập nhân phân số, chia phân số, tìm phân số của một số và tính giá trị biểu thức phân số.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

return {
    'g4-m-fraction-multiplication': generateFractionMultiplicationFill,
    'g4-m-fraction-multiplication-mcq': generateFractionMultiplicationMcq,
    'g4-m-fraction-division': generateFractionDivisionFill,
    'g4-m-fraction-division-mcq': generateFractionDivisionMcq,
    'g4-m-fraction-of-number': generateFractionOfNumberFill,
    'g4-m-fraction-of-number-mcq': generateFractionOfNumberMcq,
    'g4-m-fraction-four-ops-expression': generateFractionFourOpsExpression,
    'fraction.hk2_review_b63_b65': generateTopic12Review
};
}));
