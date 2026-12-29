-- Additive, idempotent seed for Grade 4 Math Semester 2 (Học kỳ 2: Bài 38 – Bài 73) worksheet question templates.
-- Safe to run multiple times: inserts only missing (classlevel, subject, semester, lesson, generator_key) records.
-- Does NOT modify schema, RLS policies, or existing rows.

WITH hk2_seed (name, topic, lesson, question_type, generator_key, config) AS (
    VALUES
        -- Chủ đề 8. Phép nhân và phép chia (Bài 38 – Bài 48)
        ('Bài 38 · Nhân với số có một chữ số', '8. Phép nhân và phép chia', 'g4-math-hk2-b38', 'Điền khuyết', 'g4-m-mul-single-digit', '{"lesson":"g4-math-hk2-b38","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 39 · Chia hết cho số có một chữ số', '8. Phép nhân và phép chia', 'g4-math-hk2-b39', 'Điền khuyết', 'g4-m-div-single-digit', '{"lesson":"g4-math-hk2-b39","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 39 · Phép chia có dư cho số có một chữ số', '8. Phép nhân và phép chia', 'g4-math-hk2-b39', 'Trắc nghiệm', 'g4-m-div-single-digit-remainder', '{"lesson":"g4-math-hk2-b39","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 40 · Tính chất giao hoán và kết hợp của phép nhân', '8. Phép nhân và phép chia', 'g4-math-hk2-b40', 'Điền khuyết', 'g4-m-mul-properties', '{"lesson":"g4-math-hk2-b40","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 41 · Nhân, chia với 10, 100, 1 000,...', '8. Phép nhân và phép chia', 'g4-math-hk2-b41', 'Điền khuyết', 'g4-m-mul-div-powers-of-ten', '{"lesson":"g4-math-hk2-b41","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 42 · Tính chất phân phối của phép nhân đối với phép cộng', '8. Phép nhân và phép chia', 'g4-math-hk2-b42', 'Điền khuyết', 'g4-m-distributive-property', '{"lesson":"g4-math-hk2-b42","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 43 · Nhân với số có hai chữ số', '8. Phép nhân và phép chia', 'g4-math-hk2-b43', 'Điền khuyết', 'g4-m-mul-two-digit', '{"lesson":"g4-math-hk2-b43","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 44 · Chia hết cho số có hai chữ số', '8. Phép nhân và phép chia', 'g4-math-hk2-b44', 'Điền khuyết', 'g4-m-div-two-digit', '{"lesson":"g4-math-hk2-b44","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 44 · Chia có dư cho số có hai chữ số', '8. Phép nhân và phép chia', 'g4-math-hk2-b44', 'Trắc nghiệm', 'g4-m-div-two-digit-remainder', '{"lesson":"g4-math-hk2-b44","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 45 · Ước lượng trong tính toán', '8. Phép nhân và phép chia', 'g4-math-hk2-b45', 'Trắc nghiệm', 'g4-m-estimation-practice', '{"lesson":"g4-math-hk2-b45","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 46 · Tìm số trung bình cộng', '8. Phép nhân và phép chia', 'g4-math-hk2-b46', 'Điền khuyết', 'g4-m-average-value', '{"lesson":"g4-math-hk2-b46","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 46 · Bài toán thực tế về số trung bình cộng', '8. Phép nhân và phép chia', 'g4-math-hk2-b46', 'Trắc nghiệm', 'g4-m-average-word-problem', '{"lesson":"g4-math-hk2-b46","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 47 · Bài toán rút về đơn vị — Điền khuyết', '8. Phép nhân và phép chia', 'g4-math-hk2-b47', 'Điền khuyết', 'g4-m-unit-rate-problems', '{"lesson":"g4-math-hk2-b47","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 47 · Bài toán rút về đơn vị — Trắc nghiệm', '8. Phép nhân và phép chia', 'g4-math-hk2-b47', 'Trắc nghiệm', 'g4-m-unit-rate-mcq', '{"lesson":"g4-math-hk2-b47","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 48 · Luyện tập chung phép nhân và phép chia', '8. Phép nhân và phép chia', 'g4-math-hk2-b48', 'Trắc nghiệm', 'number.hk2_review_b38_b47', '{"lesson":"g4-math-hk2-b48","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),

        -- Chủ đề 9. Làm quen với yếu tố Thống kê, Xác suất (Bài 49 – Bài 52)
        ('Bài 49 · Đọc dãy số liệu thống kê — Trắc nghiệm', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b49', 'Trắc nghiệm', 'g4-m-data-sequence', '{"lesson":"g4-math-hk2-b49","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 49 · Phân tích dãy số liệu thống kê — Điền khuyết', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b49', 'Điền khuyết', 'g4-m-data-sequence-fill', '{"lesson":"g4-math-hk2-b49","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 50 · Đọc và phân tích Biểu đồ cột — Trắc nghiệm', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b50', 'Trắc nghiệm', 'g4-m-bar-chart-read', '{"lesson":"g4-math-hk2-b50","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 50 · Khai thác số liệu Biểu đồ cột — Điền khuyết', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b50', 'Điền khuyết', 'g4-m-bar-chart-fill', '{"lesson":"g4-math-hk2-b50","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 51 · Số lần xuất hiện của một sự kiện', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b51', 'Trắc nghiệm', 'g4-m-event-frequency', '{"lesson":"g4-math-hk2-b51","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 52 · Đúng/Sai về bảng thống kê và sự kiện', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b52', 'Đúng/Sai', 'g4-m-stats-true-false', '{"lesson":"g4-math-hk2-b52","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 52 · Luyện tập chung Thống kê và Xác suất', '9. Làm quen với yếu tố Thống kê, Xác suất', 'g4-math-hk2-b52', 'Trắc nghiệm', 'stats.hk2_review_b49_b51', '{"lesson":"g4-math-hk2-b52","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),

        -- Chủ đề 10. Phân số (Bài 53 – Bài 59)
        ('Bài 53 · Khái niệm phân số', '10. Phân số', 'g4-math-hk2-b53', 'Trắc nghiệm', 'g4-m-fraction-concept', '{"lesson":"g4-math-hk2-b53","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 54 · Phân số và phép chia số tự nhiên', '10. Phân số', 'g4-math-hk2-b54', 'Điền khuyết', 'g4-m-fraction-division-relation', '{"lesson":"g4-math-hk2-b54","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 55 · Tính chất cơ bản của phân số', '10. Phân số', 'g4-math-hk2-b55', 'Điền khuyết', 'g4-m-fraction-basic-property', '{"lesson":"g4-math-hk2-b55","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 56 · Rút gọn phân số — Điền khuyết', '10. Phân số', 'g4-math-hk2-b56', 'Điền khuyết', 'g4-m-fraction-simplify', '{"lesson":"g4-math-hk2-b56","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 56 · Rút gọn phân số — Trắc nghiệm', '10. Phân số', 'g4-math-hk2-b56', 'Trắc nghiệm', 'g4-m-fraction-simplify-mcq', '{"lesson":"g4-math-hk2-b56","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 57 · Quy đồng mẫu số các phân số — Trắc nghiệm', '10. Phân số', 'g4-math-hk2-b57', 'Trắc nghiệm', 'g4-m-fraction-common-denominator', '{"lesson":"g4-math-hk2-b57","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 57 · Quy đồng mẫu số các phân số — Điền khuyết', '10. Phân số', 'g4-math-hk2-b57', 'Điền khuyết', 'g4-m-fraction-common-denominator-fill', '{"lesson":"g4-math-hk2-b57","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 58 · So sánh phân số', '10. Phân số', 'g4-math-hk2-b58', 'Kéo thả', 'g4-m-fraction-compare', '{"lesson":"g4-math-hk2-b58","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 59 · Đúng/Sai về tính chất và so sánh phân số', '10. Phân số', 'g4-math-hk2-b59', 'Đúng/Sai', 'g4-m-fraction-true-false', '{"lesson":"g4-math-hk2-b59","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 59 · Luyện tập chung về phân số', '10. Phân số', 'g4-math-hk2-b59', 'Trắc nghiệm', 'fraction.hk2_review_b53_b58', '{"lesson":"g4-math-hk2-b59","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),

        -- Chủ đề 11. Phép cộng, phép trừ Phân số (Bài 60 – Bài 62)
        ('Bài 60 · Phép cộng phân số — Điền khuyết', '11. Phép cộng, phép trừ Phân số', 'g4-math-hk2-b60', 'Điền khuyết', 'g4-m-fraction-addition', '{"lesson":"g4-math-hk2-b60","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 60 · Phép cộng phân số — Trắc nghiệm', '11. Phép cộng, phép trừ Phân số', 'g4-math-hk2-b60', 'Trắc nghiệm', 'g4-m-fraction-addition-mcq', '{"lesson":"g4-math-hk2-b60","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 61 · Phép trừ phân số — Điền khuyết', '11. Phép cộng, phép trừ Phân số', 'g4-math-hk2-b61', 'Điền khuyết', 'g4-m-fraction-subtraction', '{"lesson":"g4-math-hk2-b61","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 61 · Phép trừ phân số — Trắc nghiệm', '11. Phép cộng, phép trừ Phân số', 'g4-math-hk2-b61', 'Trắc nghiệm', 'g4-m-fraction-subtraction-mcq', '{"lesson":"g4-math-hk2-b61","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 62 · Toán lời văn & tìm thành phần chưa biết cộng trừ phân số', '11. Phép cộng, phép trừ Phân số', 'g4-math-hk2-b62', 'Điền khuyết', 'g4-m-fraction-add-sub-word-problem', '{"lesson":"g4-math-hk2-b62","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 62 · Luyện tập chung cộng và trừ phân số', '11. Phép cộng, phép trừ Phân số', 'g4-math-hk2-b62', 'Trắc nghiệm', 'fraction.hk2_review_b60_b61', '{"lesson":"g4-math-hk2-b62","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),

        -- Chủ đề 12. Phép nhân, phép chia Phân số (Bài 63 – Bài 66)
        ('Bài 63 · Phép nhân phân số — Điền khuyết', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b63', 'Điền khuyết', 'g4-m-fraction-multiplication', '{"lesson":"g4-math-hk2-b63","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 63 · Phép nhân phân số & diện tích hình chữ nhật', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b63', 'Trắc nghiệm', 'g4-m-fraction-multiplication-mcq', '{"lesson":"g4-math-hk2-b63","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 64 · Phép chia phân số — Điền khuyết', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b64', 'Điền khuyết', 'g4-m-fraction-division', '{"lesson":"g4-math-hk2-b64","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 64 · Phân số đảo ngược & phép chia phân số', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b64', 'Trắc nghiệm', 'g4-m-fraction-division-mcq', '{"lesson":"g4-math-hk2-b64","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 65 · Tìm phân số của một số — Điền khuyết', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b65', 'Điền khuyết', 'g4-m-fraction-of-number', '{"lesson":"g4-math-hk2-b65","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 65 · Bài toán tìm phân số của một số — Trắc nghiệm', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b65', 'Trắc nghiệm', 'g4-m-fraction-of-number-mcq', '{"lesson":"g4-math-hk2-b65","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 66 · Tính giá trị biểu thức phân số', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b66', 'Điền khuyết', 'g4-m-fraction-four-ops-expression', '{"lesson":"g4-math-hk2-b66","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 66 · Luyện tập chung nhân và chia phân số', '12. Phép nhân, phép chia Phân số', 'g4-math-hk2-b66', 'Trắc nghiệm', 'fraction.hk2_review_b63_b65', '{"lesson":"g4-math-hk2-b66","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),

        -- Chủ đề 13. Ôn tập cuối năm (Bài 67 – Bài 73)
        ('Bài 67 · Ôn tập số tự nhiên', '13. Ôn tập cuối năm', 'g4-math-hk2-b67', 'Trắc nghiệm', 'number.hk2_review_b67_natural_numbers', '{"lesson":"g4-math-hk2-b67","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 68 · Ôn tập phép tính với số tự nhiên', '13. Ôn tập cuối năm', 'g4-math-hk2-b68', 'Trắc nghiệm', 'number.hk2_review_b68_natural_operations', '{"lesson":"g4-math-hk2-b68","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 69 · Ôn tập phân số', '13. Ôn tập cuối năm', 'g4-math-hk2-b69', 'Trắc nghiệm', 'fraction.hk2_review_b69_fractions', '{"lesson":"g4-math-hk2-b69","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 70 · Ôn tập phép tính với phân số', '13. Ôn tập cuối năm', 'g4-math-hk2-b70', 'Trắc nghiệm', 'fraction.hk2_review_b70_fraction_operations', '{"lesson":"g4-math-hk2-b70","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 71 · Ôn tập hình học và đo lường', '13. Ôn tập cuối năm', 'g4-math-hk2-b71', 'Trắc nghiệm', 'geometry.hk2_review_b71_geom_measure', '{"lesson":"g4-math-hk2-b71","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 72 · Ôn tập một số yếu tố thống kê và xác suất', '13. Ôn tập cuối năm', 'g4-math-hk2-b72', 'Trắc nghiệm', 'stats.hk2_review_b72_stats_prob', '{"lesson":"g4-math-hk2-b72","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb),
        ('Bài 73 · Ôn tập chung cuối năm', '13. Ôn tập cuối năm', 'g4-math-hk2-b73', 'Trắc nghiệm', 'number.hk2_review_b73_full_year', '{"lesson":"g4-math-hk2-b73","reviewMode":"mixed","answerMode":"subquestions","subquestionCount":4}'::jsonb)
)
INSERT INTO public.question_templates (
    name,
    classlevel,
    subject,
    semester,
    topic,
    lesson,
    question_type,
    generator_key,
    prompt_template,
    config,
    is_active
)
SELECT
    s.name,
    'Lớp 4',
    'Toán',
    'Học kỳ 2',
    s.topic,
    s.lesson,
    s.question_type,
    s.generator_key,
    '{question}',
    s.config,
    true
FROM hk2_seed s
WHERE NOT EXISTS (
    SELECT 1
    FROM public.question_templates existing
    WHERE existing.classlevel = 'Lớp 4'
      AND existing.subject = 'Toán'
      AND existing.semester = 'Học kỳ 2'
      AND COALESCE(existing.lesson, existing.config->>'lesson', '') = s.lesson
      AND existing.generator_key = s.generator_key
);
