const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const Grade4MathTemplates = require('./src/question-templates/grade-4/math');
const { generateQuestion, hk2Catalog, getDefaultHk2Templates } = Grade4MathTemplates;

function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
        value = (value * 1664525 + 1013904223) >>> 0;
        return value / 0x100000000;
    };
}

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

// 1. Kiểm tra danh mục bài học Học kỳ 2 (Chủ đề 8 -> 13, Bài 38 -> 73: 6 chủ đề, 36 bài học, 255 cấu hình)
globalThis.app = {};
require('./src/modules/curriculum-scope.js');
require('./src/modules/constants.js');
require('./src/modules/curriculum.js');

const { constants, curriculum } = globalThis.app;
const hk2TopicEntries = curriculum.getTopicEntries({ classlevel: 'Lớp 4', subject: 'Toán', semester: 'Học kỳ 2' });
assert.equal(hk2TopicEntries.length, 6, 'Toán Lớp 4 Học kỳ 2 phải có đúng 6 chủ đề (Chủ đề 8 đến Chủ đề 13).');

const allHk2Lessons = curriculum.getAllLessons({ classlevel: 'Lớp 4', subject: 'Toán', semester: 'Học kỳ 2' });
assert.equal(allHk2Lessons.length, 36, 'Toán Lớp 4 Học kỳ 2 phải có đủ 36 bài học (Bài 38 đến Bài 73).');
for (let lessonNum = 38; lessonNum <= 73; lessonNum += 1) {
    const expectedId = `g4-math-hk2-b${lessonNum}`;
    assert.ok(allHk2Lessons.some(item => item.id === expectedId), `Thiếu bài học ${expectedId} trong catalog HK2.`);
}

const defaultHk2Templates = getDefaultHk2Templates();
assert.ok(!hk2Catalog.some(t => t.generator_key === 'g4-m-b39-cycle'));
assert.equal(hk2Catalog.length, 255, 'Danh mục HK2 phải có đủ 255 cấu hình câu hỏi chuyên biệt.');
assert.equal(defaultHk2Templates.length, 255, 'getDefaultHk2Templates() phải trả về đủ 255 cấu hình mặc định.');

const coveredLessons = new Set(defaultHk2Templates.map(item => item.lesson));
assert.equal(coveredLessons.size, 36, 'Bộ template HK2 phải phủ kín 100% cả 36/36 bài học (Bài 38 – Bài 73).');
allHk2Lessons.forEach(lesson => {
    assert.ok(coveredLessons.has(lesson.id), `Bài học ${lesson.id} (${lesson.label}) chưa có template sinh Phiếu học tập.`);
});

// Kiểm tra ánh xạ templateLessonRules.hk2 khi không truyền lesson tường minh
defaultHk2Templates.forEach(template => {
    const inferred = curriculum.getTemplateLesson({
        classlevel: 'Lớp 4',
        subject: 'Toán',
        semester: 'Học kỳ 2',
        topic: template.topic,
        generator_key: template.generator_key
    });
    assert.equal(inferred, template.lesson, `templateLessonRules.hk2 phải suy luận đúng bài học cho ${template.generator_key}.`);
});

// 2. Kiểm tra toán học, cấu trúc 4/2/1 ý và độ đa dạng biến thể của cả 255 generator HK2
const fractionAnswerTemplates = new Set([
    'g4-m-fraction-simplify',
    'g4-m-fraction-common-denominator-fill',
    'g4-m-fraction-addition',
    'g4-m-fraction-subtraction',
    'g4-m-fraction-add-sub-word-problem',
    'g4-m-fraction-multiplication',
    'g4-m-fraction-division',
    'g4-m-fraction-four-ops-expression'
]);

const reducedFractionTemplates = new Set([
    'g4-m-fraction-simplify',
    'g4-m-fraction-addition',
    'g4-m-fraction-subtraction',
    'g4-m-fraction-add-sub-word-problem',
    'g4-m-fraction-multiplication',
    'g4-m-fraction-division',
    'g4-m-fraction-four-ops-expression'
]);

for (const entry of hk2Catalog) {
    const key = entry.generator_key;
    const variants = new Set();

    for (let run = 0; run < 40; run += 1) {
        const q = generateQuestion(key, {}, seededRandom(40000 + run * 97));
        assert.equal(q.classlevel, 'Lớp 4', `${key}: sai classlevel`);
        assert.equal(q.subject, 'Toán', `${key}: sai subject`);
        assert.equal(q.semester, 'Học kỳ 2', `${key}: sai semester`);
        assert.equal(q.topic, entry.topic, `${key}: sai topic`);
        assert.equal(q.lesson, entry.lesson, `${key}: sai lesson`);
        assert.equal(q.type, entry.question_type, `${key}: sai loại câu hỏi`);
        assert.deepEqual(q.partAnswerCounts, [1, 1, 1, 1], `${key}: phải có 4 nhóm điểm [1,1,1,1]`);
        assert.doesNotMatch(q.q, /<(?:svg|img)\b/i, `${key}: không được nhúng SVG/IMG để tương thích 100% AuthoringPlan & In A4.`);

        const ansParts = String(q.ans).split(', ').map(s => s.trim()).filter(Boolean);
        assert.equal(ansParts.length, 4, `${key}: phải có đúng 4 đáp án cho 4 ý.`);

        if (q.type === 'Điền khuyết') {
            assert.equal(q.practiceRows.length, 4, `${key}: Điền khuyết phải có 4 practiceRows.`);
            assert.equal((q.q.match(/___/g) || []).length, 4, `${key}: câu dẫn Điền khuyết phải có đúng 4 chỗ trống ___.`);
            assert.equal(new Set(q.practiceRows.map(r => r.display)).size, 4, `${key}: 4 ý Điền khuyết không được trùng nhau.`);
            if (fractionAnswerTemplates.has(key)) {
                ansParts.forEach(token => {
                    assert.match(token, /^\d+\/\d+$/, `${key}: đáp án phân số "${token}" phải có dạng a/b.`);
                    const [num, den] = token.split('/').map(Number);
                    assert.ok(num >= 1 && den >= 2, `${key}: phân số "${token}" phải có mẫu số >= 2.`);
                    if (reducedFractionTemplates.has(key)) {
                        assert.equal(gcd(num, den), 1, `${key}: đáp án "${token}" phải là phân số tối giản.`);
                    }
                });
            }
        } else if (q.type === 'Trắc nghiệm') {
            assert.equal(q.subquestions.length, 4, `${key}: Trắc nghiệm phải có 4 subquestions.`);
            assert.equal(new Set(q.subquestions.map(s => s.prompt)).size, 4, `${key}: 4 câu con Trắc nghiệm không được trùng đề.`);
            q.subquestions.forEach((sub, idx) => {
                assert.equal(sub.options.length, 4, `${key} ý ${idx + 1}: cần 4 lựa chọn.`);
                assert.equal(new Set(sub.options).size, 4, `${key} ý ${idx + 1}: 4 lựa chọn phải đôi một khác nhau.`);
                assert.ok(sub.options.includes(sub.answer), `${key} ý ${idx + 1}: đáp án "${sub.answer}" phải nằm trong options.`);
            });
        } else if (q.type === 'Đúng/Sai') {
            assert.equal(q.statements.length, 4, `${key}: Đúng/Sai phải có 4 statements.`);
            assert.equal(new Set(q.statements.map(s => s.text)).size, 4, `${key}: 4 nhận định Đúng/Sai không được trùng nhau.`);
            q.statements.forEach(st => assert.ok(['Đúng', 'Sai'].includes(st.answer)));
        } else if (q.type === 'Kéo thả') {
            assert.equal(q.comparisonRows.length, 4, `${key}: So sánh kéo thả phải có 4 comparisonRows.`);
            q.comparisonRows.forEach(row => assert.ok(['<', '>', '='].includes(row.answer)));
        }

        if (['g4-m-b39-bridge','g4-m-b39-capacity'].includes(key)) {
            for (const sub of q.subquestions) {
                const limit = Number(sub.prompt.match(/(\d+) (?:tấn|lít)/)[1])*1000;
                const valid = sub.options.filter(opt=>{
                    const [a,b]=opt.replace(/\s/g,'').split(':').map(Number);
                    assert.equal(a%b,0);
                    return a/b<=limit;
                });
                assert.deepEqual(valid,[sub.answer]);
            }
        }
        if (key==='g4-m-b39-packing' || key==='g4-m-b39-correct') {
            for (const sub of q.subquestions) {
                const numbers = s=>s.replace(/(\d)\s(?=\d)/g,'$1').match(/\d+/g).map(Number);
                const [a,b]=numbers(sub.prompt);
                assert.deepEqual(numbers(sub.answer),[Math.floor(a/b),a%b]);
            }
        }
        variants.add(JSON.stringify([q.q, q.ans, q.subquestions, q.statements, q.comparisonRows, q.practiceRows]));
    }

    const minVariants = entry.question_type === 'Đúng/Sai' ? 15 : 25;
    assert.ok(variants.size >= minVariants, `${key}: cần ít nhất ${minVariants} biến thể khác nhau/40 lượt (thực tế: ${variants.size}).`);

    // Kiểm tra chế độ 2 ý và 1 ý
    const twoPart = generateQuestion(key, { selectedParts: [0, 2] }, seededRandom(51000));
    assert.deepEqual(twoPart.partAnswerCounts, [1, 1], `${key}: chế độ 2 ý phải có partAnswerCounts [1,1].`);
    assert.equal(String(twoPart.ans).split(', ').length, 2, `${key}: chế độ 2 ý phải có 2 đáp án.`);

    const onePart = generateQuestion(key, { answerMode: 'single' }, seededRandom(52000));
    assert.equal(onePart.answerMode, 'single', `${key}: chế độ 1 ý phải gắn answerMode = single.`);
    assert.deepEqual(onePart.partAnswerCounts, [1], `${key}: chế độ 1 ý phải có partAnswerCounts [1].`);
    if (onePart.type === 'Trắc nghiệm') {
        assert.equal(onePart.options.length, 4, `${key}: chế độ 1 ý Trắc nghiệm phải đôn 4 options lên câu chính.`);
        assert.ok(onePart.options.includes(onePart.ans), `${key}: chế độ 1 ý Trắc nghiệm đáp án phải khớp options.`);
    }
}

// 3. Kiểm tra tính đồng nhất 4 ý (Cohesion) và ngữ nghĩa bài Ôn tập (mixed vs single)
const cohesionChecks = [
    ['g4-m-mul-single-digit', 'practiceRows', 'digitCount'],
    ['g4-m-div-single-digit', 'practiceRows', 'quotientDigits'],
    ['g4-m-div-single-digit-remainder', 'subquestions', 'askKind'],
    ['g4-m-mul-properties', 'practiceRows', 'property'],
    ['g4-m-mul-div-powers-of-ten', 'practiceRows', 'operation'],
    ['g4-m-distributive-property', 'practiceRows', 'mode'],
    ['g4-m-mul-two-digit', 'practiceRows', 'firstDigits'],
    ['g4-m-div-two-digit', 'practiceRows', 'quotientDigits'],
    ['g4-m-estimation-practice', 'subquestions', 'operation'],
    ['g4-m-average-value', 'practiceRows', 'termCount'],
    ['g4-m-unit-rate-problems', 'practiceRows', 'rateKind'],
    ['g4-m-unit-rate-mcq', 'subquestions', 'rateKind'],
    ['g4-m-data-sequence', 'subquestions', 'queryKind'],
    ['g4-m-data-sequence-fill', 'practiceRows', 'queryKind'],
    ['g4-m-fraction-concept', 'subquestions', 'mode'],
    ['g4-m-fraction-division-relation', 'practiceRows', 'mode'],
    ['g4-m-fraction-basic-property', 'practiceRows', 'direction'],
    ['g4-m-fraction-compare', 'comparisonRows', 'compareKind'],
    ['g4-m-fraction-addition', 'practiceRows', 'denomMode'],
    ['g4-m-fraction-subtraction', 'practiceRows', 'denomMode'],
    ['g4-m-fraction-add-sub-word-problem', 'practiceRows', 'problemKind'],
    ['g4-m-fraction-multiplication', 'practiceRows', 'mulKind'],
    ['g4-m-fraction-division', 'practiceRows', 'divKind'],
    ['g4-m-fraction-of-number', 'practiceRows', 'contextMode'],
    ['g4-m-fraction-four-ops-expression', 'practiceRows', 'exprKind']
];
cohesionChecks.forEach(([templateId, collection, field], idx) => {
    const q = generateQuestion(templateId, {}, seededRandom(60000 + idx));
    const values = q[collection].map(item => item[field]);
    assert.equal(new Set(values).size, 1, `${templateId} phải đồng nhất trường ${field} trên cả 4 ý.`);
});

const reviewGenerators = [
    'number.hk2_review_b38_b47',
    'stats.hk2_review_b49_b51',
    'fraction.hk2_review_b53_b58',
    'fraction.hk2_review_b60_b61',
    'fraction.hk2_review_b63_b65',
    'number.hk2_review_b67_natural_numbers',
    'number.hk2_review_b68_natural_operations',
    'fraction.hk2_review_b69_fractions',
    'fraction.hk2_review_b70_fraction_operations',
    'geometry.hk2_review_b71_geom_measure',
    'stats.hk2_review_b72_stats_prob',
    'number.hk2_review_b73_full_year'
];
reviewGenerators.forEach((templateId, idx) => {
    const mixed = generateQuestion(templateId, {}, seededRandom(61000 + idx));
    assert.equal(mixed.templateVariables.reviewMode, 'mixed', `${templateId} mặc định phải ở chế độ mixed.`);
    assert.ok(new Set(mixed.subquestions.map(s => s.skill)).size > 1, `${templateId} chế độ mixed phải rải nhiều kỹ năng.`);
    mixed.subquestions.forEach(part => {
        assert.ok(part.skill && part.lesson && part.family, `${templateId} phải gắn đủ skill, lesson, family cho từng ý.`);
    });

    const single = generateQuestion(templateId, { reviewMode: 'single' }, seededRandom(62000 + idx));
    assert.equal(single.templateVariables.reviewMode, 'single');
    assert.equal(new Set(single.subquestions.map(s => s.skill)).size, 1, `${templateId} chế độ single phải hội tụ đúng 1 kỹ năng.`);
});

// 4. Kiểm thử tích hợp toàn luồng Runtime (main.js + AuthoringPlan + Tạo Phiếu Học Tập tự động + In A4)
function createAppRuntime() {
    const elements = new Map();
    const makeEl = (id = '') => ({
        id,
        value: '',
        hidden: false,
        disabled: false,
        checked: false,
        innerHTML: '',
        textContent: '',
        dataset: {},
        style: {},
        classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
        addEventListener() {},
        removeEventListener() {},
        setAttribute() {},
        getAttribute: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
        append() {},
        appendChild() {},
        insertAdjacentHTML() {},
        focus() {},
        closest: () => null
    });
    const alerts = [];
    const context = {
        console,
        Math,
        Date,
        JSON,
        Number,
        String,
        Boolean,
        Array,
        Object,
        Set,
        Map,
        RegExp,
        Error,
        Promise,
        setTimeout: () => 0,
        clearTimeout() {},
        setInterval: () => 0,
        clearInterval() {},
        requestAnimationFrame: fn => fn(),
        addEventListener() {},
        removeEventListener() {},
        alert: msg => alerts.push(String(msg)),
        confirm: () => true,
        localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
        sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
        navigator: { userAgent: 'NodeContractTest', maxTouchPoints: 0 },
        location: { href: 'http://localhost/', search: '', hash: '' },
        Grade4MathTemplates,
        document: {
            readyState: 'complete',
            body: makeEl('body'),
            head: makeEl('head'),
            createElement: tag => makeEl(tag),
            getElementById: id => {
                if (!elements.has(id)) elements.set(id, makeEl(id));
                return elements.get(id);
            },
            querySelector: () => null,
            querySelectorAll: selector => {
                if (['#add-w-topics input:checked','#add-e-topics input:checked'].includes(selector)) {
                    return (context.__checkedTopics || []).map(v => ({ value: v, checked: true }));
                }
                if (selector === '#add-w-lessons input[data-exam-lesson]:checked') {
                    return (context.__checkedLessons || []).map(v => ({ value: v, checked: true }));
                }
                return [];
            },
            addEventListener() {}
        }
    };
    context.window = context;
    context.globalThis = context;
    vm.createContext(context);

    [
        'src/template-content-builder.js',
        'src/question-templates/multi-select.js',
        'src/question-templates/complete-table.js',
        'src/main.js',
        'src/modules/authoring-plan.js',
        'src/modules/utils.js',
        'src/modules/safe-storage.js',
        'src/modules/curriculum-scope.js',
        'src/modules/constants.js',
        'src/modules/curriculum.js',
        'src/modules/template-manifest.js'
    ].forEach(file => {
        vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
    });

    context.app.admin.renderWSubTab = () => {};
    context.app.admin.renderESubTab = () => {};
    context.app.admin.showExamComposerError = msg => { throw new Error(`ExamComposerError: ${msg}`); };
    return { context, elements, alerts };
}

const { context, alerts } = createAppRuntime();
const { app, AuthoringPlan } = context;

// 4a. Chuẩn hóa đáp án điền khuyết phân số và số nhiều chữ số
assert.equal(app.game.normalizeFillAnswer(' 3 / 5 '), '3/5', 'Phải chuẩn hóa khoảng trắng quanh dấu gạch chéo phân số.');
assert.equal(app.game.normalizeFillAnswer('17/24'), '17/24');
assert.equal(app.game.normalizeFillAnswer('24 580'), '24580');
assert.equal(app.game.normalizeFillAnswer('24\u00a0580'), '24580');

// 4b. getEffectiveQuestionTemplates() và kiểm định toàn bộ 255 template qua app.data.generateTemplateQuestion + AuthoringPlan.flatten
app.data.questionTemplates = [];
const effective = app.data.getEffectiveQuestionTemplates();
assert.equal(effective.filter(t=>t.semester==='Học kỳ 2').length, 255);
const firstTerm = effective.filter(t=>t.semester==='Học kỳ 1');
assert.equal(new Set(firstTerm.map(t=>t.lesson)).size,37);

effective.forEach(template => {
    const generated = app.data.generateTemplateQuestion(template);
    assert.ok(generated, `app.data.generateTemplateQuestion phải sinh thành công cho ${template.generator_key}.`);
    assert.equal(app.data.validateQuestionMetadata(generated), '', `${template.generator_key}: lỗi metadata`);
    assert.equal(app.data.validateQuestionScoring(generated), '', `${template.generator_key}: lỗi chấm điểm`);
    assert.equal(app.admin.hasSupportedExamPartStructure(generated), true, `${template.generator_key}: phải đạt chuẩn cấu trúc 1/2/4 ý của Phiếu học tập.`);

    const flattened = AuthoringPlan.flatten(generated);
    assert.equal(flattened.length, 4, `${template.generator_key}: AuthoringPlan.flatten phải tách được đủ 4 câu con độc lập.`);
});

// 4c. Tạo Phiếu học tập tự động 10 câu (autoGenerateExam(true)) cho từng Chủ đề HK2, toàn bộ HK2 và từng Bài học lẻ
app.admin.composerState.module = 'worksheets';
context.document.getElementById('add-w-class').value = 'Lớp 4';
context.document.getElementById('add-w-sub').value = 'Toán';
context.document.getElementById('add-w-period').value = 'Học Kỳ 2';
context.document.getElementById('add-w-lessons').hidden = true;

const hk2TopicNames = hk2TopicEntries.map(entry => entry.topic);
context.document.getElementById('add-w-period').value = 'Học Kỳ 1';
for (const lesson of new Set(firstTerm.map(t=>t.lesson))) {
    const bank=firstTerm.filter(t=>t.lesson===lesson);
    assert.ok(bank.length>=20,lesson);
    context.__checkedTopics=[bank[0].topic];
    context.document.getElementById('add-w-name').value=lesson;
    app.admin.getExamLessonSelectionState=()=>({unrestricted:false,selectedLessons:[lesson]});
    AuthoringPlan.plans.w=AuthoringPlan.normalize({count:10,custom:false});
    app.admin.worksheetComposerDraft=null;
    app.admin.autoGenerateExam(true);
    const rows=app.admin.worksheetComposerDraft?.questions || [];
    assert.equal(rows.length,10,lesson);
    assert.equal(new Set(rows.map(q=>q.q.split('<br>')[0])).size,10,lesson);
    assert.ok(rows.every(q=>q.lesson===lesson),lesson);
}
context.document.getElementById('add-w-period').value = 'Học Kỳ 2';
for (const topicName of hk2TopicNames) {
    context.__checkedTopics = [topicName];
    context.__checkedLessons = [];
    context.document.getElementById('add-w-name').value = `Phiếu học tập ${topicName}`;
    app.admin.getExamLessonSelectionState = () => ({ unrestricted: true, selectedLessons: [] });
    AuthoringPlan.plans.w = AuthoringPlan.normalize({ count: 10, custom: false });

    app.admin.autoGenerateExam(true);
    const draft = app.admin.worksheetComposerDraft;
    assert.ok(draft, `Phải tạo được Phiếu học tập cho ${topicName}.`);
    assert.equal(draft.questions.length, 10, `Phiếu học tập ${topicName} phải có đủ 10 câu.`);
    const printHtml = app.admin.renderExamPrintContent(draft, 'print-document', true);
    assert.equal((printHtml.match(/data-print-question="/g) || []).length, 10, `Bản in A4 Phiếu học tập ${topicName} phải hiển thị đủ 10 câu.`);
}

context.__checkedTopics = ['8. Phép nhân và phép chia'];
const pair = ['g4-math-hk2-b38','g4-math-hk2-b39'];
for (const lesson of pair) {
    const templates = hk2Catalog.filter(t => t.lesson === lesson);
    assert.equal(new Set(templates.map(t => t.generator_key)).size, lesson === pair[0] ? 23 : 24);
    app.admin.getExamLessonSelectionState = () => ({unrestricted:false, selectedLessons:[lesson]});
    for (let run=0;run<10;run++) {
        app.admin.autoGenerateExam(true);
        const qs = app.admin.worksheetComposerDraft.questions;
        assert.equal(qs.length,10);
        assert.ok(qs.every(q => q.lesson === lesson));
        assert.equal(new Set(qs.map(q => q.templateId)).size,10);
    }
}
app.admin.getExamLessonSelectionState = () => ({ unrestricted:false, selectedLessons:pair });
const originalLibrary = app.data.libraryQuestions;
for (let run = 0; run < 20; run++) {
    if (run === 10) {
        app.data.libraryQuestions = Array.from({length:12}, (_,i) => ({
            classlevel:'Lớp 4',subject:'Toán',topic:context.__checkedTopics[0],lesson:pair[i%2],
            type:'Điền khuyết',answerMode:'single',partAnswerCounts:[1],options:[],
            q:'Tính kết quả:<br>'+ (1000+i)+' × 2 = ___',ans:String(2*(1000+i))
        }));
    }
    app.admin.autoGenerateExam(true);
    const qs = app.admin.worksheetComposerDraft.questions;
    assert.equal(new Set(qs.map(q => q.q.split('<br>')[0].replace(/[\d\s]+/g,' '))).size, 10);
    for (const id of pair) assert.equal(qs.filter(q => q.lesson === id).length, 5);
    for (const q of qs) assert.equal(app.data.validateQuestionScoring(q), '');
    assert.equal((app.admin.renderExamPrintContent(app.admin.worksheetComposerDraft,'print-document',true).match(/data-print-question="/g)||[]).length,10);
}

app.data.libraryQuestions = originalLibrary;
const unit8 = Array.from({length:10},(_,i)=>'g4-math-hk2-b'+(38+i));
for(const lesson of unit8.slice(2)) assert.equal(hk2Catalog.filter(t=>t.lesson===lesson).length,20);
for(const isW of [true,false]) {
    for(const field of ['class','sub','period','name'])
        context.document.getElementById('add-e-'+field).value=context.document.getElementById('add-w-'+field).value;
    for(const lessons of [['g4-math-hk2-b48'],[],unit8.slice(2),unit8.slice(2,5),...unit8.slice(2).map(id=>[id])]){
        app.admin.getExamLessonSelectionState=()=>({unrestricted:!lessons.length,selectedLessons:lessons});
        const draft=isW?'worksheetComposerDraft':'examComposerDraft';
        app.admin[draft]=null;
        app.admin.autoGenerateExam(isW);
        const qs=app.admin[draft].questions;
        const expected=!lessons.length||lessons.includes('g4-math-hk2-b48')?unit8:lessons;
        assert.deepEqual([...new Set(Array.from(qs,q=>q.lesson))].sort(),[...expected].sort());
        assert.equal(new Set(qs.map(q=>q.templateId)).size,10);
        const counts=expected.map(id=>qs.filter(q=>q.lesson===id).length);
        assert.ok(Math.max(...counts)-Math.min(...counts)<=1);
    }
}
// Tạo Phiếu học tập cho 1 Bài học cụ thể (VD: Bài 57. Quy đồng mẫu số các phân số)
context.__checkedTopics = ['10. Phân số'];
app.admin.getExamLessonSelectionState = () => ({ unrestricted: false, selectedLessons: ['g4-math-hk2-b57'] });
context.document.getElementById('add-w-name').value = 'Phiếu luyện tập Bài 57';
app.admin.autoGenerateExam(true);
assert.equal(app.admin.worksheetComposerDraft.questions.length, 10);
assert.ok(app.admin.worksheetComposerDraft.questions.every(q => q.lesson === 'g4-math-hk2-b57'));

// 4d. Tạo Phiếu học tập HK2 theo Cơ cấu câu hỏi & điểm tùy chỉnh (AuthoringPlan.generate(true): 5 câu × 4 ý = 20 ý)
context.__checkedTopics = ['11. Phép cộng, phép trừ Phân số', '12. Phép nhân, phép chia Phân số'];
app.admin.getExamLessonSelectionState = () => ({ unrestricted: true, selectedLessons: [] });
context.document.getElementById('add-w-name').value = 'Phiếu tổng hợp Phân số HK2';
AuthoringPlan.plans.w = AuthoringPlan.normalize({
    custom: true,
    count: 5,
    rows: Array.from({ length: 5 }, () => ({ hasSub: true, parts: 4 }))
});
app.admin.autoGenerateExam(true);
const plannedDraft = app.admin.worksheetComposerDraft;
assert.equal(plannedDraft.questions.length, 5);
assert.equal(AuthoringPlan.validateRecord(plannedDraft), '', 'Phiếu học tập HK2 theo cơ cấu điểm tùy chỉnh phải hợp lệ 100%.');
const plannedPrint = app.admin.renderExamPrintContent(plannedDraft, 'print-document', true);
assert.equal((plannedPrint.match(/class="exam-print-part"/g) || []).length, 20, 'Bản in A4 cơ cấu 5×4 phải có đủ 20 ý con.');
assert.equal(alerts.length, 0, `Không được phát sinh cảnh báo lỗi khi tạo Phiếu học tập HK2: ${alerts.join('; ')}`);

// 5. Kiểm tra hợp đồng an toàn của file SQL seed HK2
const sql = fs.readFileSync('supabase/migrations/20261228_question_templates_hk2_b38_b73.sql', 'utf8');
assert.match(sql, /INSERT INTO public\.question_templates/i);
assert.match(sql, /WHERE NOT EXISTS/i);
assert.doesNotMatch(sql, /\b(DELETE|DROP|TRUNCATE|ALTER|UPDATE)\b/i, 'Migration seed HK2 chỉ được phép INSERT idempotent, tuyệt đối không sửa/xóa dữ liệu hiện có.');
for (const entry of hk2Catalog) {
    if (/^g4-m-b(38|39|4[0-8])-/.test(entry.generator_key)) continue; // Client-side extensions after the original SQL seed.
    assert.ok(sql.includes(`'${entry.generator_key}'`), `Migration SQL thiếu generator ${entry.generator_key}.`);
    assert.ok(sql.includes(`'${entry.lesson}'`), `Migration SQL thiếu bài học ${entry.lesson}.`);
}

console.log('HK2 Grade 4 Math worksheet templates (255 generators, Bài 38–73, Composer, AuthoringPlan & A4 Print) verified.');
