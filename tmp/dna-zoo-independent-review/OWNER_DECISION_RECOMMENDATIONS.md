# OWNER_DECISION_RECOMMENDATIONS.md

## DNA ZOO — Khuyến nghị cho Owner (D1–D10)

> Tất cả quyết định vẫn **PENDING**. Không tự phê duyệt.

---

## Tổng quan ưu tiên

| Nhóm | Quyết định | Cần chốt ngay? | Vì sao |
|---|---|---:|---|
| Chốt ngay | D1, D4, D10 | Có | Quyết định lõi gameplay + luật thưởng + phạm vi kiểm chứng |
| Chốt ngay sau đó | D2, D3, D5 | Có | Quyết định sản xuất/UX, nhưng phải theo D1/D10 |
| Có thể chốt sớm bằng policy | D6, D8 | Nên | Rủi ro trải nghiệm/fairness thấp nếu chốt nguyên tắc sớm |
| Chốt muộn hơn | D7, D9 | Chưa bắt buộc | Phụ thuộc concept đã pass review/playtest nội bộ |

## Phụ thuộc giữa quyết định

- D1 -> D5, D10, D9.
- D10 -> D2, D3 (scope quyết định visual/art khả thi).
- D2 -> D3 (style phải hợp pipeline).
- D4 -> economy/fusion feel (ảnh hưởng D10).
- D7 phụ thuộc D1/D2/D10 đã ổn.
- D8 nên độc lập, chốt sớm là "không nối ở MVP".

## Đánh giá từng quyết định

### D1 — Trụ cột gameplay
- **Cần chốt ngay?** Có.
- **Phụ thuộc:** Không.
- **Nên gộp/tách?** Giữ, nhưng thêm điều kiện: Fusion-first phải có "decision layer" (contract/mode).
- **Phương án thiếu:** D1-A' = Fusion-first + Contract goals (khuyến nghị thực tế).
- **Khuyến nghị FABLE:** D1-A' (biến thể của D1-A). Không chọn D1-B/C cho MVP.
- **Trạng thái:** PENDING.

### D2 — Visual mode
- **Cần chốt ngay?** Sau D10.
- **Phụ thuộc:** D10, năng lực team (UNKNOWN).
- **Nên gộp/tách?** Tách thêm V2 "2D có chiều sâu/parallax".
- **Phương án thiếu:** D2-A2 = 2D có chiều sâu (giữa A và B).
- **Khuyến nghị FABLE:** D2-A2 hoặc D2-A cho MVP. D2-B chỉ khi có art test isometric. D2-C không MVP.
- **Trạng thái:** PENDING.

### D3 — Art direction
- **Cần chốt ngay?** Sau D2.
- **Phụ thuộc:** D2, audience.
- **Nên gộp/tách?** Giữ D3-A/D3-D; coi D3-B như UI codex influence.
- **Phương án thiếu:** D3-E = Field Lab Expedition (A + museum-lite).
- **Khuyến nghị FABLE:** D3-A1 (A + Specimen Card identity) hoặc D3-D-lite.
- **Trạng thái:** PENDING.

### D4 — Fusion luôn có giá trị?
- **Cần chốt ngay?** Có.
- **Phụ thuộc:** D1.
- **Nên gộp/tách?** Gộp với quyết định duplicate reward.
- **Phương án thiếu:** D4-A1 = luôn có giá trị + duplicate reward là RP (không currency mới).
- **Khuyến nghị FABLE:** D4-A1.
- **Trạng thái:** PENDING.

### D5 — Mức zoo management
- **Cần chốt ngay?** Cùng D1/D10.
- **Phụ thuộc:** D1.
- **Nên gộp/tách?** Tách rõ "showcase" vs "goal-driven showcase".
- **Phương án thiếu:** D5-A' = Showcase nhẹ + contract/exhibit goals.
- **Khuyến nghị FABLE:** D5-A'.
- **Trạng thái:** PENDING.

### D6 — Timer/energy
- **Cần chốt ngay?** Nên chốt nguyên tắc sớm.
- **Phụ thuộc:** D4/economy.
- **Nên gộp/tách?** Giữ.
- **Phương án thiếu:** Không.
- **Khuyến nghị FABLE:** D6-A.
- **Trạng thái:** PENDING.

### D7 — Tích hợp A2OJ
- **Cần chốt ngay?** Không.
- **Phụ thuộc:** D1/D2/D10, audit kỹ thuật.
- **Nên gộp/tách?** Tách "design integration-ready" khỏi "actual integration now".
- **Phương án thiếu:** D7-A0 = thiết kế độc lập nhưng chuẩn bị boundary A2OJ; chưa tích hợp.
- **Khuyến nghị FABLE:** D7-A0 hiện tại; D7-A khi MVP slice được duyệt.
- **Trạng thái:** PENDING.

### D8 — Nối reward học tập
- **Cần chốt ngay?** Nên chốt sớm (policy).
- **Phụ thuộc:** Không.
- **Nên gộp/tách?** Giữ.
- **Phương án thiếu:** Không.
- **Khuyến nghị FABLE:** D8-A.
- **Trạng thái:** PENDING.

### D9 — Độ hiếm Đại Thú
- **Cần chốt ngay?** Sau D10.
- **Phụ thuộc:** D10, content size.
- **Nên gộp/tách?** Giữ.
- **Phương án thiếu:** D9-A' = đạt được trong MVP slice như tiến trình + reveal nhỏ.
- **Khuyến nghị FABLE:** D9-A / D9-A'.
- **Trạng thái:** PENDING.

### D10 — Quy mô MVP
- **Cần chốt ngay?** Có.
- **Phụ thuộc:** D1.
- **Nên gộp/tách?** Đổi tên thành "MVP vertical slice".
- **Phương án thiếu:** D10-A' = 8–10 DNA, 12–18 forms, 1 biome, 3 contracts, 1 Titan progress.
- **Khuyến nghị FABLE:** D10-A'.
- **Trạng thái:** PENDING.

## Khuyến nghị thứ tự chốt

1. D1 (fusion-first + decision layer)
2. D4 (luôn có giá trị / duplicate reward)
3. D10 (vertical slice)
4. D5 (zoo goal-driven nhẹ)
5. D2 (2D depth hoặc 2D flat)
6. D3 (A1/A+C-lite)
7. D6, D8 (policy sớm)
8. D9 (Titan scope)
9. D7 (tích hợp sau khi concept pass)
