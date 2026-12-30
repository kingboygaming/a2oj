# A2OJ_INTEGRATION_CRITIQUE.md

## DNA ZOO — Phản biện tích hợp A2OJ

> Đánh giá độc lập `A2OJ_INTEGRATION_REVIEW.md` với bằng chứng repo tối thiểu.

---

## 1. Những điều đã xác minh từ repo

| Mục | Bằng chứng | Trạng thái |
|---|---|---|
| A2OJ là Next.js web app | `package.json` có `next`, `react`, scripts `dev/build/start`; README mô tả Next.js App Router | VERIFIED |
| Có module chess | `src/app/chess` tồn tại | VERIFIED |
| Có nhiều route game-like/giải trí khác | `src/app/battle`, `src/app/gacha`, `src/app/world` tồn tại (chưa audit chức năng) | VERIFIED (tồn tại route), UNKNOWN (mức độ giống game) |
| Có three/r3f/drei dependencies | `package.json` dependencies | VERIFIED |
| A2OJ có định hướng học thuật/judge | README: "Online Judge..." + login teacher/student + contest | VERIFIED |
| Có rule Next.js agent trong workspace | `AGENTS.md` có block nextjs-agent-rules | VERIFIED |

## 2. Những điều là suy luận

| Suy luận | Cơ sở | Trạng thái |
|---|---|---|
| DNA ZOO có thể theo pattern route riêng như module giải trí | Có chess/battle/gacha/world routes | REASONED |
| Tích hợp module độc lập sẽ ít rủi ro hơn nhúng/merge vào core | Nguyên tắc tách blast radius | REASONED |
| Nối reward học tập với game có rủi ro fairness/distraction | Đặc thù A2OJ là judge học tập | REASONED |
| Three deps không đồng nghĩa nên dùng 3D cho DNA ZOO | Dependency chưa chứng minh use-case phù hợp | REASONED |

## 3. Những điều cần audit kỹ thuật thêm

- `battle/gacha/world` thực chất là gì (game, profile feature, hay trang khác)? (UNKNOWN)
- Auth/session model hiện tại có thể tái dùng cho game save không? (UNKNOWN)
- DB schema hiện có bảng/module nào cho entertainment features? (UNKNOWN)
- Bundle size hiện tại và route-level code splitting behavior. (UNKNOWN)
- Chính sách admin/role có thể bật tắt module không? (UNKNOWN)
- A2OJ có yêu cầu mobile/low-end cụ thể không? (UNKNOWN)

## 4. Critique đánh giá tích hợp gốc

### I1 — Điểm đúng
1. **Nhận định hiện tại:** Tách module độc lập, lazy-load, không chạm judge/contest, không nối reward học tập mặc định. 
2. **Vấn đề/rủi ro:** Ít rủi ro; đây là hướng an toàn.
3. **Mức độ nghiêm trọng:** N/A (điểm mạnh).
4. **Bằng chứng/lập luận:** Phù hợp với cấu trúc route hiện có. (VERIFIED/REASONED)
5. **Phương án thay thế:** Giữ nguyên.
6. **Khuyến nghị cuối cùng:** Giữ nguyên nguyên tắc này.

### I2 — Thiếu đánh giá "product distraction"
1. **Nhận định hiện tại:** Có nhắc rủi ro xao nhãng.
2. **Vấn đề/rủi ro:** Chưa đủ cụ thể về bối cảnh lớp học/contest; game có thể bị dùng sai thời điểm.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** A2OJ có contest/submissions/judge; học sinh là audience chính. (VERIFIED/REASONED)
5. **Phương án thay thế:**
   - Chỉ hiện DNA ZOO ở khu Entertainment.
   - Admin toggle/feature flag.
   - Ẩn CTA trong contest/judge pages.
6. **Khuyến nghị cuối cùng:** Chốt D7/D8 cùng policy hiển thị. (REASONED)

### I3 — Thiếu quyết định data boundary cụ thể
1. **Nhận định hiện tại:** "Namespace/bảng/module riêng".
2. **Vấn đề/rủi ro:** Chưa nói rõ local-first hay server-save; ảnh hưởng auth, privacy, migration.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Tài liệu chỉ nói "A2OJ account + local fallback hoặc chỉ account". (VERIFIED)
5. **Phương án thay thế:**
   - MVP local-only save (không cần DB mới).
   - MVP account-linked save với schema riêng.
6. **Khuyến nghị cuối cùng:** Nếu tích hợp MVP, ưu tiên local-first để giảm blast radius; account sync là phase sau. (REASONED)

### I4 — "Phù hợp nếu tích hợp" nhưng chưa hỏi có nên tích hợp bây giờ
1. **Nhận định hiện tại:** Khuyến nghị I1 nếu tích hợp.
2. **Vấn đề/rủi ro:** Có thể tích hợp quá sớm khi concept chưa playtest.
3. **Mức độ nghiêm trọng:** **Moderate**.
4. **Bằng chứng/lập luận:** Không có prototype/playtest; chưa chốt D1-D3-D10. (VERIFIED)
5. **Phương án thay thế:** D7-C "không tích hợp MVP concept phase".
6. **Khuyến nghị cuối cùng:** Giai đoạn hiện tại chọn D7-C hoặc "design độc lập, integration-ready". (REASONED)

## 5. Khuyến nghị tích hợp

- **Bây giờ:** thiết kế độc lập, nhưng tuân thủ boundary A2OJ (route riêng, no reward link, no core impact).
- **Khi có MVP slice đã duyệt:** chọn D7-A chỉ nếu còn budget và có feature flag.
- **Không làm:** gắn DNA/Coins với kết quả học tập; nhúng trực tiếp vào judge/contest flow.
