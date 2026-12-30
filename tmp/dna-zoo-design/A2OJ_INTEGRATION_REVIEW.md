# A2OJ_INTEGRATION_REVIEW.md

## DNA ZOO — Đánh giá tích hợp vào A2OJ (Draft)

> **Trạng thái:** Draft phân tích. Không có quyết định tích hợp chính thức.  
> **Nguyên tắc:** Không chỉnh sửa A2OJ. Không biến đề xuất thành quyết định đã chốt.

---

## 1. Bối cảnh A2OJ (đã quan sát)

Từ repo hiện tại (đọc-only, mức tổng quan):
- A2OJ là web app **Next.js (App Router)** phục vụ học/luyện giải bài (online judge lớp/khối chuyên Tin).
- Có các tính năng học thuật/cốt lõi: bài tập, contest (theo README), judge mock mode, tài khoản giáo viên/học sinh.
- Có module giải trí đã tồn tại: **Chess Arena** (`/chess`), có realtime, leaderboard, bot Stockfish chạy client-side.
- Stack có sẵn: Next.js, React, Tailwind, Prisma, Supabase; cũng có `three`/`@react-three/fiber`/`@react-three/drei` trong dependencies.

**Suy luận:** A2OJ đã có tiền lệ cho module giải trí tách route. DNA ZOO có thể theo mô hình đó nếu được Owner duyệt.

## 2. Có phù hợp tích hợp vào A2OJ không?

### Đánh giá ngắn
**Có tiềm năng phù hợp**, nếu DNA ZOO được thiết kế như một **module giải trí độc lập, tải tài nguyên theo yêu cầu**, và không can thiệp vào luồng học/contest/judge.

### Điểm phù hợp
- Đối tượng học sinh có thể thích casual collection game.
- Web-based, chơi nhanh, phù hợp session ngắn.
- Có thể tăng retention (nhưng cần kiểm soát để không xao nhãng học tập).
- A2OJ đã có pattern module riêng (`/chess`).

### Điểm chưa phù hợp / cần kiểm soát
- Core A2OJ là học thuật; game có thể gây phân tâm.
- Asset game (ảnh/animation/audio/3D) có thể làm nặng bundle.
- Nếu gắn reward học tập sai cách sẽ tạo tranh cãi fairness.
- Tăng phạm vi bảo trì cho team A2OJ.

## 3. Phương án tích hợp

| Phương án | Mô tả | Ưu điểm | Hạn chế | Khuyến nghị |
|---|---|---|---|---|
| **I1. Route/module độc lập trong A2OJ** | `/dna-zoo` hoặc khu Entertainment, tách code + lazy load | Tận dụng auth/UI shell; dễ discover | Cần boundary kỹ thuật chặt | **Phù hợp nhất nếu tích hợp** (PENDING) |
| **I2. App riêng, link từ A2OJ** | Subdomain/app riêng, A2OJ chỉ đặt link | Cô lập rủi ro/perf tốt nhất | Tách deploy/auth/data | Tốt nếu scope game lớn |
| **I3. Nhúng iframe** | App riêng nhúng vào A2OJ | Cô lập UI nhanh | Auth/UX/iframe quirks | Không ưu tiên |
| **I4. Không tích hợp, chỉ concept độc lập** | Giữ DNA ZOO là dự án riêng | Không ảnh hưởng A2OJ | Mất lợi thế hệ sinh thái | Chọn khi A2OJ không muốn thêm game |

**Khuyến nghị FABLE (PENDING):** Nếu Owner muốn tích hợp, chọn **I1** cho MVP nhỏ (module độc lập trong A2OJ). Nếu game lớn dần (nhiều asset/realtime), cân nhắc chuyển sang **I2**.

## 4. Vị trí trong hệ sinh thái A2OJ

### Đề xuất
- Đặt dưới nhóm **Entertainment/Giải trí** (cùng "họ" với Chess), không đặt lẫn với Judge/Contest/Learning.
- Tên hiển thị có thể là "DNA ZOO" hoặc tên tiếng Việt (PENDING).
- Có thể có badge "Beta/Experimental" ở giai đoạn đầu.

**Không nên:** đặt ở navigation chính ngang hàng với các chức năng học tập cốt lõi một cách quá nổi bật nếu mục tiêu chính của A2OJ vẫn là học.

## 5. Tài khoản và dữ liệu người chơi

### 5.1. Tài khoản
Có 2 lựa chọn:

| Lựa chọn | Mô tả | Tác động |
|---|---|---|
| Dùng chung tài khoản A2OJ | User đăng nhập A2OJ là chơi được | Trải nghiệm liền mạch; cần schema/data boundary |
| Guest/local only | Chơi không cần account, lưu local | Ít rủi ro dữ liệu; mất đồng bộ |

**Khuyến nghị (PENDING):** MVP có thể hỗ trợ **A2OJ account + local fallback** hoặc chỉ account; cần Owner quyết định.

### 5.2. Ranh giới dữ liệu

Cần tách rõ:

| Loại dữ liệu | Thuộc hệ nào | Ghi chú |
|---|---|---|
| User/profile/login/role | A2OJ core | Không nhân bản |
| Bài tập, submission, contest, rating học tập | A2OJ core | Không bị ảnh hưởng |
| DNA inventory, creatures, zoo layout, codex | DNA ZOO game | Namespace/bảng/module riêng |
| Game telemetry cơ bản | DNA ZOO | Tối thiểu, minh bạch |

**Nguyên tắc:** Không trộn bảng/domain game vào domain judge/contest. Dùng prefix/module boundary rõ.

### 5.3. Quyền riêng tư & an toàn
- Không thu thập dữ liệu nhạy cảm ngoài nhu cầu game.
- Nếu có lưu localStorage, cần key rõ ràng và có thể xóa.
- Nếu có leaderboard game (future), tách khỏi leaderboard học tập.

## 6. Tác động đến hiệu năng website

### Rủi ro
- Bundle JS tăng nếu import game vào shell chung.
- Asset hình ảnh/sprite/audio lớn.
- Nếu 3D: GPU/CPU load.
- Polling/realtime không cần thiết làm tăng tải.

### Giảm thiểu bắt buộc (đề xuất)
- Route-level code splitting/lazy load cho toàn bộ module DNA ZOO.
- Không import asset game vào layout chung của A2OJ.
- Tải assets theo màn hình (Lab/Zoo/Codex).
- Giới hạn FPS/animation khi tab hidden.
- Dùng sprite atlas/asset budget.
- Có feature flag để bật/tắt module.
- Không chạy game logic trên trang judge/contest.

## 7. Tác động đến trải nghiệm học tập/contest

### Nguy cơ
- Học sinh bị cuốn vào game trong giờ học.
- Thông báo/điểm game gây nhiễu.
- Game dùng chung tài nguyên làm chậm trang thi.

### Giảm thiểu
- Không hiển thị CTA game trong luồng làm bài/contest.
- Không gửi notification game trong contest.
- Cho phép admin tắt module DNA ZOO (PENDING).
- Không liên kết reward học tập với tài nguyên game như mặc định.
- Tách route hoàn toàn.

## 8. Câu hỏi tích hợp nhạy cảm (cần Owner quyết định)

### 8.1. Có nối học tập với game không?
Ví dụ: "giải bài được DNA".  
**Trạng thái:** **PENDING**.  
**Rủi ro:** biến học tập thành farm tài nguyên, gây tranh cãi công bằng, làm lệch động lực.  
**Khuyến nghị FABLE:** MVP **không nối**. Nếu sau này xét, cần thiết kế opt-in và kiểm soát fairness.

### 8.2. Có leaderboard game chung A2OJ không?
PENDING. Nếu có, phải tách rõ với học tập và tránh áp lực xã hội không cần thiết.

### 8.3. Có cho chơi trong giờ/contest không?
PENDING. Khuyến nghị mặc định: không promote; có thể để admin cấu hình.

## 9. Khả năng mở rộng tương lai

Nếu MVP thành công:
- Thêm biome/sinh vật theo season.
- Thêm social showcase (opt-in).
- Thêm event limited-time.
- Tách thành app riêng nếu tải/asset tăng.
- Có thể dùng shared UI/auth từ A2OJ.

## 10. Kết luận tích hợp

- **Tính phù hợp:** Trung bình-cao, có điều kiện.
- **Điều kiện bắt buộc:** module độc lập, lazy-load, không ảnh hưởng judge/contest, không nối reward học tập mặc định.
- **Rủi ro chính:** scope + performance + distraction.
- **Quyết định cần Owner:** tích hợp hay tách app; dùng account chung hay không; có tắt theo role/admin không.
