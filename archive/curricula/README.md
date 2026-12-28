# Kho Bảo Quản Chương Trình Học (`archive/curricula/`)

Thư mục này lưu trữ nguyên vẹn mã nguồn sinh câu hỏi, dữ liệu bài học và bộ kiểm thử của **các khối lớp khác (Lớp 1, 2, 3, 5)** và **môn Tiếng Việt (bao gồm Tiếng Việt Lớp 4)**.

Việc tách các phân hệ này ra khỏi runtime chính giúp ứng dụng hiện tại:
1. **Nhẹ dữ liệu tối đa**: Trình duyệt không phải tải ~400+ KB script và ngữ liệu của Lớp 1, Lớp 5, Tiếng Việt Lớp 4 khi khởi động.
2. **Giảm tải truy vấn Supabase**: Các bảng `game_questions`, `question_templates`, `game_exams`, `game_worksheets` chỉ truy vấn và giữ trong bộ nhớ dữ liệu thuộc phạm vi đang kích hoạt (**Lớp 4 · Môn Toán**) mà **không cần xóa bất kỳ dòng dữ liệu nào trên Supabase**.
3. **Tập trung 100% giao diện**: Bản đồ trạm, Luyện đề, Soạn đề, Lộ trình học và Cài đặt chỉ hiển thị **Lớp 4 · Toán**.

## Cấu trúc các gói bảo quản

| Mã gói (`pack-id`) | Nội dung bảo quản | Thành phần bên trong |
| :--- | :--- | :--- |
| `grade-4-vietnamese` | Tiếng Việt Lớp 4 (8 chủ đề, 62 bài học, bộ sinh ngữ liệu tham số & chọn nhiều từ loại) | `curriculum-data.js`, `multi-select-vietnamese.js`, `question-templates/`, `tests/` |
| `grade-1` | Toán & Tiếng Việt Lớp 1 (97 bài học + bộ câu hỏi luyện tập) | `curriculum-data.js`, `question-templates/`, `tests/` |
| `grade-2-3` | Danh mục chủ đề Toán & Tiếng Việt Lớp 2 và Lớp 3 | `curriculum-data.js` |
| `grade-5` | Toán (75 bài) & Tiếng Việt (66 bài) Lớp 5 (250 mẫu câu hỏi) | `curriculum-data.js`, `question-templates/`, `tests/` |

## Các lệnh kiểm tra & kéo dữ liệu trở lại khi mở rộng

- **Xem trạng thái và dung lượng các gói đang bảo quản**:
  ```bash
  npm run vault:status
  ```
- **Chạy kiểm thử chất lượng toàn bộ gói trong kho bảo quản (không ảnh hưởng runtime hiện tại)**:
  ```bash
  npm run test:vault
  ```
- **Kéo một gói (hoặc toàn bộ) trở lại ứng dụng khi cần mở rộng**:
  ```bash
  # Ví dụ: Mở lại môn Tiếng Việt cho Lớp 4
  npm run vault:restore -- grade-4-vietnamese

  # Ví dụ: Mở lại toàn bộ Lớp 5
  npm run vault:restore -- grade-5

  # Mở lại tất cả các khối lớp & môn học
  npm run vault:restore -- all
  ```
  Khi gói được khôi phục, `app.constants.registerCurriculumPack(...)` và `app.scope.activateCurriculum(...)` sẽ tự động bật lại Trạm Tiếng Việt trên bản đồ, mở lại các lựa chọn Cấp lớp/Môn học trong trang Giáo viên và cho phép tải dữ liệu tương ứng từ Supabase.
