# DECISION_STATE_MODEL.md

## DNA ZOO — Decision State Model

### 1. Trạng thái

| Trạng thái | Ý nghĩa | Điều kiện vào | Điều kiện ra | Ai được phép chuyển |
|---|---|---|---|---|
| `PENDING` | Chưa phân tích/trình bày hoặc chưa đến lượt | Mặc định ban đầu; hoặc reset theo yêu cầu Owner | `UNDER_REVIEW` khi AI bắt đầu; `BLOCKED` nếu dependency chặn | AI (bắt đầu review), Owner (yêu cầu reset) |
| `UNDER_REVIEW` | Đang đọc nguồn, phân tích, phản biện | Đã vào lượt và có đủ nguồn tối thiểu để bắt đầu | `AWAITING_OWNER` khi đã trình bày đủ; `BLOCKED` nếu thiếu info/dependency | AI |
| `AWAITING_OWNER` | Đã trình bày phương án/khuyến nghị, chờ Owner | Đã hoàn thành Phase 1-6 | `APPROVED`, `REJECTED`, `DEFERRED`, `NEEDS_REVIEW`, `UNDER_REVIEW` (Owner yêu cầu phân tích thêm) | Owner (quyết định); AI chỉ ghi nhận |
| `APPROVED` | Owner đã xác nhận rõ lựa chọn | Owner chọn/xác nhận rõ phương án hoặc kết hợp; câu trả lời không mơ hồ | `NEEDS_REVIEW` nếu có thông tin mới/xung đột và Owner yêu cầu xem lại | Chỉ Owner (hoặc AI ghi nhận theo xác nhận rõ của Owner) |
| `REJECTED` | Owner bác bỏ phương án/đề xuất cụ thể | Owner nói rõ bác bỏ | `UNDER_REVIEW`/`PENDING` để xem phương án khác | Chỉ Owner |
| `DEFERRED` | Owner chủ động hoãn | Owner nói rõ hoãn/chưa quyết định lúc này | `PENDING`/`UNDER_REVIEW` khi Owner mở lại | Chỉ Owner |
| `NEEDS_REVIEW` | Quyết định cũ cần xem xét lại | Có xung đột, thông tin mới, hoặc Owner yêu cầu xem lại | `UNDER_REVIEW` | Owner; AI chỉ đề xuất |
| `BLOCKED` | Không thể quyết định tiếp | Thiếu dependency APPROVED, thiếu thông tin bắt buộc, hoặc mâu thuẫn chưa giải quyết | `PENDING`/`UNDER_REVIEW` khi blocker được gỡ | AI đặt khi có blocker; Owner gỡ/đổi hướng |

### 2. Quy tắc chuyển trạng thái

1. **Không nhảy thẳng lên APPROVED** trừ khi có xác nhận rõ của Owner.
2. **Không tự hạ APPROVED** xuống trạng thái khác; chỉ đặt `NEEDS_REVIEW` khi có lý do và báo Owner.
3. **Im lặng / "để xem" / "cũng được"** không phải APPROVED. Giữ `AWAITING_OWNER` hoặc chuyển `DEFERRED` nếu Owner nói rõ hoãn.
4. **Câu trả lời mơ hồ**: hỏi lại 1 câu xác nhận; trạng thái vẫn `AWAITING_OWNER`.
5. **Kết hợp phương án**: APPROVED chỉ khi Owner xác nhận rõ nội dung kết hợp.

### 3. Dấu hiệu xác nhận đủ (để ghi APPROVED)
- Owner chọn mã phương án rõ ràng ("Chọn D1-A'", "Duyệt D4-A1").
- Owner mô tả lựa chọn tương đương rõ ràng và xác nhận khi được hỏi lại.
- Owner chốt kết hợp có phạm vi rõ.

### 4. Dấu hiệu chưa đủ
- "Có vẻ ổn", "cũng được", "theo đề xuất đi" nhưng chưa xác nhận phạm vi/điều kiện khi có điều kiện quan trọng.
- Trả lời câu khác.
- Không phản hồi.

### 5. Ghi log tối thiểu khi đổi trạng thái
- Decision ID
- Trạng thái cũ -> mới
- Thời điểm/phiên
- Tác nhân (Owner/AI)
- Lý do/câu trả lời nguyên văn
