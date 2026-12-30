# DNA ZOO — MVP Production Roadmap

> **Trạng thái:** **PROPOSED — CHƯA ĐƯỢC OWNER PHÊ DUYỆT.**
> **Phạm vi:** Chỉ MVP theo D10-A'. Không có post-MVP/live-ops trong roadmap này.
> **Lưu ý về ước lượng:** Team size, art budget, lịch là **UNKNOWN** (audit F-12). Mọi effort dưới đây là **indicative person-days**, dùng để so sánh tương đối — **không phải cam kết**. Sẽ recalibrate sau OD-07/OD-11.
> **Quy ước:** `PD` = person-day cho một người có kỹ năng phù hợp. Effort art và code tách riêng.

## 1. Nguyên tắc roadmap

1. **Prototype trước, content sau:** chứng minh loop/fusion trước khi làm 17 sprite.
2. **Mỗi milestone có gate rõ:** không vào milestone sau khi gate trước chưa đạt.
3. **Placeholder hợp lệ:** M1 dùng placeholder đúng style target; asset thật ở M2.
4. **Không mở scope:** mỗi milestone có “out of scope” checklist.
5. **Owner duyệt ở gate:** Owner là người chấp thuận chuyển milestone (không tự động).
6. **Không phụ thuộc A2OJ:** build/test/local run độc lập từ M1.

## 2. Tổng quan milestone

| ID | Tên | Mục tiêu | Effort indicative | Gate owner |
|---|---|---|---:|---|
| **M0** | Pre-production | Tài liệu, baseline, quyết định chi tiết | Done (docs) | **Owner review pre-production** |
| **M1** | **Playable Prototype** | Loop fusion chạy được, local save, placeholder art | 10–16 PD code + 3–5 PD art placeholder | **Prototype Gate** |
| **M2** | Vertical Slice Content Complete | Đủ 10 DNA/18 forms/3 goals/Titan, art theo style bible | 18–28 PD code + 20–35 PD art | **Content Gate** |
| **M3** | Feature Complete & Balance | Toàn bộ MVP feature + playtest + fix | 8–14 PD code + 4–8 PD art/UX | **Playtest Gate** |
| **M4** | MVP Release Candidate | Polish, a11y, perf, bug bash, handoff | 6–10 PD | **MVP Gate** |

**Tổng indicative:** ~42–68 PD code + ~27–48 PD art. Đây là khoảng rộng vì chưa biết team/asset pipeline.

## 3. M0 — Pre-production (hiện tại)

**Mục tiêu:** Có baseline + spec + architecture + kế hoạch đủ để Owner quyết định cấp Implementation Gate.

**Deliverables:**

- `00`–`10` trong `tmp/dna-zoo-preproduction/`.
- Decision gap register `08_OWNER_DECISION_GAPS.md`.
- Playable Prototype milestone `09_PLAYABLE_PROTOTYPE_MILESTONE.md`.
- Implementation Readiness Report `10_IMPLEMENTATION_READINESS_REPORT.md`.

**Exit criteria:**

- Owner đã đọc Readiness Report.
- Owner quyết định nhóm OD bắt buộc cho M1 (OD-01, OD-02, OD-03, OD-04 **APPROVED 2026-12-10**; còn OD-05…OD-09).
- Owner cấp Implementation Gate đúng phạm vi M1.

## 4. M1 — Playable Prototype

**Mục tiêu:** Chứng minh vòng lặp cốt lõi “chọn DNA → fuse → reveal → place → goal/Titan progress → save” chạy được, không cần art final.

**Phạm vi:**

- App độc lập chạy local.
- 10 DNA, 17 recipe, fallback resolver, duplicate rewards (APPROVED — OD-03).
- 3 goals (APPROVED — OD-04) + Titan T1–T3 (điều kiện tạm theo OD-05).
- Lab + Zoo + Codex + Result + Settings + Onboarding.
- Local save/load + reset.
- Placeholder art: silhouette/card/token, 1 biome layer tĩnh hoặc parallax đơn giản.
- Không có: asset final, VFX đẹp, SFX bắt buộc, animation tier A1/A2.

**Dependencies:** OD-01, OD-02, OD-03, OD-04 (APPROVED), OD-05 (điều kiện tạm), OD-07, OD-08, OD-09.

**Deliverables:** xem `09_PLAYABLE_PROTOTYPE_MILESTONE.md`.

**Exit criteria (Prototype Gate):**

- 45/45 cặp DNA resolve deterministic, không lỗi.
- Onboarding hoàn tất không kẹt; first fusion luôn new form.
- Duplicate luôn có value; không âm wallet; không dead-end.
- Save/reload giữ nguyên tiến trình; corrupt save fallback hoạt động.
- 3 goals + T1–T3 đạt được trong một lượt chơi hợp lý (không brute-force hàng giờ).
- Chơi được trên desktop + mobile 360 px; keyboard cơ bản.
- Owner chơi thử ≥ 1 session và chấp thuận “loop đủ để tiếp tục”.

**Out of scope:** art final, style bible duyệt, content ngoài 10/18/17, backend, A2OJ, 3D, timer/energy, expedition, visitor, decoration, monetization, telemetry.

**Effort:** 10–16 PD code; 3–5 PD placeholder art/UI.

**Rủi ro chính:** resolver fallback khó hiểu; UI mobile chật; scope drift sang polish sớm. Giảm thiểu: test 45 cặp trước khi làm UI đẹp; mobile-first; gate chặt.

## 5. M2 — Vertical Slice Content Complete

**Mục tiêu:** Thay placeholder bằng nội dung/art theo style bible đã duyệt; hoàn thiện vertical slice đúng D10-A'.

**Phạm vi:**

- 10 DNA cards/icons; 17 creature sprites/idle; 18 Specimen Cards; F18 milestone card.
- 1 biome layered 3–4 lớp + parallax.
- UI kit theo style bible; goal cards; Titan plaque.
- VFX/SFX cơ bản; reduced motion.
- Toàn bộ screen polish; responsive tablet/mobile.
- Content QA: mọi entry đúng, không spoil, không thiếu.

**Dependencies:** M1 Prototype Gate; OD-10 (style bible); OD-11 (art budget/team); OD-12 (hi-fi UI spec); OD-13 (a11y/perf).

**Exit criteria (Content Gate):**

- 10/10 DNA, 17/17 fusion forms, 18/18 Codex entries có asset/card đúng style.
- Không còn placeholder trong luồng chính.
- Style QA checklist pass (silhouette, palette, card template, contrast).
- Không asset nào ngoài budget; load time trong budget.
- Owner duyệt style consistency.

**Out of scope:** biome thứ 2, NPC, decoration, animation tier mở rộng, localization đa ngôn ngữ (trừ khi OD-15).

**Effort:** 18–28 PD code (integration/polish) + 20–35 PD art.

**Rủi ro chính:** art pipeline chậm; style không nhất quán; asset quá nặng. Giảm thiểu: style test trước khi sản xuất hàng loạt; part library; budget theo screen.

## 6. M3 — Feature Complete & Balance

**Mục tiêu:** Toàn bộ MVP feature hoàn chỉnh, cân bằng theo playtest, sửa bug.

**Phạm vi:**

- Playtest 5–8 người theo protocol (`07_QA_AND_ACCEPTANCE_PLAN.md`).
- Cân bằng: reward numbers, diminishing, goal difficulty, Titan pacing.
- Sửa confusing UX (preview confidence, hint, goal wording).
- Bug bash; edge cases; save migration test.
- Accessibility pass; performance pass low-end.

**Dependencies:** M2 Content Gate; OD-14 (thresholds); OD-13 (budgets).

**Exit criteria (Playtest Gate):**

- ≥ 70% người chơi hiểu “đổi DNA → đổi form” trong 5 phút.
- ≥ 70% hoàn thành ≥ 1 goal trong 20 phút.
- ≥ 60% nói “muốn thử thêm một fusion nữa” (fun signal).
- Không có blocker bug; không crash; save an toàn.
- Không phát hiện exploit farm duplicate vượt discovery.
- Owner chấp thuận kết quả playtest hoặc yêu cầu iteration có phạm vi rõ.

**Out of scope:** thêm content/system mới để “cứu” playtest; nếu cần, phải quyết định Owner riêng và mở scope.

**Effort:** 8–14 PD code + 4–8 PD art/UX.

**Rủi ro chính:** playtest fail → pressure mở scope. Giảm thiểu: tuning trong baseline trước; mọi thay đổi lớn cần Owner.

## 7. M4 — MVP Release Candidate

**Mục tiêu:** Bản MVP ổn định để Owner nghiệm thu nội bộ.

**Phạm vi:**

- Bug bash cuối; regression; cross-browser.
- A11y audit (WCAG 2.2 AA target); reduced motion; keyboard.
- Perf audit; asset optimization.
- Save migration từ M1/M2/M3; reset flow.
- Onboarding polish; copy tiếng Việt.
- Build/handoff doc: cách chạy, cấu trúc, content update.

**Dependencies:** M3 Playtest Gate; OD-15 (brand/audience/localization); OD-16 (telemetry = none); OD-17 (release scope).

**Exit criteria (MVP Gate):**

- Tất cả acceptance criteria MVP pass.
- Không blocker/critical bug.
- A11y/perf trong budget hoặc có ngoại lệ được Owner chấp thuận.
- Save/load/reset/migration ổn định.
- Owner nghiệm thu MVP và quyết định bước tiếp theo (không tự động post-MVP).

**Effort:** 6–10 PD.

## 8. Dependency graph

```text
M0 (docs)
  └─> Owner: OD-01/OD-02/OD-03/OD-04 (done) + OD-05/06/07/08 + OD-09 (gate)
        └─> M1 Playable Prototype
              └─> Prototype Gate
                    └─> Owner: OD-10/11/12/13
                          └─> M2 Content Complete
                                └─> Content Gate
                                      └─> Owner: OD-14
                                            └─> M3 Balance
                                                  └─> Playtest Gate
                                                        └─> Owner: OD-15/16/17
                                                              └─> M4 Release Candidate
                                                                    └─> MVP Gate
```

**Điểm chặn cứng:**

- Không M1 nếu chưa có Implementation Gate.
- Không M2 nếu style bible chưa duyệt.
- Không M4 nếu playtest gate chưa đạt hoặc Owner chưa chấp thuận.

## 9. Scope guard (áp dụng mọi milestone)

| Không được thêm | Nguồn cấm |
|---|---|
| Timer/energy/cooldown/daily | D6-A |
| Currency thứ 3/shard/gem | D4-A |
| Biome thứ 2/expedition | D10-A' |
| Visitor NPC/decoration economy | D5-A' |
| Learning reward/A2OJ integration | D7-A, D8-A |
| 3D/free camera | D2-A2 |
| Full Titan asset bắt buộc | D9-A/D10-A' |
| Monetization/ads | Chưa duyệt |

**Quy trình nếu muốn thêm:** dừng, ghi proposal, Owner quyết định, cập nhật baseline trước khi code.

## 10. Risk register (roadmap-level)

| ID | Rủi ro | Xác suất | Ảnh hưởng | Ứng phó |
|---|---|---|---|---|
| R-01 | Resolver fallback không thuyết phục | Trung bình | Cao | Test 45 cặp + playtest sớm; tuning weight trước M2 |
| R-02 | Art chậm/không đủ | Trung bình | Cao | Style test sớm; placeholder; giảm animation tier |
| R-03 | Playtest fail fun | Trung bình | Cao | Tuning trong baseline; không mở scope tự do |
| R-04 | Scope drift | Cao | Cao | Gate + checklist + Owner approval |
| R-05 | Save migration lỗi | Thấp–TB | Cao | Versioned schema + test + backup |
| R-06 | Mobile UX kém | Trung bình | TB | Mobile-first; test 360 px |
| R-07 | Team/budget unknown | Cao | TB | Effort ranges; recalibrate sau OD-11 |
| R-08 | Chạm A2OJ ngoài ý muốn | Thấp | Cao | App riêng; import boundary check |

## 11. Definition of Done (MVP)

MVP chỉ được coi là “done” khi:

- Đúng D10-A' (10 DNA, 18 forms, 1 biome, 6–8 slots, 3 goals, 1 Titan milestone, local save, onboarding).
- Không có hệ thống ngoài baseline.
- Tất cả acceptance criteria trong `07_QA_AND_ACCEPTANCE_PLAN.md` pass.
- Owner nghiệm thu bằng văn bản.
- Không có thay đổi A2OJ.

## 12. Open decisions ảnh hưởng roadmap

- OD-07: app root/stack → ảnh hưởng M1 setup.
- OD-08: prototype fidelity → ảnh hưởng M1 art.
- OD-10/11: style bible/budget → ảnh hưởng M2.
- OD-13/14: a11y/perf/playtest thresholds → ảnh hưởng M2/M3 gate.
- OD-15/16/17: brand/localization/telemetry/release scope → ảnh hưởng M4.
