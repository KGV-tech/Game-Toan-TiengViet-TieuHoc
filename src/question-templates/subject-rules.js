// Bộ quy tắc tách biệt hoàn toàn giữa hai môn "Toán" và "Tiếng Việt" cho game Cùng Em Vui Học · Lớp 4.
// - Toán: giữ nguyên toàn bộ cơ chế, dạng bài và cấu trúc câu hỏi con hiện tại.
// - Tiếng Việt: 1 bài làm = 10 câu độc lập (không có 4 câu con), khung xanh dương phía trên chỉ hiển thị
//   đoạn trích / bài đọc nguyên văn liên quan đến câu hỏi (không ghi nhãn Đọc hiểu/LTVC hay điểm số),
//   bên dưới là câu hỏi và phần trả lời theo 3 dạng: Trắc nghiệm (1 câu · 1đ), Kéo thả (4 ô trống × 0,25đ), Đúng/Sai (4 câu × 0,25đ).
;(function (root) {
    const FORBIDDEN_TOP_BOX_PATTERNS = [
        /^(?:TV\d+\s*·\s*)?(?:Đọc hiểu|Luyện từ và câu|LTVC)\s*·/i,
        /Mỗi\s+(?:ý|ô|câu)\s+đúng\s+được/i,
        /\(Tập\s*[12]\)\s*\./i
    ];

    const MATH_RULES = Object.freeze({
        key: 'math',
        subject: 'Toán',
        questionsPerRound: 10,
        allowSubquestions: true,
        allowedSubquestionCounts: Object.freeze([2, 4]),
        topBoxRole: 'question-prompt',
        preserveExistingContract: true
    });

    const VIETNAMESE_RULES = Object.freeze({
        key: 'vietnamese',
        subject: 'Tiếng Việt',
        questionsPerRound: 10,
        allowSubquestions: false,
        allowedSubquestionCounts: Object.freeze([]),
        topBoxRole: 'reading-excerpt',
        forbidMetaLabelsInTopBox: true,
        forbidScoreTextInTopBox: true,
        roundDistribution: Object.freeze({
            mcq: 6,
            drag_drop: 2,
            true_false: 2
        }),
        formats: Object.freeze({
            mcq: Object.freeze({
                id: 'mcq',
                type: 'Trắc nghiệm',
                answerCount: 1,
                pointsPerAnswer: 1,
                maxPoints: 1,
                description: '1 câu hỏi trắc nghiệm độc lập dựa trên đoạn trích ở khung trên (đúng được 1,0 điểm).'
            }),
            drag_drop: Object.freeze({
                id: 'drag_drop',
                type: 'Kéo thả',
                answerCount: 4,
                pointsPerAnswer: 0.25,
                maxPoints: 1,
                description: '1 đoạn văn có 4 ô trống, bên dưới là 4 ô từ ngữ để kéo/thả vào đúng vị trí (đúng 1 ô được 0,25 điểm).'
            }),
            true_false: Object.freeze({
                id: 'true_false',
                type: 'Đúng/Sai',
                answerCount: 4,
                pointsPerAnswer: 0.25,
                maxPoints: 1,
                description: '4 câu nhận định để chọn Đúng (Đ) hoặc Sai (S) dựa trên đoạn trích ở khung trên (mỗi câu đúng được 0,25 điểm).'
            })
        })
    });

    function getRulesForSubject(subject) {
        const raw = String(subject || '').trim().normalize('NFC').toLocaleLowerCase('vi-VN');
        if (raw === 'vietnamese' || raw === 'tiếng việt' || raw === 'tieng viet') return VIETNAMESE_RULES;
        return MATH_RULES;
    }

    function validateVietnameseTopBoxText(text) {
        const clean = String(text || '').trim();
        if (!clean || clean.length < 12) return 'Khung nội dung phía trên cần hiển thị đoạn trích hoặc ngữ liệu bài học nguyên văn.';
        if (FORBIDDEN_TOP_BOX_PATTERNS.some(pattern => pattern.test(clean))) {
            return 'Khung nội dung Tiếng Việt không được ghi nhãn Đọc hiểu/LTVC chung chung hoặc ghi chú điểm số.';
        }
        return '';
    }

    root.SubjectQuestionRules = Object.freeze({
        math: MATH_RULES,
        vietnamese: VIETNAMESE_RULES,
        getRulesForSubject,
        validateVietnameseTopBoxText
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
