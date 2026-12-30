;(function (root, factory) {
    const generators = typeof module !== 'undefined' && module.exports ? {
        'number.smallest_of_four': require('./smallest-of-four'),
        'number.largest_of_four': require('./largest-of-four'),
        'number.min_max_of_four': require('./min-max-of-four'),
        'number.digit_at_place': require('./digit-at-place'),
        'number.compose_from_places': require('./compose-from-places'),
        'number.missing_expanded_addend': require('./missing-expanded-addend'),
        'number.four_arithmetic_blanks': require('./four-arithmetic-blanks'),
        'number.four_arithmetic_comparisons': require('./four-arithmetic-comparisons'),
        'number.four_operations_fill_blanks': require('./four-operations-fill-blanks'),
        'number.four_operations_expressions': require('./four-operations-expressions'),
        'number.neighbor_numbers': require('./neighbor-numbers'),
        'number.natural_sequence': require('./natural-sequence'),
        'number.compare_number_forms': require('./compare-number-forms'),
        'number.match_number_words': require('./match-number-words'),
        'number.six_digit_numbers': require('./six-digit-numbers'),
        'number.million_class': require('./million-class'),
        'number.round_hundred_thousands': require('./round-hundred-thousands'),
        'number.round_number': require('./round-number'),
        'number.hk1_review_b10_b15': require('./review-b10-b15'),
        'number.place_value_true_false': require('./place-value-true-false'),
        'number.safe_password_by_place_value': require('./safe-password-by-place-value'),
        ...require('./even-odd'),
        ...require('./variable-expressions'),
        ...require('./review-b01-b04'),
        ...require('./measurement-units'),
        ...require('./measurement-phase5'),
        ...require('./topic-5'),
        'number.hk1_review_b22_b25': require('./review-b22-b25'),
        ...require('./geometry-phase7'),
        ...require('./review-phase8'),
        ...require('./three-step-word-problems'),
        'g4-m-angle-count-in-polygon': require('./angle-count-in-polygon'),
        'angle.count_in_polygon': require('./angle-count-in-polygon'),
        'g4-m-angle-drag-classify': require('./angle-drag-classify'),
        'angle.drag_classify': require('./angle-drag-classify'),
        'g4-m-angle-clock-classify': require('./angle-clock-classify'),
        'angle.clock_classify': require('./angle-clock-classify'),
        'g4-m-angle-count-eight-angles': require('./angle-count-eight-angles'),
        'angle.count_eight_angles': require('./angle-count-eight-angles'),
        'g4-m-angle-measure-read': require('./angle-measure'),
        'angle.measure_read': require('./angle-measure'),
        'g4-m-angle-review': require('./angle-review'),
        'angle.review': require('./angle-review'),
        ...require('./hk1-practice'),
        ...require('./mul-div-topic8'),
        ...require('./stats-prob-topic9'),
        ...require('./fractions-topic10'),
        ...require('./fraction-add-sub-topic11'),
        ...require('./fraction-mul-div-topic12'),
        ...require('./review-hk2-topic13')
    } : root.Grade4MathTemplateGenerators;
    const api = factory(generators);
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.Grade4MathTemplates = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function (generators) {

const SUPPORTED_PART_COUNTS = [1, 2, 4];
const STRUCTURED_PART_KEYS = ['subquestions', 'practiceRows', 'comparisonRows', 'statements', 'angleItems', 'angleCountRows', 'sequenceRounds'];

const HK2_TEMPLATE_CATALOG = Object.freeze([
    ...Object.values(generators).map(fn=>fn.catalogEntry).filter(Boolean),
    { generator_key:'g4-m-b38-verify', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Đúng/Sai', name:'Bài 38 · Đúng hay sai về tích', guide:'Đúng hay sai về tích (4 ý).' },
    { generator_key:'g4-m-b38-batch', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tính tổng khối lượng các kiện hàng', guide:'Tính tổng khối lượng các kiện hàng (4 ý).' },
    { generator_key:'g4-m-b38-times', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tìm đại lượng gấp nhiều lần đại lượng đã biết', guide:'Tìm đại lượng gấp nhiều lần đại lượng đã biết (4 ý).' },
    { generator_key:'g4-m-b38-delivery', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Tính tiền hàng và phí vận chuyển', guide:'Tính tiền hàng và phí vận chuyển (4 ý).' },
    { generator_key:'g4-m-b38-change', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Tính tiền còn lại sau khi mua hàng', guide:'Tính tiền còn lại sau khi mua hàng (4 ý).' },
    { generator_key:'g4-m-b38-mixed', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Cộng hoặc trừ một tích theo đúng thứ tự', guide:'Cộng hoặc trừ một tích theo đúng thứ tự (4 ý).' },
    { generator_key:'g4-m-b38-weights', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tính tổng khối lượng cả bao và phần lẻ', guide:'Tính tổng khối lượng cả bao và phần lẻ (4 ý).' },
    { generator_key:'g4-m-b38-double', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tìm số ở vị trí tiếp theo trong dãy gấp đôi', guide:'Tìm số ở vị trí tiếp theo trong dãy gấp đôi (4 ý).' },
    { generator_key:'g4-m-b39-verify', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Đúng/Sai', name:'Bài 39 · Kiểm tra thương và số dư', guide:'Kiểm tra thương và số dư (4 ý).' },
    { generator_key:'g4-m-b39-correct', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Sửa kết quả phép chia sai', guide:'Sửa kết quả phép chia sai (4 ý).' },
    { generator_key:'g4-m-b39-unit', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Tìm đơn giá từ số tiền đã đưa và tiền thừa', guide:'Tìm đơn giá từ số tiền đã đưa và tiền thừa (4 ý).' },
    { generator_key:'g4-m-b39-pair', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tìm hai số từ tổng và hiệu', guide:'Tìm hai số từ tổng và hiệu (4 ý).' },
    { generator_key:'g4-m-b39-packing', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tìm số bao đầy và lượng còn dư', guide:'Tìm số bao đầy và lượng còn dư (4 ý).' },
    { generator_key:'g4-m-b39-parts', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Tìm giá trị một phần bằng nhau', guide:'Tìm giá trị một phần bằng nhau (4 ý).' },
    { generator_key:'g4-m-b39-donate', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tìm giá trị các phần còn lại sau khi lấy một phần', guide:'Tìm giá trị các phần còn lại sau khi lấy một phần (4 ý).' },
    { generator_key:'g4-m-b39-bridge', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Chọn xe đủ điều kiện qua cầu', guide:'Chọn xe đủ điều kiện qua cầu (4 ý).' },
    { generator_key:'g4-m-b39-capacity', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Chọn lượng nước vừa sức chứa của bình', guide:'Chọn lượng nước vừa sức chứa của bình (4 ý).' },
    { generator_key:'g4-m-b38-factor', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tìm thừa số còn thiếu', guide:'Tìm thừa số còn thiếu (4 ý).' },
    { generator_key:'g4-m-b38-copies', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Gấp một số lên nhiều lần', guide:'Gấp một số lên nhiều lần (4 ý).' },
    { generator_key:'g4-m-b38-repeat', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Viết tổng các số hạng bằng nhau thành tích rồi tính', guide:'Viết tổng các số hạng bằng nhau thành tích rồi tính (4 ý).' },
    { generator_key:'g4-m-b38-add', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Nhân trước rồi cộng', guide:'Nhân trước rồi cộng (4 ý).' },
    { generator_key:'g4-m-b38-subtract', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Tính giá trị biểu thức có phép trừ', guide:'Tính giá trị biểu thức có phép trừ (4 ý).' },
    { generator_key:'g4-m-b38-sum', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tính trong ngoặc trước', guide:'Tính trong ngoặc trước (4 ý).' },
    { generator_key:'g4-m-b38-difference', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Tìm tích của một hiệu với một số', guide:'Tìm tích của một hiệu với một số (4 ý).' },
    { generator_key:'g4-m-b38-compare', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tìm phần hơn giữa hai tích', guide:'Tìm phần hơn giữa hai tích (4 ý).' },
    { generator_key:'g4-m-b38-money', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tính số tiền cần trả', guide:'Tính số tiền cần trả (4 ý).' },
    { generator_key:'g4-m-b38-stock', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tính số sản phẩm còn lại', guide:'Tính số sản phẩm còn lại (4 ý).' },
    { generator_key:'g4-m-b38-distance', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Tính quãng đường', guide:'Tính quãng đường (4 ý).' },
    { generator_key:'g4-m-b38-rectangle', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tính diện tích hình chữ nhật', guide:'Tính diện tích hình chữ nhật (4 ý).' },
    { generator_key:'g4-m-b38-units', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 38 · Tìm chữ số hàng đơn vị của tích', guide:'Tìm chữ số hàng đơn vị của tích (4 ý).' },
    { generator_key:'g4-m-b38-extra', lesson:'g4-math-hk2-b38', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 38 · Tìm số lượng tăng thêm', guide:'Tìm số lượng tăng thêm (4 ý).' },
    { generator_key:'g4-m-b39-dividend', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Tìm số bị chia trong phép chia hết', guide:'Tìm số bị chia trong phép chia hết (4 ý).' },
    { generator_key:'g4-m-b39-divisor', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tìm số chia còn thiếu', guide:'Tìm số chia còn thiếu (4 ý).' },
    { generator_key:'g4-m-b39-share', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Chia đều theo nhóm', guide:'Chia đều theo nhóm (4 ý).' },
    { generator_key:'g4-m-b39-remainder', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Tìm số dư', guide:'Tìm số dư (4 ý).' },
    { generator_key:'g4-m-b39-quotient', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tìm phần thương của phép chia có dư', guide:'Tìm phần thương của phép chia có dư (4 ý).' },
    { generator_key:'g4-m-b39-restore', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Khôi phục số bị chia khi biết số dư', guide:'Khôi phục số bị chia khi biết số dư (4 ý).' },
    { generator_key:'g4-m-b39-boxes', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tính số hộp tối thiểu', guide:'Tính số hộp tối thiểu (4 ý).' },
    { generator_key:'g4-m-b39-missing', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Bổ sung để chia hết', guide:'Bổ sung để chia hết (4 ý).' },
    { generator_key:'g4-m-b39-after', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Chia rồi trừ', guide:'Chia rồi trừ (4 ý).' },
    { generator_key:'g4-m-b39-before', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Tính tổng rồi chia', guide:'Tính tổng rồi chia (4 ý).' },
    { generator_key:'g4-m-b39-price', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Tìm giá tiền một món hàng', guide:'Tìm giá tiền một món hàng (4 ý).' },
    { generator_key:'g4-m-b39-cut', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Điền khuyết', name:'Bài 39 · Tìm số đoạn dây nguyên', guide:'Tìm số đoạn dây nguyên (4 ý).' },
    { generator_key:'g4-m-b39-check', lesson:'g4-math-hk2-b39', topic:'8. Phép nhân và phép chia', question_type:'Trắc nghiệm', name:'Bài 39 · Kiểm tra phép chia bằng phép nhân', guide:'Kiểm tra phép chia bằng phép nhân (4 ý).' },
    // Chủ đề 8. Phép nhân và phép chia (Bài 38 – Bài 48)
    { generator_key: 'g4-m-mul-single-digit', lesson: 'g4-math-hk2-b38', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 38 · Nhân với số có một chữ số', guide: '4 ý đặt tính rồi tính tích của số có 4–5 chữ số với số có một chữ số.' },
    { generator_key: 'g4-m-div-single-digit', lesson: 'g4-math-hk2-b39', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 39 · Chia hết cho số có một chữ số', guide: '4 ý tính thương phép chia hết số nhiều chữ số cho số có một chữ số.' },
    { generator_key: 'g4-m-div-single-digit-remainder', lesson: 'g4-math-hk2-b39', topic: '8. Phép nhân và phép chia', question_type: 'Trắc nghiệm', name: 'Bài 39 · Phép chia có dư cho số có một chữ số', guide: '4 câu con tìm thương và số dư (số dư luôn nhỏ hơn số chia).' },
    { generator_key: 'g4-m-mul-properties', lesson: 'g4-math-hk2-b40', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 40 · Tính chất giao hoán và kết hợp của phép nhân', guide: '4 ý đồng nhất vận dụng tính chất giao hoán, kết hợp hoặc nhóm tích tròn chục, tròn trăm, tròn nghìn.' },
    { generator_key: 'g4-m-mul-div-powers-of-ten', lesson: 'g4-math-hk2-b41', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 41 · Nhân, chia với 10, 100, 1 000,...', guide: '4 ý tính nhẩm nhân hoặc chia số tự nhiên với 10, 100, 1 000.' },
    { generator_key: 'g4-m-distributive-property', lesson: 'g4-math-hk2-b42', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 42 · Tính chất phân phối của phép nhân đối với phép cộng', guide: '4 ý tính thuận tiện theo hằng đẳng thức a × (b ± c) = a × b ± a × c.' },
    { generator_key: 'g4-m-mul-two-digit', lesson: 'g4-math-hk2-b43', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 43 · Nhân với số có hai chữ số', guide: '4 ý đặt tính rồi tính nhân số có 3–4 chữ số với số có hai chữ số.' },
    { generator_key: 'g4-m-div-two-digit', lesson: 'g4-math-hk2-b44', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 44 · Chia hết cho số có hai chữ số', guide: '4 ý đặt tính rồi tính thương phép chia hết cho số có hai chữ số.' },
    { generator_key: 'g4-m-div-two-digit-remainder', lesson: 'g4-math-hk2-b44', topic: '8. Phép nhân và phép chia', question_type: 'Trắc nghiệm', name: 'Bài 44 · Chia có dư cho số có hai chữ số', guide: '4 câu trắc nghiệm xác định thương và số dư khi chia cho số có hai chữ số.' },
    { generator_key: 'g4-m-estimation-practice', lesson: 'g4-math-hk2-b45', topic: '8. Phép nhân và phép chia', question_type: 'Trắc nghiệm', name: 'Bài 45 · Ước lượng trong tính toán', guide: '4 câu làm tròn số đến hàng chục, hàng trăm để ước lượng nhanh tích hoặc thương.' },
    { generator_key: 'g4-m-average-value', lesson: 'g4-math-hk2-b46', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 46 · Tìm số trung bình cộng', guide: '4 ý tìm số trung bình cộng của 3 hoặc 4 số tự nhiên.' },
    { generator_key: 'g4-m-average-word-problem', lesson: 'g4-math-hk2-b46', topic: '8. Phép nhân và phép chia', question_type: 'Trắc nghiệm', name: 'Bài 46 · Bài toán thực tế về số trung bình cộng', guide: '4 bài toán có lời văn tìm số trung bình cộng hoặc biết trung bình cộng tìm tổng.' },
    { generator_key: 'g4-m-unit-rate-problems', lesson: 'g4-math-hk2-b47', topic: '8. Phép nhân và phép chia', question_type: 'Điền khuyết', name: 'Bài 47 · Bài toán rút về đơn vị — Điền khuyết', guide: '4 bài toán rút về đơn vị (dạng chia rồi nhân hoặc chia rồi chia).' },
    { generator_key: 'g4-m-unit-rate-mcq', lesson: 'g4-math-hk2-b47', topic: '8. Phép nhân và phép chia', question_type: 'Trắc nghiệm', name: 'Bài 47 · Bài toán rút về đơn vị — Trắc nghiệm', guide: '4 câu trắc nghiệm giải bài toán thực tế liên quan đến rút về đơn vị.' },
    { generator_key: 'number.hk2_review_b38_b47', lesson: 'g4-math-hk2-b48', topic: '8. Phép nhân và phép chia', question_type: 'Trắc nghiệm', name: 'Bài 48 · Luyện tập chung phép nhân và phép chia', guide: 'Ôn tập tổng hợp 10 kỹ năng từ Bài 38 đến Bài 47.' },

    // Chủ đề 9. Làm quen với yếu tố Thống kê, Xác suất (Bài 49 – Bài 52)
    { generator_key: 'g4-m-data-sequence', lesson: 'g4-math-hk2-b49', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Trắc nghiệm', name: 'Bài 49 · Đọc dãy số liệu thống kê — Trắc nghiệm', guide: '4 câu khai thác số lớn nhất, số bé nhất, số phần tử và độ chênh lệch của dãy số liệu.' },
    { generator_key: 'g4-m-data-sequence-fill', lesson: 'g4-math-hk2-b49', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Điền khuyết', name: 'Bài 49 · Phân tích dãy số liệu thống kê — Điền khuyết', guide: '4 ý điền giá trị lớn nhất, bé nhất, tổng hoặc hiệu từ dãy số liệu.' },
    { generator_key: 'g4-m-bar-chart-read', lesson: 'g4-math-hk2-b50', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Trắc nghiệm', name: 'Bài 50 · Đọc và phân tích Biểu đồ cột — Trắc nghiệm', guide: '4 câu khai thác cột cao nhất, độ chênh lệch, tổng và trung bình cộng trên biểu đồ cột.' },
    { generator_key: 'g4-m-bar-chart-fill', lesson: 'g4-math-hk2-b50', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Điền khuyết', name: 'Bài 50 · Khai thác số liệu Biểu đồ cột — Điền khuyết', guide: '4 ý điền số liệu đọc trực tiếp và tính toán từ biểu đồ cột.' },
    { generator_key: 'g4-m-event-frequency', lesson: 'g4-math-hk2-b51', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Trắc nghiệm', name: 'Bài 51 · Số lần xuất hiện của một sự kiện', guide: '4 câu kiểm đếm vạch và xác định số lần xuất hiện của sự kiện thực nghiệm.' },
    { generator_key: 'g4-m-stats-true-false', lesson: 'g4-math-hk2-b52', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Đúng/Sai', name: 'Bài 52 · Đúng/Sai về bảng thống kê và sự kiện', guide: '4 nhận định Đúng/Sai kiểm tra kỹ năng đọc kết quả kiểm đếm sự kiện.' },
    { generator_key: 'stats.hk2_review_b49_b51', lesson: 'g4-math-hk2-b52', topic: '9. Làm quen với yếu tố Thống kê, Xác suất', question_type: 'Trắc nghiệm', name: 'Bài 52 · Luyện tập chung Thống kê và Xác suất', guide: 'Ôn tập tổng hợp dãy số liệu, biểu đồ cột và số lần xuất hiện của sự kiện.' },

    // Chủ đề 10. Phân số (Bài 53 – Bài 59)
    { generator_key: 'g4-m-fraction-concept', lesson: 'g4-math-hk2-b53', topic: '10. Phân số', question_type: 'Trắc nghiệm', name: 'Bài 53 · Khái niệm phân số', guide: '4 câu nhận biết tử số, mẫu số và viết phân số chỉ phần đã tô màu.' },
    { generator_key: 'g4-m-fraction-division-relation', lesson: 'g4-math-hk2-b54', topic: '10. Phân số', question_type: 'Điền khuyết', name: 'Bài 54 · Phân số và phép chia số tự nhiên', guide: '4 ý viết thương dưới dạng phân số hoặc biểu diễn số tự nhiên theo mẫu số cho trước.' },
    { generator_key: 'g4-m-fraction-basic-property', lesson: 'g4-math-hk2-b55', topic: '10. Phân số', question_type: 'Điền khuyết', name: 'Bài 55 · Tính chất cơ bản của phân số', guide: '4 ý tìm tử số hoặc mẫu số còn thiếu để tạo hai phân số bằng nhau.' },
    { generator_key: 'g4-m-fraction-simplify', lesson: 'g4-math-hk2-b56', topic: '10. Phân số', question_type: 'Điền khuyết', name: 'Bài 56 · Rút gọn phân số — Điền khuyết', guide: '4 ý rút gọn phân số về dạng phân số tối giản a/b.' },
    { generator_key: 'g4-m-fraction-simplify-mcq', lesson: 'g4-math-hk2-b56', topic: '10. Phân số', question_type: 'Trắc nghiệm', name: 'Bài 56 · Rút gọn phân số — Trắc nghiệm', guide: '4 câu trắc nghiệm chọn phân số tối giản tương đương.' },
    { generator_key: 'g4-m-fraction-common-denominator', lesson: 'g4-math-hk2-b57', topic: '10. Phân số', question_type: 'Trắc nghiệm', name: 'Bài 57 · Quy đồng mẫu số các phân số — Trắc nghiệm', guide: '4 câu quy đồng mẫu số hai phân số (một mẫu số chia hết cho mẫu số kia).' },
    { generator_key: 'g4-m-fraction-common-denominator-fill', lesson: 'g4-math-hk2-b57', topic: '10. Phân số', question_type: 'Điền khuyết', name: 'Bài 57 · Quy đồng mẫu số các phân số — Điền khuyết', guide: '4 ý viết phân số sau khi quy đồng về mẫu số chung.' },
    { generator_key: 'g4-m-fraction-compare', lesson: 'g4-math-hk2-b58', topic: '10. Phân số', question_type: 'Kéo thả', name: 'Bài 58 · So sánh phân số', guide: '4 dòng điền dấu >, <, = so sánh hai phân số hoặc so sánh phân số với 1.' },
    { generator_key: 'g4-m-fraction-true-false', lesson: 'g4-math-hk2-b59', topic: '10. Phân số', question_type: 'Đúng/Sai', name: 'Bài 59 · Đúng/Sai về tính chất và so sánh phân số', guide: '4 nhận định Đúng/Sai tổng hợp rút gọn, phân số bằng nhau và so sánh phân số.' },
    { generator_key: 'fraction.hk2_review_b53_b58', lesson: 'g4-math-hk2-b59', topic: '10. Phân số', question_type: 'Trắc nghiệm', name: 'Bài 59 · Luyện tập chung về phân số', guide: 'Ôn tập tổng hợp Bài 53 đến Bài 58.' },

    // Chủ đề 11. Phép cộng, phép trừ Phân số (Bài 60 – Bài 62)
    { generator_key: 'g4-m-fraction-addition', lesson: 'g4-math-hk2-b60', topic: '11. Phép cộng, phép trừ Phân số', question_type: 'Điền khuyết', name: 'Bài 60 · Phép cộng phân số — Điền khuyết', guide: '4 ý cộng hai phân số (cùng mẫu hoặc một mẫu chia hết cho mẫu kia) và rút gọn kết quả.' },
    { generator_key: 'g4-m-fraction-addition-mcq', lesson: 'g4-math-hk2-b60', topic: '11. Phép cộng, phép trừ Phân số', question_type: 'Trắc nghiệm', name: 'Bài 60 · Phép cộng phân số — Trắc nghiệm', guide: '4 câu trắc nghiệm cộng phân số cùng mẫu, khác mẫu và cộng số tự nhiên với phân số.' },
    { generator_key: 'g4-m-fraction-subtraction', lesson: 'g4-math-hk2-b61', topic: '11. Phép cộng, phép trừ Phân số', question_type: 'Điền khuyết', name: 'Bài 61 · Phép trừ phân số — Điền khuyết', guide: '4 ý trừ hai phân số và rút gọn kết quả về tối giản.' },
    { generator_key: 'g4-m-fraction-subtraction-mcq', lesson: 'g4-math-hk2-b61', topic: '11. Phép cộng, phép trừ Phân số', question_type: 'Trắc nghiệm', name: 'Bài 61 · Phép trừ phân số — Trắc nghiệm', guide: '4 câu trắc nghiệm trừ hai phân số và lấy số tự nhiên trừ đi phân số.' },
    { generator_key: 'g4-m-fraction-add-sub-word-problem', lesson: 'g4-math-hk2-b62', topic: '11. Phép cộng, phép trừ Phân số', question_type: 'Điền khuyết', name: 'Bài 62 · Toán lời văn & tìm thành phần chưa biết cộng trừ phân số', guide: '4 bài toán có lời văn hoặc tìm phân số chưa biết trong phép cộng, trừ phân số.' },
    { generator_key: 'fraction.hk2_review_b60_b61', lesson: 'g4-math-hk2-b62', topic: '11. Phép cộng, phép trừ Phân số', question_type: 'Trắc nghiệm', name: 'Bài 62 · Luyện tập chung cộng và trừ phân số', guide: 'Ôn tập tổng hợp cộng, trừ phân số và bài toán thực tế.' },

    // Chủ đề 12. Phép nhân, phép chia Phân số (Bài 63 – Bài 66)
    { generator_key: 'g4-m-fraction-multiplication', lesson: 'g4-math-hk2-b63', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Điền khuyết', name: 'Bài 63 · Phép nhân phân số — Điền khuyết', guide: '4 ý nhân hai phân số hoặc nhân phân số với số tự nhiên, rút gọn tối giản.' },
    { generator_key: 'g4-m-fraction-multiplication-mcq', lesson: 'g4-math-hk2-b63', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Trắc nghiệm', name: 'Bài 63 · Phép nhân phân số & diện tích hình chữ nhật', guide: '4 câu nhân phân số, tính nhanh phân phối và diện tích hình chữ nhật.' },
    { generator_key: 'g4-m-fraction-division', lesson: 'g4-math-hk2-b64', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Điền khuyết', name: 'Bài 64 · Phép chia phân số — Điền khuyết', guide: '4 ý chia phân số bằng cách nhân với phân số đảo ngược và rút gọn.' },
    { generator_key: 'g4-m-fraction-division-mcq', lesson: 'g4-math-hk2-b64', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Trắc nghiệm', name: 'Bài 64 · Phân số đảo ngược & phép chia phân số', guide: '4 câu tìm phân số đảo ngược, chia hai phân số và tìm cạnh hình chữ nhật.' },
    { generator_key: 'g4-m-fraction-of-number', lesson: 'g4-math-hk2-b65', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Điền khuyết', name: 'Bài 65 · Tìm phân số của một số — Điền khuyết', guide: '4 ý tính trực tiếp hoặc bài toán thực tế tìm phân số của một số tự nhiên.' },
    { generator_key: 'g4-m-fraction-of-number-mcq', lesson: 'g4-math-hk2-b65', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Trắc nghiệm', name: 'Bài 65 · Bài toán tìm phân số của một số — Trắc nghiệm', guide: '4 bài toán có lời văn 1–2 bước tìm phân số của một số và phần còn lại.' },
    { generator_key: 'g4-m-fraction-four-ops-expression', lesson: 'g4-math-hk2-b66', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Điền khuyết', name: 'Bài 66 · Tính giá trị biểu thức phân số', guide: '4 biểu thức kết hợp hai phép tính với phân số (nhân chia trước hoặc có dấu ngoặc).' },
    { generator_key: 'fraction.hk2_review_b63_b65', lesson: 'g4-math-hk2-b66', topic: '12. Phép nhân, phép chia Phân số', question_type: 'Trắc nghiệm', name: 'Bài 66 · Luyện tập chung nhân và chia phân số', guide: 'Ôn tập tổng hợp Bài 63 đến Bài 65 và biểu thức phân số.' },

    // Chủ đề 13. Ôn tập cuối năm (Bài 67 – Bài 73)
    { generator_key: 'number.hk2_review_b67_natural_numbers', lesson: 'g4-math-hk2-b67', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 67 · Ôn tập số tự nhiên', guide: '4 câu ôn tập đọc viết số lớp triệu, giá trị hàng, làm tròn và dãy số tự nhiên.' },
    { generator_key: 'number.hk2_review_b68_natural_operations', lesson: 'g4-math-hk2-b68', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 68 · Ôn tập phép tính với số tự nhiên', guide: '4 câu ôn tập cộng, trừ, nhân, chia số tự nhiên, tính thuận tiện và toán tổng - hiệu.' },
    { generator_key: 'fraction.hk2_review_b69_fractions', lesson: 'g4-math-hk2-b69', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 69 · Ôn tập phân số', guide: '4 câu ôn tập khái niệm, rút gọn, quy đồng và so sánh phân số.' },
    { generator_key: 'fraction.hk2_review_b70_fraction_operations', lesson: 'g4-math-hk2-b70', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 70 · Ôn tập phép tính với phân số', guide: '4 câu ôn tập cộng, trừ, nhân, chia phân số, biểu thức và tìm phân số của một số.' },
    { generator_key: 'geometry.hk2_review_b71_geom_measure', lesson: 'g4-math-hk2-b71', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 71 · Ôn tập hình học và đo lường', guide: '4 câu ôn tập góc, hình bình hành, hình thoi, đổi đơn vị khối lượng, thời gian, diện tích.' },
    { generator_key: 'stats.hk2_review_b72_stats_prob', lesson: 'g4-math-hk2-b72', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 72 · Ôn tập một số yếu tố thống kê và xác suất', guide: '4 câu ôn tập dãy số liệu, biểu đồ cột, số trung bình cộng và xác suất thực nghiệm.' },
    { generator_key: 'number.hk2_review_b73_full_year', lesson: 'g4-math-hk2-b73', topic: '13. Ôn tập cuối năm', question_type: 'Trắc nghiệm', name: 'Bài 73 · Ôn tập chung cuối năm', guide: 'Tổng hợp toàn bộ 7 mạch kiến thức Toán Lớp 4 cả năm học.' }
]);

function getDefaultHk2Templates() {
    return HK2_TEMPLATE_CATALOG.map(entry => ({
        id: `hk2-default-${entry.lesson}-${entry.generator_key}`,
        name: entry.name,
        classlevel: 'Lớp 4',
        subject: 'Toán',
        semester: 'Học kỳ 2',
        topic: entry.topic,
        lesson: entry.lesson,
        question_type: entry.question_type,
        generator_key: entry.generator_key,
        prompt_template: '{question}',
        config: { lesson: entry.lesson, answerMode: 'subquestions', subquestionCount: 4 },
        is_active: true
    }));
}

function allPartIndexes(partCount) {
    return Array.from({ length: partCount }, (_, index) => index);
}

function normalizePartIndexes(rawIndexes, partCount) {
    const all = allPartIndexes(partCount);
    if (!Array.isArray(rawIndexes)) return all;
    const selected = [...new Set(rawIndexes.map(Number).filter(index => Number.isInteger(index) && index >= 0 && index < partCount))].sort((left, right) => left - right);
    return selected.length && SUPPORTED_PART_COUNTS.includes(selected.length) && selected.length <= partCount ? selected : all;
}

function splitAnswerTokens(value) {
    return String(value || '').split(/[|,]/).map(item => item.trim()).filter(Boolean);
}

function filterLabeledLines(value, selectedIndexes) {
    const raw = String(value || '');
    const lines = raw.split(/<br\s*\/?\s*>/i);
    const labeledIndexes = lines.reduce((indexes, line, index) => {
        if (/^[a-dA-D][.)]\s*/.test(line.trim())) indexes.push(index);
        return indexes;
    }, []);
    if (labeledIndexes.length !== 4) return value;
    const selected = new Set(selectedIndexes);
    return lines.filter((_, index) => {
        const partIndex = labeledIndexes.indexOf(index);
        return partIndex < 0 || selected.has(partIndex);
    }).join('<br>');
}

function collapseToSinglePart(value, selectedIndex, partCount) {
    const raw = String(value || '');
    const lines = raw.split(/<br\s*\/?\s*>/i);
    const labeledIndexes = lines.reduce((indexes, line, index) => {
        if (/^[a-dA-D][.)]\s*/.test(line.trim())) indexes.push(index);
        return indexes;
    }, []);
    if (labeledIndexes.length !== Number(partCount)) return value;
    const selectedLineIndex = labeledIndexes[selectedIndex] ?? labeledIndexes[0];
    const selectedLine = String(lines[selectedLineIndex] || '').replace(/^[a-dA-D][.)]\s*/, '').trim();
    const commonLines = lines.filter((_, index) => !labeledIndexes.includes(index));
    return [...commonLines, selectedLine].filter(Boolean).join('<br>');
}

function filterGeneratedParts(question, config) {
    const rawSelection = Array.isArray(config?.selectedParts)
        ? config.selectedParts
        : (config?.answerMode === 'single' ? [0] : undefined);
    const answerMode = config?.answerMode === 'single'
        || (!config?.answerMode && Array.isArray(rawSelection) && rawSelection.length === 1)
        ? 'single'
        : 'subquestions';
    if (!Array.isArray(rawSelection)) return question;

    const partKey = STRUCTURED_PART_KEYS.find(key => Array.isArray(question?.[key]) && question[key].length > 0);
    if (partKey) {
        const sourceParts = question[partKey];
        const selectedIndexes = answerMode === 'single'
            ? [normalizePartIndexes(rawSelection, sourceParts.length)[0] ?? 0]
            : normalizePartIndexes(rawSelection, sourceParts.length);
        const sourceCounts = Array.isArray(question.partAnswerCounts) && question.partAnswerCounts.length === sourceParts.length
            ? question.partAnswerCounts.map(Number)
            : sourceParts.map(() => 1);
        const sourceAnswers = splitAnswerTokens(question.ans);
        let answerOffset = 0;
        const answerGroups = sourceCounts.map(count => {
            const group = sourceAnswers.slice(answerOffset, answerOffset + (Number.isInteger(count) && count > 0 ? count : 1));
            answerOffset += Number.isInteger(count) && count > 0 ? count : 1;
            return group;
        });

        if (answerMode === 'single') {
            const selectedIndex = selectedIndexes[0];
            const selectedPart = sourceParts[selectedIndex];
            question.ans = (answerGroups[selectedIndex] || []).join(', ');
            const collapsed = collapseToSinglePart(question.q, selectedIndex, sourceParts.length);
            if (partKey === 'subquestions' && Array.isArray(selectedPart?.options) && (!Array.isArray(question.options) || !question.options.length)) {
                question.options = [...selectedPart.options];
                if (collapsed === question.q && selectedPart.prompt) {
                    question.q = [question.q, selectedPart.prompt].filter(Boolean).join('<br>');
                } else {
                    question.q = collapsed;
                }
            } else if (partKey === 'statements' && question.type === 'Đúng/Sai') {
                question.options = ['Đúng', 'Sai'];
                question.q = collapsed === question.q && selectedPart?.text
                    ? [question.q, selectedPart.text].filter(Boolean).join('<br>')
                    : collapsed;
            } else if (partKey === 'comparisonRows') {
                if (question.type === 'Kéo thả') question.type = 'So sánh';
                question.q = collapsed;
            } else {
                question.q = collapsed;
            }
            if (question.templateVariables && typeof question.templateVariables === 'object') {
                Object.keys(question.templateVariables).forEach(key => {
                    if (typeof question.templateVariables[key] === 'string') {
                        question.templateVariables[key] = key === 'question'
                            ? question.q
                            : collapseToSinglePart(question.templateVariables[key], selectedIndex, sourceParts.length);
                    }
                });
            }
            STRUCTURED_PART_KEYS.forEach(key => { delete question[key]; });
            question.partAnswerCounts = [sourceCounts[selectedIndex] || 1];
            question.answerMode = 'single';
            delete question.selectedParts;
            return question;
        }

        question[partKey] = selectedIndexes.map(index => sourceParts[index]);
        if (partKey === 'subquestions' && Array.isArray(question.practiceRows) && question.practiceRows.length === 4) {
            question.practiceRows = selectedIndexes.map(index => question.practiceRows[index]);
        }
        question.partAnswerCounts = selectedIndexes.map(index => sourceCounts[index] || 1);
        question.ans = selectedIndexes.flatMap(index => answerGroups[index] || []).join(', ');
        question.q = filterLabeledLines(question.q, selectedIndexes);
        if (question.templateVariables && typeof question.templateVariables === 'object') {
            Object.keys(question.templateVariables).forEach(key => {
                if (typeof question.templateVariables[key] === 'string') {
                    question.templateVariables[key] = filterLabeledLines(question.templateVariables[key], selectedIndexes);
                }
            });
        }
        question.selectedParts = selectedIndexes.length === 4
            ? undefined
            : selectedIndexes.map((_, index) => index);
        question.answerMode = 'subquestions';
        return question;
    }

    const sourceAnswers = splitAnswerTokens(question.ans);
    if (sourceAnswers.length === 4) {
        const selectedIndexes = answerMode === 'single'
            ? [normalizePartIndexes(rawSelection, sourceAnswers.length)[0] ?? 0]
            : normalizePartIndexes(rawSelection, sourceAnswers.length);
        if (answerMode === 'single') {
            question.ans = sourceAnswers[selectedIndexes[0]] || '';
            question.q = collapseToSinglePart(question.q, selectedIndexes[0], sourceAnswers.length);
            if (question.templateVariables && typeof question.templateVariables === 'object') {
                Object.keys(question.templateVariables).forEach(key => {
                    if (typeof question.templateVariables[key] === 'string') {
                        question.templateVariables[key] = collapseToSinglePart(question.templateVariables[key], selectedIndexes[0], sourceAnswers.length);
                    }
                });
            }
            question.partAnswerCounts = [1];
            question.answerMode = 'single';
            delete question.selectedParts;
            return question;
        }
        question.ans = selectedIndexes.map(index => sourceAnswers[index]).join(', ');
        question.partAnswerCounts = selectedIndexes.map(() => 1);
        question.q = filterLabeledLines(question.q, selectedIndexes);
        if (question.templateVariables && typeof question.templateVariables === 'object') {
            Object.keys(question.templateVariables).forEach(key => {
                if (typeof question.templateVariables[key] === 'string') {
                    question.templateVariables[key] = filterLabeledLines(question.templateVariables[key], selectedIndexes);
                }
            });
        }
        question.selectedParts = selectedIndexes.length === 4
            ? undefined
            : selectedIndexes.map((_, index) => index);
        question.answerMode = 'subquestions';
    }
    if (answerMode === 'single') {
        question.answerMode = 'single';
        question.partAnswerCounts = Array.isArray(question.partAnswerCounts) && question.partAnswerCounts.length
            ? [Number(question.partAnswerCounts[0]) || 1]
            : [1];
        delete question.selectedParts;
    }
    return question;
}

function generateQuestion(templateId, config = {}, random = Math.random) {
    const generator = generators[templateId];
    if (!generator) throw new Error(`Unknown Grade 4 Math template: ${templateId}`);
    const question = generator(config, random);
    if (!Array.isArray(question.partAnswerCounts)) {
        const fourParts = [question.subquestions, question.practiceRows, question.comparisonRows, question.statements].some(items => Array.isArray(items) && items.length === 4)
            || (question.type === 'Đối chiếu trùng khớp' && String(question.ans || '').split(', ').filter(Boolean).length === 4)
            || ['g4-m-angle-count-in-polygon', 'angle.count_in_polygon', 'g4-m-angle-drag-classify', 'angle.drag_classify', 'g4-m-angle-clock-classify', 'angle.clock_classify', 'g4-m-angle-count-eight-angles', 'angle.count_eight_angles', 'g4-m-angle-measure-read', 'angle.measure_read', 'g4-m-angle-review', 'angle.review'].includes(templateId);
        if (fourParts) question.partAnswerCounts = [1, 1, 1, 1];
    }
    return filterGeneratedParts(question, config);
}

return {
    generateQuestion,
    templateIds: Object.keys(generators),
    review48Lessons: Object.freeze(Array.from({length:10},(_,i)=>'g4-math-hk2-b'+(38+i))),
    hk2Catalog: HK2_TEMPLATE_CATALOG,
    getHk1Entry: key => generators[key]?.hk1Entry,
    getDefaultHk1Templates: () => Object.values(generators).filter(fn=>fn.hk1Entry)
        .map(fn=>({...fn.hk1Entry,config:{...fn.hk1Entry.config}})),
    getDefaultHk2Templates
};
}));
