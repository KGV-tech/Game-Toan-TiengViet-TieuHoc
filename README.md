# Hành Trình Tri Thức · Toán Lớp 4 (`Game-Toan-TiengViet-TieuHoc`)

Ứng dụng web gamification hỗ trợ học tập bậc Tiểu học, hiện đang được cấu hình **tập trung chuyên sâu 100% vào môn Toán Lớp 4** (13 chủ đề, 73 bài học theo SGK *Kết nối tri thức với cuộc sống* — Học kỳ 1 & Học kỳ 2) để tối ưu dung lượng tải, tốc độ phản hồi và hoàn thiện trải nghiệm dạy - học.

Toàn bộ mã nguồn và dữ liệu của **Lớp 1, Lớp 2, Lớp 3, Lớp 5** và **môn Tiếng Việt (bao gồm Tiếng Việt Lớp 4)** được lưu trữ nguyên vẹn trong kho bảo quản [`archive/curricula/`](archive/curricula/README.md) và có thể kéo trở lại bằng một lệnh duy nhất khi mở rộng.

## Kiến trúc cốt lõi

- **Runtime siêu nhẹ (Zero-Framework)**: Chạy trực tiếp bằng HTML, CSS và Vanilla JavaScript từ `index.html` và `src/main.js`, tối ưu cho **laptop và máy tính bảng xoay ngang**.
- **Quản lý phạm vi động (`src/modules/curriculum-scope.js`)**: Kiểm soát tập trung khối lớp (`Lớp 4`) và môn học (`Toán`) đang kích hoạt trên cả giao diện học sinh/giáo viên lẫn bộ lọc truy vấn Supabase (`game_questions`, `question_templates`, `game_exams`, `game_worksheets`).
- **Hệ thống sinh đề Toán Lớp 4 (`src/question-templates/grade-4/math/`)**: Hơn 40 module generator độc lập bao phủ cấu tạo số, lớp triệu, làm tròn, dãy số, biểu thức chứa chữ, đơn vị đo đại lượng, đặt tính cộng/trừ, góc & thước đo góc SVG, hai đường thẳng vuông góc/song song, hình bình hành/hình thoi, toán có lời văn 3 bước, mật khẩu két sắt 3D, hoàn thành bảng (`complete-table.js`) và chọn nhiều Đúng/Sai (`multi-select.js`).
- **Quản lý lớp học, Thi đua đội & Worksheet Studio**: Hỗ trợ chia tổ/nhóm, thi đua trực tiếp, chế độ điểm tuần ngoại tuyến (`weekly-offline-sw.js`) và công cụ OCR nhập phiếu bài tập in A4 từ ảnh/PDF/Word.

## Lệnh làm việc & Kiểm thử

```bash
# 1. Cài đặt công cụ phụ trợ / Playwright (nếu cần chạy kiểm thử trình duyệt)
npm install

# 2. Chạy toàn bộ kiểm thử hợp đồng Node cho Toán Lớp 4 (Runtime đang kích hoạt)
npm run test:contracts

# 3. Kiểm tra trạng thái & tính toàn vẹn của các khối lớp/môn học trong kho bảo quản
npm run vault:status
npm run test:vault

# 4. Khôi phục một phân hệ từ kho bảo quản khi cần mở rộng lại
npm run vault:restore -- grade-4-vietnamese
npm run vault:restore -- grade-5
npm run vault:restore -- all
```

## Quy tắc an toàn cơ sở dữ liệu (Supabase)

- Việc tách phạm vi sang **Toán Lớp 4** chỉ lọc dữ liệu tải về trình duyệt, **tuyệt đối không xóa hay sửa dữ liệu cũ trên Supabase**.
- Không chạy `supabase_rls.sql` (tệp đã ngưng sử dụng). Chỉ chạy `supabase_auth_security.sql` khi đã xác nhận đúng dự án Supabase mục tiêu.
