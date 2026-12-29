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

const TOPIC = '9. Làm quen với yếu tố Thống kê, Xác suất';
const SEMESTER = 'Học kỳ 2';
const LABELS = ['a', 'b', 'c', 'd'];
const TF_LABELS = ['A', 'B', 'C', 'D'];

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
        throw new Error('Không thể sinh đủ 4 ý khác nhau cho cấu hình câu hỏi Chủ đề 9.');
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

const DATA_CONTEXTS = [
    { subject: 'Số quyển sách của 5 tổ quyên góp', unit: 'quyển', min: 18, max: 65, len: 5 },
    { subject: 'Chiều cao (đơn vị: cm) của 4 bạn học sinh', unit: 'cm', min: 128, max: 149, len: 4 },
    { subject: 'Số cây xanh trồng được của 5 lớp khối 4', unit: 'cây', min: 22, max: 58, len: 5 },
    { subject: 'Khối lượng giấy vụn (đơn vị: kg) thu gom trong 4 tuần', unit: 'kg', min: 30, max: 85, len: 4 },
    { subject: 'Số điểm thưởng của 6 đội thi Rung chuông vàng', unit: 'điểm', min: 40, max: 98, len: 6 },
    { subject: 'Số sản phẩm làm được trong 5 ngày của một tổ', unit: 'sản phẩm', min: 45, max: 120, len: 5 }
];

function makeDistinctSeries(len, min, max, random) {
    const pool = [];
    for (let v = min; v <= max; v += 1) pool.push(v);
    return shuffle(pool, random).slice(0, len);
}

// Bài 49. Dãy số liệu thống kê (Trắc nghiệm)
function generateDataSequenceMcq(config = {}, random = Math.random) {
    const queryKind = chooseConfiguredValue(
        config,
        'queryKinds',
        ['max', 'min', 'range', 'count'],
        ['max', 'min', 'range', 'count'],
        random,
        'Dạng câu hỏi dãy số liệu không hợp lệ.'
    );
    const parts = uniqueParts(4, index => {
        const ctx = DATA_CONTEXTS[(index + randomInt(0, DATA_CONTEXTS.length - 1, random)) % DATA_CONTEXTS.length];
        const len = queryKind === 'count' ? randomInt(4, 8, random) : ctx.len;
        const series = makeDistinctSeries(len, ctx.min, ctx.max, random);
        const seriesText = series.map(formatNumber).join('; ');
        const maxVal = Math.max(...series);
        const minVal = Math.min(...series);
        if (queryKind === 'max') {
            return {
                queryKind,
                prompt: `${ctx.subject} lần lượt là: ${seriesText}. Số lớn nhất trong dãy số liệu trên là:`,
                options: shuffle([maxVal, ...series.filter(v => v !== maxVal).slice(0, 3)], random).map(formatNumber),
                answer: formatNumber(maxVal)
            };
        }
        if (queryKind === 'min') {
            return {
                queryKind,
                prompt: `${ctx.subject} lần lượt là: ${seriesText}. Số bé nhất trong dãy số liệu trên là:`,
                options: shuffle([minVal, ...series.filter(v => v !== minVal).slice(0, 3)], random).map(formatNumber),
                answer: formatNumber(minVal)
            };
        }
        if (queryKind === 'range') {
            const diff = maxVal - minVal;
            return {
                queryKind,
                prompt: `Cho dãy số liệu: ${seriesText}. Hiệu giữa số lớn nhất và số bé nhất của dãy là:`,
                options: numericOptions(diff, 1, 150, random, [2, 4, 6, 8, 10]),
                answer: formatNumber(diff)
            };
        }
        return {
            queryKind,
            prompt: `Dãy số liệu ${seriesText} có tất cả bao nhiêu số liệu?`,
            options: numericOptions(len, 3, 12, random, [1, 2, 3]),
            answer: formatNumber(len)
        };
    }, item => item.prompt);

    return hk2McqQuestion(
        'g4-m-data-sequence',
        'g4-math-hk2-b49',
        'Đọc các dãy số liệu thống kê sau và chọn câu trả lời đúng:',
        parts,
        'Đếm số phần tử và so sánh các giá trị trong dãy số liệu để tìm số lớn nhất, số bé nhất hoặc độ chênh lệch.',
        { selectedQueryKind: queryKind }
    );
}

// Bài 49. Dãy số liệu thống kê (Điền khuyết)
function generateDataSequenceFill(config = {}, random = Math.random) {
    const queryKind = chooseConfiguredValue(
        config,
        'queryKinds',
        ['max', 'min', 'range', 'sum'],
        ['max', 'min', 'range', 'sum'],
        random,
        'Dạng điền khuyết dãy số liệu không hợp lệ.'
    );
    const rows = uniqueParts(4, index => {
        const ctx = DATA_CONTEXTS[index % DATA_CONTEXTS.length];
        const series = makeDistinctSeries(4, ctx.min, ctx.max, random);
        const seriesText = series.map(formatNumber).join('; ');
        const maxVal = Math.max(...series);
        const minVal = Math.min(...series);
        const sumVal = series.reduce((acc, item) => acc + item, 0);
        if (queryKind === 'max') {
            return { queryKind, answer: maxVal, display: `Dãy số liệu ${seriesText} có số lớn nhất là ___` };
        }
        if (queryKind === 'min') {
            return { queryKind, answer: minVal, display: `Dãy số liệu ${seriesText} có số bé nhất là ___` };
        }
        if (queryKind === 'range') {
            return { queryKind, answer: maxVal - minVal, display: `Trong dãy số liệu ${seriesText}, số lớn nhất hơn số bé nhất là ___ đơn vị.` };
        }
        return { queryKind, answer: sumVal, display: `Tổng các số liệu trong dãy ${seriesText} bằng ___` };
    }, item => item.display);

    return hk2FillQuestion(
        'g4-m-data-sequence-fill',
        'g4-math-hk2-b49',
        'Đọc dãy số liệu thống kê và điền số thích hợp vào chỗ trống:',
        rows,
        'Quan sát toàn bộ các số trong dãy để xác định giá trị lớn nhất, bé nhất, tổng hoặc hiệu.',
        { selectedQueryKind: queryKind }
    );
}

const CHART_THEMES = [
    {
        title: 'Biểu đồ cột số cây trồng của 4 lớp khối 4',
        categories: ['Lớp 4A', 'Lớp 4B', 'Lớp 4C', 'Lớp 4D'],
        unit: 'cây',
        min: 20,
        max: 55
    },
    {
        title: 'Biểu đồ cột số học sinh đăng ký các câu lạc bộ',
        categories: ['Cờ vua', 'Bơi lội', 'Mĩ thuật', 'Âm nhạc'],
        unit: 'học sinh',
        min: 18,
        max: 48
    },
    {
        title: 'Biểu đồ cột số quyển vở quyên góp trong 4 ngày',
        categories: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm'],
        unit: 'quyển',
        min: 35,
        max: 90
    },
    {
        title: 'Biểu đồ cột lượng mưa (mm) trong 4 tháng',
        categories: ['Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9'],
        unit: 'mm',
        min: 110,
        max: 260
    }
];

// Bài 50. Biểu đồ cột (Trắc nghiệm - dữ liệu cột rõ ràng, không dùng SVG để tương thích 100% AuthoringPlan & In A4)
function generateBarChartReadMcq(config = {}, random = Math.random) {
    const theme = choose(CHART_THEMES, random);
    const values = makeDistinctSeries(4, theme.min, theme.max, random);
    // Cân chỉnh phần tử cuối để tổng chia hết cho 4 khi tính trung bình cộng
    const partialSum = values[0] + values[1] + values[2];
    let fourth = values[3];
    const rem = (partialSum + fourth) % 4;
    if (rem !== 0) fourth += 4 - rem;
    while (values.slice(0, 3).includes(fourth)) fourth += 4;
    values[3] = fourth;

    const chartHeader = `${theme.title}: ${theme.categories.map((cat, idx) => `${cat}: ${formatNumber(values[idx])} ${theme.unit}`).join(' · ')}.`;
    const maxIdx = values.indexOf(Math.max(...values));
    const minIdx = values.indexOf(Math.min(...values));
    const total = values.reduce((s, v) => s + v, 0);
    const avg = total / 4;
    const diff = values[maxIdx] - values[minIdx];

    const subquestions = [
        {
            chartSkill: 'highest-bar',
            prompt: 'Cột cao nhất trên biểu đồ ứng với đối tượng nào?',
            options: shuffle([...theme.categories], random),
            answer: theme.categories[maxIdx]
        },
        {
            chartSkill: 'difference',
            prompt: `${theme.categories[maxIdx]} nhiều hơn ${theme.categories[minIdx]} bao nhiêu ${theme.unit}?`,
            options: numericOptions(diff, 1, 250, random, [2, 4, 6, 8, 10]).map(v => `${v} ${theme.unit}`),
            answer: `${formatNumber(diff)} ${theme.unit}`
        },
        {
            chartSkill: 'total',
            prompt: `Tổng số liệu của cả 4 cột trên biểu đồ là bao nhiêu ${theme.unit}?`,
            options: numericOptions(total, 40, 1500, random, [4, 8, 12, 20]).map(v => `${v} ${theme.unit}`),
            answer: `${formatNumber(total)} ${theme.unit}`
        },
        {
            chartSkill: 'average',
            prompt: `Trung bình mỗi cột trên biểu đồ biểu diễn bao nhiêu ${theme.unit}?`,
            options: numericOptions(avg, 10, 400, random, [2, 4, 5, 8]).map(v => `${v} ${theme.unit}`),
            answer: `${formatNumber(avg)} ${theme.unit}`
        }
    ];

    return hk2McqQuestion(
        'g4-m-bar-chart-read',
        'g4-math-hk2-b50',
        chartHeader,
        subquestions,
        'Đọc chiều cao số liệu từng cột trên biểu đồ để so sánh cột cao nhất, cột thấp nhất, tính tổng và số trung bình cộng.'
    );
}

// Bài 50. Biểu đồ cột (Điền khuyết)
function generateBarChartFill(config = {}, random = Math.random) {
    const theme = choose(CHART_THEMES, random);
    const values = makeDistinctSeries(4, theme.min, theme.max, random);
    const rem = (values[0] + values[1] + values[2] + values[3]) % 4;
    if (rem !== 0) {
        let adjusted = values[3] + (4 - rem);
        while (values.slice(0, 3).includes(adjusted)) adjusted += 4;
        values[3] = adjusted;
    }
    const maxVal = Math.max(...values);
    const minVal = Math.min(...values);
    const sumTwo = values[0] + values[1];
    const avg = (values[0] + values[1] + values[2] + values[3]) / 4;
    const summary = theme.categories.map((cat, idx) => `${cat}: ${formatNumber(values[idx])} ${theme.unit}`).join('; ');

    const rows = [
        {
            chartSkill: 'max-value',
            answer: maxVal,
            display: `Cho số liệu biểu đồ cột (${summary}). Cột cao nhất biểu diễn ___ ${theme.unit}.`
        },
        {
            chartSkill: 'min-value',
            answer: minVal,
            display: `Với biểu đồ cột (${summary}), cột thấp nhất biểu diễn ___ ${theme.unit}.`
        },
        {
            chartSkill: 'two-bars-sum',
            answer: sumTwo,
            display: `Trên biểu đồ cột (${summary}), tổng của ${theme.categories[0]} và ${theme.categories[1]} là ___ ${theme.unit}.`
        },
        {
            chartSkill: 'four-bars-avg',
            answer: avg,
            display: `Trên biểu đồ cột (${summary}), trung bình mỗi cột là ___ ${theme.unit}.`
        }
    ];

    return hk2FillQuestion(
        'g4-m-bar-chart-fill',
        'g4-math-hk2-b50',
        `${theme.title} — Đọc số liệu và điền vào chỗ trống:`,
        rows,
        'Đối chiếu tên từng cột với giá trị số ghi trên đỉnh cột để tìm giá trị lớn nhất, bé nhất, tổng hai cột và trung bình cộng.'
    );
}

// Bài 51. Số lần xuất hiện của một sự kiện
function generateEventFrequencyMcq(config = {}, random = Math.random) {
    const experiments = [
        () => {
            const heads = randomInt(8, 22, random);
            let tails = randomInt(7, 21, random);
            if (tails === heads) tails += 1;
            const total = heads + tails;
            return {
                eventKind: 'coin',
                prompt: `Mai tung một đồng xu ${total} lần liên tiếp, trong đó mặt sấp xuất hiện ${heads} lần. Hỏi mặt ngửa xuất hiện bao nhiêu lần?`,
                options: numericOptions(tails, 1, total, random, [1, 2, 3, 5]).map(v => `${v} lần`),
                answer: `${formatNumber(tails)} lần`
            };
        },
        () => {
            const red = randomInt(5, 16, random);
            const blue = randomInt(6, 15, random);
            const yellow = randomInt(4, 14, random);
            const total = red + blue + yellow;
            return {
                eventKind: 'balls-total',
                prompt: `Việt lấy ngẫu nhiên một quả bóng từ hộp rồi trả lại nhiều lần: bóng đỏ xuất hiện ${red} lần, bóng xanh ${blue} lần, bóng vàng ${yellow} lần. Tổng số lần Việt đã lấy bóng là:`,
                options: numericOptions(total, 10, 80, random, [1, 2, 4, 6]).map(v => `${v} lần`),
                answer: `${formatNumber(total)} lần`
            };
        },
        () => {
            const tallyFive = randomInt(2, 5, random);
            const extra = randomInt(1, 4, random);
            const count = tallyFive * 5 + extra;
            return {
                eventKind: 'tally-marks',
                prompt: `Khi kiểm đếm số lần quay vào ô May mắn, Nam ghi được ${tallyFive} nhóm 5 vạch và lẻ thêm ${extra} vạch. Sự kiện quay vào ô May mắn đã xuất hiện bao nhiêu lần?`,
                options: numericOptions(count, 5, 40, random, [1, 2, 5, 4]).map(v => `${v} lần`),
                answer: `${formatNumber(count)} lần`
            };
        },
        () => {
            const sixCount = randomInt(4, 13, random);
            const oneCount = sixCount + randomInt(2, 7, random);
            const diff = oneCount - sixCount;
            return {
                eventKind: 'dice-compare',
                prompt: `Gieo một con xúc xắc 40 lần, mặt 1 chấm xuất hiện ${oneCount} lần và mặt 6 chấm xuất hiện ${sixCount} lần. Mặt 1 chấm xuất hiện nhiều hơn mặt 6 chấm bao nhiêu lần?`,
                options: numericOptions(diff, 1, 25, random, [1, 2, 3, 4]).map(v => `${v} lần`),
                answer: `${formatNumber(diff)} lần`
            };
        }
    ];

    const parts = experiments.map(fn => fn());
    return hk2McqQuestion(
        'g4-m-event-frequency',
        'g4-math-hk2-b51',
        'Đọc kết quả thực nghiệm và xác định số lần xuất hiện của sự kiện:',
        parts,
        'Tổng số lần xuất hiện của các sự kiện thành phần bằng tổng số lần thực hiện phép thử; mỗi nhóm kiểm đếm chuẩn gồm 5 vạch.'
    );
}

// Bài 52. Luyện tập chung (Đúng/Sai trên bảng thống kê & sự kiện)
function generateStatsTrueFalse(config = {}, random = Math.random) {
    const red = randomInt(7, 15, random);
    const blue = red + randomInt(2, 6, random);
    const green = randomInt(4, 11, random);
    const total = red + blue + green;

    const wrongTotal = total + choose([-2, 2, 3], random);
    const statementsPool = [
        {
            kind: 'stats-tf',
            text: `Tổng số lần thực hiện lấy thẻ màu là ${total} lần.`,
            answer: 'Đúng'
        },
        {
            kind: 'stats-tf',
            text: `Tổng số lần thực hiện lấy thẻ màu là ${wrongTotal} lần.`,
            answer: 'Sai'
        },
        {
            kind: 'stats-tf',
            text: `Sự kiện lấy được thẻ màu xanh xuất hiện nhiều hơn thẻ màu đỏ là ${blue - red} lần.`,
            answer: 'Đúng'
        },
        {
            kind: 'stats-tf',
            text: 'Sự kiện lấy được thẻ màu đỏ xuất hiện nhiều lần nhất.',
            answer: 'Sai'
        }
    ];
    const useTrueTotal = randomInt(0, 1, random) === 0;
    const fourthTrue = green < blue;
    const selected = [
        useTrueTotal ? statementsPool[0] : statementsPool[1],
        statementsPool[2],
        statementsPool[3],
        {
            kind: 'stats-tf',
            text: fourthTrue
                ? `Thẻ màu lục xuất hiện ${green} lần, ít hơn thẻ màu xanh.`
                : `Thẻ màu lục xuất hiện nhiều lần hơn thẻ màu xanh.`,
            answer: fourthTrue ? 'Đúng' : 'Sai'
        }
    ];
    const statements = shuffle(selected, random).map((item, idx) => ({
        label: TF_LABELS[idx],
        text: item.text,
        answer: item.answer,
        kind: 'stats-tf'
    }));
    const prompt = `Kết quả kiểm đếm số lần lấy thẻ màu trong hộp: Thẻ đỏ ${red} lần; Thẻ xanh ${blue} lần; Thẻ lục ${green} lần. Xét tính Đúng/Sai của các nhận định sau:`;
    return {
        classlevel: 'Lớp 4',
        subject: 'Toán',
        semester: SEMESTER,
        topic: TOPIC,
        lesson: 'g4-math-hk2-b52',
        type: 'Đúng/Sai',
        templateId: 'g4-m-stats-true-false',
        q: prompt,
        options: [],
        ans: statements.map(item => item.answer).join(', '),
        statements,
        partAnswerCounts: [1, 1, 1, 1],
        explanation: 'Đối chiếu số lần xuất hiện của từng màu thẻ và tính tổng số lần thực hiện phép thử.',
        templateVariables: { question: prompt }
    };
}

// Bài 52. Luyện tập chung (Ôn tập Chủ đề 9: Bài 49 - Bài 51)
const TOPIC9_SKILLS = ['b49', 'b50', 'b51'];
const TOPIC9_LESSONS = {
    b49: 'g4-math-hk2-b49',
    b50: 'g4-math-hk2-b50',
    b51: 'g4-math-hk2-b51'
};

function buildTopic9ReviewPart(skill, random) {
    if (skill === 'b49') {
        const series = makeDistinctSeries(5, 24, 78, random);
        const maxVal = Math.max(...series);
        const minVal = Math.min(...series);
        const askMax = randomInt(0, 1, random) === 0;
        const target = askMax ? maxVal : minVal;
        return {
            skill,
            lesson: TOPIC9_LESSONS.b49,
            family: 'data-sequence',
            prompt: `Cho dãy số liệu: ${series.join('; ')}. Số ${askMax ? 'lớn nhất' : 'bé nhất'} trong dãy là:`,
            options: shuffle([target, ...series.filter(v => v !== target).slice(0, 3)], random).map(formatNumber),
            answer: formatNumber(target)
        };
    }
    if (skill === 'b50') {
        const theme = choose(CHART_THEMES, random);
        const vals = makeDistinctSeries(4, theme.min, theme.max, random);
        const sumTwo = vals[0] + vals[2];
        const summary = theme.categories.map((c, i) => `${c}: ${vals[i]} ${theme.unit}`).join('; ');
        return {
            skill,
            lesson: TOPIC9_LESSONS.b50,
            family: 'bar-chart',
            prompt: `Biểu đồ cột cho biết (${summary}). Tổng số liệu của ${theme.categories[0]} và ${theme.categories[2]} là:`,
            options: numericOptions(sumTwo, 20, 800, random, [2, 5, 10, 15]).map(v => `${v} ${theme.unit}`),
            answer: `${formatNumber(sumTwo)} ${theme.unit}`
        };
    }
    const s1 = randomInt(9, 24, random);
    const s2 = randomInt(8, 23, random);
    const total = s1 + s2;
    return {
        skill: 'b51',
        lesson: TOPIC9_LESSONS.b51,
        family: 'event-frequency',
        prompt: `Tung đồng xu ${total} lần thấy mặt ngửa xuất hiện ${s1} lần. Mặt sấp xuất hiện số lần là:`,
        options: numericOptions(s2, 1, total, random, [1, 2, 3, 4]).map(v => `${v} lần`),
        answer: `${formatNumber(s2)} lần`
    };
}

function generateTopic9Review(config = {}, random = Math.random) {
    const review = configuredReviewSequence(
        config,
        'skills',
        TOPIC9_SKILLS,
        TOPIC9_SKILLS,
        random,
        'Bộ ôn tập Bài 52 cần ít nhất một kỹ năng hợp lệ từ Bài 49 đến Bài 51.'
    );
    const subquestions = [];
    const seen = new Set();
    for (let i = 0; i < 4; i += 1) {
        const skill = review.sequence[i];
        let part = buildTopic9ReviewPart(skill, random);
        for (let retry = 0; retry < 50 && seen.has(part.prompt); retry += 1) {
            part = buildTopic9ReviewPart(skill, random);
        }
        seen.add(part.prompt);
        subquestions.push(part);
    }
    return hk2McqQuestion(
        'stats.hk2_review_b49_b51',
        'g4-math-hk2-b52',
        'Luyện tập chung về thống kê và xác suất:',
        subquestions,
        'Ôn tập đọc dãy số liệu thống kê, khai thác biểu đồ cột và kiểm đếm số lần xuất hiện của một sự kiện.',
        { reviewMode: review.reviewMode, skills: review.values.join(', ') }
    );
}

return {
    'g4-m-data-sequence': generateDataSequenceMcq,
    'g4-m-data-sequence-fill': generateDataSequenceFill,
    'g4-m-bar-chart-read': generateBarChartReadMcq,
    'g4-m-bar-chart-fill': generateBarChartFill,
    'g4-m-event-frequency': generateEventFrequencyMcq,
    'g4-m-stats-true-false': generateStatsTrueFalse,
    'stats.hk2_review_b49_b51': generateTopic9Review
};
}));
