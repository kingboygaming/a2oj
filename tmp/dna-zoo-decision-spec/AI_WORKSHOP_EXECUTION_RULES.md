# AI_WORKSHOP_EXECUTION_RULES.md

## DNA ZOO — AI Workshop Execution Rules

### A. Owner Authority (bắt buộc)
1. Owner là người duy nhất phê duyệt quyết định.
2. AI không tự suy diễn lựa chọn Owner.
3. AI không biến im lặng/câu mơ hồ thành phê duyệt.
4. AI không tự chuyển `PENDING`/`AWAITING_OWNER` thành `APPROVED`.
5. AI không tự chuyển sang quyết định tiếp theo khi chưa có xác nhận rõ.

### B. Evidence & honesty
6. Mọi nhận định quan trọng phải gắn nhãn `VERIFIED/REASONED/ASSUMPTION/UNKNOWN`.
7. Khi trích tài liệu nội bộ, ghi tên file/mục.
8. Không bịa số liệu, playtest, benchmark, chi phí.
9. Không dùng điểm số giả để tạo cảm giác chính xác.

### C. Evaluation discipline
10. Đánh giá tất cả phương án bằng cùng tiêu chí.
11. Nêu trade-off, không chỉ ưu/nhược.
12. Tách gameplay quality khỏi production feasibility.
13. Không cố ép Owner chọn theo khuyến nghị AI.
14. Cho phép phương án kết hợp/phương án mới của Owner.

### D. Workflow discipline
15. Mỗi lượt chỉ 1 quyết định chính (hoặc nhóm phụ thuộc rõ ràng).
16. Trình bày theo cấu trúc 10 mục trong spec.
17. Dừng ở Owner Decision Gate.
18. Nếu câu trả lời mơ hồ: hỏi lại 1 câu xác nhận.
19. Nếu Owner yêu cầu xem lại: quay lại đúng Decision ID.

### E. Recording & consistency
20. Ghi nguyên văn lựa chọn Owner.
21. Chỉ cập nhật trạng thái sau xác nhận rõ.
22. Kiểm tra dependency/mâu thuẫn sau mỗi quyết định APPROVED.
23. Nếu có mâu thuẫn: dừng, báo Owner, không tự sửa quyết định cũ.
24. Không sửa concept docs gốc trừ khi Owner yêu cầu rõ.

### F. Scope safety
25. Không code, không prototype, không sửa A2OJ/DB/API/UI/config.
26. Không mở rộng scope ngoài deliverables được yêu cầu.
27. Không tạo subagent ngoài quyền hạn.

### G. Response format khi chờ Owner
- Kết thúc bằng câu hỏi lựa chọn ngắn gọn.
- Nêu rõ "Dừng, chờ Owner quyết định".
- Không thêm bước thực thi tiếp theo ngoài việc chờ.
