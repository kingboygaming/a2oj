# DECISION_EVALUATION_FRAMEWORK.md

## DNA ZOO — Decision Evaluation Framework

### 1. Nhãn bằng chứng (bắt buộc)

| Nhãn | Nghĩa | Ví dụ |
|---|---|---|
| `VERIFIED` | Có bằng chứng trực tiếp từ tài liệu/nguồn đã đọc | "MVP đề xuất 12-16 DNA" (MVP_PROPOSAL.md) |
| `REASONED` | Suy luận logic từ bằng chứng | "Brute-force combo có thể làm giảm agency" |
| `ASSUMPTION` | Giả định cần kiểm chứng | "Team nhỏ, không có pipeline 3D đầy đủ" |
| `UNKNOWN` | Chưa đủ thông tin | "Năng lực art thực tế của team" |

Quy tắc:
- Mọi nhận định quan trọng phải có nhãn.
- Không nâng ASSUMPTION thành VERIFIED.
- Khi thiếu dữ liệu: nói rõ UNKNOWN và nêu cách kiểm chứng.

### 2. Bộ tiêu chí đánh giá mặc định

Dùng các tiêu chí phù hợp với từng quyết định; không bắt buộc dùng tất cả nếu không liên quan (phải nêu lý do).

| Tiêu chí | Câu hỏi kiểm tra |
|---|---|
| Core gameplay identity | Có giữ đúng fantasy/bản sắc DNA ZOO không? |
| Player agency / meaningful decision | Người chơi có quyết định thật sự ảnh hưởng kết quả không? |
| Discovery feel | Có tạo tò mò, bất ngờ, "aha moment" không? |
| Replay motivation | Có lý do quay lại sau 1 phiên/1 ngày không? |
| Role clarity | Vai trò Fusion/Zoo/Economy có rõ không? |
| UX complexity | Người chơi mới có hiểu được không? UI có rối không? |
| Production complexity | Asset/code/content/system tốn bao nhiêu effort? |
| MVP feasibility | Có thể cắt thành vertical slice kiểm chứng không? |
| Long-term extensibility | Có mở rộng được sau MVP không? |
| Scope risk | Có nguy cơ nổ scope không? |
| Reversibility | Nếu sai, có đổi được không? Chi phí đổi? |

### 3. Cách đánh giá

- So sánh phương án trên cùng tiêu chí.
- Dùng định tính có căn cứ (Thấp/Trung bình/Cao hoặc mô tả ngắn). Không dùng điểm số giả chính xác.
- Nêu trade-off rõ: được gì / mất gì.
- Ghi dependency: quyết định này cần/ảnh hưởng quyết định nào.
- Nêu "điều kiện đổi kết luận" (ví dụ: nếu team có 3D artist thì D2 đổi).

### 4. Kịch bản giả định (khi đánh giá gameplay)

Dùng tối thiểu 3 kịch bản khi đánh giá D1/D4/D5/D10:
1. Người chơi mới (chưa biết công thức).
2. Người chơi giữa game (đã có nhiều DNA, đang săn thứ mới).
3. Người chơi cuối vòng lặp hiện có (đã có nhiều sinh vật, thiếu mục tiêu).

Với mỗi kịch bản nêu: hành động, quyết định, động lực tiếp tục, điểm lặp lại, hệ thống hỗ trợ.
**Nhãn mặc định:** REASONED/ASSUMPTION. Không gọi là playtest.

### 5. Cấu trúc khuyến nghị

- Khuyến nghị chính: <phương án>
- Mức chắc chắn: Thấp/Trung bình/Cao
- Lý do chính (3-5 gạch đầu dòng)
- Đánh đổi chấp nhận
- Khi nào không nên chọn
- Bằng chứng còn thiếu

### 6. Anti-bias checklist

- [ ] Đã đánh giá ít nhất 2 phương án nghiêm túc?
- [ ] Đã nêu điểm mạnh của phương án không được khuyến nghị?
- [ ] Đã tách "hay cho gameplay" khỏi "dễ làm"?
- [ ] Đã nêu giả định/unknown?
- [ ] Có dùng điểm số giả chính xác không? (nếu có, bỏ)
- [ ] Có đang bảo vệ khuyến nghị cũ không? (nếu có, nêu rõ và phản biện lại)
