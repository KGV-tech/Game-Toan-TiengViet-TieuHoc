# Kho Bảo Quản Tạm Thời: Cửa Hàng, Thú Cưng & Vòng Quay May Mắn

- Toàn bộ mã nguồn, dữ liệu Supabase (`pet_inventory`, `userPets`, `lucky_spin_*`), hộp thoại `#shop-modal`, trạm `#shop-station` và thanh kỹ năng `#skill-bar-container` được giữ nguyên vẹn và đặt ở chế độ bảo quản tạm thời (`app.shop.vaulted = true`).
- Khi cần mở lại Cửa hàng / Thú cưng / Vòng quay May mắn trong các giai đoạn nâng cấp sau, chỉ cần đặt `app.shop.vaulted = false` (và `studentAccessEnabled = true` cho học sinh) trong `src/main.js` và bỏ quy tắc ẩn bảo quản trong `src/phase1-cyan-neon-map.css`.
