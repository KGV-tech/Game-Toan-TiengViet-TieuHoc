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

const TOPIC = '8. Phép nhân và phép chia';
const SEMESTER = 'Học kỳ 2';
const LABELS = ['a', 'b', 'c', 'd'];

function choose(items, random) {
    return items[randomInt(0, items.length - 1, random)];
}

function uniqueParts(count, builder, keyOf) {
    const results = [];
    const seen = new Set();
    for (let attempt = 0; attempt < 600 && results.length < count; attempt += 1) {
        const candidate = builder(results.length);
        const key = keyOf(candidate);
        if (!seen.has(key)) {
            seen.add(key);
            results.push(candidate);
        }
    }
    if (results.length < count) {
        throw new Error('Không thể sinh đủ 4 ý khác nhau cho cấu hình câu hỏi Chủ đề 8.');
    }
    return results;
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

// Bài 38. Nhân với số có một chữ số
function generateMulSingleDigit(config = {}, random = Math.random) {
    const digitCount = chooseConfiguredValue(
        config,
        'multiplicandDigits',
        [4, 5],
        [3, 4, 5, 6],
        random,
        'Số chữ số của thừa số thứ nhất không hợp lệ.'
    );
    const minimum = 10 ** (digitCount - 1) + 12;
    const maximum = 10 ** digitCount - 11;
    const rows = uniqueParts(4, () => {
        const first = randomInt(minimum, maximum, random);
        const second = randomInt(2, 9, random);
        const product = first * second;
        return {
            kind: 'mul-single-digit',
            operation: '*',
            digitCount,
            values: [first, second, product],
            answer: product,
            display: `${formatNumber(first)} × ${second} = ___`
        };
    }, item => `${item.values[0]}x${item.values[1]}`);
    return hk2FillQuestion(
        'g4-m-mul-single-digit',
        'g4-math-hk2-b38',
        'Đặt tính rồi tính (điền kết quả vào chỗ trống):',
        rows,
        'Nhân lần lượt từ phải sang trái của thừa số nhiều chữ số với số có một chữ số, nhớ sang hàng liền trước nếu tích lớn hơn hoặc bằng 10.',
        { selectedDigitCount: digitCount }
    );
}

// Bài 39. Chia cho số có một chữ số (chia hết)
function generateDivSingleDigit(config = {}, random = Math.random) {
    const quotientDigits = chooseConfiguredValue(
        config,
        'quotientDigits',
        [3, 4],
        [3, 4, 5],
        random,
        'Số chữ số của thương không hợp lệ.'
    );
    const qMin = 10 ** (quotientDigits - 1) + 15;
    const qMax = Math.min(12000, 10 ** quotientDigits - 5);
    const rows = uniqueParts(4, () => {
        const divisor = randomInt(2, 9, random);
        const quotient = randomInt(qMin, qMax, random);
        const dividend = quotient * divisor;
        return {
            kind: 'div-single-digit',
            operation: '/',
            quotientDigits,
            values: [dividend, divisor, quotient],
            answer: quotient,
            display: `${formatNumber(dividend)} : ${divisor} = ___`
        };
    }, item => `${item.values[0]}:${item.values[1]}`);
    return hk2FillQuestion(
        'g4-m-div-single-digit',
        'g4-math-hk2-b39',
        'Tính thương của các phép chia sau:',
        rows,
        'Thực hiện chia lần lượt từ trái sang phải cho số có một chữ số.',
        { selectedQuotientDigits: quotientDigits }
    );
}

// Bài 39. Chia cho số có một chữ số (phép chia có dư - Trắc nghiệm)
function generateDivSingleDigitRemainder(config = {}, random = Math.random) {
    const askKind = chooseConfiguredValue(
        config,
        'askKinds',
        ['quotient_remainder', 'remainder_only'],
        ['quotient_remainder', 'remainder_only'],
        random,
        'Dạng câu hỏi phép chia có dư không hợp lệ.'
    );
    const parts = uniqueParts(4, () => {
        const divisor = randomInt(3, 9, random);
        const quotient = randomInt(125, 2450, random);
        const remainder = randomInt(1, divisor - 1, random);
        const dividend = divisor * quotient + remainder;
        if (askKind === 'remainder_only') {
            const answer = String(remainder);
            const candidates = new Set([remainder]);
            for (let d = 0; d <= divisor && candidates.size < 4; d += 1) {
                const cand = (remainder + d) % (divisor + 1);
                candidates.add(cand);
            }
            const options = shuffle([...candidates].slice(0, 4).map(String), random);
            return {
                askKind,
                dividend,
                divisor,
                quotient,
                remainder,
                prompt: `Số dư của phép chia ${formatNumber(dividend)} : ${divisor} là bao nhiêu?`,
                options,
                answer
            };
        }
        const pairLabel = (q, r) => `Thương ${formatNumber(q)} (dư ${r})`;
        const answer = pairLabel(quotient, remainder);
        const altR1 = remainder === 1 ? Math.min(divisor - 1, 2) : remainder - 1;
        const distractors = [
            pairLabel(quotient, altR1 === remainder ? 0 : altR1),
            pairLabel(quotient + 1, remainder),
            pairLabel(quotient - 1, divisor - remainder === remainder ? 0 : divisor - remainder)
        ];
        const uniqueOpts = [...new Set([answer, ...distractors])];
        while (uniqueOpts.length < 4) {
            uniqueOpts.push(pairLabel(quotient + uniqueOpts.length, remainder));
        }
        return {
            askKind,
            dividend,
            divisor,
            quotient,
            remainder,
            prompt: `Kết quả của phép chia ${formatNumber(dividend)} : ${divisor} là:`,
            options: shuffle(uniqueOpts.slice(0, 4), random),
            answer
        };
    }, item => `${item.dividend}:${item.divisor}`);

    return hk2McqQuestion(
        'g4-m-div-single-digit-remainder',
        'g4-math-hk2-b39',
        'Chọn kết quả đúng cho mỗi phép chia có dư sau:',
        parts,
        'Trong phép chia có dư, số dư luôn nhỏ hơn số chia và Số bị chia = Thương × Số chia + Số dư.',
        { selectedAskKind: askKind }
    );
}

// Bài 40. Tính chất giao hoán và kết hợp của phép nhân
function generateMulProperties(config = {}, random = Math.random) {
    const property = chooseConfiguredValue(
        config,
        'properties',
        ['commutative', 'associative', 'convenient'],
        ['commutative', 'associative', 'convenient'],
        random,
        'Tính chất phép nhân không hợp lệ.'
    );
    const convenientPairs = [
        [2, 5],
        [4, 25],
        [8, 125],
        [5, 20],
        [2, 50],
        [4, 50]
    ];
    const rows = uniqueParts(4, () => {
        if (property === 'commutative') {
            const a = randomInt(14, 480, random);
            const b = randomInt(3, 9, random);
            const hideFirst = randomInt(0, 1, random) === 0;
            return {
                property,
                answer: hideFirst ? a : b,
                display: hideFirst
                    ? `${formatNumber(a)} × ${b} = ${b} × ___`
                    : `${formatNumber(a)} × ${b} = ___ × ${formatNumber(a)}`
            };
        }
        if (property === 'associative') {
            const a = randomInt(12, 85, random);
            const b = randomInt(2, 9, random);
            const c = randomInt(3, 9, random);
            return {
                property,
                answer: b,
                display: `(${formatNumber(a)} × ${b}) × ${c} = ${formatNumber(a)} × (___ × ${c})`
            };
        }
        const [p, q] = choose(convenientPairs, random);
        const mid = randomInt(12, 96, random);
        const orderType = randomInt(0, 1, random);
        const product = p * q * mid;
        return {
            property,
            answer: product,
            display: orderType === 0
                ? `${p} × ${formatNumber(mid)} × ${q} = ___`
                : `${formatNumber(mid)} × ${p} × ${q} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-mul-properties',
        'g4-math-hk2-b40',
        property === 'convenient'
            ? 'Tính bằng cách thuận tiện nhất (điền kết quả):'
            : 'Vận dụng tính chất giao hoán, kết hợp của phép nhân để điền số thích hợp:',
        rows,
        'Khi đổi chỗ các thừa số hoặc nhóm các thừa số có tích tròn chục, tròn trăm, tròn nghìn thì tích không thay đổi.',
        { selectedProperty: property }
    );
}

// Bài 41. Nhân, chia với 10, 100, 1 000,...
function generateMulDivPowersOfTen(config = {}, random = Math.random) {
    const operation = chooseConfiguredValue(
        config,
        'operations',
        ['*', '/'],
        ['*', '/'],
        random,
        'Phép tính với 10, 100, 1 000 phải là * hoặc /.'
    );
    const powers = [10, 100, 1000];
    const rows = uniqueParts(4, () => {
        const power = choose(powers, random);
        const base = randomInt(15, 9850, random);
        if (operation === '*') {
            const product = base * power;
            return {
                operation,
                power,
                answer: product,
                display: `${formatNumber(base)} × ${formatNumber(power)} = ___`
            };
        }
        const dividend = base * power;
        return {
            operation,
            power,
            answer: base,
            display: `${formatNumber(dividend)} : ${formatNumber(power)} = ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-mul-div-powers-of-ten',
        'g4-math-hk2-b41',
        'Tính nhẩm rồi điền số thích hợp vào chỗ trống:',
        rows,
        operation === '*'
            ? 'Khi nhân một số tự nhiên với 10, 100, 1 000,... ta viết thêm một, hai, ba,... chữ số 0 vào bên phải số đó.'
            : 'Khi chia số tròn chục, tròn trăm, tròn nghìn,... cho 10, 100, 1 000,... ta bỏ bớt đi một, hai, ba,... chữ số 0 ở bên phải số đó.',
        { selectedOperation: operation }
    );
}

// Bài 42. Tính chất phân phối của phép nhân đối với phép cộng
function generateDistributiveProperty(config = {}, random = Math.random) {
    const mode = chooseConfiguredValue(
        config,
        'modes',
        ['sum_convenient', 'diff_convenient', 'missing_term'],
        ['sum_convenient', 'diff_convenient', 'missing_term'],
        random,
        'Dạng bài tính chất phân phối không hợp lệ.'
    );
    const rows = uniqueParts(4, () => {
        const factor = randomInt(14, 245, random);
        if (mode === 'sum_convenient') {
            const total = choose([10, 100, 1000], random);
            const firstPart = total === 10
                ? randomInt(2, 8, random)
                : total === 100
                    ? randomInt(12, 88, random)
                    : randomInt(125, 875, random);
            const secondPart = total - firstPart;
            return {
                mode,
                answer: factor * total,
                display: `${formatNumber(factor)} × ${formatNumber(firstPart)} + ${formatNumber(factor)} × ${formatNumber(secondPart)} = ___`
            };
        }
        if (mode === 'diff_convenient') {
            const diff = choose([10, 100], random);
            const secondPart = diff === 10 ? randomInt(3, 19, random) : randomInt(12, 85, random);
            const firstPart = secondPart + diff;
            return {
                mode,
                answer: factor * diff,
                display: `${formatNumber(factor)} × ${formatNumber(firstPart)} − ${formatNumber(factor)} × ${formatNumber(secondPart)} = ___`
            };
        }
        const b = randomInt(12, 65, random);
        const c = randomInt(11, 58, random);
        return {
            mode,
            answer: c,
            display: `${formatNumber(factor)} × (${b} + ${c}) = ${formatNumber(factor)} × ${b} + ${formatNumber(factor)} × ___`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-distributive-property',
        'g4-math-hk2-b42',
        mode === 'missing_term'
            ? 'Điền số thích hợp vào chỗ trống theo tính chất phân phối:'
            : 'Tính bằng cách thuận tiện (áp dụng tính chất phân phối):',
        rows,
        'Áp dụng công thức a × b + a × c = a × (b + c) và a × b − a × c = a × (b − c).',
        { selectedMode: mode }
    );
}

// Bài 43. Nhân với số có hai chữ số
function generateMulTwoDigit(config = {}, random = Math.random) {
    const firstDigits = chooseConfiguredValue(
        config,
        'firstFactorDigits',
        [3, 4],
        [2, 3, 4],
        random,
        'Số chữ số của thừa số thứ nhất không hợp lệ.'
    );
    const minFirst = 10 ** (firstDigits - 1) + 5;
    const maxFirst = 10 ** firstDigits - 5;
    const rows = uniqueParts(4, () => {
        const first = randomInt(minFirst, maxFirst, random);
        let second = randomInt(12, 96, random);
        if (second % 10 === 0) second += 3;
        const product = first * second;
        return {
            kind: 'mul-two-digit',
            operation: '*',
            firstDigits,
            values: [first, second, product],
            answer: product,
            display: `${formatNumber(first)} × ${second} = ___`
        };
    }, item => `${item.values[0]}x${item.values[1]}`);

    return hk2FillQuestion(
        'g4-m-mul-two-digit',
        'g4-math-hk2-b43',
        'Đặt tính rồi tính tích với số có hai chữ số:',
        rows,
        'Tính tích riêng thứ nhất và tích riêng thứ hai (tích riêng thứ hai viết lùi sang bên trái một cột so với tích riêng thứ nhất), rồi cộng hai tích riêng.',
        { selectedFirstDigits: firstDigits }
    );
}

// Bài 44. Chia cho số có hai chữ số (chia hết)
function generateDivTwoDigit(config = {}, random = Math.random) {
    const quotientDigits = chooseConfiguredValue(
        config,
        'quotientDigits',
        [2, 3],
        [2, 3],
        random,
        'Số chữ số của thương không hợp lệ.'
    );
    const qMin = quotientDigits === 2 ? 14 : 105;
    const qMax = quotientDigits === 2 ? 96 : 420;
    const rows = uniqueParts(4, () => {
        let divisor = randomInt(12, 78, random);
        if (divisor % 10 === 0) divisor += 4;
        const quotient = randomInt(qMin, qMax, random);
        const dividend = divisor * quotient;
        return {
            kind: 'div-two-digit',
            operation: '/',
            quotientDigits,
            values: [dividend, divisor, quotient],
            answer: quotient,
            display: `${formatNumber(dividend)} : ${divisor} = ___`
        };
    }, item => `${item.values[0]}:${item.values[1]}`);

    return hk2FillQuestion(
        'g4-m-div-two-digit',
        'g4-math-hk2-b44',
        'Đặt tính rồi tính thương của các phép chia cho số có hai chữ số:',
        rows,
        'Ước lượng thương ở mỗi lượt chia từ trái sang phải, nhân ngược lại với số chia và trừ để kiểm tra phần dư nhỏ hơn số chia.',
        { selectedQuotientDigits: quotientDigits }
    );
}

// Bài 44. Chia cho số có hai chữ số (có dư - Trắc nghiệm)
function generateDivTwoDigitRemainder(config = {}, random = Math.random) {
    const parts = uniqueParts(4, () => {
        let divisor = randomInt(14, 64, random);
        if (divisor % 10 === 0) divisor += 3;
        const quotient = randomInt(15, 135, random);
        const remainder = randomInt(2, divisor - 1, random);
        const dividend = divisor * quotient + remainder;
        const labelPair = (q, r) => `Thương ${formatNumber(q)} (dư ${r})`;
        const answer = labelPair(quotient, remainder);
        const distractors = [
            labelPair(quotient - 1, remainder + 1 < divisor ? remainder + 1 : 1),
            labelPair(quotient + 1, remainder),
            labelPair(quotient, remainder > 2 ? remainder - 2 : remainder + 1)
        ];
        const opts = [...new Set([answer, ...distractors])];
        while (opts.length < 4) opts.push(labelPair(quotient + opts.length, 1));
        return {
            kind: 'div-two-digit-remainder',
            dividend,
            divisor,
            quotient,
            remainder,
            prompt: `Thực hiện phép chia ${formatNumber(dividend)} : ${divisor} được kết quả nào?`,
            options: shuffle(opts.slice(0, 4), random),
            answer
        };
    }, item => `${item.dividend}:${item.divisor}`);

    return hk2McqQuestion(
        'g4-m-div-two-digit-remainder',
        'g4-math-hk2-b44',
        'Chọn thương và số dư đúng cho mỗi phép chia sau:',
        parts,
        'Kiểm tra lại bằng hệ thức: Số bị chia = Thương × Số chia + Số dư (với Số dư < Số chia).'
    );
}

// Bài 45. Thực hành và trải nghiệm ước lượng trong tính toán
function generateEstimationPractice(config = {}, random = Math.random) {
    const operation = chooseConfiguredValue(
        config,
        'operations',
        ['*', '/'],
        ['*', '/'],
        random,
        'Phép tính ước lượng phải là * hoặc /.'
    );
    const roundToTen = n => Math.round(n / 10) * 10;
    const roundToHundred = n => Math.round(n / 100) * 100;
    const parts = uniqueParts(4, () => {
        if (operation === '*') {
            let a = randomInt(21, 89, random);
            let b = randomInt(21, 89, random);
            if (a % 10 === 0 || a % 10 === 5) a += 2;
            if (b % 10 === 0 || b % 10 === 5) b -= 2;
            const ra = roundToTen(a);
            const rb = roundToTen(b);
            const estimated = ra * rb;
            const options = numericOptions(estimated, 200, 9900, random, [100, 200, 300, 400, 500, 600, 800, 1000]);
            return {
                operation,
                prompt: `Làm tròn mỗi thừa số đến hàng chục thì tích ${a} × ${b} có kết quả ước lượng là bao nhiêu?`,
                options,
                answer: formatNumber(estimated)
            };
        }
        const divisorTen = randomInt(2, 8, random) * 10;
        const quotientTen = randomInt(2, 9, random) * 10;
        const exactRoundedDividend = divisorTen * quotientTen;
        const deltaDiv = choose([-3, -2, -1, 1, 2, 3], random);
        const deltaSor = choose([-2, -1, 1, 2], random);
        const dividend = exactRoundedDividend + deltaDiv * 10 + randomInt(1, 4, random);
        const divisor = divisorTen + deltaSor;
        if (roundToHundred(dividend) !== exactRoundedDividend || roundToTen(divisor) !== divisorTen) {
            const fixedDividend = exactRoundedDividend + 18;
            const fixedDivisor = divisorTen - 2;
            const options = numericOptions(quotientTen, 10, 150, random, [5, 10, 15, 20, 30, 40]);
            return {
                operation,
                prompt: `Làm tròn số bị chia ${formatNumber(fixedDividend)} đến hàng trăm và số chia ${fixedDivisor} đến hàng chục, thương ước lượng của ${formatNumber(fixedDividend)} : ${fixedDivisor} là:`,
                options,
                answer: formatNumber(quotientTen)
            };
        }
        const options = numericOptions(quotientTen, 10, 150, random, [5, 10, 15, 20, 30, 40]);
        return {
            operation,
            prompt: `Làm tròn số bị chia ${formatNumber(dividend)} đến hàng trăm và số chia ${divisor} đến hàng chục, thương ước lượng của ${formatNumber(dividend)} : ${divisor} là:`,
            options,
            answer: formatNumber(quotientTen)
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-estimation-practice',
        'g4-math-hk2-b45',
        'Thực hành làm tròn số để ước lượng kết quả phép tính:',
        parts,
        'Làm tròn các số đến hàng chục hoặc hàng trăm theo yêu cầu rồi thực hiện tính nhẩm với các số tròn chục, tròn trăm.',
        { selectedOperation: operation }
    );
}

// Bài 46. Tìm số trung bình cộng (Điền khuyết)
function generateAverageValue(config = {}, random = Math.random) {
    const termCount = chooseConfiguredValue(
        config,
        'termCounts',
        [3, 4],
        [3, 4],
        random,
        'Số các số hạng để tính trung bình cộng phải là 3 hoặc 4.'
    );
    const rows = uniqueParts(4, () => {
        const avg = randomInt(25, 360, random);
        let terms;
        if (termCount === 3) {
            const d1 = randomInt(4, 18, random);
            const d2 = randomInt(2, 14, random);
            terms = shuffle([avg - d1, avg + d2, avg + d1 - d2], random);
            if (new Set(terms).size < 3 || terms.some(v => v <= 0)) {
                terms = [avg - 6, avg, avg + 6];
            }
        } else {
            const d1 = randomInt(3, 15, random);
            const d2 = randomInt(16, 28, random);
            terms = shuffle([avg - d2, avg - d1, avg + d1, avg + d2], random);
        }
        return {
            kind: 'average-direct',
            termCount,
            terms,
            answer: avg,
            display: `Số trung bình cộng của ${terms.map(formatNumber).join('; ')} là ___`
        };
    }, item => item.terms.slice().sort((a, b) => a - b).join(','));

    return hk2FillQuestion(
        'g4-m-average-value',
        'g4-math-hk2-b46',
        'Tìm số trung bình cộng của các số sau:',
        rows,
        'Muốn tìm số trung bình cộng của nhiều số, ta tính tổng của các số đó rồi chia tổng đó cho số các số hạng.',
        { selectedTermCount: termCount }
    );
}

// Bài 46. Bài toán thực tế về số trung bình cộng (Trắc nghiệm)
function generateAverageWordProblem(config = {}, random = Math.random) {
    const contexts = [
        {
            id: 'books',
            build: () => {
                const avg = randomInt(32, 95, random);
                const d = randomInt(4, 12, random);
                const [a, b, c] = [avg - d, avg, avg + d];
                return {
                    prompt: `Ba tổ quyên góp được lần lượt ${a} quyển, ${b} quyển và ${c} quyển truyện cho thư viện. Trung bình mỗi tổ quyên góp được bao nhiêu quyển truyện?`,
                    val: avg,
                    unit: 'quyển'
                };
            }
        },
        {
            id: 'rice',
            build: () => {
                const avg = randomInt(45, 160, random);
                const [a, b, c, d] = [avg - 12, avg - 4, avg + 6, avg + 10];
                return {
                    prompt: `Bốn bao gạo cân nặng lần lượt là ${formatNumber(a)} kg, ${formatNumber(b)} kg, ${formatNumber(c)} kg và ${formatNumber(d)} kg. Trung bình mỗi bao cân nặng bao nhiêu ki-lô-gam?`,
                    val: avg,
                    unit: 'kg'
                };
            }
        },
        {
            id: 'trees',
            build: () => {
                const avg = randomInt(110, 280, random);
                const count = randomInt(3, 5, random);
                const total = avg * count;
                return {
                    prompt: `Có ${count} đội tình nguyện trồng cây, trung bình mỗi đội trồng được ${formatNumber(avg)} cây. Hỏi cả ${count} đội trồng được tất cả bao nhiêu cây?`,
                    val: total,
                    unit: 'cây'
                };
            }
        },
        {
            id: 'distance',
            build: () => {
                const avg = randomInt(38, 54, random);
                const first = avg - 3;
                const second = avg + 3;
                return {
                    prompt: `Một ô tô giờ thứ nhất đi được ${first} km, giờ thứ hai đi được ${second} km. Trung bình mỗi giờ ô tô đi được bao nhiêu ki-lô-mét?`,
                    val: avg,
                    unit: 'km'
                };
            }
        }
    ];

    const parts = uniqueParts(4, index => {
        const ctx = contexts[index % contexts.length].build();
        const rawOpts = numericOptions(ctx.val, Math.max(10, ctx.val - 60), ctx.val + 120, random, [2, 3, 5, 10, 15, 20]);
        return {
            contextId: contexts[index % contexts.length].id,
            prompt: ctx.prompt,
            options: rawOpts.map(opt => `${opt} ${ctx.unit}`),
            answer: `${formatNumber(ctx.val)} ${ctx.unit}`
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-average-word-problem',
        'g4-math-hk2-b46',
        'Giải các bài toán về số trung bình cộng sau:',
        parts,
        'Tính tổng các số liệu rồi chia cho số các số hạng; hoặc lấy số trung bình cộng nhân với số các số hạng để tìm tổng.'
    );
}

// Bài 47. Bài toán liên quan đến rút về đơn vị (Điền khuyết)
function generateUnitRateProblems(config = {}, random = Math.random) {
    const rateKind = chooseConfiguredValue(
        config,
        'rateKinds',
        ['multiply', 'divide'],
        ['multiply', 'divide'],
        random,
        'Dạng bài rút về đơn vị phải là multiply hoặc divide.'
    );
    const items = [
        { container: 'hộp', unit: 'chiếc bút', minUnit: 6, maxUnit: 24 },
        { container: 'thùng', unit: 'hộp sữa', minUnit: 12, maxUnit: 48 },
        { container: 'bao', unit: 'kg gạo', minUnit: 15, maxUnit: 50 },
        { container: 'khay', unit: 'quả trứng', minUnit: 10, maxUnit: 30 },
        { container: 'túi', unit: 'viên bi', minUnit: 8, maxUnit: 25 },
        { container: 'xe', unit: 'bao xi măng', minUnit: 20, maxUnit: 65 }
    ];
    const rows = uniqueParts(4, index => {
        const spec = items[index % items.length];
        const perUnit = randomInt(spec.minUnit, spec.maxUnit, random);
        const givenCount = randomInt(3, 8, random);
        let askCount = randomInt(4, 12, random);
        if (askCount === givenCount) askCount += 1;
        const givenTotal = givenCount * perUnit;
        const askTotal = askCount * perUnit;
        if (rateKind === 'multiply') {
            return {
                rateKind,
                perUnit,
                answer: askTotal,
                display: `Có ${formatNumber(givenTotal)} ${spec.unit} xếp đều vào ${givenCount} ${spec.container}. Hỏi ${askCount} ${spec.container} như thế có ___ ${spec.unit}?`
            };
        }
        return {
            rateKind,
            perUnit,
            answer: askCount,
            display: `Có ${formatNumber(givenTotal)} ${spec.unit} xếp đều vào ${givenCount} ${spec.container}. Hỏi ${formatNumber(askTotal)} ${spec.unit} thì xếp được vào ___ ${spec.container} như thế?`
        };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-unit-rate-problems',
        'g4-math-hk2-b47',
        'Giải các bài toán liên quan đến rút về đơn vị (điền số thích hợp):',
        rows,
        rateKind === 'multiply'
            ? 'Bước 1: Tìm giá trị của 1 phần (phép chia). Bước 2: Tìm giá trị của nhiều phần bằng nhau (phép nhân).'
            : 'Bước 1: Tìm giá trị của 1 phần (phép chia). Bước 2: Lấy tổng mới chia cho giá trị 1 phần để tìm số phần.',
        { selectedRateKind: rateKind }
    );
}

// Bài 47. Bài toán rút về đơn vị (Trắc nghiệm)
function generateUnitRateMcq(config = {}, random = Math.random) {
    const rateKind = chooseConfiguredValue(
        config,
        'rateKinds',
        ['multiply', 'divide'],
        ['multiply', 'divide'],
        random,
        'Dạng bài rút về đơn vị phải là multiply hoặc divide.'
    );
    const scenarios = [
        { item: 'quyển vở', money: true, unitPriceMin: 6, unitPriceMax: 15 },
        { item: 'cây giống', container: 'luống', minU: 14, maxU: 35 },
        { item: 'lít mật ong', container: 'can', minU: 5, maxU: 18 },
        { item: 'm vải', garment: 'bộ đồng phục', minU: 2, maxU: 4 }
    ];
    const parts = uniqueParts(4, index => {
        const sc = scenarios[index % scenarios.length];
        const m = randomInt(3, 7, random);
        let n = randomInt(5, 11, random);
        if (n === m) n += 1;
        if (sc.money) {
            const priceThousand = randomInt(sc.unitPriceMin, sc.unitPriceMax, random) * 1000;
            const totalM = m * priceThousand;
            const totalN = n * priceThousand;
            if (rateKind === 'multiply') {
                const opts = numericOptions(totalN, 10000, 300000, random, [priceThousand, 2000, 5000, 10000]).map(v => `${v} đồng`);
                return {
                    rateKind,
                    prompt: `Mua ${m} ${sc.item} hết ${formatNumber(totalM)} đồng. Hỏi mua ${n} ${sc.item} như thế hết bao nhiêu tiền?`,
                    options: opts,
                    answer: `${formatNumber(totalN)} đồng`
                };
            }
            const opts = numericOptions(n, 2, 25, random, [1, 2, 3, 4]).map(v => `${v} ${sc.item}`);
            return {
                rateKind,
                prompt: `Mua ${m} ${sc.item} hết ${formatNumber(totalM)} đồng. Hỏi có ${formatNumber(totalN)} đồng thì mua được bao nhiêu ${sc.item} như thế?`,
                options: opts,
                answer: `${formatNumber(n)} ${sc.item}`
            };
        }
        const unitLabel = sc.container || sc.garment;
        const perUnit = randomInt(sc.minU, sc.maxU, random);
        const totalM = m * perUnit;
        const totalN = n * perUnit;
        if (rateKind === 'multiply') {
            const opts = numericOptions(totalN, 6, 500, random, [perUnit, 2, 4, 6, 10]).map(v => `${v} ${sc.item}`);
            return {
                rateKind,
                prompt: `Có ${formatNumber(totalM)} ${sc.item} chia đều cho ${m} ${unitLabel}. Hỏi ${n} ${unitLabel} như thế có bao nhiêu ${sc.item}?`,
                options: opts,
                answer: `${formatNumber(totalN)} ${sc.item}`
            };
        }
        const opts = numericOptions(n, 2, 30, random, [1, 2, 3, 4]).map(v => `${v} ${unitLabel}`);
        return {
            rateKind,
            prompt: `Cần ${formatNumber(totalM)} ${sc.item} cho ${m} ${unitLabel} như nhau. Hỏi có ${formatNumber(totalN)} ${sc.item} thì đủ cho bao nhiêu ${unitLabel}?`,
            options: opts,
            answer: `${formatNumber(n)} ${unitLabel}`
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-unit-rate-mcq',
        'g4-math-hk2-b47',
        'Chọn đáp án đúng cho mỗi bài toán rút về đơn vị:',
        parts,
        'Tìm giá trị của 1 đơn vị trước, sau đó nhân (hoặc chia) để tìm đại lượng bài toán yêu cầu.',
        { selectedRateKind: rateKind }
    );
}

// Bài 48. Luyện tập chung (Ôn tập Chủ đề 8: Bài 38 - Bài 47)
const TOPIC8_REVIEW_SKILLS = ['b38', 'b39', 'b40', 'b41', 'b42', 'b43', 'b44', 'b45', 'b46', 'b47'];
const TOPIC8_LESSONS = {
    b38: 'g4-math-hk2-b38',
    b39: 'g4-math-hk2-b39',
    b40: 'g4-math-hk2-b40',
    b41: 'g4-math-hk2-b41',
    b42: 'g4-math-hk2-b42',
    b43: 'g4-math-hk2-b43',
    b44: 'g4-math-hk2-b44',
    b45: 'g4-math-hk2-b45',
    b46: 'g4-math-hk2-b46',
    b47: 'g4-math-hk2-b47'
};

function buildTopic8ReviewPart(skill, random) {
    if (skill === 'b38') {
        const a = randomInt(1250, 9650, random);
        const b = randomInt(3, 8, random);
        const ans = a * b;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'mul-single',
            prompt: `Kết quả của phép nhân ${formatNumber(a)} × ${b} là:`,
            options: numericOptions(ans, 1000, 99999, random, [b, 10, 100, 1000]),
            answer: formatNumber(ans)
        };
    }
    if (skill === 'b39') {
        const d = randomInt(3, 9, random);
        const q = randomInt(215, 1850, random);
        const a = d * q;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'div-single',
            prompt: `Thương của phép chia ${formatNumber(a)} : ${d} là:`,
            options: numericOptions(q, 50, 9999, random, [1, 10, 20, 100]),
            answer: formatNumber(q)
        };
    }
    if (skill === 'b40') {
        const [p, q] = choose([[4, 25], [8, 125], [2, 50], [5, 20]], random);
        const k = randomInt(13, 79, random);
        const ans = p * q * k;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'mul-properties',
            prompt: `Giá trị của biểu thức ${p} × ${k} × ${q} là:`,
            options: numericOptions(ans, 100, 150000, random, [100, 200, 500, 1000]),
            answer: formatNumber(ans)
        };
    }
    if (skill === 'b41') {
        const power = choose([10, 100, 1000], random);
        const q = randomInt(24, 680, random);
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'powers-of-ten',
            prompt: `Kết quả của phép tính ${formatNumber(q * power)} : ${formatNumber(power)} là:`,
            options: numericOptions(q, 2, 99999, random, [10, q * 9, 100, 5]),
            answer: formatNumber(q)
        };
    }
    if (skill === 'b42') {
        const a = randomInt(16, 95, random);
        const b = randomInt(21, 79, random);
        const c = 100 - b;
        const ans = a * 100;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'distributive',
            prompt: `Tính thuận tiện: ${a} × ${b} + ${a} × ${c} = ?`,
            options: numericOptions(ans, 100, 50000, random, [100, a, 200, 1000]),
            answer: formatNumber(ans)
        };
    }
    if (skill === 'b43') {
        const a = randomInt(112, 485, random);
        const b = randomInt(12, 36, random);
        const ans = a * b;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'mul-two-digit',
            prompt: `Tích của ${formatNumber(a)} và ${b} là:`,
            options: numericOptions(ans, 500, 50000, random, [10, a, b, 100]),
            answer: formatNumber(ans)
        };
    }
    if (skill === 'b44') {
        const d = randomInt(13, 46, random);
        const q = randomInt(16, 85, random);
        const a = d * q;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'div-two-digit',
            prompt: `Kết quả của phép chia ${formatNumber(a)} : ${d} là:`,
            options: numericOptions(q, 5, 500, random, [1, 2, 5, 10]),
            answer: formatNumber(q)
        };
    }
    if (skill === 'b45') {
        let x = randomInt(22, 78, random);
        let y = randomInt(22, 78, random);
        if (x % 10 === 0 || x % 10 === 5) x += 1;
        if (y % 10 === 0 || y % 10 === 5) y -= 1;
        const est = Math.round(x / 10) * 10 * Math.round(y / 10) * 10;
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'estimation',
            prompt: `Làm tròn hai thừa số đến hàng chục, tích ${x} × ${y} ước lượng được khoảng:`,
            options: numericOptions(est, 200, 8100, random, [100, 200, 300, 500]),
            answer: formatNumber(est)
        };
    }
    if (skill === 'b46') {
        const avg = randomInt(28, 120, random);
        const d = randomInt(4, 15, random);
        const terms = [avg - d, avg, avg + d];
        return {
            skill,
            lesson: TOPIC8_LESSONS[skill],
            family: 'average',
            prompt: `Số trung bình cộng của ${terms.map(formatNumber).join('; ')} là:`,
            options: numericOptions(avg, 5, 400, random, [2, 3, 5, 10]),
            answer: formatNumber(avg)
        };
    }
    const perBox = randomInt(8, 24, random);
    const boxes1 = randomInt(3, 6, random);
    const boxes2 = boxes1 + randomInt(2, 5, random);
    const ans = perBox * boxes2;
    return {
        skill: 'b47',
        lesson: TOPIC8_LESSONS.b47,
        family: 'unit-rate',
        prompt: `Có ${formatNumber(perBox * boxes1)} quyển sách xếp đều vào ${boxes1} ngăn. Hỏi ${boxes2} ngăn như thế có bao nhiêu quyển sách?`,
        options: numericOptions(ans, 10, 500, random, [perBox, 4, 8, 12]).map(v => `${v} quyển`),
        answer: `${formatNumber(ans)} quyển`
    };
}

function generateTopic8Review(config = {}, random = Math.random) {
    const review = configuredReviewSequence(
        config,
        'skills',
        TOPIC8_REVIEW_SKILLS,
        TOPIC8_REVIEW_SKILLS,
        random,
        'Bộ ôn tập Bài 48 cần ít nhất một kỹ năng hợp lệ từ Bài 38 đến Bài 47.'
    );
    const subquestions = [];
    const seenPrompts = new Set();
    for (let index = 0; index < 4; index += 1) {
        const skill = review.sequence[index];
        let part = buildTopic8ReviewPart(skill, random);
        for (let retry = 0; retry < 50 && seenPrompts.has(part.prompt); retry += 1) {
            part = buildTopic8ReviewPart(skill, random);
        }
        seenPrompts.add(part.prompt);
        subquestions.push(part);
    }
    return hk2McqQuestion(
        'number.hk2_review_b38_b47',
        'g4-math-hk2-b48',
        'Luyện tập chung về phép nhân và phép chia:',
        subquestions,
        'Ôn tập nhân chia với số có một, hai chữ số; tính chất phép nhân; ước lượng; số trung bình cộng và rút về đơn vị.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Mỗi phần tử trả về đề, đáp án và các số gốc để kiểm tra lại phép tính.
const singleDigitTasks = {
    'g4-m-b38-factor': ['Tìm thừa số còn thiếu', false, ({a, b, P}) => [`___ × ${b} = ${P}`, a]],
    'g4-m-b38-copies': ['Gấp một số lên nhiều lần', true, ({b, p, A}) => [`Gấp ${A} lên ${b} lần được số nào?`, p]],
    'g4-m-b38-repeat': ['Viết tổng các số hạng bằng nhau thành tích rồi tính', false, ({b, p, A}) => [`Tổng gồm ${b} số hạng đều bằng ${A} là ___`, p]],
    'g4-m-b38-add': ['Nhân trước rồi cộng', false, ({b, p, k, A}) => [`${A} × ${b} + ${k} = ___`, p+k]],
    'g4-m-b38-subtract': ['Tính giá trị biểu thức có phép trừ', true, ({b, p, k, A}) => [`${A} × ${b} − ${k} = ___`, p-k]],
    'g4-m-b38-sum': ['Tính trong ngoặc trước', false, ({a, b, k, A}) => [`(${A} + ${k}) × ${b} = ___`, (a+k)*b]],
    'g4-m-b38-difference': ['Tìm tích của một hiệu với một số', true, ({a, b, k, A}) => [`Lấy hiệu của ${A} và ${k} rồi nhân với ${b}. Kết quả là bao nhiêu?`, (a-k)*b]],
    'g4-m-b38-compare': ['Tìm phần hơn giữa hai tích', false, ({a, b, A}) => [`${A} × ${b} lớn hơn ${A} × ${b-1} bao nhiêu?`, a]],
    'g4-m-b38-money': ['Tính số tiền cần trả', false, ({a, b, p, fmt}) => [`Mỗi quyển vở giá ${fmt(a*10)} đồng. Mua ${b} quyển hết bao nhiêu đồng?`, p*10]],
    'g4-m-b38-stock': ['Tính số sản phẩm còn lại', false, ({b, p, k, A}) => [`Xưởng làm ${A} sản phẩm mỗi ngày. Sau ${b} ngày, xưởng bán ${k} sản phẩm. Còn bao nhiêu sản phẩm?`, p-k]],
    'g4-m-b38-distance': ['Tính quãng đường', true, ({b, p, A}) => [`Mỗi vòng dài ${A} m. Đi ${b} vòng được bao nhiêu mét?`, p]],
    'g4-m-b38-rectangle': ['Tính diện tích hình chữ nhật', false, ({b, p, r, A}) => [`Chiều dài ${A} cm, chiều rộng ${b} cm. Diện tích bằng bao nhiêu xăng-ti-mét vuông?`, p]],
    'g4-m-b38-units': ['Tìm chữ số hàng đơn vị của tích', true, ({a, b, p, A}) => [`Chữ số tận cùng của ${A} × ${b} là chữ số nào?`, p%10]],
    'g4-m-b38-extra': ['Tìm số lượng tăng thêm', false, ({a, b, p, A}) => [`Ban đầu có ${A} cây. Sau khi trồng thêm, số cây gấp ${b} lần ban đầu. Đã trồng thêm bao nhiêu cây?`, p-a]],
    'g4-m-b39-dividend': ['Tìm số bị chia trong phép chia hết', false, ({b, p, A}) => [`___ : ${b} = ${A}`, p]],
    'g4-m-b39-divisor': ['Tìm số chia còn thiếu', true, ({b, A, P}) => [`${P} : ___ = ${A}`, b]],
    'g4-m-b39-share': ['Chia đều theo nhóm', false, ({a, b, P}) => [`Chia đều ${P} quyển vở cho ${b} trường. Mỗi trường nhận bao nhiêu quyển?`, a]],
    'g4-m-b39-remainder': ['Tìm số dư', false, ({b, r, R}) => [`${R} : ${b} có số dư là ___`, r]],
    'g4-m-b39-quotient': ['Tìm phần thương của phép chia có dư', true, ({a, b, R}) => [`Khi chia ${R} cho ${b}, thương là bao nhiêu?`, a]],
    'g4-m-b39-restore': ['Khôi phục số bị chia khi biết số dư', false, ({b, p, r, A}) => [`Chia một số cho ${b} được thương ${A}, dư ${r}. Số đó là ___`, p+r]],
    'g4-m-b39-boxes': ['Tính số hộp tối thiểu', true, ({a, b, p, R}) => [`Có ${R} viên bi. Mỗi hộp đựng tối đa ${b} viên. Cần ít nhất bao nhiêu hộp?`, a+1]],
    'g4-m-b39-missing': ['Bổ sung để chia hết', false, ({b, r, R}) => [`Cần thêm ít nhất bao nhiêu vào ${R} để chia hết cho ${b}?`, b-r]],
    'g4-m-b39-after': ['Chia rồi trừ', false, ({a, b, k, P}) => [`${P} : ${b} − ${k} = ___`, a-k]],
    'g4-m-b39-before': ['Tính tổng rồi chia', true, ({a, b, p, k, fmt}) => [`(${fmt(p-k)} + ${k}) : ${b} = ___`, a]],
    'g4-m-b39-price': ['Tìm giá tiền một món hàng', false, ({a, b, p, fmt}) => [`Mua ${b} chiếc bút cùng loại hết ${fmt(p*10)} đồng. Một chiếc giá bao nhiêu đồng?`, a*10]],
    'g4-m-b39-cut': ['Tìm số đoạn dây nguyên', false, ({a, b, R}) => [`Dây dài ${R} cm, cắt thành các đoạn dài ${b} cm. Cắt được nhiều nhất bao nhiêu đoạn như vậy?`, a]],
    'g4-m-b39-check': ['Kiểm tra phép chia bằng phép nhân', true, ({a, b, P, fmt}) => [`Tính ${P} − (${fmt(a-1)} × ${b}) để kiểm tra thương dự đoán ${fmt(a-1)}.`, b]],
};

function buildSingleDigitTask(key, random) {
    const [title, choice, solve] = singleDigitTasks[key];
    const lesson = 'g4-math-hk2-' + key.split('-')[2];
    const rows = uniqueParts(4, () => {
        const a = randomInt(1012, 8999, random);
        const b = randomInt(2, 9, random);
        const k = randomInt(12, 250, random);
        const r = randomInt(1, b-1, random);
        const p = a*b;
        const [display, result] = solve({a,b,k,r,p,A:formatNumber(a),P:formatNumber(p),R:formatNumber(p+r),fmt:formatNumber});
        const values = [a,b,k,r];
        if (!choice) return {display: display.includes("___") ? display : display + " ___", answer:result, values};
        const answer = formatNumber(result);
        const options = key.endsWith('-units')
            ? [0,...shuffle([1,2,3,4,5,6,7,8,9], random).slice(0,3)].map(delta => String((result+delta)%10))
            : [result, ...shuffle(result <= 9 ? [2,3,4,5,6,7,8,9].filter(n => n !== result) : [result-10,result+10,result-1,result+1,result+b,result-b], random).slice(0,3)].map(n => formatNumber(n));
        return {prompt:display, answer, values, options:shuffle(options, random)};
    }, row => row.values[0]);
    const build = choice ? hk2McqQuestion : hk2FillQuestion;
    return build(key,lesson,title+':',rows,lesson.endsWith('38')
        ? 'Kiểm tra tích bằng cách chia cho một thừa số.'
        : 'Số bị chia bằng thương nhân số chia cộng số dư. Số dư nhỏ hơn số chia.');
}

// SGK và VBT Toán 4 tập hai, trang in 4–8. Dữ kiện được sinh mới.
const bookTasks = {
    'g4-m-b38-verify': ['Đúng hay sai về tích', 'tf'],
    'g4-m-b38-batch': ['Tính tổng khối lượng các kiện hàng', 'fill'],
    'g4-m-b38-times': ['Tìm đại lượng gấp nhiều lần đại lượng đã biết', 'fill'],
    'g4-m-b38-delivery': ['Tính tiền hàng và phí vận chuyển', 'mc'],
    'g4-m-b38-change': ['Tính tiền còn lại sau khi mua hàng', 'mc'],
    'g4-m-b38-mixed': ['Cộng hoặc trừ một tích theo đúng thứ tự', 'fill'],
    'g4-m-b38-weights': ['Tính tổng khối lượng cả bao và phần lẻ', 'fill'],
    'g4-m-b38-double': ['Tìm số ở vị trí tiếp theo trong dãy gấp đôi', 'fill'],
    'g4-m-b39-verify': ['Kiểm tra thương và số dư', 'tf'],
    'g4-m-b39-correct': ['Sửa kết quả phép chia sai', 'mc'],
    'g4-m-b39-unit': ['Tìm đơn giá từ số tiền đã đưa và tiền thừa', 'fill'],
    'g4-m-b39-cycle': ['Xác định màu theo quy luật lặp', 'mc'],
    'g4-m-b39-pair': ['Tìm hai số từ tổng và hiệu', 'mc'],
    'g4-m-b39-packing': ['Tìm số bao đầy và lượng còn dư', 'mc'],
    'g4-m-b39-parts': ['Tìm giá trị một phần bằng nhau', 'fill'],
    'g4-m-b39-donate': ['Tìm giá trị các phần còn lại sau khi lấy một phần', 'mc'],
    'g4-m-b39-bridge': ['Chọn xe đủ điều kiện qua cầu', 'mc'],
    'g4-m-b39-capacity': ['Chọn lượng nước vừa sức chứa của bình', 'mc'],
};

function bookQuestion(key, random) {
    const [title, mode] = bookTasks[key];
    const lesson = 'g4-math-hk2-' + key.split('-')[2];
    const f = formatNumber;
    const int = (lo, hi) => randomInt(lo, hi, random);
    const truth = shuffle([true,true,false,false],random);
    const rows = uniqueParts(4, i => {
        const b = int(2,9), a = int(12000,95000), p = a*b;
        const r = int(1,b-1), price = int(15,95)*1000, fee = int(2,12)*1000;
        const fill = (display,answer,work) => ({display,answer,work});
        const mc = (prompt,answer,others,work) => ({
            prompt,answer,options:shuffle([answer,...others],random),work
        });
        const amount = (prompt,value,work) => mc(prompt,f(value),
            [value-1000,value+1000,value+10000].map(v=>f(v)),work);
        const judge = (text,work) => ({label:LABELS[i],text,answer:truth[i]?'Đúng':'Sai',work});
        const product = f(a)+' × '+b+' = '+f(p);
        const division = (q,d) => f(q)+' (dư '+d+')';
        switch (key) {
        case 'g4-m-b38-verify':
            return judge(f(a)+' × '+b+' = '+f(truth[i]?p:p+choose([-1000,100,10],random)),product);
        case 'g4-m-b38-batch':
            return fill(`Có ${b} kiện hàng, mỗi kiện nặng ${f(a)} g. Tất cả nặng ___ g.`,p,product);
        case 'g4-m-b38-times':
            return fill(`Máy A chạy được ${f(a)} giờ. Thời gian chạy của máy B gấp ${b} lần máy A. Máy B chạy được ___ giờ.`,p,product);
        case 'g4-m-b38-delivery':
            return amount(`Mua ${b} hộp bánh giá ${f(price)} đồng mỗi hộp, trả thêm ${f(fee)} đồng tiền giao cả đơn. Tổng cộng bao nhiêu đồng?`,
                price*b+fee,`${f(price)} × ${b} + ${f(fee)}`);
        case 'g4-m-b38-change': {
            const cash = price*b+fee*10;
            return amount(`Có ${f(cash)} đồng, mua ${b} cuốn sách giá ${f(price)} đồng mỗi cuốn. Còn bao nhiêu đồng?`,
                fee*10,`${f(cash)} − ${f(price)} × ${b}`);
        }
        case 'g4-m-b38-mixed': {
            const c = int(p+1,999999);
            return fill(`${f(c)} ${i%2?'−':'+'} ${f(a)} × ${b} = ___`,i%2?c-p:c+p,product);
        }
        case 'g4-m-b38-weights':
            return fill(`Có ${b} bao gạo, mỗi bao ${f(price)} g và thêm ${f(fee)} g gạo lẻ. Tổng khối lượng là ___ g.`,
                price*b+fee,`${f(price)} × ${b} + ${f(fee)}`);
        case 'g4-m-b38-double': {
            const pos=int(10,19), seeds=2**(pos-1);
            return fill(`Ô đầu có 1 hạt, mỗi ô sau gấp đôi ô trước. Ô ${pos} có ${f(seeds)} hạt. Ô ${pos+1} có ___ hạt.`,
                seeds*2,f(seeds)+' × 2');
        }
        case 'g4-m-b39-verify': {
            const d=i%2?r:0;
            const q=truth[i]?a:a-1;
            return judge(`${f(p+d)} : ${b} = ${division(q,p+d-q*b)}`,`${f(p+d)} : ${b} = ${division(a,d)}`);
        }
        case 'g4-m-b39-correct':
        case 'g4-m-b39-packing': {
            const fix=key.endsWith('correct');
            const result=fix?division:(q,d)=>f(q)+' bao (dư '+d+' kg)';
            return mc(fix?`Bạn tính ${f(p+r)} : ${b} = ${division(a-1,b+r)}. Kết quả đúng là gì?`
                :`Đóng ${f(p+r)} kg đậu vào bao ${b} kg. Được nhiều nhất bao nhiêu bao đầy và còn dư bao nhiêu ki-lô-gam?`,
                result(a,r),[result(a-1,r),result(a+1,r),result(a,r-1)],`${f(p+r)} = ${f(a)} × ${b} + ${r}`);
        }
        case 'g4-m-b39-unit':
            return fill(`Đưa ${f(price*b+fee)} đồng mua ${b} kg cam, nhận lại ${f(fee)} đồng. Giá mỗi ki-lô-gam là ___ đồng.`,
                price,`(${f(price*b+fee)} − ${f(fee)}) : ${b}`);
        case 'g4-m-b39-cycle': {
            const colors=shuffle(['đỏ','xanh','vàng','tím'],random);
            const pos=int(13,99);
            if (i%2===0) {
                const period=int(3,6);
                const pattern='○ '.repeat(period-1)+'●';
                return mc(`Dãy ${pattern}  ${pattern} … lặp lại. Hình tròn thứ ${pos} như thế nào?`,
                    pos%period===0?'Tô kín':'Để trắng',
                    [pos%period===0?'Để trắng':'Tô kín','Tô một nửa','Tô một phần tư'],
                    'Hình tô kín có số thứ tự chia hết cho '+period+'.');
            }
            return mc(`Lặp dãy màu ${colors.join(' – ')} từ hình thứ nhất. Hình thứ ${pos} màu gì?`,
                colors[(pos-1)%4],colors.filter((_,j)=>j!==(pos-1)%4),'Chia '+pos+' cho 4; dư 0 ứng với màu thứ tư.');
        }
        case 'g4-m-b39-pair': {
            const small=int(100,400)*100, diff=int(10,90)*100, big=small+diff;
            const sum=big+small;
            if (i>=2) return mc(`Tổng hai số là ${f(sum)}, hiệu là ${f(diff)}. Số ${i===2?'bé':'lớn'} là bao nhiêu?`,
                f(i===2?small:big),[i===2?big:small,sum/2,sum].map(v=>f(v)),
                `(${f(sum)} ${i===2?'−':'+'} ${f(diff)}) : 2`);
            const pair=(x,y)=>f(x)+' và '+f(y);
            return mc(`Tổng là ${f(sum)}, hiệu là ${f(diff)}. Chọn số bé rồi số lớn.`,pair(small,big),
                [pair(small-100,big+100),pair(small+100,big-100),pair(small,big+100)],
                `Số bé = (${f(sum)} − ${f(diff)}) : 2; số lớn = số bé + ${f(diff)}.`);
        }
        case 'g4-m-b39-parts':
            return fill(`Cứ ${b} bạn lập thành một đội. Với ${f(p)} bạn, lập được ___ đội.`,a,f(p)+' : '+b);
        case 'g4-m-b39-donate':
            return amount(`Chia ${f(price*b)} đồng thành ${b} phần bằng nhau, dùng một phần mua sách. Còn bao nhiêu đồng để mua vở?`,
                price*(b-1),`${f(price*b)} − ${f(price*b)} : ${b}`);
        case 'g4-m-b39-bridge':
        case 'g4-m-b39-capacity': {
            const bridge=key.endsWith('bridge'), limit=int(10,30);
            const totals=[limit*1000-int(0,900),limit*1000+int(1,900),limit*1000+int(901,1800),limit*1000+int(1801,2700)];
            const opts=totals.map(v=>{const d=int(2,9);return f(v*d)+' : '+d;});
            return mc(bridge?`Kết quả mỗi phép chia là khối lượng một xe (kg). Xe nào qua được cầu giới hạn ${limit} tấn?`
                :`Mỗi thương là lượng nước trong một chậu (ml). Chậu nào đổ hết vào bình rỗng ${limit} lít mà không tràn?`,
                opts[0],opts.slice(1),`Chọn thương không vượt quá ${f(limit*1000)} ${bridge?'kg':'ml'}.`);
        }
        }
    }, row=>row.prompt||row.text||row.display);
    const work=rows.map((row,i)=>LABELS[i]+') '+row.work).join('; ');
    if (mode==='fill') return hk2FillQuestion(key,lesson,title+':',rows,work);
    if (mode==='mc') return hk2McqQuestion(key,lesson,title+':',rows,work);
    return {classlevel:'Lớp 4', subject:'Toán', semester:SEMESTER, topic:TOPIC, lesson,
        type:'Đúng/Sai', templateId:key, q:title+':', statements:rows, options:[],
        ans:rows.map(row=>row.answer).join(', '),partAnswerCounts:[1,1,1,1],
        explanation:work, templateVariables:{question:title+':'}};
}

return {
    ...Object.fromEntries(Object.keys(bookTasks).map(key => [key, (config, random = Math.random) => bookQuestion(key, random)])),
    ...Object.fromEntries(Object.keys(singleDigitTasks).map(key => [key, (config, random = Math.random) => buildSingleDigitTask(key, random)])),
    'g4-m-mul-single-digit': generateMulSingleDigit,
    'g4-m-div-single-digit': generateDivSingleDigit,
    'g4-m-div-single-digit-remainder': generateDivSingleDigitRemainder,
    'g4-m-mul-properties': generateMulProperties,
    'g4-m-mul-div-powers-of-ten': generateMulDivPowersOfTen,
    'g4-m-distributive-property': generateDistributiveProperty,
    'g4-m-mul-two-digit': generateMulTwoDigit,
    'g4-m-div-two-digit': generateDivTwoDigit,
    'g4-m-div-two-digit-remainder': generateDivTwoDigitRemainder,
    'g4-m-estimation-practice': generateEstimationPractice,
    'g4-m-average-value': generateAverageValue,
    'g4-m-average-word-problem': generateAverageWordProblem,
    'g4-m-unit-rate-problems': generateUnitRateProblems,
    'g4-m-unit-rate-mcq': generateUnitRateMcq,
    'number.hk2_review_b38_b47': generateTopic8Review
};
}));
