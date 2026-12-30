# D1_INDEPENDENT_REVIEW.md

## DNA ZOO — Independent D1 Review

> Trạng thái: `AWAITING_OWNER` (phân tích hoàn tất, chưa phê duyệt).  
> Phạm vi: đánh giá D1-A, D1-A', D1-B, D1-C (và ghi nhận D1-D là phương án mở do Owner đề xuất).  
> Không tự quyết định D1.

### 0. Nguồn đã đọc

Đọc trực tiếp: `tmp/dna-zoo-design/GAME_VISION.md`, `CORE_GAMEPLAY_DESIGN.md`, `DNA_FUSION_SYSTEM.md`, `ZOO_MANAGEMENT_DESIGN.md`, `MVP_PROPOSAL.md`; `tmp/dna-zoo-independent-review/INDEPENDENT_GAME_DESIGN_REVIEW.md`, `CORE_GAMEPLAY_CRITIQUE.md`, `MVP_SCOPE_REASSESSMENT.md`, `OWNER_DECISION_RECOMMENDATIONS.md`; `tmp/dna-zoo-owner-decisions/OWNER_DECISION_LOG.md`, `DECISION_DEPENDENCY_MAP.md`, `UNRESOLVED_DECISIONS.md`. (VERIFIED)

Lưu ý bằng chứng: không có playtest/prototype/telemetry. Các đánh giá gameplay là REASONED/ASSUMPTION.

---

## 1. Định nghĩa vấn đề D1

**Câu hỏi:** DNA ZOO nên lấy trụ cột gameplay nào, và có cần decision layer tối giản để fusion tạo quyết định có ý nghĩa không?  
**Vì sao cần chốt:** D1 quyết định nhịp chơi, vai trò zoo/fusion, economy, UI, và scope MVP (dependency tới D4/D5/D10/D9). (VERIFIED theo DEPENDENCY_MAP)  
**Nếu chưa chốt:** không thể khóa vertical slice và rule loop. (REASONED)

---

## 2. Đánh giá từng phương án (cùng tiêu chí)

### D1-A — Fusion-first (nguyên trạng concept)

| Tiêu chí | Đánh giá | Cơ chế / lý do | Nhãn |
|---|---|---|---|
| Core gameplay identity | Mạnh | Trùng fantasy "DNA ZOO" và vision "discovery-first" (GAME_VISION #3, CORE loop). | VERIFIED/REASONED |
| Player agency / meaningful decisions | Yếu-trung bình | Quyết định chính là chọn cặp DNA; "dự đoán mờ" có nhưng chưa có trade-off rõ (cost/risk/objective). Dễ brute-force thử cặp. | REASONED |
| Cảm giác khám phá | Mạnh ở đầu | Reveal/codex/hint hỗ trợ discovery. | REASONED |
| Động lực chơi lại | Trung bình, rủi ro giảm nhanh | Khi combo tier thấp cạn, nếu không có mục tiêu/nguồn DNA rõ sẽ giảm. | REASONED |
| Vai trò DNA Fusion | Rất rõ (trung tâm) | Mọi loop đi qua fusion. | VERIFIED |
| Vai trò Zoo Management | Phụ, mờ | "Showcase + light management" nhưng hành động chủ yếu place/move/store. | VERIFIED/REASONED |
| Progression & economy dependency | Trung bình-cao | Cần nguồn DNA, cost/sink, duplicate reward rõ; hiện mơ hồ. | REASONED |
| UX complexity | Thấp-trung bình | Ít hệ thống hơn B/C. | REASONED |
| Production complexity | Thấp-trung bình | Ít system hơn hybrid/sim. | REASONED |
| MVP feasibility | Khá | Dễ demo loop, nhưng cần rule đủ rõ để không "random clicker". | REASONED |
| Mở rộng dài hạn | Trung bình | Cần content mới liên tục; thiếu meta goal nếu chỉ fusion. | REASONED |
| Rủi ro gameplay/scope | Gameplay: lặp lại/brute-force. Scope: thấp hơn C. | Core risk là agency. | REASONED |

### D1-A' — Fusion-first + decision layer tối giản

| Tiêu chí | Đánh giá | Cơ chế / lý do | Nhãn |
|---|---|---|---|
| Core gameplay identity | Mạnh | Vẫn giữ fusion là trung tâm. | REASONED |
| Player agency / meaningful decisions | Trung bình-khá (nếu tối giản đúng) | Thêm mục tiêu hoặc lựa chọn risk (contract/trait target/stability). Người chơi chọn "vì mục tiêu X" chứ không chỉ "thử xem". | REASONED |
| Cảm giác khám phá | Mạnh | Vẫn giữ reveal/codex; discovery có định hướng hơn. | REASONED |
| Động lực chơi lại | Khá hơn A | Contract/milestone cho lý do quay lại; cần tránh daily chore. | REASONED |
| Vai trò DNA Fusion | Rõ | Vẫn là hành động chính. | REASONED |
| Vai trò Zoo Management | Có mục đích hơn | Zoo trở thành nơi nhận/hoàn thành exhibit goal hoặc đặt sinh vật theo yêu cầu. | REASONED |
| Progression & economy dependency | Cao (phải thiết kế rõ) | Cần contract reward, duplicate handling, DNA source; nếu không sẽ rối. | REASONED |
| UX complexity | Trung bình | Thêm 1 panel/toggle. Rủi ro rối nếu thêm quá nhiều. | REASONED |
| Production complexity | Trung bình thấp | Thêm logic contract/risk nhẹ; vẫn nhỏ hơn sim. | REASONED |
| MVP feasibility | Khá nếu cắt gọn | Khả thi với 1 cơ chế decision layer duy nhất. | REASONED |
| Mở rộng dài hạn | Khá | Có chỗ thêm contract types/biomes/Titan chain. | REASONED |
| Rủi ro gameplay/scope | Rủi ro biến thành task list nhàm; scope tăng nhẹ. | Cần cap độ phức tạp. | REASONED |

### D1-B — Zoo-first

| Tiêu chí | Đánh giá | Cơ chế / lý do | Nhãn |
|---|---|---|---|
| Core gameplay identity | Trung bình-yếu | Chuyển sang tycoon/zoo builder; "DNA" không còn khác biệt trung tâm. | REASONED |
| Player agency / meaningful decisions | Khá (nếu sim đủ sâu) | Bố trí, tối ưu income/appeal, quản lý slot. Nhưng cần hệ thống sim thật. | REASONED |
| Cảm giác khám phá | Yếu hơn A/A' | Discovery bị đẩy phụ. | REASONED |
| Động lực chơi lại | Trung bình | Phụ thuộc progression xây sở thú; có thể ổn nhưng khác sản phẩm. | ASSUMPTION |
| Vai trò DNA Fusion | Phụ | Trở thành công cụ chế tạo. | REASONED |
| Vai trò Zoo Management | Trung tâm | Cần hệ thống comfort/economy/layout đáng chơi. | REASONED |
| Progression & economy dependency | Cao | Sim cần balancing cẩn thận. | REASONED |
| UX complexity | Cao | Nhiều panel quản lý. | REASONED |
| Production complexity | Cao | Layout, economy, content, UX sim. | REASONED |
| MVP feasibility | Thấp-trung bình | Khó chứng minh "zoo sim fun" với scope nhỏ. | REASONED |
| Mở rộng dài hạn | Khá (nếu đi đúng hướng sim) | Nhưng là game khác. | REASONED |
| Rủi ro gameplay/scope | Scope nổ, mất DNA identity. | Nghiêm trọng cho concept hiện tại. | REASONED |

### D1-C — Hybrid 50/50

| Tiêu chí | Đánh giá | Cơ chế / lý do | Nhãn |
|---|---|---|---|
| Core gameplay identity | Mờ | Người chơi không biết game là fusion hay zoo sim. | REASONED |
| Player agency / meaningful decisions | Tiềm năng cao, thực tế rủi ro cao | Nhiều quyết định nhưng dễ quá tải nếu chưa có UI/economy hoàn chỉnh. | REASONED |
| Cảm giác khám phá | Trung bình-khá | Có nếu giữ fusion đủ mạnh. | REASONED |
| Động lực chơi lại | Tiềm năng khá | Nhiều hệ thống = nhiều mục tiêu, nhưng cũng nhiều churn points. | ASSUMPTION |
| Vai trò DNA Fusion | Mạnh nhưng chia spotlight | Phải cạnh tranh attention với zoo. | REASONED |
| Vai trò Zoo Management | Mạnh nhưng chia spotlight | Đòi hỏi depth thật. | REASONED |
| Progression & economy dependency | Rất cao | Hai hệ thống phải cân bằng với nhau. | REASONED |
| UX complexity | Cao | Nhiều màn hình, state, tutorial. | REASONED |
| Production complexity | Rất cao | Gấp đôi lớp design + content + balance. | REASONED |
| MVP feasibility | Thấp | Khó cắt mà vẫn giữ cả hai "đều sâu". | REASONED |
| Mở rộng dài hạn | Cao (lý thuyết) | Chỉ tốt sau khi lõi đã proven. | ASSUMPTION |
| Rủi ro gameplay/scope | Nổ scope, MVP loãng, onboarding nặng. | Lớn nhất trong 4 phương án. | REASONED |

---

## 3. Kịch bản gameplay giả định (không phải playtest)

### Kịch bản S1 — Người chơi mới, chưa biết công thức
| Phương án | Người chơi làm gì | Quyết định phải đưa ra | Vì sao tiếp tục | Nguy cơ lặp lại | Hệ thống phải hỗ trợ |
|---|---|---|---|---|---|
| D1-A | Dùng 4-6 DNA starter, ghép ngẫu nhiên theo tò mò, đặt vào zoo | Chọn cặp nào thử trước | Tò mò + reveal đẹp | Sau 5-10 lần thành thử bừa | Starter curated, codex, preview mờ, duplicate reward |
| D1-A' | Nhận 1 contract/goal đơn giản ("tạo sinh vật có trait Wing"), chọn cặp phù hợp | Chọn cặp nào có khả năng cho trait mục tiêu; có thể chọn ổn định/biến dị | Có mục tiêu + tò mò + phần thưởng rõ | Contract lặp nếu pool quá nhỏ | Contract đơn giản, trait hint, reward, onboarding |
| D1-B | Đặt chuồng, nhận sinh vật cơ bản, cố tăng appeal/income | Đặt gì ở đâu, nâng gì trước | Cảm giác xây dựng | Thiếu sinh vật mới thì sim khô | Zoo economy rõ, starter creatures, goals |
| D1-C | Vừa học ghép vừa học quản lý zoo | Quá nhiều: ghép gì, đặt đâu, nâng gì | Có thể hứng thú nhưng dễ mệt | Bị ngợp trước khi đến fun | Onboarding mạnh, UI gọn, economy cân bằng |

### Kịch bản S2 — Người chơi mid-game, đã có nhiều DNA, đang tìm sinh vật mới
| Phương án | Người chơi làm gì | Quyết định phải đưa ra | Vì sao tiếp tục | Nguy cơ lặp lại | Hệ thống phải hỗ trợ |
|---|---|---|---|---|---|
| D1-A | Thử các cặp chưa ghép, xem codex silhouette | Cặp nào chưa thử/có thể ra rare | Hoàn thành codex | Brute-force khi hết giả thuyết | Codex hint tốt, recipe logic, anti-dup |
| D1-A' | Chọn contract khó hơn hoặc săn trait cụ thể; dùng unstable mode có chủ đích | Chấp nhận rủi ro mutation hay chơi an toàn để hoàn thành goal | Mục tiêu + agency + discovery | Contract thành checklist khô | Contract đa dạng, risk/reward rõ, mastery |
| D1-B | Mở biome, tối ưu bố trí, mua đồ/nâng cấp | Đầu tư tài nguyên vào gì | Tối ưu sở thú | Loop kinh tế lặp | Zoo depth, unlocks, events/goals |
| D1-C | Luân phiên fusion và tối ưu zoo | Phân bổ thời gian/tài nguyên giữa 2 hệ | Nếu cân bằng tốt thì giàu mục tiêu | Một hệ kéo lùi hệ kia | Balancing chặt, UI rõ |

### Kịch bản S3 — Người chơi đã có nhiều sinh vật, thiếu mục tiêu tiếp theo
| Phương án | Người chơi làm gì | Quyết định phải đưa ra | Vì sao tiếp tục | Nguy cơ lặp lại | Hệ thống phải hỗ trợ |
|---|---|---|---|---|---|
| D1-A | Săn Đại Thú/variant cuối | Còn combo nào đáng thử? | Completionism | Hết mục tiêu khi codex gần đầy | Titan chain, variants, new DNA drops |
| D1-A' | Theo đuổi Titan progress + contract cuối + hoàn thiện exhibit | Chọn mục tiêu nào trước (Titan/collection/exhibit) | Nhiều mục tiêu ngắn/dài cùng tồn tại | Nếu chỉ có 1 loại goal sẽ cạn | Titan progress rõ, exhibit goals, rotating contracts |
| D1-B | Mở rộng sở thú, tối ưu layout | Build gì tiếp | Sandbox/building | Nếu không có build depth sẽ chán | Decoration/layout depth, economies |
| D1-C | Vừa chase Titan vừa mở rộng zoo | Ưu tiên hệ nào | Nhiều mục tiêu | Quá phức tạp, mất nhịp | Endgame content lớn |

**Kết luận kịch bản (REASONED):** D1-A yếu nhất ở S2/S3 về agency nếu không có lớp mục tiêu. D1-A' cải thiện S2/S3 bằng mục tiêu/risk choice nhưng phải giữ tối giản. D1-B/C chỉ mạnh khi đầu tư hệ zoo sâu hơn nhiều.

---

## 4. Phân tích decision layer cho D1-A'

### 4.1. Các hướng đã đánh giá

| Hướng | Quyết định người chơi đưa ra | Thông tin cần biết trước | Phần thưởng/hậu quả | UI/logic | Kết hợp hệ thống | Đánh giá MVP |
|---|---|---|---|---|---|---|
| Contract/Research Objective | "Mình ghép để hoàn thành mục tiêu nào?" | Yêu cầu trait/element/size/biome; phần thưởng | Thưởng RP/DNA/slot; bỏ lỡ nếu không chọn đúng mục tiêu | UI panel nhỏ + rule check; logic thấp-trung bình | Tốt với Codex, Zoo, Progression | **Nên có (tối thiểu 1-3 contract)** |
| Exhibit Goal | "Mình đặt sinh vật nào để đạt mục tiêu exhibit?" | Yêu cầu exhibit (3 Nature, có Wing...) | Mở slot/DNA/appeal | UI badge trong zoo; logic thấp | Tốt với Zoo showcase | **Nên có dạng rất nhẹ** |
| Stable Fusion vs Mutation Risk | "Chơi an toàn hay chấp nhận đột biến?" | Stability, tỷ lệ biến dị ở mức lớp (cao/vừa/thấp), phần thưởng mutation | Có thể ra mutant/variant hoặc lệch mục tiêu | Toggle 2 chế độ + meter; logic trung bình | Tốt với Fusion, Codex, Duplicate | **Có thể có ở MVP nếu rule rõ** |
| Trait-targeted Discovery | "Mình nhắm trait nào để lấp codex?" | Hint codex, trait đã biết | Khám phá đúng mục tiêu | Dựa trên codex UI hiện có | Rất tốt với Codex | **Nên có (dùng codex hint, không thêm system mới)** |
| Habitat Compatibility | "Đặt sinh vật này ở biome nào để có lợi?" | Biome phù hợp/không phù hợp | Bonus appeal/income nhỏ | Badge/tooltip; logic thấp | Tốt với Zoo | **Nên giữ rất nhẹ (đã có trong concept)** |

### 4.2. Cấu hình tối thiểu đề xuất (nếu chọn D1-A')

**MVP decision layer tối thiểu (2 thành phần, không quá 3):**
1. **Contract/Research Objective nhẹ** (1 active contract + 1 optional): cho mục tiêu trước khi fuse. 
2. **Trait-targeted discovery qua Codex hint**: dùng hệ codex đã có để người chơi chọn combo có lý do.

**Có thể thêm sau khi rule ổn:** toggle Stable/Unstable (mutation risk) khi D4/D10 đã rõ.

**Không đưa vào MVP:** hệ nhiệm vụ nhiều nhánh, daily quest phức tạp, cây tech lớn, nhiều mode fusion.

Lý do: đủ tạo agency (chọn mục tiêu + chọn combo) nhưng không biến game thành task board. (REASONED)

---

## 5. Bảng so sánh cuối

| Tiêu chí | D1-A | D1-A' (tối giản) | D1-B | D1-C |
|---|---|---|---|---|
| Identity DNA ZOO | Cao | Cao | Thấp-Trung bình | Trung bình (mờ) |
| Meaningful decision | Thấp-Trung bình | Trung bình-Khá | Khá (nếu sim sâu) | Cao lý thuyết / rủi ro cao thực tế |
| Discovery feel | Cao | Cao | Thấp | Trung bình |
| Replay (ngắn hạn) | Trung bình | Khá | Trung bình | Trung bình |
| Replay (dài hạn) | Trung bình thấp | Trung bình-Khá | Trung bình | Tiềm năng cao nhưng đắt |
| Zoo role | Yếu | Nhẹ nhưng có mục đích | Mạnh | Mạnh |
| UX complexity | Thấp | Thấp-Trung bình | Cao | Cao |
| Production complexity | Thấp-Trung bình | Trung bình thấp | Cao | Rất cao |
| MVP feasibility | Khá | Khá (nếu tối giản) | Thấp-Trung bình | Thấp |
| Scope risk | Trung bình (gameplay) | Trung bình thấp | Cao | Rất cao |

## 6. Kết luận

- **Phù hợp nhất với DNA ZOO hiện tại:** **D1-A'** (tối giản), vì giữ identity fusion/discovery nhưng vá lỗ hổng agency. (REASONED)
- **An toàn nhất cho MVP:** **D1-A** nếu team cực nhỏ và muốn demo nhanh; **D1-A' tối giản** nếu muốn demo có cơ hội giữ chân tốt hơn. Cần trade-off rõ. (REASONED)
- **Tiềm năng mở rộng dài hạn tốt nhất:** **D1-A'** làm nền, có thể tiến tới hybrid nhẹ sau MVP; D1-C chỉ là đích xa khi đã có dữ liệu. (REASONED)

### Điều kiện phải đáp ứng nếu chọn
- **D1-A:** phải có codex/hint/duplicate reward thật tốt; chấp nhận rủi ro agency thấp.
- **D1-A':** chỉ 1-2 decision layers tối giản; không thêm quest system phức tạp; định nghĩa rõ reward/contract.
- **D1-B:** cần thiết kế lại concept thành zoo-sim; tăng scope.
- **D1-C:** cần chia phase lớn, không dùng cho MVP.

### Chưa đủ bằng chứng để kết luận
- Người chơi mục tiêu thực sự thích fusion hay zoo hơn (UNKNOWN).
- Contract có tạo fun hay cảm giác "việc phải làm" (UNKNOWN, cần playtest).
- Năng lực team/scope thực tế (UNKNOWN).

### Quan điểm về khuyến nghị cũ D1-A'
- **Giữ khuyến nghị D1-A' nhưng siết điều kiện:** chỉ "tối giản" (1-2 cơ chế). Không giữ nếu "decision layer" bị hiểu là hệ thống nhiệm vụ/phức tạp. (REASONED)

## 7. Trạng thái

- D1: **AWAITING_OWNER** (đã phân tích, chưa phê duyệt)
- D4/D10: **PENDING** (chưa trình bày để quyết định)
- Không có quyết định nào **APPROVED**.
