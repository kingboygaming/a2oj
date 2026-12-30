# CORE_GAMEPLAY_DESIGN.md

## DNA ZOO — Thiết kế gameplay cốt lõi (Draft)

> **Trạng thái:** Draft khám phá. Tất cả con số là placeholder minh họa, **không phải giá trị cân bằng chốt**.

---

## 1. Trả lời trực tiếp: Game chơi như thế nào?

### Loop 30 giây (micro-loop)
1. Người chơi mở **Lab**.
2. Chọn 2 mẫu DNA (hoặc 1 DNA + 1 catalyst, PENDING).
3. Bấm **Fuse** → xem ritual ghép ngắn.
4. Nhận kết quả: sinh vật mới / biến thể / thất bại có giá trị (PENDING) / vật phẩm phụ.
5. Đặt sinh vật vào chuồng phù hợp hoặc lưu vào Storage.

### Loop 5–10 phút (session loop)
1. Nhận DNA mới từ nhiệm vụ/nghiên cứu/expedition nhẹ (PENDING cơ chế).
2. Thử 1–3 lần fusion.
3. Sắp xếp sở thú: đặt sinh vật, nâng cấp chuồng, mở slot.
4. Thu tài nguyên từ sở thú (coins/research points).
5. Mở khóa DNA pack/khu vực/công cụ mới.
6. Kiểm tra Codex: thấy còn bao nhiêu sinh vật chưa khám phá.

### Loop dài hạn (progression loop)
1. Hoàn thành bộ sưu tập theo biome/nhóm DNA.
2. Mở khóa DNA tier cao hơn.
3. Tìm công thức hiếm / tạo điều kiện đột biến.
4. Săn Đại Thú (mục tiêu milestone).
5. Mở rộng sở thú thành nhiều biome/khu trưng bày.

## 2. Core gameplay loop (đề xuất)

```mermaid
flowchart TD
    A[Nhận DNA] --> B[Chọn DNA ghép]
    B --> C[DNA Fusion]
    C --> D{Kết quả}
    D -->|Common/Variant| E[Đặt vào Zoo]
    D -->|Rare/Mutation| F[Khoảnh khắc khám phá + Codex]
    D -->|Đại Thú| G[Sự kiện đặc biệt + Khu trưng bày lớn]
    E --> H[Sở thú tạo tài nguyên/điểm nghiên cứu]
    F --> H
    G --> H
    H --> I[Mở khóa DNA/Khu vực/Công cụ]
    I --> A
```

### Vai trò của từng bước

| Bước | Câu hỏi người chơi | Phần thưởng/cảm xúc |
|---|---|---|
| Thu thập DNA | "Mình có gì để thử?" | Khả năng mới |
| Chọn ghép | "Nếu ghép 2 thứ này thì ra gì?" | Tò mò, giả thuyết |
| Fusion | "Lần này có trúng không?" | Căng thẳng nhẹ |
| Kết quả | "Mình khám phá ra cái gì?" | Bất ngờ, tự hào |
| Đặt vào Zoo | "Nó sống ở đâu đẹp nhất?" | Sở hữu, sáng tạo |
| Nhận tài nguyên | "Mình mở được gì tiếp?" | Tiến triển |
| Mở khóa | "Có vùng/DNA mới nào?" | Mục tiêu mới |

## 3. Trụ cột gameplay: đâu là gameplay chính?

### Đề xuất: **DNA Fusion là gameplay chính, Zoo Management là gameplay nền hỗ trợ**

| Tiêu chí | Fusion-first (đề xuất) | Zoo-first | Hybrid 50/50 |
|---|---:|---:|---:|
| Đúng fantasy "DNA" | Rất cao | Thấp | Cao |
| Dễ làm MVP web | Cao | Trung bình | Thấp |
| Dễ tạo nội dung viral/khoe | Cao | Trung bình | Cao |
| Chiều sâu dài hạn | Trung bình (cần content) | Cao (nhưng tốn hệ thống) | Cao (tốn scope) |
| Rủi ro scope | Thấp hơn | Cao | Cao nhất |

**Khuyến nghị FABLE (PENDING):** Chọn **Fusion-first** cho MVP. Zoo management giữ vai trò "showcase + progression gate + idle reward nhẹ", không biến thành tycoon phức tạp.

## 4. Các hành động chính của người chơi

### A. Thu thập DNA (Acquisition)
Các nguồn đề xuất (chọn subset cho MVP):

| Nguồn | Mô tả | Phù hợp MVP | Ghi chú |
|---|---|---:|---|
| DNA Starter Pack | Cấp DNA cơ bản khi bắt đầu | Có | Đảm bảo first session có thứ để ghép |
| Research Missions | Nhiệm vụ ngắn (chơi X phút, ghép X lần, thu thập Y) | Có | Dễ kiểm soát tiến độ |
| Expedition nhẹ | Chọn khu vực, chờ timer ngắn/hoàn thành điều kiện để nhận DNA | Có thể | Cần cân nhắc idle timer |
| Zoo income exchange | Đổi tài nguyên lấy DNA pack | Có | Nối zoo với fusion |
| Daily/weekly reward | Quà đăng nhập | Có thể | Không bắt buộc; tránh FOMO |
| Event DNA | Sự kiện giới hạn | Không (MVP) | Future |

**PENDING:** Có dùng timer chờ (energy/time gate) không? Khuyến nghị MVP tránh timer dài gây bí.

### B. Chọn DNA để ghép
- UI chọn 2 slot DNA (mở rộng 3 slot ở late game/future, PENDING).
- Mỗi DNA hiển thị: tên, tier, yếu tố, traits nổi bật, độ hiếm.
- Trước khi ghép, hiển thị "dự đoán mờ": nhóm kết quả có thể, độ ổn định, cảnh báo đột biến.
- Không hiển thị công thức chính xác 100% cho sinh vật chưa khám phá (bảo vệ cảm giác discovery).

### C. Fusion
- Người chơi xác nhận ghép.
- Animation ritual 1.5–3 giây (skip được sau lần đầu).
- Hệ thống tính kết quả từ trait + tier + compatibility + mutation chance.
- Kết quả được lưu vào Codex.

### D. Sinh vật mới làm gì trong sở thú?
- **Trưng bày:** tăng điểm hấp dẫn/appeal của sở thú.
- **Sinh tài nguyên:** tạo Coins/Research Points theo chu kỳ hoặc theo mốc (PENDING).
- **Mở khóa:** một số sinh vật là key để mở biome/khu vực/quest.
- **Collection value:** hoàn thành bộ, badge, danh hiệu.
- **Tương tác nhẹ:** click xem animation, tiếng/hiệu ứng, info card.

Không đề xuất combat stats phức tạp cho MVP.

### E. Nhận tài nguyên và mở khóa
Tài nguyên đề xuất (tối giản):

| Tài nguyên | Dùng để | Nguồn | Ghi chú |
|---|---|---|---|
| **Coins** | Mua chuồng/slot/mở khu vực cơ bản | Sở thú sinh ra, nhiệm vụ | Dễ hiểu |
| **Research Points (RP)** | Mua DNA pack, nâng Lab, mở tính năng nghiên cứu | Fusion, khám phá mới, nhiệm vụ | Gắn với discovery |
| **Gems** (OPTIONAL/PENDING) | Chỉ cosmetic/tiện ích nhỏ? | Hiếm từ milestone | **Không chốt.** Cần Owner quyết định có dùng premium-like currency không; mặc định MVP không cần |

**Khuyến nghị MVP:** chỉ dùng **Coins + Research Points**.

## 5. Cảm giác chơi theo từng giai đoạn

### First 5 minutes (onboarding)
- Có sẵn 4–6 DNA cơ bản.
- Hướng dẫn 1 lần ghép đầu tiên.
- Lần ghép đầu cho kết quả đẹp/đáng nhớ (controlled first result).
- Người chơi đặt sinh vật đầu tiên vào sở thú.
- Thấy ngay Coins/RP tăng.

### First 30 minutes
- Mở thêm 2–3 DNA.
- Thử 5–10 fusion.
- Gặp 1 biến thể/rare.
- Mở khu vực sở thú thứ 2.
- Hiểu được trait ảnh hưởng kết quả.

### First 2–5 hours
- Bắt đầu săn công thức.
- Mở biome mới.
- Thấy điều kiện để hướng tới Đại Thú.
- Có bộ sưu tập đủ để tự đặt mục tiêu.

## 6. Chế độ chơi đề xuất

| Chế độ | Mô tả | MVP |
|---|---|---:|
| **Main Zoo** | Sở thú chính của người chơi | Có |
| **Lab/Fusion** | Màn hình ghép DNA | Có |
| **Codex** | Bộ sưu tập và công thức đã khám phá | Có |
| **Expeditions** | Lấy DNA theo khu vực | Optional |
| **Contracts/Visitors** | Nhiệm vụ từ khách tham quan | Future |
| **Social showcase** | Khoe sở thú/sinh vật | Future/PENDING |

## 7. Rủi ro gameplay & giảm thiểu

| Rủi ro | Dấu hiệu | Giảm thiểu |
|---|---|---|
| Fusion lặp lại nhàm | Người chơi thấy cùng kết quả | Anti-dup pity nhẹ, mutation biến thể, discovery log |
| Quá nhiều menu | Người chơi mất focus | Fusion + Zoo + Codex là 3 màn hình chính MVP |
| Zoo quá thụ động | Không có lý do quay lại | Sinh vật sinh tài nguyên, có nhiệm vụ, có visual feedback |
| Quá phụ thuộc RNG | Cảm giác bất công | Trait rules đọc được, "stability meter", milestone bảo đảm |
| Content cạn | Hết thứ để ghép | Thiết kế DNA theo trait tổ hợp (combination depth) |

## 8. Quyết định gameplay cần Owner chốt

Xem chi tiết ở `OWNER_DECISION_WORKSHOP.md`. Tóm tắt:
- Fusion-first hay Zoo-first?
- Có timer/energy không?
- 2-slot hay 3-slot fusion?
- Có "thất bại" hay luôn tạo ra kết quả có giá trị?
- Có social/showcase không?
- Nhịp phiên chơi mục tiêu (ngắn hàng ngày hay dài)?
