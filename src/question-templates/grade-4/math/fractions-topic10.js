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

const TOPIC = '10. Phân số';
const SEMESTER = 'Học kỳ 2';
const LABELS = ['a', 'b', 'c', 'd'];
const TF_LABELS = ['A', 'B', 'C', 'D'];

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

function reduceFraction(num, den) {
    const d = gcd(num, den);
    return [num / d, den / d];
}

function fracStr(num, den) {
    return `${num}/${den}`;
}

function choose(items, random) {
    return items[randomInt(0, items.length - 1, random)];
}

function uniqueParts(count, builder, keyOf) {
    const results = [];
    const seen = new Set();
    for (let attempt = 0; attempt < 800 && results.length < count; attempt += 1) {
        const candidate = builder(results.length);
        const key = keyOf(candidate);
        if (!seen.has(key)) {
            seen.add(key);
            results.push(candidate);
        }
    }
    if (results.length < count) {
        throw new Error('Không thể sinh đủ 4 ý khác nhau cho cấu hình câu hỏi Chủ đề 10.');
    }
    return results;
}

function fractionOptions(correctNum, correctDen, random, extraCandidates = []) {
    const correct = fracStr(correctNum, correctDen);
    const set = new Set([correct]);
    for (const cand of extraCandidates) {
        if (cand && cand !== correct) set.add(cand);
        if (set.size === 4) break;
    }
    const fallbacks = [
        fracStr(correctDen, Math.max(2, correctNum)),
        fracStr(correctNum + 1, correctDen),
        fracStr(Math.max(1, correctNum - 1), correctDen),
        fracStr(correctNum, correctDen + 1),
        fracStr(correctNum + 2, correctDen + 1),
        fracStr(correctNum + 1, correctDen + 2)
    ];
    for (const item of fallbacks) {
        if (item !== correct) set.add(item);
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

// Bài 53. Khái niệm phân số
function generateFractionConcept(config = {}, random = Math.random) {
    const mode = chooseConfiguredValue(
        config,
        'modes',
        ['shaded_parts', 'numerator_denominator', 'read_write'],
        ['shaded_parts', 'numerator_denominator', 'read_write'],
        random,
        'Dạng bài khái niệm phân số không hợp lệ.'
    );
    const shapes = ['hình tròn', 'băng giấy', 'hình chữ nhật', 'chiếc bánh', 'thanh sô-cô-la', 'mảnh vườn'];
    const parts = uniqueParts(4, idx => {
        const den = randomInt(3, 12, random);
        const num = randomInt(1, den - 1, random);
        if (mode === 'shaded_parts') {
            const shape = shapes[(idx + randomInt(0, shapes.length - 1, random)) % shapes.length];
            const ans = fracStr(num, den);
            return {
                mode,
                prompt: `Chia đều một ${shape} thành ${den} phần bằng nhau và tô màu ${num} phần. Phân số chỉ phần đã tô màu là:`,
                options: fractionOptions(num, den, random, [fracStr(den - num, den), fracStr(den, num), fracStr(num, den - num || 2)]),
                answer: ans
            };
        }
        if (mode === 'numerator_denominator') {
            const askNum = idx % 2 === 0;
            const target = askNum ? num : den;
            return {
                mode,
                prompt: `Trong phân số ${fracStr(num, den)}, ${askNum ? 'tử số' : 'mẫu số'} là số nào?`,
                options: numericOptions(target, 1, 20, random, [Math.abs(den - num) || 1, 1, 2, 3]),
                answer: formatNumber(target)
            };
        }
        const ans = fracStr(num, den);
        return {
            mode,
            prompt: `Phân số có tử số là ${num}, mẫu số là ${den} được viết là:`,
            options: fractionOptions(num, den, random, [fracStr(den, num), fracStr(num, num + den), fracStr(den - num, den)]),
            answer: ans
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-concept',
        'g4-math-hk2-b53',
        'Chọn đáp án đúng về khái niệm phân số:',
        parts,
        'Phân số có tử số viết trên gạch ngang chỉ số phần đã lấy (tô màu), mẫu số là số tự nhiên khác 0 viết dưới gạch ngang chỉ tổng số phần bằng nhau.',
        { selectedMode: mode }
    );
}

// Bài 54. Phân số và phép chia số tự nhiên
function generateFractionDivisionRelation(config = {}, random = Math.random) {
    const mode = chooseConfiguredValue(
        config,
        'modes',
        ['quotient_as_fraction', 'natural_as_fraction'],
        ['quotient_as_fraction', 'natural_as_fraction'],
        random,
        'Dạng bài phân số và phép chia số tự nhiên không hợp lệ.'
    );
    const rows = uniqueParts(4, () => {
        if (mode === 'quotient_as_fraction') {
            let b = randomInt(3, 15, random);
            let a = randomInt(1, 19, random);
            while (gcd(a, b) !== 1 || a === b) {
                a = randomInt(1, 19, random);
                b = randomInt(3, 15, random);
            }
            return {
                mode,
                answerText: fracStr(a, b),
                display: `Viết thương của phép chia ${a} : ${b} dưới dạng phân số tối giản (dạng a/b): ${a} : ${b} = ___`
            };
        }
        const n = randomInt(2, 12, random);
        const den = randomInt(2, 9, random);
        return {
            mode,
            answer: n * den,
            display: `Viết số tự nhiên dưới dạng phân số có mẫu số là ${den}: ${n} = ___/${den}`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-division-relation',
        'g4-math-hk2-b54',
        'Vận dụng mối liên hệ giữa phân số và phép chia số tự nhiên:',
        rows,
        'Thương của phép chia số tự nhiên a cho số tự nhiên b (b khác 0) có thể viết thành phân số a/b; mọi số tự nhiên n đều bằng (n × d)/d.',
        { selectedMode: mode }
    );
}

// Bài 55. Tính chất cơ bản của phân số
function generateFractionBasicProperty(config = {}, random = Math.random) {
    const direction = chooseConfiguredValue(
        config,
        'directions',
        ['expand', 'reduce'],
        ['expand', 'reduce'],
        random,
        'Hướng biến đổi phân số phải là expand hoặc reduce.'
    );
    const rows = uniqueParts(4, () => {
        let a = randomInt(1, 9, random);
        let b = randomInt(2, 11, random);
        while (a === b || gcd(a, b) !== 1) {
            a = randomInt(1, 9, random);
            b = randomInt(2, 11, random);
        }
        const k = randomInt(2, 7, random);
        const hideNumerator = randomInt(0, 1, random) === 0;
        if (direction === 'expand') {
            return hideNumerator
                ? {
                    direction,
                    answer: a * k,
                    display: `Điền số thích hợp: ${fracStr(a, b)} = ___/${b * k}`
                }
                : {
                    direction,
                    answer: b * k,
                    display: `Điền số thích hợp: ${fracStr(a, b)} = ${a * k}/___`
                };
        }
        return hideNumerator
            ? {
                direction,
                answer: a,
                display: `Điền số thích hợp: ${fracStr(a * k, b * k)} = ___/${b}`
            }
            : {
                direction,
                answer: b,
                display: `Điền số thích hợp: ${fracStr(a * k, b * k)} = ${a}/___`
            };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-basic-property',
        'g4-math-hk2-b55',
        'Điền số tự nhiên thích hợp vào chỗ trống để được hai phân số bằng nhau:',
        rows,
        'Nếu nhân cả tử số và mẫu số của một phân số với cùng một số tự nhiên khác 0 (hoặc chia cả tử và mẫu cho cùng một số khác 0) thì được phân số bằng phân số đã cho.',
        { selectedDirection: direction }
    );
}

// Bài 56. Rút gọn phân số (Điền khuyết)
function generateFractionSimplifyFill(config = {}, random = Math.random) {
    const rows = uniqueParts(4, () => {
        let p = randomInt(1, 11, random);
        let q = randomInt(2, 12, random);
        while (gcd(p, q) !== 1 || p === q) {
            p = randomInt(1, 11, random);
            q = randomInt(2, 12, random);
        }
        const factor = randomInt(2, 9, random);
        const rawNum = p * factor;
        const rawDen = q * factor;
        return {
            kind: 'simplify-fraction',
            rawFraction: fracStr(rawNum, rawDen),
            answerText: fracStr(p, q),
            display: `Rút gọn phân số ${fracStr(rawNum, rawDen)} về phân số tối giản (viết dạng a/b): ${fracStr(rawNum, rawDen)} = ___`
        };
    }, item => item.rawFraction);

    return hk2FillQuestion(
        'g4-m-fraction-simplify',
        'g4-math-hk2-b56',
        'Rút gọn các phân số sau về phân số tối giản:',
        rows,
        'Chia cả tử số và mẫu số cho ước chung lớn nhất để được phân số tối giản (tử số và mẫu số không cùng chia hết cho số tự nhiên nào lớn hơn 1).'
    );
}

// Bài 56. Rút gọn phân số (Trắc nghiệm)
function generateFractionSimplifyMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, () => {
        let p = randomInt(1, 9, random);
        let q = randomInt(2, 11, random);
        while (gcd(p, q) !== 1 || p === q) {
            p = randomInt(1, 9, random);
            q = randomInt(2, 11, random);
        }
        const k = choose([4, 6, 8, 9, 10, 12], random);
        const rawNum = p * k;
        const rawDen = q * k;
        const halfFactor = k % 2 === 0 ? 2 : 3;
        const partial = fracStr(rawNum / halfFactor, rawDen / halfFactor);
        const answer = fracStr(p, q);
        const options = fractionOptions(p, q, random, [
            partial,
            fracStr(q, p === 1 ? q + 1 : p),
            fracStr(p + 1, q)
        ]);
        return {
            kind: 'simplify-mcq',
            prompt: `Rút gọn phân số ${fracStr(rawNum, rawDen)} ta được phân số tối giản nào?`,
            options,
            answer
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-simplify-mcq',
        'g4-math-hk2-b56',
        'Chọn phân số tối giản đúng cho mỗi câu sau:',
        parts,
        'Lưu ý phải rút gọn đến khi tử số và mẫu số không còn cùng chia hết cho số tự nhiên nào lớn hơn 1.'
    );
}

// Bài 57. Quy đồng mẫu số các phân số (Chuẩn SGK Kết nối tri thức Toán 4: một mẫu chia hết cho mẫu kia)
function generateFractionCommonDenominatorMcq(config = {}, random = Math.random) {
    const parts = uniqueParts(4, () => {
        const smallDen = randomInt(2, 9, random);
        const k = randomInt(2, 6, random);
        const bigDen = smallDen * k;
        let a = randomInt(1, smallDen - 1, random);
        while (gcd(a, smallDen) !== 1) a = randomInt(1, smallDen - 1, random);
        let c = randomInt(1, bigDen - 1, random);
        while (c === a * k) c = (c % (bigDen - 1)) + 1;

        const converted = fracStr(a * k, bigDen);
        const kept = fracStr(c, bigDen);
        const answer = `${converted} và ${kept}`;
        const distractors = [
            `${fracStr(a, bigDen)} và ${kept}`,
            `${fracStr(a * k + 1, bigDen)} và ${kept}`,
            `${converted} và ${fracStr(c * k, bigDen)}`,
            `${fracStr(a + k, bigDen)} và ${kept}`,
            `${fracStr(a * k, smallDen)} và ${kept}`
        ];
        return {
            kind: 'common-denom-mcq',
            smallDen,
            bigDen,
            prompt: `Quy đồng mẫu số hai phân số ${fracStr(a, smallDen)} và ${kept} (với mẫu số chung là ${bigDen}) ta được:`,
            options: shuffle([...new Set([answer, ...distractors])].slice(0, 4), random),
            answer
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-fraction-common-denominator',
        'g4-math-hk2-b57',
        'Quy đồng mẫu số các cặp phân số sau:',
        parts,
        'Vì mẫu số lớn chia hết cho mẫu số bé nên ta chọn mẫu số lớn làm mẫu số chung: nhân cả tử và mẫu của phân số có mẫu bé với thương của hai mẫu, giữ nguyên phân số kia.'
    );
}

// Bài 57. Quy đồng mẫu số các phân số (Điền khuyết)
function generateFractionCommonDenominatorFill(config = {}, random = Math.random) {
    const rows = uniqueParts(4, () => {
        const smallDen = randomInt(2, 9, random);
        const k = randomInt(2, 7, random);
        const bigDen = smallDen * k;
        const a = randomInt(1, smallDen - 1, random);
        const c = randomInt(1, bigDen - 1, random);
        return {
            kind: 'common-denom-fill',
            answerText: fracStr(a * k, bigDen),
            display: `Quy đồng mẫu số ${fracStr(a, smallDen)} và ${fracStr(c, bigDen)} với mẫu số chung ${bigDen}: giữ nguyên ${fracStr(c, bigDen)}, còn ${fracStr(a, smallDen)} = ___ (viết dạng a/b)`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-fraction-common-denominator-fill',
        'g4-math-hk2-b57',
        'Quy đồng mẫu số hai phân số (viết phân số sau khi quy đồng dạng a/b):',
        rows,
        'Lấy mẫu số chung chia cho mẫu số bé để tìm thừa số phụ, rồi nhân cả tử số và mẫu số của phân số đó với thừa số phụ.'
    );
}

// Bài 58. So sánh phân số (Kéo thả dấu <, >, = với comparisonRows)
function generateFractionCompare(config = {}, random = Math.random) {
    const compareKind = chooseConfiguredValue(
        config,
        'compareKinds',
        ['same_denominator', 'divisible_denominator', 'compare_with_one'],
        ['same_denominator', 'divisible_denominator', 'compare_with_one'],
        random,
        'Dạng so sánh phân số không hợp lệ.'
    );
    const signOf = (n1, d1, n2, d2) => {
        const left = n1 * d2;
        const right = n2 * d1;
        return left === right ? '=' : (left > right ? '>' : '<');
    };
    const comparisonRows = uniqueParts(4, idx => {
        if (compareKind === 'same_denominator') {
            const den = randomInt(4, 15, random);
            const n1 = randomInt(1, den + 2, random);
            let n2 = idx === 3 && randomInt(0, 1, random) === 0 ? n1 : randomInt(1, den + 2, random);
            if (idx < 3 && n2 === n1) n2 = n1 + 1;
            const leftText = fracStr(n1, den);
            const rightText = fracStr(n2, den);
            return {
                label: LABELS[idx],
                compareKind,
                leftText,
                rightText,
                display: `${leftText} ___ ${rightText}`,
                answer: signOf(n1, den, n2, den)
            };
        }
        if (compareKind === 'compare_with_one') {
            const den = randomInt(3, 13, random);
            const num = idx === 0
                ? randomInt(1, den - 1, random)
                : idx === 1
                    ? den
                    : idx === 2
                        ? randomInt(den + 1, den + 7, random)
                        : choose([randomInt(1, den - 1, random), den, den + randomInt(1, 5, random)], random);
            const leftText = fracStr(num, den);
            const rightText = '1';
            return {
                label: LABELS[idx],
                compareKind,
                leftText,
                rightText,
                display: `${leftText} ___ ${rightText}`,
                answer: signOf(num, den, 1, 1)
            };
        }
        const smallDen = randomInt(2, 8, random);
        const k = randomInt(2, 5, random);
        const bigDen = smallDen * k;
        const n1 = randomInt(1, smallDen + 1, random);
        const n2 = idx === 3 ? n1 * k : randomInt(1, bigDen + 2, random);
        const swap = randomInt(0, 1, random) === 0;
        const leftText = swap ? fracStr(n2, bigDen) : fracStr(n1, smallDen);
        const rightText = swap ? fracStr(n1, smallDen) : fracStr(n2, bigDen);
        const ans = swap ? signOf(n2, bigDen, n1, smallDen) : signOf(n1, smallDen, n2, bigDen);
        return {
            label: LABELS[idx],
            compareKind,
            leftText,
            rightText,
            display: `${leftText} ___ ${rightText}`,
            answer: ans
        };
    }, item => `${item.leftText}|${item.rightText}`);

    const normalized = comparisonRows.map((row, idx) => ({ ...row, label: LABELS[idx] }));
    const exercises = normalized.map(row => `${row.label}) ${row.display}`).join('<br>');
    const prompt = `Điền dấu thích hợp (>, <, =) để so sánh các phân số:<br>${exercises}`;
    return {
        classlevel: 'Lớp 4',
        subject: 'Toán',
        semester: SEMESTER,
        topic: TOPIC,
        lesson: 'g4-math-hk2-b58',
        type: 'Kéo thả',
        templateId: 'g4-m-fraction-compare',
        q: prompt,
        options: [],
        ans: normalized.map(row => row.answer).join(', '),
        comparisonRows: normalized,
        partAnswerCounts: [1, 1, 1, 1],
        explanation: 'Quy đồng mẫu số (hoặc so sánh tử số khi cùng mẫu số, so sánh tử số với mẫu số khi so với 1) để chọn dấu >, <, =.',
        templateVariables: { question: prompt, exercises, selectedCompareKind: compareKind }
    };
}

// Bài 59. Luyện tập chung (Đúng/Sai về phân số)
function generateFractionTrueFalse(config = {}, random = Math.random) {
    let p = randomInt(2, 7, random);
    let q = randomInt(p + 1, 11, random);
    while (gcd(p, q) !== 1) {
        p = randomInt(2, 7, random);
        q = randomInt(p + 1, 11, random);
    }
    const k = randomInt(2, 5, random);
    const den = randomInt(5, 12, random);
    const n1 = randomInt(2, den - 1, random);
    const s1True = randomInt(0, 1, random) === 0;
    const s2True = randomInt(0, 1, random) === 0;
    const baseDen = randomInt(3, 9, random);
    const statementsRaw = [
        {
            kind: 'fraction-tf',
            text: s1True
                ? `Rút gọn phân số ${fracStr(p * k, q * k)} ta được phân số tối giản ${fracStr(p, q)}.`
                : `Phân số ${fracStr(p * k, q * k)} đã là phân số tối giản.`,
            answer: s1True ? 'Đúng' : 'Sai'
        },
        {
            kind: 'fraction-tf',
            text: s2True
                ? `Phân số ${fracStr(n1, den)} bé hơn 1 vì tử số bé hơn mẫu số.`
                : `Phân số ${fracStr(n1, den)} lớn hơn 1 vì tử số nhỏ hơn mẫu số.`,
            answer: s2True ? 'Đúng' : 'Sai'
        },
        {
            kind: 'fraction-tf',
            text: `Hai phân số ${fracStr(1, baseDen)} và ${fracStr(k, baseDen * k)} bằng nhau.`,
            answer: 'Đúng'
        },
        {
            kind: 'fraction-tf',
            text: `Trong hai phân số cùng mẫu số ${fracStr(n1 - 1, den)} và ${fracStr(n1, den)}, phân số ${fracStr(n1 - 1, den)} lớn hơn.`,
            answer: 'Sai'
        }
    ];
    const statements = shuffle(statementsRaw, random).map((item, idx) => ({
        label: TF_LABELS[idx],
        text: item.text,
        answer: item.answer,
        kind: 'fraction-tf'
    }));
    const prompt = 'Xét tính Đúng/Sai của các nhận định về phân số sau:';
    return {
        classlevel: 'Lớp 4',
        subject: 'Toán',
        semester: SEMESTER,
        topic: TOPIC,
        lesson: 'g4-math-hk2-b59',
        type: 'Đúng/Sai',
        templateId: 'g4-m-fraction-true-false',
        q: prompt,
        options: [],
        ans: statements.map(s => s.answer).join(', '),
        statements,
        partAnswerCounts: [1, 1, 1, 1],
        explanation: 'Kiểm tra theo tính chất cơ bản của phân số, quy tắc rút gọn và quy tắc so sánh phân số.',
        templateVariables: { question: prompt }
    };
}

// Bài 59. Luyện tập chung (Ôn tập Chủ đề 10: Bài 53 - Bài 58)
const TOPIC10_SKILLS = ['b53', 'b54', 'b55', 'b56', 'b57', 'b58'];
const TOPIC10_LESSONS = {
    b53: 'g4-math-hk2-b53',
    b54: 'g4-math-hk2-b54',
    b55: 'g4-math-hk2-b55',
    b56: 'g4-math-hk2-b56',
    b57: 'g4-math-hk2-b57',
    b58: 'g4-math-hk2-b58'
};

function buildTopic10ReviewPart(skill, random) {
    if (skill === 'b53') {
        const den = randomInt(4, 11, random);
        const num = randomInt(1, den - 1, random);
        return {
            skill,
            lesson: TOPIC10_LESSONS.b53,
            family: 'fraction-concept',
            prompt: `Phân số chỉ ${num} phần đã tô màu trong ${den} phần bằng nhau là:`,
            options: fractionOptions(num, den, random, [fracStr(den, num), fracStr(den - num, den)]),
            answer: fracStr(num, den)
        };
    }
    if (skill === 'b54') {
        let a = randomInt(2, 11, random);
        let b = randomInt(3, 13, random);
        while (a === b || gcd(a, b) !== 1) {
            a = randomInt(2, 11, random);
            b = randomInt(3, 13, random);
        }
        return {
            skill,
            lesson: TOPIC10_LESSONS.b54,
            family: 'fraction-division',
            prompt: `Thương của phép chia ${a} : ${b} được viết dưới dạng phân số là:`,
            options: fractionOptions(a, b, random, [fracStr(b, a), fracStr(a, a + b)]),
            answer: fracStr(a, b)
        };
    }
    if (skill === 'b55') {
        const a = randomInt(2, 7, random);
        const b = randomInt(a + 1, 11, random);
        const k = randomInt(2, 6, random);
        return {
            skill,
            lesson: TOPIC10_LESSONS.b55,
            family: 'basic-property',
            prompt: `Số thích hợp điền vào ô trống ${fracStr(a, b)} = ?/${b * k} là:`,
            options: numericOptions(a * k, 1, 90, random, [1, a, k, b]),
            answer: formatNumber(a * k)
        };
    }
    if (skill === 'b56') {
        let p = randomInt(1, 7, random);
        let q = randomInt(2, 9, random);
        while (gcd(p, q) !== 1 || p === q) q = randomInt(2, 11, random);
        const k = randomInt(3, 7, random);
        return {
            skill,
            lesson: TOPIC10_LESSONS.b56,
            family: 'simplify',
            prompt: `Rút gọn phân số ${fracStr(p * k, q * k)} được phân số tối giản là:`,
            options: fractionOptions(p, q, random),
            answer: fracStr(p, q)
        };
    }
    if (skill === 'b57') {
        const m = randomInt(2, 7, random);
        const k = randomInt(2, 5, random);
        const M = m * k;
        return {
            skill,
            lesson: TOPIC10_LESSONS.b57,
            family: 'common-denominator',
            prompt: `Mẫu số chung nhỏ nhất của hai phân số ${fracStr(1, m)} và ${fracStr(1, M)} là:`,
            options: numericOptions(M, 2, 90, random, [m, M, m * M > M ? m * M - M : k, 2]),
            answer: formatNumber(M)
        };
    }
    const m = randomInt(2, 6, random);
    const k = randomInt(2, 4, random);
    const M = m * k;
    const a = randomInt(1, m - 1, random);
    const c = a * k + 1;
    return {
        skill: 'b58',
        lesson: TOPIC10_LESSONS.b58,
        family: 'compare-fractions',
        prompt: `Trong hai phân số ${fracStr(a, m)} và ${fracStr(c, M)}, phân số nào lớn hơn?`,
        options: shuffle([fracStr(c, M), fracStr(a, m), 'Hai phân số bằng nhau', fracStr(a, M)], random),
        answer: fracStr(c, M)
    };
}

function generateTopic10Review(config = {}, random = Math.random) {
    const review = configuredReviewSequence(
        config,
        'skills',
        TOPIC10_SKILLS,
        TOPIC10_SKILLS,
        random,
        'Bộ ôn tập Bài 59 cần ít nhất một kỹ năng hợp lệ từ Bài 53 đến Bài 58.'
    );
    const subquestions = [];
    const seen = new Set();
    for (let i = 0; i < 4; i += 1) {
        const skill = review.sequence[i];
        let part = buildTopic10ReviewPart(skill, random);
        for (let retry = 0; retry < 50 && seen.has(part.prompt); retry += 1) {
            part = buildTopic10ReviewPart(skill, random);
        }
        seen.add(part.prompt);
        subquestions.push(part);
    }
    return hk2McqQuestion(
        'fraction.hk2_review_b53_b58',
        'g4-math-hk2-b59',
        'Luyện tập chung về phân số:',
        subquestions,
        'Ôn tập khái niệm phân số, phân số và phép chia số tự nhiên, tính chất cơ bản, rút gọn, quy đồng và so sánh phân số.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

return {
    'g4-m-fraction-concept': generateFractionConcept,
    'g4-m-fraction-division-relation': generateFractionDivisionRelation,
    'g4-m-fraction-basic-property': generateFractionBasicProperty,
    'g4-m-fraction-simplify': generateFractionSimplifyFill,
    'g4-m-fraction-simplify-mcq': generateFractionSimplifyMcq,
    'g4-m-fraction-common-denominator': generateFractionCommonDenominatorMcq,
    'g4-m-fraction-common-denominator-fill': generateFractionCommonDenominatorFill,
    'g4-m-fraction-compare': generateFractionCompare,
    'g4-m-fraction-true-false': generateFractionTrueFalse,
    'fraction.hk2_review_b53_b58': generateTopic10Review
};
}));
