# A2 Kingdom — Stage 4 Asset Intake Guide

**Mục đích:** Hướng dẫn Owner cung cấp ảnh hand-painted để tôi xử lý thành asset (Batch 2 trở đi).  
**Cập nhật:** 26/11/2026

---

## 1. NƠI ĐẶT FILE ẢNH

Đặt ảnh gốc vào:

```
public/assets/incoming/
```

Ví dụ:
```
public/assets/incoming/archer.png
public/assets/incoming/cavalry.png
```

Tôi sẽ đọc từ thư mục này, xử lý (resize / xóa nền / alpha / rename) và xuất ra:

```
public/assets/prototype/
```

---

## 2. BATCH 2 — ĐANG CHỜ ẢNH

| Asset cần | Tên file gợi ý trong `incoming/` | Output sau xử lý | Target dimensions | Pivot | Layer |
|---|---|---|---|---|---|
| Cung thủ | `archer.png` | `troop_archer_idle.png` | 128×128 | 0.5/0.5 | TROOPS (60) |
| Kỵ binh | `cavalry.png` | `troop_cavalry_idle.png` | 128×128 | 0.5/0.5 | TROOPS (60) |

Owner đã approve Batch 1. Batch 2 được sản xuất khi có ảnh.

---

## 3. YÊU CẦU ẢNH ĐẦU VÀO (tốt nhất)

| Item | Khuyến nghị |
|---|---|
| Format | PNG hoặc JPG |
| Nền | Nền trắng/đồng màu dễ tách, hoặc đã transparent |
| Phong cách | Hand-painted Fantasy theo Art Bible đã duyệt |
| Hướng sáng | Trên-trái 45°, bóng mềm |
| Kích thước | Càng lớn càng tốt (tối thiểu 256px chiều cao) |
| Chủ thể | Đầy đủ (không cắt mũi kiếm, cung, mũ, chân) |

---

## 4. QUY TRÌNH XỬ LÝ (tôi sẽ làm khi có ảnh)

1. Đọc file từ `public/assets/incoming/`
2. Xóa nền / tạo alpha channel trong suốt (nếu cần)
3. Resize đúng spec (KHÔNG méo, `fit: contain`)
4. Đặt tên theo convention: `category_[name]_[variant/level]_[state]`
5. Ghi vào manifest (`assetManifest.ts`)
6. Tạo preview light/dark
7. Verify bằng script (`dimensions`, `RGBA`, `alpha`, `format`)
8. Cập nhật catalog / specs / production log / QA

---

## 5. LƯU Ý

- Không tự AI generate (Owner decision #4 — chỉ khi có credits)
- Không bulk produce — từng batch theo approve
- Không xóa ảnh gốc trong `incoming/` (giữ làm reference)
- Nếu ảnh đã có alpha sẵn, tôi giữ nguyên và chỉ resize

---

**Trạng thái:** Chờ Owner đặt ảnh vào `public/assets/incoming/`.
