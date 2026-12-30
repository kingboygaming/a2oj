# DNA ZOO — QA & Acceptance Plan

> **Trạng thái:** **PROPOSED — CHƯA ĐƯỢC OWNER PHÊ DUYỆT (OD-14).**
> **Mục tiêu:** Biến “fun/ổn định/đúng scope” thành tiêu chí kiểm được, để Owner không phải quyết định bằng cảm giác.
> **Phạm vi:** MVP theo D10-A'. Không test post-MVP, không test A2OJ.

## 1. Nguyên tắc QA

1. **Evidence trước kết luận:** mỗi tiêu chí pass/fail phải có bằng chứng (test log, video, quan sát).
2. **Test luật trước test đẹp:** domain resolver/economy/goals là ưu tiên số 1.
3. **Test trên máy thật/low-end:** không chỉ desktop mạnh.
4. **Không test “fun” bằng ý kiến nội bộ:** phải có playtest protocol.
5. **Regression mỗi milestone:** save cũ vẫn load được (trong phạm vi cho phép).

## 2. Test levels

| Level | Ai | Khi nào | Output |
|---|---|---|---|
| Unit (domain/content) | Dev | Mỗi PR | Test pass + coverage |
| Integration (app flow) | Dev | Mỗi PR | Test pass |
| E2E smoke | Dev/QA | Trước mỗi gate | Playwright report |
| Manual functional | QA/Owner | Mỗi gate | Checklist + bug list |
| Visual/style QA | Art + Owner | M2, M4 | Style checklist |
| Accessibility audit | QA | M3, M4 | A11y report |
| Performance audit | QA | M2, M4 | Lighthouse/metrics |
| Playtest | Moderator + người chơi | M3 | Observation + survey |

## 3. Content validation (tự động)

| ID | Test | Pass condition |
|---|---|---|
| C-01 | Schema 10 DNA | Đủ 10, ID duy nhất, element/body/signature hợp lệ |
| C-02 | Schema 18 forms | Đủ 18, ID duy nhất, class hợp lệ |
| C-03 | Schema 17 recipes | Đủ 17, input tồn tại, output tồn tại, không trùng cặp |
| C-04 | Mọi DNA có ≥ 1 recipe | Pass |
| C-05 | Mọi form F01–F17 có ≥ 1 recipe | Pass |
| C-06 | F18 không có recipe thường | Pass |
| C-07 | 3 goals đúng schema | Pass |
| C-08 | Titan T1–T3 đúng schema, không tham chiếu form không tồn tại | Pass |
| C-09 | Không có currency nào ngoài Coins/RP trong content | Pass |
| C-10 | Không có text/timer/energy/expedition trong content data | Pass |

## 4. Fusion resolver tests

| ID | Test | Pass condition |
|---|---|---|
| F-01 | Tất cả 45 cặp DNA resolve | Không throw, output thuộc F01–F17 |
| F-02 | Determinism | 2 lần gọi cùng input/state → cùng output |
| F-03 | Order independence | `fuse(a,b) === fuse(b,a)` |
| F-04 | Exact recipe ưu tiên fallback | 17 recipe trả đúng form |
| F-05 | Goal gate | F16/F17 không trả trước goal; trả sau goal |
| F-06 | Self-fusion | Bị chặn ở domain **và** UI (OD-02); UI disable + hiển thị lý do |
| F-07 | DNA không sở hữu | Bị chặn |
| F-08 | Preview tendency khớp kết quả (khi High) | Pass; High/Medium/Low là heuristic, không phải xác suất |
| F-09 | Không spoil tên form chưa discovered | Pass |
| F-10 | Snapshot 45 cặp | Snapshot ổn định sau OD-02; chỉ `D01+D08` đổi so với trước OD-02 |
| F-11 | Rare không bao giờ xuất hiện trong fallback | F16/F17 chỉ đến từ exact recipe + goal gate, kể cả khi điểm cao nhất |
| F-12 | Pool-order invariance | Đảo thứ tự candidate pool không làm đổi kết quả/tie-break |

**Ghi chú:** F-10 là “golden file” — mọi thay đổi weight/recipe phải là thay đổi có chủ đích và được review.

## 5. Economy tests (APPROVED baseline — OD-03)

| ID | Test | Pass condition |
|---|---|---|
| E-01 | Discovery reward một lần/form | Không cộng lần 2 |
| E-02 | Duplicate reward theo `duplicateCurrency` | Đúng loại (9 Coins / 8 RP) + số |
| E-03 | Diminishing theo duplicateCount | `1.0/0.6/0.4/0.25/0.15`; **floor sau nhân, tối thiểu 1**; base 8 → 8/4/3/2/1; base 6 → 6/3/2/1/1 |
| E-04 | Discovery > duplicate mỗi mức | Mỗi duplicate < discovery; tổng **5 duplicate đầu** < discovery (Coins 18 < 20; RP 13 < 20); từ #6 = 1 đơn vị, không Mastery |
| E-05 | Wallet không âm | Pass |
| E-06 | Purchase sink idempotent | Không trừ 2 lần |
| E-07 | Không currency ngoài Coins/RP | Pass |
| E-08 | Không dead-end | Khi Coins < phí slot vẫn fuse được; **không** có Research Grant (đã bỏ ở OD-03) |
| E-09 | Reload sau reward | Không mất/không nhân đôi (theo `rewardId`) |
| E-10 | Duplicate farming không hiệu quả hơn discovery | Farm cùng form không vượt discovery; multiplier giữ 0.15 |
| E-11 | Deep Scan: cap + điều kiện | Tối đa 3 hint/playthrough; chỉ hint form **chưa discovered**; không lộ tên; trừ đúng 10 RP/lần |
| E-12 | Không dead-end sau K-3 | Hết sink vẫn chơi/fuse được; không có sink bắt buộc thứ 5 |

## 6. Goals & Titan tests

| ID | Test | Pass condition |
|---|---|---|
| G-01 | Goal progress đúng sau discovery | Pass |
| G-02 | Goal C3 đúng khi place/store | Pass |
| G-03 | Claim một lần, idempotent (`goal:C1/C2/C3`; reload/double-click/claim đồng thời không cộng trùng) | Pass |
| G-04 | Không expiry/timer | Pass |
| G-05 | Đúng 3 goals (2 Research + 1 Exhibit); không goal thứ 4 | Pass |
| G-06 | Unlock order: C1 từ đầu, C2 sau discovery đầu, C3 sau 3 discoveries | Pass |
| G-07 | Reward cố định: C1 30 RP, C2 40 Coins, C3 60 Coins; C3 không cấp Titan step/currency | Pass |
| G-08 | Hint mapping C1→F16, C2→F13, C3→F17; không lộ tên form chưa discovered | Pass |
| G-09 | T1 đúng tại 6 forms | Pass |
| G-10 | T2 đúng tại 2/3 goals | Pass |
| G-11 | T3 đúng tại 12 forms + Nature/Armored display | Pass |
| G-12 | T3 không regress khi đổi display sau đó | Pass |
| G-13 | Titan reward một lần | Pass |

## 7. Save/persistence tests

| ID | Test | Pass condition |
|---|---|---|
| S-01 | Save → reload | State giữ nguyên |
| S-02 | Corrupt main → backup | Load được backup hoặc báo rõ |
| S-03 | Corrupt cả hai | Không crash; dialog rõ; không xóa âm thầm |
| S-04 | Migration fixture | Load save version cũ (nếu có) đúng |
| S-05 | Reset 2 bước | Xóa save + backup |
| S-06 | Save sau fusion commit | Reload không mất form/reward |
| S-07 | Storage full | Không crash; thông báo |
| S-08 | Không PII/A2OJ key | Pass |

## 8. UX/functional manual checklist

### 8.1. Onboarding

- [ ] 8 DNA starter hiển thị đúng.
- [ ] Hướng dẫn chọn D01+D05 → F11.
- [ ] First fusion luôn new form.
- [ ] Place vào slot 1 thành công.
- [ ] Goal C1 + Codex hint mở đúng.
- [ ] Skip được sau lần đầu; reset chạy lại.

### 8.2. Lab

- [ ] Chọn/bỏ 2 DNA rõ ràng.
- [ ] Preview tendency/confidence không spoil.
- [ ] Fuse disable khi thiếu điều kiện, có lý do.
- [ ] Result overlay: Place/Store/Fuse again hoạt động.
- [ ] Không timer/energy hiển thị.

### 8.3. Zoo

- [ ] 6 slot mở; slot 7/8 mua được, mở đúng.
- [ ] Place/move/store không mất form.
- [ ] Storage đầy xử lý đúng (pending/replace).
- [ ] Titan plaque xuất hiện sau T3.
- [ ] Parallax nhẹ; tắt với reduced motion.

### 8.4. Codex

- [ ] 18 entry luôn hiển thị (kể cả unknown).
- [ ] Hint mở đúng mốc.
- [ ] Detail không spoil recipe trước discovery.
- [ ] Mastery 1–5 đúng; mốc 3/5 đúng.
- [ ] Titan entry khóa/mở đúng.

### 8.5. Goals/Settings

- [ ] 3 goal card đúng trạng thái/progress.
- [ ] Claim chỉ khi đủ điều kiện; reward đúng.
- [ ] Sound toggle hoạt động.
- [ ] Reduced motion hoạt động.
- [ ] Reset save confirm 2 bước.

## 9. Accessibility checklist (WCAG 2.2 AA target)

| ID | Tiêu chí | Cách kiểm |
|---|---|---|
| A-01 | Keyboard hoàn thành toàn bộ flow | Chỉ dùng Tab/Enter/Esc |
| A-02 | Focus visible | Quan sát + screenshot |
| A-03 | Contrast text ≥ 4.5:1 | Axe/DevTools |
| A-04 | Contrast UI ≥ 3:1 | Axe/DevTools |
| A-05 | Không chỉ dùng màu | Kiểm element/trait/status |
| A-06 | Touch target ≥ 44 px | Đo mobile |
| A-07 | Screen reader label cho card/slot/goal | NVDA/VoiceOver spot check |
| A-08 | `aria-live` cho reward/discovery | Quan sát |
| A-09 | Reduced motion | OS setting + app setting |
| A-10 | Text zoom 200% | Browser zoom |
| A-11 | Không flashing > 3 Hz | Quan sát VFX |

## 10. Performance checklist

| ID | Tiêu chí | Target |
|---|---|---|
| P-01 | First load JS | ≤ 200 KB gzip |
| P-02 | Interactive | ≤ 2.5 s mid mobile/4G |
| P-03 | Zoo FPS | 60 target / ≥ 30 low-end |
| P-04 | Asset/screen | ≤ 1.5 MB |
| P-05 | Memory | ≤ 150 MB |
| P-06 | Chuyển screen | Không leak/không giật rõ |
| P-07 | Save action | ≤ 50 ms main-thread block |

**Thiết bị test tối thiểu:** 1 desktop Chrome, 1 laptop yếu, 1 mobile Android tầm trung, 1 iPhone cũ (nếu có). Ghi rõ model/OS.

## 11. Playtest protocol (OD-14)

### 11.1. Thiết kế

- **Số người:** 5–8, chưa từng chơi bản này.
- **Thời lượng:** 20–30 phút/người.
- **Hình thức:** moderator quan sát, không hướng dẫn trừ khi kẹt > 2 phút.
- **Ghi:** màn hình + note hành vi, không chỉ lời nói.

### 11.2. Kịch bản

1. Chơi từ onboarding, không giải thích trước.
2. Tự do 10 phút.
3. Moderator hỏi: “Bạn nghĩ làm sao để ra sinh vật khác?”
4. Giao 1 goal bất kỳ; quan sát 5–10 phút.
5. Hỏi cuối: thích/không thích, có muốn chơi tiếp không, điểm khó hiểu.

### 11.3. Chỉ số

| Chỉ số | Cách đo | Ngưỡng đề xuất |
|---|---|---:|
| Hiểu cơ chế trong 5 phút | Trả lời đúng câu 3 | ≥ 70% |
| Hoàn thành ≥ 1 goal | Quan sát | ≥ 70% |
| Muốn thử thêm fusion | Câu hỏi cuối | ≥ 60% |
| Bị kẹt > 2 phút | Đếm | ≤ 20% |
| Nhầm duplicate là mất mát | Hỏi/qua hành vi | ≤ 10% |
| Đề xuất thêm feature ngoài scope | Ghi nhận | Không tính pass/fail |

### 11.4. Xử lý kết quả

- Fail 1 ngưỡng → điều tra nguyên nhân, đề xuất tuning **trong baseline**.
- Fail ≥ 2 ngưỡng → không release; Owner quyết định iteration.
- Mọi đề xuất mở scope → ghi riêng, **không** tự thêm.

## 12. Bug severity

| Mức | Định nghĩa | Xử lý |
|---|---|---|
| **Blocker** | Crash, mất save, không chơi được, vi phạm D1–D10 | Fix trước gate |
| **Critical** | Sai reward, sai resolver, goal/Titan sai | Fix trước gate |
| **Major** | UX khó hiểu, layout vỡ mobile, a11y fail | Fix trước M4 |
| **Minor** | Cosmetic, typo, animation nhỏ | Có thể defer có ghi nhận |
| **Trivial** | Góp ý | Backlog, không chặn |

## 13. Gate acceptance summary

### Prototype Gate (M1)

- [ ] C-01…C-10 pass.
- [ ] F-01…F-11 pass.
- [ ] E-01…E-12 pass (E-series APPROVED baseline — OD-03).
- [ ] G-01…G-13 pass (G-series goals; Titan theo điều kiện tạm OD-05).
- [ ] S-01…S-08 pass.
- [ ] Onboarding + Lab + Zoo + Codex flow chạy.
- [ ] Mobile 360 px + keyboard cơ bản.
- [ ] Owner chơi thử và chấp thuận tiếp tục.

### Content Gate (M2)

- [ ] 100% asset trong luồng chính, không placeholder.
- [ ] Style QA checklist pass.
- [ ] A-01…A-11 pass hoặc có ngoại lệ được duyệt.
- [ ] P-01…P-07 trong budget.
- [ ] Content QA không spoil/không thiếu.

### Playtest Gate (M3)

- [ ] Tất cả ngưỡng mục 11.3 đạt hoặc có quyết định Owner.
- [ ] Không blocker/critical.
- [ ] Không exploit farm.
- [ ] Save regression pass.

### MVP Gate (M4)

- [ ] Tất cả checklist trên pass.
- [ ] Không blocker/critical/major chưa xử lý.
- [ ] Owner nghiệm thu văn bản.
- [ ] Không thay đổi A2OJ.

## 14. Test artifacts

- `tests/domain/*.test.ts` — resolver/economy/goals/titan.
- `tests/content/*.test.ts` — schema/snapshot.
- `tests/persistence/*.test.ts` — save/migration.
- `tests/e2e/*.spec.ts` — Playwright smoke.
- `qa/checklists/*.md` — manual checklists có trạng thái.
- `qa/playtest/{date}-notes.md` — observation + survey.
- `qa/evidence/` — screenshot/video/metrics.

## 15. Open decisions (OD-14)

- Chốt ngưỡng playtest (có thể giữ đề xuất).
- Chốt số người/thời lượng.
- Chốt thiết bị matrix.
- Chốt ai là moderator/QA.
- Chốt mức bằng chứng cần cho mỗi gate.
