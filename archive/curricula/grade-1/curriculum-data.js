// Dữ liệu chương trình Lớp 1 (Toán & Tiếng Việt) — Lưu trữ bảo quản.
// Nạp tệp này sau catalog.js và constants.js để kích hoạt lại Lớp 1.
;(function (root) {
    if (!root.app?.constants?.registerCurriculumPack) return;
    const topics = {
        math: {
            hk1: ['1. Các số từ 0 đến 10', '2. Làm quen với một số hình phẳng', '3. Phép cộng, phép trừ trong phạm vi 10', '4. Làm quen với một số hình khối', '5. Ôn tập Học kì 1'],
            hk2: ['6. Các số đến 100', '7. Độ dài và Đo độ dài', '8. Phép cộng, phép trừ (không nhớ) trong phạm vi 100', '9. Thời gian. Giờ và lịch', '10. Ôn tập cuối năm']
        },
        vietnamese: {
            hk1: ['Lớp 1 tập trung hoàn toàn vào việc học Âm, Vần, Chữ Cái'],
            hk2: root.Grade1PracticeCatalog?.vietnameseTopics || ['1. Tôi và các bạn', '2. Mái ấm gia đình', '3. Mái trường mến yêu', '4. Điều em cần biết', '5. Bài học từ cuộc sống', '6. Thiên nhiên kỳ thú', '7. Thế giới trong mắt em', '8. Đất nước và con người']
        }
    };
    const lessonCatalog = root.Grade1PracticeCatalog
        ? root.Grade1PracticeCatalog.buildCatalog(topics)
        : undefined;
    root.app.constants.registerCurriculumPack({
        classNumber: '1',
        topics,
        lessonCatalog,
        subjects: ['math', 'vietnamese']
    });
})(typeof globalThis !== 'undefined' ? globalThis : this);
