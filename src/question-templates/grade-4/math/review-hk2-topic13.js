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
    readNumber,
    numericOptions,
    digitOptions,
    configuredReviewSequence,
    createFourPartMultipleChoiceQuestion
}) {

const TOPIC = '13. Ôn tập cuối năm';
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

function choose(items, random) {
    return items[randomInt(0, items.length - 1, random)];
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
    for (const cand of [
        fracStr(rn + 1, baseDen),
        fracStr(Math.max(1, rn - 1), baseDen),
        fracStr(rn, baseDen + 1),
        fracStr(rn + 2, baseDen + 1),
        fracStr(rn + 1, baseDen + 2)
    ]) {
        if (cand !== correct) set.add(cand);
        if (set.size === 4) break;
    }
    return shuffle([...set].slice(0, 4), random);
}

function hk2ReviewQuestion(templateId, lesson, prompt, subquestions, explanation, extraVars = {}) {
    const base = createFourPartMultipleChoiceQuestion(
        templateId,
        prompt,
        subquestions.map((item, idx) => ({ ...item, label: LABELS[idx] })),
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

function collectFourReviewParts(sequence, builder, random) {
    const parts = [];
    const seen = new Set();
    for (let i = 0; i < 4; i += 1) {
        const key = sequence[i];
        let part = builder(key, random);
        for (let retry = 0; retry < 60 && seen.has(part.prompt); retry += 1) {
            part = builder(key, random);
        }
        seen.add(part.prompt);
        parts.push(part);
    }
    return parts;
}

// Bài 67. Ôn tập số tự nhiên
const B67_SKILLS = ['read_write', 'place_value', 'rounding', 'compare_sequence'];
function buildB67Part(skill, random) {
    if (skill === 'read_write') {
        const num = randomInt(1050000, 98500000, random);
        const ans = readNumber(num);
        const opts = numericOptions(num, 1000000, 99999999, random, [1000, 10000, 100000, 1000000])
            .map(v => readNumber(Number(v.replace(/\s/g, ''))));
        return {
            skill,
            lesson: 'g4-math-hk2-b67',
            family: 'natural-read-write',
            prompt: `Số ${formatNumber(num)} được đọc là:`,
            options: shuffle(opts, random),
            answer: ans
        };
    }
    if (skill === 'place_value') {
        const num = randomInt(1200000, 98765432, random);
        const places = [
            [1000000, 'triệu'],
            [100000, 'trăm nghìn'],
            [10000, 'chục nghìn'],
            [1000, 'nghìn'],
            [100, 'trăm']
        ];
        const [pv, label] = choose(places, random);
        const digit = Math.floor(num / pv) % 10;
        return {
            skill,
            lesson: 'g4-math-hk2-b67',
            family: 'natural-place-value',
            prompt: `Trong số ${formatNumber(num)}, chữ số ở hàng ${label} là:`,
            options: digitOptions(digit, random),
            answer: String(digit)
        };
    }
    if (skill === 'rounding') {
        const num = randomInt(150000, 9850000, random);
        const rounded = Math.floor((num + 50000) / 100000) * 100000;
        return {
            skill,
            lesson: 'g4-math-hk2-b67',
            family: 'natural-rounding',
            prompt: `Làm tròn số ${formatNumber(num)} đến hàng trăm nghìn được số nào?`,
            options: numericOptions(rounded, 100000, 10000000, random, [100000, 200000, 300000, 500000]),
            answer: formatNumber(rounded)
        };
    }
    const step = choose([2, 10, 100, 1000], random);
    const start = randomInt(10000, 500000, random);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const next = start + step * 4;
    return {
        skill: 'compare_sequence',
        lesson: 'g4-math-hk2-b67',
        family: 'natural-sequence',
        prompt: `Số thích hợp viết tiếp vào dãy ${seq.map(formatNumber).join('; ')}; ... là:`,
        options: numericOptions(next, 1000, 999999, random, [1, step, step * 2, 10]),
        answer: formatNumber(next)
    };
}

function generateReviewB67(config = {}, random = Math.random) {
    const review = configuredReviewSequence(config, 'skills', B67_SKILLS, B67_SKILLS, random, 'Kỹ năng Bài 67 không hợp lệ.');
    return hk2ReviewQuestion(
        'number.hk2_review_b67_natural_numbers',
        'g4-math-hk2-b67',
        'Ôn tập cuối năm · Số tự nhiên:',
        collectFourReviewParts(review.sequence, buildB67Part, random),
        'Ôn tập đọc viết số đến lớp triệu, xác định hàng và lớp, làm tròn số và quy luật dãy số tự nhiên.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Bài 68. Ôn tập phép tính với số tự nhiên
const B68_SKILLS = ['add_sub', 'mul_div', 'convenient', 'word_problem'];
function buildB68Part(skill, random) {
    if (skill === 'add_sub') {
        const isAdd = randomInt(0, 1, random) === 0;
        const a = randomInt(25000, 480000, random);
        const b = randomInt(12000, a - 5000, random);
        const ans = isAdd ? a + b : a - b;
        return {
            skill,
            lesson: 'g4-math-hk2-b68',
            family: 'natural-add-sub',
            prompt: `Kết quả của phép tính ${formatNumber(a)} ${isAdd ? '+' : '−'} ${formatNumber(b)} là:`,
            options: numericOptions(ans, 1000, 999999, random, [100, 1000, 10000, 500]),
            answer: formatNumber(ans)
        };
    }
    if (skill === 'mul_div') {
        const isMul = randomInt(0, 1, random) === 0;
        const d = randomInt(14, 48, random);
        const q = randomInt(24, 165, random);
        const prod = d * q;
        const ans = isMul ? prod : q;
        return {
            skill,
            lesson: 'g4-math-hk2-b68',
            family: 'natural-mul-div',
            prompt: isMul
                ? `Tích của ${formatNumber(q)} × ${d} bằng:`
                : `Thương của ${formatNumber(prod)} : ${d} bằng:`,
            options: numericOptions(ans, 10, 100000, random, [1, 10, d, 100]),
            answer: formatNumber(ans)
        };
    }
    if (skill === 'convenient') {
        const a = randomInt(18, 135, random);
        const b = randomInt(15, 85, random);
        const c = 100 - b;
        const ans = a * 100;
        return {
            skill,
            lesson: 'g4-math-hk2-b68',
            family: 'natural-convenient',
            prompt: `Giá trị của biểu thức ${a} × ${b} + ${a} × ${c} là:`,
            options: numericOptions(ans, 100, 90000, random, [a, 100, 200, 1000]),
            answer: formatNumber(ans)
        };
    }
    const big = randomInt(45, 140, random);
    const small = randomInt(20, big - 6, random);
    const sum = big + small;
    const diff = big - small;
    return {
        skill: 'word_problem',
        lesson: 'g4-math-hk2-b68',
        family: 'sum-diff-word',
        prompt: `Hai kho chứa tất cả ${formatNumber(sum)} tấn thóc, kho thứ nhất chứa nhiều hơn kho thứ hai ${formatNumber(diff)} tấn. Kho thứ nhất chứa bao nhiêu tấn thóc?`,
        options: numericOptions(big, 10, sum, random, [small === big ? 5 : Math.abs(big - small), 2, 5, 10]).map(v => `${v} tấn`),
        answer: `${formatNumber(big)} tấn`
    };
}

function generateReviewB68(config = {}, random = Math.random) {
    const review = configuredReviewSequence(config, 'skills', B68_SKILLS, B68_SKILLS, random, 'Kỹ năng Bài 68 không hợp lệ.');
    return hk2ReviewQuestion(
        'number.hk2_review_b68_natural_operations',
        'g4-math-hk2-b68',
        'Ôn tập cuối năm · Phép tính với số tự nhiên:',
        collectFourReviewParts(review.sequence, buildB68Part, random),
        'Ôn tập cộng, trừ, nhân, chia số tự nhiên, tính chất phân phối và giải toán tổng - hiệu / trung bình cộng.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Bài 69. Ôn tập phân số
const B69_SKILLS = ['concept_div', 'simplify', 'common_denom', 'compare'];
function buildB69Part(skill, random) {
    if (skill === 'concept_div') {
        let a = randomInt(2, 13, random);
        let b = randomInt(3, 15, random);
        while (a === b || gcd(a, b) !== 1) {
            a = randomInt(2, 13, random);
            b = randomInt(3, 15, random);
        }
        return {
            skill,
            lesson: 'g4-math-hk2-b69',
            family: 'fraction-concept',
            prompt: `Viết thương của phép chia ${a} : ${b} dưới dạng phân số ta được:`,
            options: fractionOptions(a, b, random, [fracStr(b, a)]),
            answer: fracStr(a, b)
        };
    }
    if (skill === 'simplify') {
        let p = randomInt(1, 8, random);
        let q = randomInt(2, 11, random);
        while (gcd(p, q) !== 1 || p === q) q = randomInt(2, 11, random);
        const k = randomInt(3, 8, random);
        return {
            skill,
            lesson: 'g4-math-hk2-b69',
            family: 'fraction-simplify',
            prompt: `Phân số tối giản bằng phân số ${fracStr(p * k, q * k)} là:`,
            options: fractionOptions(p, q, random),
            answer: fracStr(p, q)
        };
    }
    if (skill === 'common_denom') {
        const m = randomInt(2, 7, random);
        const k = randomInt(2, 5, random);
        const M = m * k;
        const a = randomInt(1, m - 1, random);
        const c = randomInt(1, M - 1, random);
        const ans = `${fracStr(a * k, M)} và ${fracStr(c, M)}`;
        return {
            skill,
            lesson: 'g4-math-hk2-b69',
            family: 'fraction-common-denom',
            prompt: `Quy đồng mẫu số hai phân số ${fracStr(a, m)} và ${fracStr(c, M)} với mẫu số chung ${M} được:`,
            options: shuffle([...new Set([
                ans,
                `${fracStr(a, M)} và ${fracStr(c, M)}`,
                `${fracStr(a * k + 1, M)} và ${fracStr(c, M)}`,
                `${fracStr(a * k, M)} và ${fracStr(c * k, M)}`,
                `${fracStr(a + k, M)} và ${fracStr(c, M)}`
            ])].slice(0, 4), random),
            answer: ans
        };
    }
    const den = randomInt(5, 13, random);
    const nums = shuffle([1, 2, 3, 4, den - 1, den + 2].filter((v, i, arr) => v > 0 && arr.indexOf(v) === i), random).slice(0, 4);
    const maxNum = Math.max(...nums);
    return {
        skill: 'compare',
        lesson: 'g4-math-hk2-b69',
        family: 'fraction-compare',
        prompt: `Trong các phân số ${nums.map(n => fracStr(n, den)).join('; ')}, phân số lớn nhất là:`,
        options: shuffle(nums.map(n => fracStr(n, den)), random),
        answer: fracStr(maxNum, den)
    };
}

function generateReviewB69(config = {}, random = Math.random) {
    const review = configuredReviewSequence(config, 'skills', B69_SKILLS, B69_SKILLS, random, 'Kỹ năng Bài 69 không hợp lệ.');
    return hk2ReviewQuestion(
        'fraction.hk2_review_b69_fractions',
        'g4-math-hk2-b69',
        'Ôn tập cuối năm · Phân số:',
        collectFourReviewParts(review.sequence, buildB69Part, random),
        'Ôn tập khái niệm phân số, rút gọn phân số, quy đồng mẫu số và so sánh các phân số.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Bài 70. Ôn tập phép tính với phân số
const B70_SKILLS = ['add_sub', 'mul_div', 'expression', 'fraction_of_number'];
function buildB70Part(skill, random) {
    if (skill === 'add_sub') {
        const isAdd = randomInt(0, 1, random) === 0;
        const m = randomInt(2, 6, random);
        const k = randomInt(2, 4, random);
        const M = m * k;
        const a = randomInt(1, m - 1, random);
        const c = isAdd ? randomInt(1, M - 1, random) : randomInt(1, a * k - 1, random);
        const [rn, rd] = reduce(isAdd ? a * k + c : a * k - c, M);
        return {
            skill,
            lesson: 'g4-math-hk2-b70',
            family: 'fraction-add-sub',
            prompt: `Kết quả tối giản của ${fracStr(a, m)} ${isAdd ? '+' : '−'} ${fracStr(c, M)} là:`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'mul_div') {
        const isMul = randomInt(0, 1, random) === 0;
        const b = randomInt(3, 8, random);
        const a = randomInt(1, b - 1, random);
        const d = randomInt(3, 8, random);
        const c = randomInt(1, d - 1, random);
        const [rn, rd] = isMul ? reduce(a * c, b * d) : reduce(a * d, b * c);
        return {
            skill,
            lesson: 'g4-math-hk2-b70',
            family: 'fraction-mul-div',
            prompt: `Kết quả tối giản của ${fracStr(a, b)} ${isMul ? '×' : ':'} ${fracStr(c, d)} là:`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    if (skill === 'expression') {
        const b = randomInt(3, 7, random);
        const a = randomInt(1, b - 1, random);
        const c = randomInt(1, b - 1, random);
        const e = randomInt(2, 5, random);
        const d = randomInt(1, e - 1, random);
        const [rn, rd] = reduce(a * e + c * d, b * e);
        return {
            skill,
            lesson: 'g4-math-hk2-b70',
            family: 'fraction-expression',
            prompt: `Tính giá trị biểu thức ${fracStr(a, b)} + ${fracStr(c, b)} × ${fracStr(d, e)} được:`,
            options: fractionOptions(rn, rd, random),
            answer: fracStr(rn, rd)
        };
    }
    const den = randomInt(3, 9, random);
    let num = randomInt(1, den - 1, random);
    while (gcd(num, den) !== 1) num = randomInt(1, den - 1, random);
    const mult = randomInt(6, 22, random);
    const total = den * mult;
    const ans = num * mult;
    return {
        skill: 'fraction_of_number',
        lesson: 'g4-math-hk2-b70',
        family: 'fraction-of-number',
        prompt: `Một thửa ruộng thu hoạch được ${formatNumber(total)} kg khoai, bác nông dân đã bán ${fracStr(num, den)} số khoai đó. Bác đã bán bao nhiêu ki-lô-gam khoai?`,
        options: numericOptions(ans, 2, total + 40, random, [mult, den, 5, 10]).map(v => `${v} kg`),
        answer: `${formatNumber(ans)} kg`
    };
}

function generateReviewB70(config = {}, random = Math.random) {
    const review = configuredReviewSequence(config, 'skills', B70_SKILLS, B70_SKILLS, random, 'Kỹ năng Bài 70 không hợp lệ.');
    return hk2ReviewQuestion(
        'fraction.hk2_review_b70_fraction_operations',
        'g4-math-hk2-b70',
        'Ôn tập cuối năm · Phép tính với phân số:',
        collectFourReviewParts(review.sequence, buildB70Part, random),
        'Ôn tập bốn phép tính cộng, trừ, nhân, chia phân số, biểu thức phân số và bài toán tìm phân số của một số.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Bài 71. Ôn tập hình học và đo lường
const B71_SKILLS = ['angles_lines', 'quadrilaterals', 'mass_time', 'area_perimeter'];
function buildB71Part(skill, random) {
    if (skill === 'angles_lines') {
        const deg = choose([35, 50, 60, 75, 90, 110, 125, 145, 180], random);
        const ans = deg < 90 ? 'Góc nhọn' : deg === 90 ? 'Góc vuông' : deg < 180 ? 'Góc tù' : 'Góc bẹt';
        return {
            skill,
            lesson: 'g4-math-hk2-b71',
            family: 'angles',
            prompt: `Góc có số đo ${deg}° là góc gì?`,
            options: shuffle(['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'], random),
            answer: ans
        };
    }
    if (skill === 'quadrilaterals') {
        const askRhombus = randomInt(0, 1, random) === 0;
        return {
            skill,
            lesson: 'g4-math-hk2-b71',
            family: 'quadrilaterals',
            prompt: askRhombus
                ? 'Hình tứ giác có hai cặp cạnh đối diện song song và bốn cạnh bằng nhau là hình gì?'
                : 'Hình tứ giác có hai cặp cạnh đối diện song song và bằng nhau là hình gì?',
            options: shuffle(['Hình thoi', 'Hình bình hành', 'Hình thang', 'Hình tam giác'], random),
            answer: askRhombus ? 'Hình thoi' : 'Hình bình hành'
        };
    }
    if (skill === 'mass_time') {
        const useMass = randomInt(0, 1, random) === 0;
        if (useMass) {
            const tons = randomInt(2, 8, random);
            const yens = randomInt(3, 9, random);
            const kg = tons * 1000 + yens * 10;
            return {
                skill,
                lesson: 'g4-math-hk2-b71',
                family: 'mass-convert',
                prompt: `Đổi đơn vị: ${tons} tấn ${yens} yến = ? kg`,
                options: numericOptions(kg, 100, 15000, random, [10, 90, 100, 900]).map(v => `${v} kg`),
                answer: `${formatNumber(kg)} kg`
            };
        }
        const mins = randomInt(2, 6, random);
        const secs = randomInt(10, 50, random);
        const totalSecs = mins * 60 + secs;
        return {
            skill,
            lesson: 'g4-math-hk2-b71',
            family: 'time-convert',
            prompt: `Đổi đơn vị: ${mins} phút ${secs} giây = ? giây`,
            options: numericOptions(totalSecs, 50, 900, random, [10, 40, 60, 100]).map(v => `${v} giây`),
            answer: `${formatNumber(totalSecs)} giây`
        };
    }
    const useUnitConvert = randomInt(0, 1, random) === 0;
    if (useUnitConvert) {
        const m2 = randomInt(2, 9, random);
        const dm2 = randomInt(5, 85, random);
        const totalDm2 = m2 * 100 + dm2;
        return {
            skill: 'area_perimeter',
            lesson: 'g4-math-hk2-b71',
            family: 'area-convert',
            prompt: `Số thích hợp điền vào ${m2} m² ${dm2} dm² = ? dm² là:`,
            options: numericOptions(totalDm2, 50, 2000, random, [10, 90, 100, 200]),
            answer: formatNumber(totalDm2)
        };
    }
    const w = randomInt(8, 22, random);
    const l = w + randomInt(4, 15, random);
    const area = l * w;
    return {
        skill: 'area_perimeter',
        lesson: 'g4-math-hk2-b71',
        family: 'rectangle-area',
        prompt: `Một căn phòng hình chữ nhật có chiều dài ${l} m và chiều rộng ${w} m. Diện tích căn phòng đó là:`,
        options: numericOptions(area, 20, 1200, random, [(l + w) * 2 === area ? 10 : Math.abs(area - (l + w) * 2), w, l, 12]).map(v => `${v} m²`),
        answer: `${formatNumber(area)} m²`
    };
}

function generateReviewB71(config = {}, random = Math.random) {
    const review = configuredReviewSequence(config, 'skills', B71_SKILLS, B71_SKILLS, random, 'Kỹ năng Bài 71 không hợp lệ.');
    return hk2ReviewQuestion(
        'geometry.hk2_review_b71_geom_measure',
        'g4-math-hk2-b71',
        'Ôn tập cuối năm · Hình học và đo lường:',
        collectFourReviewParts(review.sequence, buildB71Part, random),
        'Ôn tập nhận biết góc, hình bình hành, hình thoi, chuyển đổi đơn vị khối lượng, thời gian, diện tích và tính diện tích hình chữ nhật.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Bài 72. Ôn tập một số yếu tố thống kê và xác suất
const B72_SKILLS = ['data_sequence', 'bar_chart', 'event_frequency', 'stats_average'];
function buildB72Part(skill, random) {
    if (skill === 'data_sequence') {
        const base = randomInt(20, 50, random);
        const vals = shuffle([base, base + 7, base + 15, base + 23, base + 31], random);
        const range = 31;
        const maxV = Math.max(...vals);
        return {
            skill,
            lesson: 'g4-math-hk2-b72',
            family: 'stats-sequence',
            prompt: `Cho dãy số liệu: ${vals.join('; ')}. Số lớn nhất của dãy số liệu trên là:`,
            options: shuffle([base, base + 7, base + 15, maxV], random).map(formatNumber),
            answer: formatNumber(maxV)
        };
    }
    if (skill === 'bar_chart') {
        const a = randomInt(25, 55, random);
        const b = a + randomInt(6, 20, random);
        const c = randomInt(20, 50, random);
        const d = randomInt(22, 52, random);
        return {
            skill,
            lesson: 'g4-math-hk2-b72',
            family: 'stats-bar-chart',
            prompt: `Biểu đồ cột số quyển sách đọc trong tháng của 4 tổ (Tổ 1: ${a} quyển; Tổ 2: ${b} quyển; Tổ 3: ${c} quyển; Tổ 4: ${d} quyển). Tổ 2 đọc nhiều hơn Tổ 1 bao nhiêu quyển?`,
            options: numericOptions(b - a, 1, 60, random, [2, 4, 6, 8]).map(v => `${v} quyển`),
            answer: `${formatNumber(b - a)} quyển`
        };
    }
    if (skill === 'event_frequency') {
        const w = randomInt(8, 19, random);
        const bl = randomInt(7, 18, random);
        const pk = randomInt(5, 14, random);
        const tot = w + bl + pk;
        return {
            skill,
            lesson: 'g4-math-hk2-b72',
            family: 'prob-frequency',
            prompt: `Quay bánh xe màu ${tot} lần: vào ô Trắng ${w} lần, ô Xanh ${bl} lần, còn lại vào ô Hồng. Sự kiện quay vào ô Hồng xuất hiện bao nhiêu lần?`,
            options: numericOptions(pk, 1, tot, random, [1, 2, 3, 5]).map(v => `${v} lần`),
            answer: `${formatNumber(pk)} lần`
        };
    }
    const avg = randomInt(30, 75, random);
    const terms = [avg - 9, avg - 3, avg + 4, avg + 8];
    return {
        skill: 'stats_average',
        lesson: 'g4-math-hk2-b72',
        family: 'stats-average',
        prompt: `Số sản phẩm bán được trong 4 tuần lần lượt là ${terms.join('; ')} sản phẩm. Trung bình mỗi tuần bán được:`,
        options: numericOptions(avg, 10, 150, random, [2, 4, 5, 10]).map(v => `${v} sản phẩm`),
        answer: `${formatNumber(avg)} sản phẩm`
    };
}

function generateReviewB72(config = {}, random = Math.random) {
    const review = configuredReviewSequence(config, 'skills', B72_SKILLS, B72_SKILLS, random, 'Kỹ năng Bài 72 không hợp lệ.');
    return hk2ReviewQuestion(
        'stats.hk2_review_b72_stats_prob',
        'g4-math-hk2-b72',
        'Ôn tập cuối năm · Thống kê và xác suất:',
        collectFourReviewParts(review.sequence, buildB72Part, random),
        'Ôn tập khai thác dãy số liệu, biểu đồ cột, số trung bình cộng trên bảng số liệu và số lần xuất hiện của một sự kiện.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

// Bài 73. Ôn tập chung (Tổng hợp toàn bộ chương trình Toán Lớp 4)
const B73_GROUPS = [
    'naturalNumbers',
    'naturalOperations',
    'fractions',
    'fractionOperations',
    'geometryMeasurement',
    'statisticsProbability',
    'wordProblems'
];

function buildB73Part(group, random) {
    if (group === 'naturalNumbers') {
        const part = buildB67Part(choose(B67_SKILLS, random), random);
        return { ...part, skillGroup: group, skill: group, lesson: 'g4-math-hk2-b73' };
    }
    if (group === 'naturalOperations') {
        const part = buildB68Part(choose(['add_sub', 'mul_div', 'convenient'], random), random);
        return { ...part, skillGroup: group, skill: group, lesson: 'g4-math-hk2-b73' };
    }
    if (group === 'fractions') {
        const part = buildB69Part(choose(B69_SKILLS, random), random);
        return { ...part, skillGroup: group, skill: group, lesson: 'g4-math-hk2-b73' };
    }
    if (group === 'fractionOperations') {
        const part = buildB70Part(choose(['add_sub', 'mul_div', 'expression'], random), random);
        return { ...part, skillGroup: group, skill: group, lesson: 'g4-math-hk2-b73' };
    }
    if (group === 'geometryMeasurement') {
        const part = buildB71Part(choose(B71_SKILLS, random), random);
        return { ...part, skillGroup: group, skill: group, lesson: 'g4-math-hk2-b73' };
    }
    if (group === 'statisticsProbability') {
        const part = buildB72Part(choose(B72_SKILLS, random), random);
        return { ...part, skillGroup: group, skill: group, lesson: 'g4-math-hk2-b73' };
    }
    const part = randomInt(0, 1, random) === 0
        ? buildB70Part('fraction_of_number', random)
        : buildB68Part('word_problem', random);
    return { ...part, skillGroup: 'wordProblems', skill: 'wordProblems', lesson: 'g4-math-hk2-b73' };
}

function generateReviewB73(config = {}, random = Math.random) {
    const review = configuredReviewSequence(
        config,
        'groups',
        B73_GROUPS,
        B73_GROUPS,
        random,
        'Nhóm kiến thức Bài 73 không hợp lệ.'
    );
    return hk2ReviewQuestion(
        'number.hk2_review_b73_full_year',
        'g4-math-hk2-b73',
        'Ôn tập chung cuối năm Toán Lớp 4:',
        collectFourReviewParts(review.sequence, buildB73Part, random),
        'Tổng hợp kiến thức số tự nhiên, phân số, các phép tính, hình học - đo lường, thống kê - xác suất và giải toán có lời văn lớp 4.',
        { reviewMode: review.reviewMode, groups: review.values.join(', ') }
    );
}

return {
    'number.hk2_review_b67_natural_numbers': generateReviewB67,
    'number.hk2_review_b68_natural_operations': generateReviewB68,
    'fraction.hk2_review_b69_fractions': generateReviewB69,
    'fraction.hk2_review_b70_fraction_operations': generateReviewB70,
    'geometry.hk2_review_b71_geom_measure': generateReviewB71,
    'stats.hk2_review_b72_stats_prob': generateReviewB72,
    'number.hk2_review_b73_full_year': generateReviewB73
};
}));
