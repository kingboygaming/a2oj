# APPROVED_CORE_RULES.md

## DNA ZOO — Approved Core Rules

> Chỉ chứa quyết định đã được Owner xác nhận rõ. Không suy diễn.

### D1 — Gameplay Pillar (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D1-A' — Fusion-first + decision layer tối giản"

**Nội dung được phê duyệt:**
- DNA Fusion là gameplay pillar trung tâm của DNA ZOO.
- Zoo Management đóng vai trò trưng bày, progression và tạo mục tiêu phụ trợ.
- Chấp nhận bổ sung meaningful decision layer để người chơi có lý do lựa chọn DNA, thay vì brute-force thử combo ngẫu nhiên.

**Điều kiện thiết kế (Owner nêu):**
- MVP chỉ được có tối đa 1-2 cơ chế decision layer.
- Ưu tiên hướng Contract/Research Objective gắn với trait mục tiêu và Codex Hint.
- Mỗi quyết định phải tạo ra lựa chọn thực sự có ý nghĩa, không chỉ là nhiệm vụ yêu cầu người chơi thu thập vật phẩm.
- Không biến hệ thống thành quest/task list phức tạp.
- Chưa đưa Stable Fusion vs Mutation Risk thành cơ chế bắt buộc của MVP. Có thể xem xét ở giai đoạn sau.
- Không mở rộng Zoo Management thành hệ thống mô phỏng chuyên sâu ở giai đoạn này.

**Ranh giới (chưa được phê duyệt bởi D1):**
- D1 không phê duyệt toàn bộ gameplay system hoặc MVP scope.
- Chi tiết decision layer cụ thể vẫn cần làm rõ ở quyết định phụ thuộc (đặc biệt D4, D10, D5).
- D4 và D10 đã được/cần được trình bày riêng.

### D4 — Fusion Outcome / Duplicate Economy Principle (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D4-A: Always Valuable, No New Currency."

**Nội dung được phê duyệt:**
1. Mỗi lần DNA Fusion đều phải tạo ra giá trị, kể cả khi không khám phá được sinh vật mới.
2. Khi nhận kết quả trùng lặp, người chơi nhận Research Points (RP) hoặc Coins cộng tiến trình Codex/Mastery phù hợp.
3. Không bổ sung DNA Shard, Fragment hoặc currency mới trong MVP.
4. Không triển khai cơ chế thất bại khiến người chơi mất tài nguyên hoặc không nhận được giá trị.
5. Có cơ chế giới hạn hoặc giảm dần phần thưởng khi lặp lại cùng một tổ hợp để tránh farming.
6. Phần thưởng phải duy trì động lực khám phá, không khiến duplicate trở thành cách kiếm tài nguyên hiệu quả hơn việc khám phá sinh vật mới.

**Ranh giới (chưa được phê duyệt bởi D4):**
- Đây là quyết định cho nguyên tắc kinh tế của DNA Fusion trong MVP, không phải phê duyệt toàn bộ economy design.
- Chưa chốt số lượng RP/Coins cụ thể, công thức diminishing returns, hay pacing economy chi tiết (cần ở detailed design/balancing).
- Chưa chốt D10 (scope MVP), D5 (zoo goals), D6 (timer/energy), D9 (Titan pacing) tại thời điểm D4.

### D10 — MVP Vertical Slice Scope (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D10-A' — Vertical Slice tối giản."

**Nội dung được phê duyệt (phạm vi MVP):**
1. **DNA và sinh vật**
- 8-10 DNA ban đầu.
- 12-18 discovered forms, bao gồm các biến thể.
- Fusion sử dụng 2 DNA slots.

2. **Zoo**
- 1 biome chính.
- 6-8 creature display slots.
- Có storage để quản lý các sinh vật chưa trưng bày.
- Chưa triển khai mô phỏng quản lý sở thú chuyên sâu.

3. **Gameplay**
- Fusion-first theo D1-A'.
- Chỉ triển khai tối đa 1-2 decision layers tối giản.
- Có Codex và hint hỗ trợ khám phá.
- Có 3 contracts/goals nhẹ, không phát triển thành task-list phức tạp.
- Duplicate luôn tạo giá trị theo D4-A: RP/Coins và Codex/Mastery progress.
- Có tiến trình hướng đến 1 Titan/Đại Thú; chưa bắt buộc phải có full reveal asset trong MVP.

4. **Hệ thống nền tảng**
- Coins và Research Points.
- Local save/load.
- Onboarding để dễ hiểu vòng lặp gameplay.

5. **Giới hạn phạm vi**
- Không tự bổ sung biome, currency, expedition hoặc hệ thống phụ ngoài phạm vi đã duyệt.
- Không mở rộng thành full game.
- Không xem quyết định D10 là phê duyệt các quyết định D5, D2, D3, D6, D7, D8 hoặc D9.
- Các quyết định còn lại vẫn phải qua Owner Decision Gate riêng.

**Ranh giới / chưa phê duyệt bởi D10:**
- D10 không phê duyệt visual mode (D2), art direction (D3), mức goal-driven zoo cụ thể (D5), timer/energy (D6), tích hợp A2OJ (D7), policy học tập (D8), hay pacing/độ hiếm Titan chi tiết (D9).
- D10 không phê duyệt công thức cân bằng chi tiết (tỷ lệ, giá RP/Coins, diminishing returns numbers), chỉ phê duyệt phạm vi và nguyên tắc đã nêu.
- "3 contracts/goals nhẹ" được phê duyệt như phạm vi; hình thức cụ thể (contract vs exhibit goal) cần làm rõ ở D5.

**Kiểm tra nhất quán:** D10 nhất quán với D1-A' (fusion-first, max 1-2 decision layers, zoo hỗ trợ) và D4-A (Always Valuable, no new currency, RP/Coins + Codex/Mastery, diminishing returns).

### D5 — Zoo Role / Goal-driven Showcase (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D5-A' — Goal-driven Showcase nhẹ."

**Nội dung được phê duyệt:**
1. Zoo chủ yếu vẫn là nơi trưng bày, lưu trữ và thể hiện thành quả khám phá; không trở thành hệ thống mô phỏng quản lý chuyên sâu.
2. Có Research/Contract Objective gắn với trait mục tiêu, giúp người chơi định hướng lựa chọn DNA Fusion.
3. Có Collection/Exhibit Milestone đơn giản, khuyến khích người chơi lựa chọn sinh vật để trưng bày dựa trên trait hoặc element.
4. Tổng số mục tiêu nhẹ không vượt quá giới hạn 3 goals của D10.
5. Giữ tối đa 1-2 decision layers theo D1-A'.
6. Không triển khai visitor NPC/request phức tạp, appeal optimization, decoration economy hoặc hệ thống vận hành sở thú chuyên sâu trong MVP.
7. Phần thưởng phải tuân thủ D4-A; không tự bổ sung currency mới.
8. Không biến mục tiêu thành task-list thu thập máy móc. Mỗi mục tiêu cần có liên hệ rõ ràng với khám phá, lựa chọn Fusion hoặc trưng bày sinh vật.

**Ranh giới (chưa được phê duyệt bởi D5):**
- Đây là quyết định về vai trò và mức độ Zoo Management trong MVP, không phải phê duyệt toàn bộ UX hoặc gameplay implementation.
- Chưa chốt UI layout chi tiết, wording contract, công thức thưởng cụ thể, hay thứ tự mở goals.
- Chưa phê duyệt D2/D3/D6/D7/D8/D9 tại thời điểm D5.

**Kiểm tra nhất quán:** D5 nhất quán với D1-A' (fusion pillar, zoo hỗ trợ, max 1-2 decision layers), D4-A (reward dùng RP/Coins + Codex/Mastery, no new currency), D10-A' (1 biome, 6-8 slots, storage, no deep sim, 3 goals nhẹ).

### D2 — Visual Mode (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D2-A2 — 2D có chiều sâu (Layered/Parallax) cho DNA ZOO MVP."

**Nội dung được phê duyệt:**
1. Sử dụng nền tảng đồ họa 2D làm pipeline sản xuất chính.
2. Tạo cảm giác không gian sở thú thông qua background, midground, foreground, parallax và camera movement nhẹ.
3. Sinh vật được thiết kế theo phong cách thống nhất, ưu tiên silhouette dễ nhận diện, biểu cảm và đặc điểm lai DNA rõ ràng.
4. Có thể sử dụng animation 2D, sprite animation và visual effects phù hợp; không bắt buộc mọi sinh vật phải có animation phức tạp.
5. Titan/Đại Thú có thể sử dụng cách trình diễn riêng để tạo cảm giác quy mô và ấn tượng mà không yêu cầu full 3D.
6. Ưu tiên hiệu năng web, responsive layout và khả năng hiển thị tốt trên thiết bị cấu hình thấp.
7. Không triển khai full 3D hoặc camera tự do trong MVP.
8. Không xem việc repository có Three.js/R3F dependencies là lý do để chuyển sang 3D.
9. Giữ khả năng mở rộng sang 2.5D hoặc 3D trong tương lai nếu có bằng chứng về năng lực sản xuất và nhu cầu thực tế.

**Ranh giới (chưa được phê duyệt bởi D2):**
- Đây là quyết định về visual mode, chưa phải phê duyệt art direction, bảng màu, phong cách tạo hình, UI design hoặc toàn bộ asset pipeline.
- Chưa chốt D3 (art direction), style bible, typography, UI component style, hay asset production workflow chi tiết.

**Kiểm tra nhất quán:** D2 phù hợp D10-A' (scope nhỏ, 1 biome, 12-18 forms), D1-A' (UI đọc rõ cho fusion/codex/goals), D5-A' (zoo showcase có chiều sâu vừa đủ), và ràng buộc web/A2OJ.

### D3 — Art Direction (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D3-A1 — Whimsical Bio-Lab + Specimen Card Identity."

**Nội dung được phê duyệt:**
1. Art direction cốt lõi là Whimsical Bio-Lab: khoa học kỳ ảo, thân thiện, giàu tính khám phá và có khả năng tạo hình sinh vật độc đáo.
2. Xây dựng nhận diện riêng thông qua Specimen Card, DNA Scan, Codex và hệ thống phân loại sinh vật.
3. Sinh vật phải có silhouette dễ nhận diện, biểu cảm rõ và đặc điểm lai DNA thể hiện trực quan.
4. Giao diện Lab, Fusion và Codex cần nhất quán với ngôn ngữ hình ảnh của hồ sơ mẫu vật.
5. Habitat/Zoo phải tạo cảm giác sinh thái và khám phá, nhưng không được làm mất nhận diện DNA Bio-Lab.
6. Ưu tiên illustration, sprite và layered 2D phù hợp với D2-A2.
7. Không yêu cầu phong cách realistic hoặc asset 3D trong MVP.
8. Không mở rộng sang A+C-lite thành hai art direction độc lập ở giai đoạn này. Có thể nghiên cứu bổ sung yếu tố fantasy nature nếu vẫn giữ nhận diện cốt lõi.
9. FABLE cần đề xuất style bible tối thiểu để bảo đảm tính nhất quán giữa sinh vật, môi trường, UI và hiệu ứng.

**Ranh giới (chưa được phê duyệt bởi D3):**
- Đây là quyết định về art direction tổng thể, chưa phải phê duyệt bảng màu, typography, UI layout, iconography hoặc từng asset cụ thể.
- Style bible tối thiểu là điều kiện cần đề xuất sau; bản thân style bible chưa được Owner phê duyệt.
- Chưa phê duyệt D6/D7/D8/D9 tại thời điểm D3.

**Kiểm tra nhất quán:** D3-A1 phù hợp D1-A' (DNA fusion/codex/trait target), D2-A2 (2D layered/parallax, sprite/illustration), D4-A (feedback khám phá/duplicate rõ), D5-A' (goals/milestones trình bày rõ), D10-A' (scope nhỏ, dễ scale).

### D6 — Timer / Energy Policy (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D6-A — Không hard timer/energy gate trong MVP."

**Nội dung được phê duyệt:**
- Không sử dụng energy/stamina để giới hạn Fusion hoặc hành động cốt lõi.
- Không có cooldown dài, thời gian chờ bắt buộc hoặc khóa hành động theo thời gian thực trong MVP.
- Người chơi có thể tiếp tục khám phá và Fusion theo nhịp tự nhiên.
- Pacing được kiểm soát bằng tài nguyên nội tại, nguồn DNA, Coins, RP và các mục tiêu đã được phê duyệt.
- Không bổ sung timer/energy UI vào MVP.
- Không tự thêm soft timer hoặc hệ thống phụ ngoài phạm vi D10-A'.

**Ranh giới (chưa được phê duyệt bởi D6):**
- D6 chỉ phê duyệt chính sách timer/energy cho MVP, không phê duyệt toàn bộ economy hay cách cân bằng tài nguyên.
- Chưa chốt công thức pacing (DNA drop rate, RP/Coins amounts, goal rewards) — thuộc detailed balancing.

**Kiểm tra nhất quán:** D6 phù hợp D1-A' (fusion-first, exploration liền mạch), D4-A (always valuable, không bị cắt nhịp), D5-A' (goals nhẹ không gắn chờ đợi), D10-A' (slice nhỏ, no expedition ngoài scope).

### D8 — Learning-Reward Policy (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D8-A — Không kết nối reward học tập với DNA ZOO trong MVP."

**Nội dung được phê duyệt:**
- Tiến trình học tập trên A2OJ và tiến trình DNA ZOO hoàn toàn độc lập.
- Không chuyển kết quả giải bài, contest, submission, streak hoặc hoạt động học tập thành DNA, Coins, RP, boost hay lợi thế gameplay.
- Không yêu cầu người chơi hoàn thành nhiệm vụ học tập để mở khóa hoặc tăng sức mạnh trong DNA ZOO.
- Không ảnh hưởng đến judge, contest, submission và các cơ chế học tập hiện có của A2OJ.
- Không triển khai hệ thống reward liên kết trong MVP.
- D8-B (cosmetic-only, opt-in) chỉ có thể được xem xét trong giai đoạn sau thông qua một quyết định Owner riêng; không mặc nhiên được phê duyệt bởi D8-A.

**Ranh giới (chưa được phê duyệt bởi D8):**
- D8 chỉ xác định chính sách kết nối reward học tập với DNA ZOO trong MVP, không phê duyệt thay đổi kiến trúc A2OJ hoặc toàn bộ hệ thống economy.
- Không phê duyệt D7 (tích hợp A2OJ) hay bất kỳ cơ chế account/data integration nào.

**Kiểm tra nhất quán:** D8 phù hợp D1-A'/D4-A/D5-A'/D6-A/D10-A' (game loop tự đứng), và phù hợp nguyên tắc không làm phiền judge/contest của A2OJ. Không phát hiện mâu thuẫn.

### D9 — Titan Progress / Rarity (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D9-A — Titan progress rõ ràng, đạt một cột mốc trong MVP với reveal nhẹ, có ràng buộc theo D10-A'."

**Nội dung được phê duyệt:**
- Titan là mục tiêu tiến trình trung hạn có thể nhìn thấy và theo dõi rõ ràng.
- Người chơi phải có khả năng đạt ít nhất một cột mốc Titan có ý nghĩa trong MVP.
- Điều kiện tiến độ phải minh bạch, có thể liên kết với DNA Fusion, Codex và các mục tiêu nhẹ đã được phê duyệt.
- Khi đạt cột mốc, sử dụng hình thức reveal nhẹ theo phong cách 2D/Specimen Card, phù hợp D2-A2 và D3-A1.
- Không bắt buộc hoàn thiện toàn bộ Titan, full asset, cinematic reveal hoặc animation phức tạp.
- Không bổ sung hệ thống rarity phức tạp, event-like mechanics, timer, currency hoặc hoạt động săn Titan riêng.
- Không mở rộng số lượng biome, DNA, creature hay hệ thống ngoài phạm vi D10-A'.

**Ranh giới (chưa được phê duyệt bởi D9):**
- D9 chỉ phê duyệt hình thức và mức tiến trình Titan trong MVP. Không phê duyệt toàn bộ thiết kế Titan, art asset cụ thể hoặc nội dung sau MVP.
- Chưa chốt số cột mốc cụ thể, công thức tiến độ chi tiết, tên/lore Titan cụ thể.

**Kiểm tra nhất quán:** D9 phù hợp D1-A' (fusion/codex/goals làm nguồn tiến trình), D2-A2 (reveal nhẹ 2D), D3-A1 (Specimen Card reveal), D4-A (không currency mới, no fail), D5-A' (goals nhẹ), D6-A (no timer/event pressure), D8-A (không gắn học tập), D10-A' (1 Titan progress, không full reveal bắt buộc).

### D7 — A2OJ Integration Direction (APPROVED, 2026-12-08)

**Lựa chọn Owner (nguyên văn):** "D7-A — Integration-ready nhưng độc lập trước."

**Nội dung được phê duyệt:**
- DNA ZOO được phát triển và kiểm thử như một module/game độc lập trong giai đoạn MVP.
- Thiết kế kiến trúc có tính module hóa, ranh giới dữ liệu và interface rõ ràng để hỗ trợ khả năng tích hợp A2OJ trong tương lai.
- Không phụ thuộc vào authentication, database, judge, contest hoặc tiến trình học tập của A2OJ để vận hành MVP.
- Không triển khai tích hợp thực tế với A2OJ trong MVP.
- Không sửa đổi hoặc làm ảnh hưởng các hệ thống hiện có của A2OJ.
- Không kết nối reward học tập với tài nguyên hoặc sức mạnh gameplay, tuân thủ D8-A.
- Việc tích hợp thực tế trong tương lai phải được đánh giá và phê duyệt bằng một quyết định Owner riêng.

**Ranh giới (chưa được phê duyệt bởi D7):**
- D7 chỉ phê duyệt định hướng độc lập trước, nhưng sẵn sàng tích hợp về mặt kiến trúc. Không phê duyệt việc triển khai tích hợp A2OJ, thay đổi kiến trúc A2OJ hay mở rộng MVP.
- Chưa phê duyệt route/deployment cụ thể, cơ chế auth/data sync, feature flag implementation, hay bất kỳ thay đổi code nào trong A2OJ.
- "Tích hợp thực tế trong tương lai" (nếu có) cần quyết định Owner riêng, có audit kỹ thuật và kế hoạch riêng.
- Không phê duyệt D8-B hay bất kỳ cơ chế reward liên kết nào.

**Kiểm tra nhất quán:** D7 phù hợp D1-A'/D4-A/D5-A'/D6-A/D9-A/D10-A' (MVP tự đứng, local save), D2-A2/D3-A1 (UI/game có thể độc lập), D8-A (không nối reward học tập; không đụng judge/contest). Không phát hiện mâu thuẫn.

---

## Pre-implementation Decisions (OD)

> Các OD là chi tiết triển khai dưới D1–D10, không phải trụ cột mới. OD đã APPROVED chỉ có hiệu lực trong phạm vi ghi rõ; nội dung không nêu vẫn PROPOSED.

### OD-01 — Content Matrix (APPROVED, 2026-12-10)

**Lựa chọn Owner (nguyên văn):** "OD-01 = A + D — Approve Content Matrix với tên và flavor provisional."

**Nội dung được phê duyệt:**
- 10 DNA; **18 form entries** (17 fusion forms + 1 Titan entry, theo cách phân loại trong Content Matrix); **17 exact recipes**.
- **8 starter DNA + 2 DNA mở bằng RP**.
- 3 light goals; T1–T3 Titan progression data theo matrix hiện tại (`03_CONTENT_MATRIX_PROPOSAL.md`).
- Content Matrix là **source of truth về ID, số lượng, recipe và cơ chế form cho M1**.
- **Element, body type, signature trait** trong matrix là dữ liệu cơ chế **giữ ổn định**.

**Trạng thái tên/flavor:**
- Tên DNA, tên creature, lore, flavor text = **PROVISIONAL**.
- Đổi tên/flavor không đổi cơ chế: **không cần** Owner phê duyệt riêng.
- Đổi element/body/signature **hoặc điều kiện recipe làm thay đổi gameplay**: **phải trình Owner phê duyệt riêng**.

**Design debt chuyển tiếp (trạng thái tại thời điểm OD-01):**
- **K-1:** D10 hiện không mở form độc quyền → xem xét tại **OD-02** (fallback pool/giá trị DNA unlock). Không tự đổi fallback rule trong OD-01. → **Đã đóng tại OD-02 (2026-12-10).**
- **K-2:** 3 goals có thể hoàn thành sau 3 fusion bằng starter DNA → xem xét tại **OD-04** (pacing/định hướng goals). → **Đã đóng tại OD-04 (2026-12-10, la bàn đầu game; mở lại M2 nếu playtest xấu).**
- **K-3:** RP có thể dư do thiếu sink bắt buộc → xem xét tại **OD-03** (economy/reward numbers). → **Đã đóng tại OD-03 (2026-12-10, generous-by-design).**

**Ranh giới (chưa được phê duyệt bởi OD-01):**
- Không phê duyệt luật fallback/pool/scoring, self-fusion, preview (OD-02).
- Không phê duyệt duplicate currency, reward/sink numbers, diminishing, Deep Scan (OD-03).
- Không phê duyệt goal wording/target/order/reward chi tiết (OD-04).
- Không phê duyệt Titan thresholds/reveal/reward chi tiết (OD-05).
- Không phê duyệt UI/UX, tech stack, style bible, prototype fidelity (OD-06…OD-08).
- Không phê duyệt/không cấp Implementation Gate (OD-09).
- Không thêm DNA, form, recipe, biome hoặc currency ngoài phạm vi đã duyệt; không đổi D1–D10.

**Kiểm tra nhất quán:** OD-01 nằm trong D10-A' (8–10 DNA, 12–18 forms, 3 goals, 1 Titan progress), phục vụ D1-A' (fusion-first) và D4-A/D5-A'/D9-A; không phát hiện mâu thuẫn D1–D10. Các hệ quả K-1/K-2/K-3 đã được ghi nhận là nợ thiết kế tại thời điểm OD-01; K-1 đóng tại OD-02, K-3 đóng tại OD-03, K-2 đóng tại OD-04.

### OD-02 — Fusion Resolution, Self-Fusion, Preview (APPROVED, 2026-12-10)

**Lựa chọn Owner (nguyên văn):** "OD-02 = A + A1", kèm điều kiện làm rõ về Confidence.

**Nội dung được phê duyệt:**
- **Resolver:** exact recipe ưu tiên; nếu không có exact recipe khả dụng → deterministic fallback. Không random.
- **Trọng số:** `+2` mỗi element trùng, `+2` body trùng, `+1` mỗi signature trùng.
- **Tie-break:** ordinal cố định `F01 → F17`, **độc lập** với thứ tự/thành phần candidate pool.
- **Fallback pool:** cố định `F01–F15`. `F16`/`F17` **không bao giờ** đến từ fallback; chỉ nhận qua exact recipe + điều kiện goal. **Đóng design debt K-1.**
- **Self-fusion:** không cho phép trong MVP; chặn ở domain validation **và** UI; hiển thị lý do.
- **Preview (A1):** High = exact recipe khả dụng **hoặc** gap ≥ 2; Medium = gap = 1; Low = gap = 0. Recipe bị khóa không hiện High. Không hiện %, không hiện tên form chưa khám phá.
- **Golden snapshot:** 45 cặp; chỉ `D01+D08` được phép đổi kết quả so với snapshot trước OD-02.

**Làm rõ bắt buộc về confidence (Owner):** High/Medium/Low là **heuristic signal dựa trên luật resolver**, không phải xác suất thành công hay độ chính xác đã kiểm chứng; không được mô tả như dự đoán chắc chắn. Điều chỉnh cách diễn giải sau playtest phải ghi nhận và trình Owner nếu làm thay đổi luật đã duyệt.

**Bất biến kiểm thử bắt buộc:**
1. Đảo thứ tự input (`fuse(a,b)` = `fuse(b,a)`) cho cùng kết quả.
2. Thay đổi thứ tự candidate pool **không** làm đổi tie-break.
3. F16/F17 tuyệt đối không xuất hiện từ fallback.
4. 45/45 cặp resolve về F01–F17, không throw.

**Ranh giới (chưa được phê duyệt bởi OD-02):**
- Reward numbers/economy tuning, duplicate currency, diminishing, Deep Scan (OD-03).
- Goal wording/target/order/reward (OD-04). Titan thresholds/reveal/reward (OD-05).
- UI layout (OD-06), tech stack (OD-07), fidelity (OD-08), Implementation Gate (OD-09).
- Không thêm fusion cost, attempt limit, timer hoặc hệ thống phụ.

**Kiểm tra nhất quán:** OD-02 tuân thủ OD-01 (matrix/element/body/signature/17 recipe không đổi), D1-A' (fusion-first, readable, max 1–2 decision layers), D4-A (mọi fusion có giá trị, không fail). K-1 đã đóng; K-2 đóng tại OD-04; K-3 đóng tại OD-03. Không phát hiện mâu thuẫn D1–D10.

### OD-03 — Economy Baseline, Duplicate, Diminishing, Deep Scan (APPROVED, 2026-12-10)

**Lựa chọn Owner (nguyên văn):** "OD-03 = A + A1".

**Nội dung được phê duyệt:**
- **Baseline số `02 §9`** (discovery 20/20, rare 40/30, duplicate 8/6, goals 30 RP / 40+60 Coins, Titan 80 Coins + 40 RP) + cột `duplicateCurrency` trong `03` = **baseline tuning M1**. Tuning trong playtest được phép **miễn giữ bất biến §9.5**; mọi thay đổi ghi tuning log.
- **`duplicateCurrency` cố định theo form**, không theo cặp: **9 Coins / 8 RP**. Không currency thứ ba.
- **Diminishing:** `1.0 / 0.6 / 0.4 / 0.25 / 0.15`, theo **form duplicate count**; **làm tròn `floor` tối thiểu 1**; discovery không diminishing; duplicate luôn Mastery +1.
- **Bất biến:** discovery > duplicate tại mọi multiplier; duplicate farming không hiệu quả hơn discovery (kiểm: **5 duplicate đầu** = 18 Coins / 13 RP < 20; từ #6 = 1 đơn vị, không Mastery).
- **K-3 — ĐÓNG bằng quyết định thiết kế:** MVP **generous-by-design**, không scarcity. RP = nhịp mở khoá sớm, không phải hard gate. Giữ **D09 50 RP / D10 80 RP**; **không** thêm sink để tiêu hết tài nguyên. Dư cuối game là **chủ đích**. **Mở lại ở M2** nếu playtest cho thấy người chơi bỏ qua D09/D10 hoặc thấy unlock vô nghĩa.
- **Deep Scan:** 10 RP/hint; **tối đa 3 hint/playthrough**; chỉ hint form **chưa discovered**; không lộ tên form; không bắt buộc.
- **Bỏ Research Grant.** Không fusion cost, attempt limit, timer, daily reward, passive income, sink/hệ thống ngoài D10-A'.
- **Idempotency:** `rewardId` duy nhất; goal claim một lần; reload/gửi lại không cộng trùng. Test E-series cập nhật + test Deep Scan cap/điều kiện hint.

**Ranh giới (chưa được phê duyệt bởi OD-03):** goal wording/target/order (OD-04), Titan thresholds/reveal (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09). Không đổi OD-01/OD-02.

**Kiểm tra nhất quán:** OD-03 nằm trong D4-A (duplicate → RP/Coins + Mastery, diminishing, no new currency, no fail) và D6-A (không timer/energy). Việc chấp nhận surplus là hệ quả trực tiếp của D4-A/D6-A, không mâu thuẫn. K-3 đóng; K-2 đóng tại OD-04.

### OD-04 — Goals, Unlock Order, Claim, K-2 (APPROVED, 2026-12-10)

**Lựa chọn Owner:** "OD-04 = A + A1".

**Nội dung được phê duyệt:**
- **Cấu trúc:** đúng **3 goals** — **2 Research + 1 Exhibit**. Không goal thứ tư, item/fetch quest, hệ thống nhiệm vụ phụ. Goals là **la bàn đầu game** (Fusion → Discovery → Exhibit).
- **Target giữ nguyên:** C1 `KeenSight` + `Swift`; C2 `Armored` + `Regenerative`; C3 trưng bày 3 forms, ≥2 element khác nhau, ≥1 form `Regenerative`. Không tự đổi target/trait/reachability.
- **Unlock order:** C1 từ đầu; C2 sau discovery đầu; C3 sau 3 discoveries. Không kéo dài C3 bằng điều kiện mới.
- **Claim & reward:** claim **thủ công**; không expiry/timer; mỗi goal một lần; ID `goal:C1`, `goal:C2`, `goal:C3`; reward **30 RP / 40 Coins / 60 Coins**; claim idempotent (reload/gửi lại/claim đồng thời không cộng trùng).
- **Hint:** C1 → F16, C2 → F13, C3 → F17; chỉ định hướng, không lộ tên form chưa discovered, không hiển thị đáp án trực tiếp.
- **K-2 — ĐÓNG bằng quyết định thiết kế:** "Ba goals là la bàn đầu game, không phải progression dài hạn." Hoàn thành cả ba sau ~3 fusion là **chủ đích** MVP. **Không** tuyên bố nhịp này đã được chứng minh thú vị; là **giả định cần playtest**. **Mở lại ở M2** nếu goals kết thúc quá nhanh/không đủ định hướng/mất động lực; không tự thêm goal/progression trước khi có dữ liệu.
- **Titan boundary:** C3 chỉ trả **60 Coins**; **không** trực tiếp cấp Titan step/currency. Ghi nhận **T2 có thể đạt trước T1**; toàn bộ thresholds/thứ tự T1–T3/điều kiện T2 → **OD-05**.

**Ranh giới (chưa được phê duyệt bởi OD-04):** Titan thresholds/reveal/order (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09). Không đổi OD-01/02/03, D1–D10.

**Kiểm tra nhất quán:** OD-04 đúng D5-A' (goal-driven showcase nhẹ; ≤3 goals; trait/element) và D10-A' (3 goals nhẹ). Giữ reward OD-03 (30/40/60); C1 30 RP vẫn là mắt xích mở D09. Reachability: C1 chỉ F04 bằng starter; C2 có 4 form starter; C3 xong sau 3 discoveries. K-2 đóng by design; T2/T1 là nợ chuyển OD-05, không tự sửa. Không phát hiện mâu thuẫn D1–D10.
