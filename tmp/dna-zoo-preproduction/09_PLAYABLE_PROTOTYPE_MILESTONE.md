# DNA ZOO — Milestone 1: Playable Prototype

> **Trạng thái:** **PROPOSED — CHƯA ĐƯỢC OWNER PHÊ DUYỆT (OD-09).**
> **Mục tiêu của tài liệu:** Định nghĩa milestone đầu tiên đủ nhỏ để làm nhanh, đủ thật để Owner đánh giá “có nên tiếp tục”, và **không** mở scope.
> **Không phải:** bản demo làm đẹp, không phải vertical slice content complete.

## 1. Câu hỏi mà prototype phải trả lời

1. Vòng lặp **chọn DNA → fuse → reveal → đặt vào zoo → tiến goal/Titan** có dễ hiểu trong 5 phút không?
2. Kết quả fusion có **đọc được** (người chơi suy luận được vì sao ra form đó) không?
3. **Duplicate** có cảm giác “vẫn có giá trị”, không phải mất mát không?
4. **3 goals** có định hướng được lựa chọn DNA, hay thành checklist máy móc?
5. **Titan progress** có tạo mục tiêu dài hạn nhìn thấy không?
6. Có **lý do bấm fusion tiếp** sau 10 phút không?
7. Kiến trúc độc lập + local save có đủ ổn để tiếp tục đầu tư không?

Nếu câu trả lời là “không” cho 1–2 câu đầu, dừng và chỉnh **luật**, không làm art.

## 2. Phạm vi M1

### 2.1. Có trong M1

| Hạng mục | Mức |
|---|---|
| App độc lập chạy local | Vite + React + TS (theo OD-07) |
| 10 DNA | Data đầy đủ, hiển thị card/token |
| 17 recipe + fallback resolver | Deterministic, không random |
| 18 form entries | F01–F17 + F18 Titan entry |
| Duplicate reward + diminishing | **APPROVED (OD-03)** — 9 Coins / 8 RP theo form; floor min 1 |
| 3 goals | **APPROVED (OD-04)** — 2 Research + 1 Exhibit; target/unlock/reward chốt |
| Titan T1–T3 | Điều kiện tạm theo OD-05 |
| Lab / Zoo / Codex / Result / Settings / Onboarding | Functional, chưa polish |
| Local save/load/reset | Versioned, backup, validation |
| 1 biome scene | Layered tĩnh hoặc parallax rất nhẹ |
| Placeholder art | Silhouette/token/card theo token style |
| Mobile 360 px + keyboard cơ bản | Chạy được, chưa hoàn hảo |
| Test domain + e2e smoke | Theo `07` |

### 2.2. KHÔNG có trong M1

- Asset final/style bible duyệt; VFX/SFX đẹp; animation tier A1/A2.
- Nội dung ngoài 10 DNA/18 forms/17 recipe/3 goals/Titan.
- Backend, account, cloud save, telemetry, network.
- A2OJ integration hoặc bất kỳ thay đổi A2OJ.
- Timer/energy/cooldown/daily/expedition/visitor/decoration.
- 3D/free camera; Titan full-body bắt buộc.
- Monetization, leaderboard, social.
- Localization đa ngôn ngữ (tiếng Việt trước).

## 3. Luồng người chơi bắt buộc phải chạy

```text
Mở app
  → Onboarding (4–5 bước, skip được)
  → Grant 8 DNA starter
  → Lab: chọn D01 + D05 → preview → Fuse
  → Result: F11 Solar Lynx (new) → Place slot 1
  → Goal C1 mở + Codex hint
  → Zoo: thấy form đã đặt + Titan T1 progress (0/6)
  → Codex: thấy F11 discovered, các entry khác unknown
  → Fuse thêm tới khi:
       • 1 duplicate (kiểm tra value)
       • 1 goal claim
       • T1/T2 progress
  → Reload app → tiến trình giữ nguyên
```

**Tiêu chí “chạy được”:** một người chưa biết game có thể hoàn tất luồng trên mà không cần moderator can thiệp quá 1 lần.

## 4. Deliverables

### 4.1. Phần mềm

| ID | Deliverable | Ghi chú |
|---|---|---|
| D1 | App `dna-zoo/` build/run local | Không phụ thuộc A2OJ |
| D2 | Content data 10 DNA/18 forms/17 recipe | Có schema validate |
| D3 | Domain: resolver/economy/goals/titan | Pure TS + unit test |
| D4 | State + persistence | Save/load/backup/migration v1 |
| D5 | 6 screens + onboarding + result overlay | Functional |
| D6 | Placeholder asset set | Token/silhouette/card |
| D7 | E2E smoke test | Playwright 1–2 case |
| D8 | README chạy/test | Cho Owner/QA |

### 4.2. Bằng chứng demo

| ID | Deliverable |
|---|---|
| E1 | Video 3–5 phút chơi từ onboarding → duplicate → goal |
| E2 | Bảng test pass/fail (theo `07` gate) |
| E3 | Danh sách bug đã biết + mức độ |
| E4 | Ghi chú “điều gì chưa làm” (để tránh hiểu nhầm là final) |

## 5. Phân rã công việc (indicative)

| Phase | Nội dung | Effort |
|---|---|---:|
| P0 — Setup | App riêng, toolchain, lint/test, CI local | 1–2 PD |
| P1 — Content + schema | 10 DNA, 18 forms, 17 recipe, goals, Titan data | 2–3 PD |
| P2 — Domain | Resolver, economy, goals, titan + unit test | 3–4 PD |
| P3 — State/persistence | Store, save/load, backup, migration | 1–2 PD |
| P4 — UI core | Lab, Result, Onboarding | 2–3 PD |
| P5 — UI zoo/codex/settings | Zoo slots, storage, Codex, goals, settings | 2–3 PD |
| P6 — Placeholder art | Token/card/silhouette, 1 biome layer | 3–5 PD (art) |
| P7 — QA + demo | E2E, bug fix, video, test report | 1–2 PD |
| **Tổng** | | **~15–24 PD** (code ~10–16, art ~3–5, QA ~1–2) |

**Không cam kết ngày lịch.** Sau OD-07/OD-11 sẽ quy đổi sang lịch thật.

## 6. Thứ tự thực hiện (đề xuất)

1. **Domain trước UI:** resolver + economy + test 45 cặp. Không làm UI đẹp khi luật chưa chắc.
2. **Data trước screen:** content schema + validate.
3. **Lab + Result trước:** đây là nơi chứng minh loop.
4. **Save trước polish:** reload phải an toàn từ sớm.
5. **Zoo/Codex sau:** đủ để thấy progression, chưa cần đẹp.
6. **Onboarding cuối:** viết sau khi flow ổn định, tránh dạy sai.
7. **Test + video:** gate evidence.

**Lý do:** giảm rủi ro làm đẹp thứ sẽ phải đổi; ưu tiên bằng chứng “loop có vui không”.

## 7. Entry criteria (trước khi bắt đầu M1)

- [ ] Owner đã đọc `10_IMPLEMENTATION_READINESS_REPORT.md`.
- [x] OD-01 (APPROVED 2026-12-10 — matrix + tên provisional).
- [x] OD-02 (APPROVED 2026-12-10 — resolver/self-fusion/preview; K-1 đóng).
- [x] OD-03 (APPROVED 2026-12-10 — economy baseline, diminishing + floor, K-3 đóng, Deep Scan 3 hint; bỏ Research Grant).
- [x] OD-04 (APPROVED 2026-12-10 — 3 goals, claim thủ công/idempotent, reward chốt; K-2 đóng).
- [ ] OD-05, OD-06, OD-07, OD-08 được chốt (điều kiện tạm chấp nhận cho OD-05, ghi rõ).
- [ ] OD-09 cấp Implementation Gate **chỉ cho M1**.
- [ ] Xác nhận không sửa file A2OJ hiện có (chỉ thêm thư mục app riêng nếu OD-07 chọn A).
- [ ] Có người chịu trách nhiệm build + người review.

## 8. Exit criteria (Prototype Gate)

### 8.1. Chức năng

- [ ] 45/45 cặp DNA resolve deterministic, không throw.
- [ ] 17/17 exact recipe đúng; F16/F17 goal-gated đúng.
- [ ] F16/F17 **không bao giờ** xuất hiện qua fallback (chỉ exact recipe + goal gate); thiếu goal thì không trả.
- [ ] Preview: High/Medium/Low đúng ngưỡng gap; recipe bị gate không hiện High; không lộ % hoặc tên form chưa discovered.
- [ ] Duplicate: đúng currency, diminishing, floor, Mastery +1.
- [ ] Discovery reward một lần; không double trên reload.
- [ ] 3 goals progress/claim đúng; không expiry.
- [ ] Titan T1/T2/T3 đúng; T3 không regress.
- [ ] Place/move/store không mất form; storage đầy xử lý đúng.
- [ ] Save/load/backup/reset hoạt động; corrupt save không crash.
- [ ] Onboarding hoàn tất; first fusion luôn new form.

### 8.2. Trải nghiệm

- [ ] Người mới hiểu “đổi DNA → đổi form” trong ≤ 5 phút.
- [ ] Preview không spoil tên form chưa discovered.
- [ ] Duplicate hiển thị rõ “vẫn có giá trị”.
- [ ] Goal hiển thị rõ tiến độ và lý do nên theo.
- [ ] Titan progress nhìn thấy sau lần chơi đầu.
- [ ] Không có yếu tố timer/energy gây áp lực.

### 8.3. Kỹ thuật

- [ ] Build local sạch; không warning nghiêm trọng.
- [ ] Unit test domain pass; e2e smoke pass.
- [ ] Chạy trên desktop Chrome + mobile 360 px.
- [ ] Keyboard: hoàn thành fusion + place + claim.
- [ ] Không import từ A2OJ; không network call.
- [ ] Không có asset/placeholder ngoài phạm vi gây hiểu nhầm là final.

### 8.4. Quyết định

- [ ] Owner chơi thử ≥ 1 session 15–20 phút.
- [ ] Owner trả lời: “Tiếp tục M2?”, “Sửa gì trước?”, “Có mở scope không?”.
- [ ] Nếu tiếp tục: Owner cấp gate M2 và chốt OD-10/OD-11.

## 9. Demo script cho Owner (15 phút)

1. **0:00–2:00** — Mở app, onboarding, fuse D01+D05 → F11, place.
2. **2:00–5:00** — Codex: F11 discovered; xem 1 entry unknown + hint.
3. **5:00–8:00** — Fuse 3–4 cặp, cố ý tạo 1 duplicate; xem reward/Mastery.
4. **8:00–11:00** — Claim 1 goal; xem Titan T1/T2 progress.
5. **11:00–13:00** — Zoo: move/store form; xem slot; thử mua slot nếu đủ Coins.
6. **13:00–15:00** — Reload app; xác nhận tiến trình giữ nguyên; mở Settings/reset (không bấm).

**Câu hỏi Owner trả lời sau demo:**

- Loop có đủ rõ để tiếp tục không?
- Có điểm nào khiến bạn nghĩ “cái này nên là game khác”?
- Có muốn thêm gì **trong baseline** trước M2?
- Có gì **ngoài baseline** bạn muốn, để ghi riêng (không tự thêm)?

## 10. Rủi ro & giảm thiểu

| Rủi ro | Dấu hiệu | Ứng phó |
|---|---|---|
| Resolver khó hiểu | Người chơi không đoán được tendency | Đơn giản hóa weight/hint; test trước UI |
| Duplicate vô nghĩa | Người chơi bỏ qua duplicate | Tăng clarity UI + reward floor; không tăng số vô hạn |
| Goal thành checklist | Người chơi chỉ làm cho xong | Gắn goal với trait/element rõ; giảm wording hành chính |
| Mobile vỡ | Nút/CTA chồng | Mobile-first Lab; test 360 px sớm |
| Scope drift | Đòi art đẹp/timer/3D | Gate checklist; mọi thêm ngoài baseline → Owner |
| Save mất | Reload sai | Save trước UI transition; backup; test S-01…S-08 |

## 11. Điều prototype **không** chứng minh

Prototype **không** trả lời:

- Art final có đẹp/đúng brand không.
- Balance cuối có hoàn hảo không.
- Game có giữ chân dài hạn không (ngoài MVP).
- A2OJ integration có khả thi không (cần audit riêng).
- Monetization/live-ops.

Những câu này thuộc M2–M4 hoặc quyết định riêng. Không dùng prototype để tự động mở scope.

## 12. Sau M1

Nếu Prototype Gate pass:

1. Owner chốt OD-10/OD-11 (style bible + capacity).
2. Làm style test 5 asset.
3. Vào M2 content complete.

Nếu fail:

1. Ghi rõ fail ở tiêu chí nào.
2. Đề xuất tuning trong baseline.
3. Owner quyết định: iteration M1b, đổi hướng, hay dừng.
