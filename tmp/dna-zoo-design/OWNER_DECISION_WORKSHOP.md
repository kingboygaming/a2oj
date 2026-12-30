# OWNER_DECISION_WORKSHOP.md

## DNA ZOO — Workshop quyết định cho Owner

> **Trạng thái:** Tất cả quyết định dưới đây là **PENDING** cho đến khi Owner xác nhận.  
> **Mục đích:** Giúp Owner chốt hướng trước khi chuyển sang detailed design.  
> **Nguyên tắc:** Không quyết định thay Owner. Không biến khuyến nghị thành quyết định đã chốt.

---

## Cách dùng tài liệu này

- Mỗi mục có: các phương án, ưu/nhược, tác động gameplay, tác động chi phí/độ phức tạp, khuyến nghị FABLE, trạng thái.
- Owner có thể chọn 1 phương án, hoặc chọn phương án lai có ghi chú.
- Sau khi Owner chốt, cần cập nhật trạng thái từ `PENDING` sang `APPROVED` (ở giai đoạn tài liệu tiếp theo).

---

## D1. DNA ZOO chơi theo trụ cột nào?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D1-A. Fusion-first | DNA fusion là gameplay chính; zoo là showcase/progression | Đúng bản sắc DNA, dễ MVP, loop rõ | Zoo depth thấp hơn | Session ngắn, nhiều "aha moment" | Thấp-trung bình | **Khuyến nghị** | PENDING |
| D1-B. Zoo-first | Quản lý sở thú là chính; fusion là tính năng phụ | Có cảm giác sim lâu dài | Mất điểm khác biệt, scope nặng | Chơi chậm, nhiều menu | Cao | Không khuyến nghị cho MVP | PENDING |
| D1-C. Hybrid 50/50 | Cả fusion và zoo đều sâu | Lý tưởng dài hạn | Dễ nổ scope | Phức tạp cho người mới | Rất cao | Không cho MVP | PENDING |

## D2. Chế độ visual nào?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D2-A. 2D | Sprite/UI 2D | Rẻ, nhanh, dễ scale content, perf tốt | Zoo ít chiều sâu | UI rõ, fusion/codex mạnh | Thấp | **Best alternative** | PENDING |
| D2-B. 2.5D isometric/layered | Sở thú có chiều sâu nhưng asset vẫn chủ yếu 2D | Cân bằng đẹp/khả thi, scale Đại Thú tốt | Cần art discipline | Zoo sống động hơn, vẫn giữ web-friendly | Trung bình | **Best overall** | PENDING |
| D2-C. 3D | Model/camera 3D | Immersive, Đại Thú hoành tráng | Cost/perf cao, ít content | Có thể wow nhưng dễ rườm camera | Cao-rất cao | Không khuyến nghị MVP | PENDING |

## D3. Art direction nào?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D3-A. Whimsical Bio-Lab | Khoa học kỳ ảo dễ thương | Hợp DNA, hợp học sinh, dễ đọc, dễ scale | Có nguy cơ generic nếu thiếu signature | Fusion feels playful | Thấp-trung bình | **Khuyến nghị MVP** | PENDING |
| D3-B. Specimen Archive | Bán thực tế, hồ sơ nghiên cứu | Chất "nghiên cứu" mạnh, khác biệt | Kém thân thiện hơn, asset khó hơn | Cảm giác nghiên cứu nghiêm túc | Trung bình-cao | Cân nhắc cho audience lớn tuổi | PENDING |
| D3-C. Mythic Nature Park | Fantasy công viên sinh thái | Zoo đẹp, Đại Thú rất wow | DNA lab yếu hơn nếu không lai A | Cảm giác khám phá thế giới | Trung bình | Tốt nếu muốn nhấn "zoo fantasy" | PENDING |
| D3-D. Lai A+C | Bio-lab trong công viên kỳ ảo | Giữ DNA identity + zoo charm | Cần style bible chặt | Cân bằng discovery và showcase | Trung bình | **Phương án lai đáng cân nhắc** | PENDING |

## D4. Fusion có luôn cho kết quả có giá trị không?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D4-A. Luôn có giá trị | Không thất bại hoàn toàn; trùng -> shard/byproduct | Tôn trọng thời gian, ít frustration | Cần cân bằng economy | Casual-friendly | Thấp | **Khuyến nghị** | PENDING |
| D4-B. Có thất bại | Một số fusion fail | Tạo rủi ro | Dễ gây tức, nhất là học sinh | Căng nhưng có thể toxic | Thấp | Không khuyến nghị MVP | PENDING |
| D4-C. Hybrid | Fail hiếm ở low-stability cực đoan, còn lại byproduct | Vẫn có risk | Phức tạp giải thích | Trung bình | Trung bình | Có thể sau MVP | PENDING |

## D5. Mức độ "zoo management" ở MVP?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D5-A. Showcase nhẹ | Đặt sinh vật, slot, income, comfort đơn giản | Đủ cảm giác zoo, scope nhỏ | Ít chiều sâu sim | Fusion vẫn là trung tâm | Thấp | **Khuyến nghị MVP** | PENDING |
| D5-B. Management vừa | Thêm decoration, visitor requests, missions | Giàu hơn | Tăng UI/content | Session dài hơn | Trung bình | Sau khi MVP chứng minh loop | PENDING |
| D5-C. Tycoon sâu | Staff, pathfinding, hunger/stress chi tiết | Sim sâu | Lệch concept, rất nặng | Nhiều quản lý | Rất cao | Không khuyến nghị | PENDING |

## D6. Có timer/energy gate không?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D6-A. Không timer nặng | Chơi theo nhịp tự nhiên; giới hạn bằng tài nguyên/gameplay | Thân thiện học sinh, ít bực | Cần balance economy | Tự do khám phá | Thấp | **Khuyến nghị MVP** | PENDING |
| D6-B. Timer nhẹ | Expedition/research có chờ ngắn | Tạo nhịp quay lại | Có thể gây bí | Session rời rạc | Trung bình | Cân nhắc sau | PENDING |
| D6-C. Energy gate mạnh | Hết energy phải chờ | Monetization-friendly (không phải mục tiêu) | Trải nghiệm xấu | Bị chặn nhịp | Trung bình | Không khuyến nghị | PENDING |

## D7. Mức tích hợp với A2OJ?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D7-A. Module độc lập trong A2OJ | Route riêng `/dna-zoo`, lazy-load, tách domain | Liền hệ sinh thái, dùng auth có thể | Cần boundary kỹ thuật | Dễ truy cập cho học sinh | Trung bình | **Khuyến nghị nếu tích hợp** | PENDING |
| D7-B. App riêng link từ A2OJ | Tách deploy hoàn toàn | Cô lập rủi ro tốt nhất | Auth/data tách | Ít liền mạch hơn | Trung bình-cao | Tốt nếu scope lớn | PENDING |
| D7-C. Không tích hợp MVP | Thiết kế độc lập trước | Tập trung concept | Chưa tận dụng A2OJ | Không ảnh hưởng A2OJ | Thấp | Hợp nếu chưa muốn đụng A2OJ | PENDING |

## D8. Có nối reward học tập với DNA ZOO không?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D8-A. Không nối ở MVP | Game và học tập tách reward | Công bằng, rõ ràng, an toàn | Bỏ qua cross-engagement | Game tự đứng | Thấp | **Khuyến nghị** | PENDING |
| D8-B. Nối nhẹ opt-in | Ví dụ milestone học tập mở cosmetic game | Có liên kết hệ sinh thái | Rủi ro thiết kế fairness | Có động lực chéo | Trung bình | Chỉ xem xét sau MVP | PENDING |
| D8-C. Nối trực tiếp tài nguyên | Giải bài -> DNA/coins | Tăng động lực học (giả thuyết) | Gây farm, tranh cãi, lệch mục tiêu | Meta rối | Trung bình-cao | Không khuyến nghị | PENDING |

## D9. Đại Thú nên hiếm đến mức nào?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D9-A. Mid-term goal | Đạt được trong vài giờ-vài ngày chơi | Động lực rõ | Có thể hết mục tiêu sớm | Tốt cho MVP retention test | Thấp | **Khuyến nghị cho MVP** | PENDING |
| D9-B. Long-term rare | Rất hiếm, cần nhiều điều kiện | Giá trị sưu tầm cao | Người chơi mới khó chạm | Cần content nhiều hơn | Trung bình | Dùng sau MVP | PENDING |
| D9-C. Ultra-rare/live target | Cực hiếm kiểu live ops | Hype | Dễ frustration | Cần hệ thống event | Cao | Không cho MVP | PENDING |

## D10. Phạm vi MVP content?

| Phương án | Mô tả | Ưu điểm | Hạn chế | Tác động gameplay | Tác động cost/complexity | Khuyến nghị FABLE | Trạng thái |
|---|---|---|---|---|---|---|---|
| D10-A. MVP nhỏ | 12–16 DNA, 20–30 sinh vật, 2 habitats, 1 Đại Thú | Ship/test nhanh | Ít content dài hạn | Đủ chứng minh loop | Thấp-trung bình | **Khuyến nghị** | PENDING |
| D10-B. MVP vừa | 20–30 DNA, 40–60 sinh vật, 3 habitats, 2–3 Đại Thú | Giàu hơn | Tốn asset | Nhiều khám phá hơn | Cao | Rủi ro nếu chưa chốt visual | PENDING |
| D10-C. MVP lớn | Nhiều biome + hệ thống phụ | Ấn tượng | Gần như full game | Dễ loãng | Rất cao | Không khuyến nghị | PENDING |

---

## Bộ quyết định tối thiểu để qua detailed design

Owner cần chốt tối thiểu các mục sau:

1. **D1** Fusion-first hay không?
2. **D2** 2D / 2.5D / 3D?
3. **D3** Art direction?
4. **D5** Zoo management mức nào ở MVP?
5. **D7** Có tích hợp A2OJ ở giai đoạn tới không?
6. **D10** Quy mô MVP?

Các mục còn lại (D4, D6, D8, D9) có thể chốt sau nhưng nên có định hướng sớm.

## Khuyến nghị mặc định của FABLE (nếu Owner muốn điểm khởi đầu an toàn)

- D1-A Fusion-first
- D2-B 2.5D (hoặc D2-A nếu ưu tiên tốc độ)
- D3-A hoặc D3-D
- D4-A luôn có giá trị
- D5-A showcase nhẹ
- D6-A không timer nặng
- D7-A module độc lập trong A2OJ (hoặc D7-C nếu chưa muốn tích hợp)
- D8-A không nối reward học tập ở MVP
- D9-A Đại Thú là mid-term goal
- D10-A MVP nhỏ

**Tất cả vẫn là PENDING.**
