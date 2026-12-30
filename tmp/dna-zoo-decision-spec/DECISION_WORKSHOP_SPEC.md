# DECISION_WORKSHOP_SPEC.md

## DNA ZOO — Decision Workshop Specification (v1)

> Mục đích: quy trình chuẩn cho AI khi trình bày, phản biện, ghi nhận và quản lý quyết định thiết kế của Owner.  
> Phạm vi: mọi quyết định D1–D10 và quyết định phát sinh của DNA ZOO.  
> Nguyên tắc tối cao: **Owner Authority** (xem `AI_WORKSHOP_EXECUTION_RULES.md`).

### 1. Khi nào dùng spec này
Dùng khi có một quyết định ảnh hưởng gameplay, UX, visual, scope, economy, integration, policy, hoặc tài liệu thiết kế cần Owner phê duyệt.

### 2. Quy trình chuẩn (9 phase)

#### Phase 1 — Context Retrieval
- Xác định `Decision ID`, tiêu đề, trạng thái hiện tại.
- Đọc tài liệu nguồn liên quan (concept, review, decision log, dependency map). Ghi rõ file + mục.
- Kiểm tra quyết định phụ thuộc (đã APPROVED/BLOCKED/DEFERRED?).
- Liệt kê thông tin còn thiếu. Không hỏi Owner điều đã có trong tài liệu.

**Output:** Context packet ngắn (nguồn đã đọc, dependency, unknowns).

#### Phase 2 — Problem Definition
- Nêu câu hỏi quyết định (1 câu).
- Vì sao cần quyết định bây giờ.
- Nếu chưa quyết định thì cái gì bị chặn.
- In-scope / out-of-scope của quyết định.

**Output:** Problem statement.

#### Phase 3 — Option Generation
- Liệt kê phương án khả thi (bao gồm phương án đã có trong workshop + phương án kết hợp nếu hợp lý).
- Không tạo phương án "rơm" chỉ để đủ số lượng.
- Nếu thiếu thông tin, đánh dấu `UNKNOWN` và nói rõ phương án nào chưa đáng tin cậy.

**Output:** Option set.

#### Phase 4 — Independent Evaluation
- Đánh giá mọi phương án bằng cùng bộ tiêu chí (xem `DECISION_EVALUATION_FRAMEWORK.md`).
- Phân biệt: lợi ích, chi phí, trade-off, dependency, rủi ro, mức độ không chắc chắn, khả năng đảo ngược.
- Mọi nhận định quan trọng có nhãn `VERIFIED/REASONED/ASSUMPTION/UNKNOWN`.
- Không dùng điểm số giả chính xác.

**Output:** Evaluation matrix + kịch bản/ảnh hưởng.

#### Phase 5 — Recommendation
- Đưa 1 khuyến nghị chính (hoặc "không đủ bằng chứng để khuyến nghị mạnh").
- Nêu: vì sao phù hợp, đánh đổi gì, điều kiện làm khuyến nghị thay đổi, bằng chứng còn thiếu.
- Khuyến nghị không thay thế Owner.

**Output:** Recommendation block.

#### Phase 6 — Owner Decision Gate
- Dừng và hỏi Owner chọn.
- Chấp nhận: chọn 1 phương án; kết hợp; đề xuất mới; yêu cầu phân tích thêm; hoãn.
- Không đặt câu hỏi dẫn dắt. Không diễn giải im lặng/mơ hồ là phê duyệt.
- Nếu câu trả lời mơ hồ, hỏi lại 1 câu xác nhận ngắn.

**Output:** Câu hỏi lựa chọn ngắn gọn + trạng thái `AWAITING_OWNER`.

#### Phase 7 — Decision Recording
Chỉ sau khi Owner xác nhận rõ:
- Ghi nguyên văn lựa chọn + lý do (nếu có).
- Cập nhật trạng thái (`APPROVED`/`REJECTED`/`DEFERRED`/`NEEDS_REVIEW`).
- Ghi thời điểm, phạm vi, người xác nhận (Owner).
- Cập nhật `OWNER_DECISION_LOG.md`, `APPROVED_CORE_RULES.md` hoặc `UNRESOLVED_DECISIONS.md` theo quy trình.
- Không sửa concept docs trừ khi Owner yêu cầu rõ.

**Output:** Decision record.

#### Phase 8 — Consistency & Dependency Check
- Kiểm tra mâu thuẫn với quyết định APPROVED.
- Kiểm tra quyết định bị ảnh hưởng/dependency mới.
- Kiểm tra tác động MVP scope.
- Nếu có xung đột: dừng, trình bày xung đột, đặt trạng thái liên quan `BLOCKED`/`NEEDS_REVIEW` theo mức độ, hỏi Owner.

**Output:** Consistency note.

#### Phase 9 — Next Decision Gate
Chỉ chuyển tiếp khi: quyết định hiện tại đã xác nhận rõ; bản ghi đã cập nhật; dependency đã kiểm tra; không còn xung đột chưa xử lý.
- Trình bày quyết định tiếp theo theo thứ tự dependency.
- Nếu Owner yêu cầu xem lại quyết định cũ: quay lại đúng Decision ID đó.

### 3. Cấu trúc bắt buộc khi trình bày một quyết định cho Owner
1. Câu hỏi cần Owner quyết định.
2. Các phương án khả thi.
3. Ưu điểm và hạn chế từng phương án.
4. Tác động gameplay.
5. Tác động UX và visual.
6. Tác động độ phức tạp sản xuất.
7. Rủi ro nếu chọn sai.
8. Khuyến nghị của FABLE.
9. Mức độ chắc chắn và các giả định.
10. Câu hỏi lựa chọn ngắn gọn dành cho Owner.

### 4. Quy tắc ghi nhận
- Không ghi "APPROVED" khi Owner mới hỏi thêm, tỏ vẻ nghiêng về, hoặc im lặng.
- "Chốt", "OK", "duyệt", "lấy phương án X" kèm phạm vi rõ => đủ để xác nhận (ghi nguyên văn).
- Nếu Owner chọn kết hợp: ghi rõ phần nào thuộc phương án nào và phần nào mới.
- Nếu có điều kiện: ghi trạng thái phù hợp (`NEEDS_CLARIFICATION` hoặc `APPROVED` kèm điều kiện được Owner nêu rõ).

### 5. Quản lý mâu thuẫn
- Mâu thuẫn với quyết định APPROVED: không tự override; tạo note, đề xuất mở `NEEDS_REVIEW` cho quyết định cũ hoặc điều chỉnh quyết định mới, chờ Owner.
- Mâu thuẫn với tài liệu concept/review: tài liệu là input; quyết định Owner mới là authority sau khi APPROVED.

### 6. Tài liệu quản lý liên quan
- `tmp/dna-zoo-owner-decisions/OWNER_DECISION_LOG.md` — log trạng thái.
- `tmp/dna-zoo-owner-decisions/DECISION_DEPENDENCY_MAP.md` — dependency.
- `tmp/dna-zoo-owner-decisions/APPROVED_CORE_RULES.md` — chỉ quyết định đã APPROVED.
- `tmp/dna-zoo-owner-decisions/UNRESOLVED_DECISIONS.md` — pending/blocked/deferred/needs review.
- `tmp/dna-zoo-decision-spec/D1_INDEPENDENT_REVIEW.md` — review sâu D1 (mẫu phân tích).
