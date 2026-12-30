# DNA ZOO — Consolidated Owner Decision Baseline

> **Trạng thái:** D1-D10 APPROVED (2026-12-08). Pre-implementation: **OD-01, OD-02, OD-03, OD-04 APPROVED (2026-12-10)**; OD-05…OD-09 PENDING.  
> **Quy tắc:** Chỉ Owner mới phê duyệt. Tài liệu này chỉ tổng hợp quyết định đã được Owner xác nhận. Không phải phê duyệt mới, không phải thiết kế chi tiết, không phải kế hoạch triển khai.

## 1) Phạm vi đã được Owner phê duyệt (baseline)

### Trụ cột gameplay / loop
- **D1-A' (Fusion-first + decision layer tối giản):** DNA Fusion là pillar trung tâm; Zoo Management là trưng bày/progression/mục tiêu phụ trợ. MVP tối đa **1-2 decision layers**. Ưu tiên Contract/Research Objective gắn trait mục tiêu + Codex Hint. Quyết định phải có ý nghĩa; không task-list phức tạp; chưa đưa Stable Fusion vs Mutation Risk thành cơ chế bắt buộc MVP; không mở rộng zoo-sim chuyên sâu.

### Economy / kết quả fusion
- **D4-A (Always Valuable, No New Currency):** Mọi lần fusion đều có giá trị. Duplicate cho **RP hoặc Coins** + tiến trình **Codex/Mastery** phù hợp. **Không** DNA Shard/Fragment/currency mới trong MVP. **Không** fail state làm mất tài nguyên/không nhận giá trị. Có **diminishing returns** khi lặp cùng tổ hợp. Duplicate không được hiệu quả hơn khám phá mới.

### MVP vertical slice
- **D10-A' (Vertical Slice tối giản):**
  - DNA/sinh vật: **8-10 DNA ban đầu**, **12-18 discovered forms** (gồm biến thể), fusion **2 DNA slots**.
  - Zoo: **1 biome chính**, **6-8 display slots**, có **storage**; **không** mô phỏng quản lý sở thú chuyên sâu.
  - Gameplay: Fusion-first (D1-A'); tối đa **1-2 decision layers**; có **Codex + hint**; **3 contracts/goals nhẹ** (không task-list phức tạp); duplicate theo D4-A; có **tiến trình hướng đến 1 Titan/Đại Thú** (chưa bắt buộc full reveal asset trong MVP).
  - Nền tảng: **Coins + Research Points**, **local save/load**, **onboarding**.
  - Giới hạn: không thêm biome/currency/expedition/hệ thống phụ ngoài phạm vi; không mở rộng thành full game.

### Vai trò zoo / mục tiêu
- **D5-A' (Goal-driven Showcase nhẹ):** Zoo là nơi trưng bày/lưu trữ/thể hiện thành quả; không sim quản lý sâu. Có **Research/Contract Objective** gắn trait mục tiêu (định hướng fusion) và **Collection/Exhibit Milestone** đơn giản (gắn trait/element). Tổng mục tiêu nhẹ **không vượt 3** (theo D10). Max **1-2 decision layers** (theo D1). Không visitor NPC/request phức tạp, appeal optimization, decoration economy, vận hành sở thú chuyên sâu. Reward tuân thủ D4-A; không currency mới. Không task-list thu thập máy móc.

### Visual mode
- **D2-A2 (2D có chiều sâu / Layered-Parallax):** Pipeline 2D chính. Không gian sở thú bằng background/midground/foreground/parallax/camera movement nhẹ. Sinh vật style thống nhất, silhouette dễ nhận diện, biểu cảm, đặc điểm lai DNA rõ. Animation 2D/sprite/VFX phù hợp; không bắt buộc mọi sinh vật có animation phức tạp. Titan có thể trình diễn riêng để tạo quy mô/ấn tượng nhưng **không cần full 3D**. Ưu tiên hiệu năng web, responsive, thiết bị cấu hình thấp. **Không** full 3D/camera tự do trong MVP. **Không** dùng Three.js/R3F dependency presence làm lý do chuyển 3D. Có thể mở rộng 2.5D/3D tương lai nếu có bằng chứng năng lực/nhu cầu.

### Art direction
- **D3-A1 (Whimsical Bio-Lab + Specimen Card Identity):** Cốt lõi khoa học kỳ ảo, thân thiện, khám phá, tạo hình sinh vật độc đáo. Nhận diện qua **Specimen Card, DNA Scan, Codex**, phân loại sinh vật. Sinh vật có silhouette dễ nhận diện, biểu cảm rõ, đặc điểm lai DNA trực quan. Lab/Fusion/Codex nhất quán ngôn ngữ hình ảnh hồ sơ mẫu vật. Habitat/Zoo có cảm giác sinh thái/khám phá nhưng **không làm mất nhận diện DNA Bio-Lab**. Ưu tiên illustration/sprite/layered 2D phù hợp D2-A2. Không realistic/asset 3D trong MVP. Không mở rộng A+C-lite thành 2 art direction độc lập ở giai đoạn này (chỉ có thể nghiên cứu bổ sung yếu tố fantasy nature nếu giữ nhận diện cốt lõi). Cần đề xuất **style bible tối thiểu** để bảo đảm nhất quán (bản thân style bible chưa được Owner phê duyệt).

### Pacing / session policy
- **D6-A (Không hard timer/energy gate trong MVP):** Không energy/stamina giới hạn fusion/hành động cốt lõi. Không cooldown dài/chờ bắt buộc/khóa hành động theo thời gian thực. Chơi theo nhịp tự nhiên. Pacing bằng tài nguyên nội tại, nguồn DNA, Coins, RP và mục tiêu đã duyệt. Không timer/energy UI. Không tự thêm soft timer/hệ phụ ngoài D10-A'.

### Learning-reward boundary
- **D8-A (Không kết nối reward học tập với DNA ZOO trong MVP):** Tiến trình học tập A2OJ và DNA ZOO hoàn toàn độc lập. Không chuyển giải bài/contest/submission/streak/hoạt động học tập thành DNA/Coins/RP/boost/lợi thế gameplay. Không yêu cầu nhiệm vụ học tập để mở khóa/tăng sức mạnh game. Không ảnh hưởng judge/contest/submission/cơ chế học tập A2OJ. Không triển khai reward liên kết trong MVP. D8-B (cosmetic-only, opt-in) chỉ xem xét giai đoạn sau qua **quyết định Owner riêng**; không mặc nhiên được phê duyệt.

### Titan progression
- **D9-A (Titan progress rõ, đạt 1 cột mốc trong MVP, reveal nhẹ; ràng buộc D10-A'):** Titan là mục tiêu tiến trình trung hạn có thể thấy/theo dõi rõ. Người chơi phải có khả năng đạt **ít nhất 1 cột mốc Titan có ý nghĩa trong MVP**. Điều kiện tiến độ minh bạch, liên kết với DNA Fusion, Codex và mục tiêu nhẹ đã duyệt. Khi đạt cột mốc: **reveal nhẹ 2D/Specimen Card** phù hợp D2-A2/D3-A1. Không bắt buộc full Titan/full asset/cinematic reveal/animation phức tạp. Không rarity phức tạp, event-like, timer, currency, hoạt động săn Titan riêng. Không mở rộng biome/DNA/creature/hệ thống ngoài D10-A'.

### Integration direction
- **D7-A (Integration-ready nhưng độc lập trước):** DNA ZOO phát triển/kiểm thử như module/game **độc lập** trong giai đoạn MVP. Kiến trúc module hóa, ranh giới dữ liệu/interface rõ ràng để hỗ trợ khả năng tích hợp A2OJ tương lai. **Không phụ thuộc** auth/database/judge/contest/tiến trình học tập A2OJ để vận hành MVP. **Không triển khai tích hợp thực tế** với A2OJ trong MVP. **Không sửa đổi/ảnh hưởng** hệ thống hiện có của A2OJ. Không kết nối reward học tập với tài nguyên/sức mạnh gameplay (tuân thủ D8-A). Tích hợp thực tế tương lai phải được đánh giá và phê duyệt bằng **quyết định Owner riêng**.

### Pre-implementation (OD-01, APPROVED 2026-12-10)
- **OD-01 = A + D — Content Matrix + provisional naming:** 10 DNA; **18 form entries** (17 fusion forms + 1 Titan entry); **17 exact recipes**; **8 starter DNA + 2 DNA mở bằng RP**; 3 light goals; T1–T3 Titan progression data. Content Matrix là **source of truth về ID, số lượng, recipe và cơ chế form cho M1**.
- **Tên/lore/flavor = PROVISIONAL.** Đổi tên/flavor không đổi cơ chế: không cần quyết định mới. **Element/body/signature và điều kiện recipe** là dữ liệu cơ chế, đổi phải trình Owner.
- **Nợ thiết kế chuyển tiếp:** **K-1 đã đóng tại OD-02**; **K-3 đã đóng tại OD-03**; **K-2 đã đóng tại OD-04** (la bàn đầu game; mở lại M2 nếu playtest xấu).
- **Không duyệt bởi OD-01:** fallback pool/scoring, economy numbers, goal wording, Titan thresholds, UI, stack, fidelity, Implementation Gate.

### Pre-implementation (OD-02, APPROVED 2026-12-10)
- **OD-02 = A + A1 — Fusion resolution + preview:** exact recipe ưu tiên, fallback deterministic; trọng số `+2/+2/+1`; tie-break ordinal `F01→F17` độc lập pool; không random.
- **Fallback pool = F01–F15.** `F16`/`F17` chỉ đến từ exact recipe + goal gate → **K-1 đã đóng** (D09 độc quyền F10/F16; D10 độc quyền F17).
- **Self-fusion:** không cho phép; chặn domain + UI + hiển thị lý do.
- **Preview:** High = exact khả dụng hoặc gap ≥ 2; Medium = gap 1; Low = gap 0; không %, không tên form chưa khám phá. High/Medium/Low là **heuristic**, không phải xác suất.
- **Snapshot 45 cặp:** chỉ `D01+D08` đổi kết quả so với trước OD-02.
- **Không duyệt bởi OD-02:** economy numbers/duplicate (OD-03), goal wording (OD-04), Titan thresholds (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09); không fusion cost/attempt limit/timer.

### Pre-implementation (OD-03, APPROVED 2026-12-10)
- **OD-03 = A + A1 — Economy baseline:** giữ số `02 §9` + `duplicateCurrency` theo form (**9 Coins / 8 RP**) làm baseline tuning M1; tuning trong playtest chỉ được trong bất biến §9.5 + ghi tuning log.
- **Diminishing:** `1.0/0.6/0.4/0.25/0.15` theo form; **floor tối thiểu 1**; discovery không diminishing; duplicate Mastery +1; discovery > tổng **5 duplicate đầu** (18/13 < 20); từ #6 = 1 đơn vị, không Mastery; duplicate farming không tốt hơn discovery.
- **K-3 đóng:** MVP **generous-by-design**; RP = nhịp mở khoá sớm, không phải gate; D09 50 RP / D10 80 RP giữ nguyên; **không** thêm sink; dư cuối game là chủ đích; mở lại M2 nếu playtest xấu.
- **Deep Scan:** 10 RP/hint, tối đa **3 hint/playthrough**, chỉ form chưa discovered, không lộ tên.
- **Bỏ Research Grant**; không fusion cost/attempt limit/timer/daily/passive/currency mới.
- **Idempotency:** `rewardId` duy nhất; goal claim một lần; reload không cộng trùng.
- **Không duyệt bởi OD-03:** goal wording/target/order (OD-04), Titan thresholds (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09).

### Pre-implementation (OD-04, APPROVED 2026-12-10)
- **OD-04 = A + A1 — 3 goals:** đúng **2 Research + 1 Exhibit**; không goal thứ tư/item/fetch quest. Goals là **la bàn đầu game**.
- **Target:** C1 `KeenSight` + `Swift`; C2 `Armored` + `Regenerative`; C3 trưng bày 3 forms, ≥2 element, ≥1 `Regenerative`.
- **Unlock:** C1 từ đầu; C2 sau discovery đầu; C3 sau 3 discoveries.
- **Claim/reward:** claim thủ công, không expiry; một lần/goal; ID `goal:C1/C2/C3`; **30 RP / 40 Coins / 60 Coins**; idempotent.
- **Hint:** C1 → F16, C2 → F13, C3 → F17; không lộ tên form.
- **K-2 đóng:** hoàn thành cả 3 sau ~3 fusion là **chủ đích** MVP; là **giả định cần playtest**, không tuyên bố đã vui; **mở lại M2** nếu goals quá nhanh/thiếu định hướng/mất động lực.
- **Titan boundary:** C3 chỉ 60 Coins, **không** cấp Titan step; ghi nhận **T2 có thể trước T1**; thresholds/thứ tự T1–T3 → OD-05.
- **Không duyệt bởi OD-04:** Titan thresholds/order (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09); không đổi OD-01/02/03.

## 2) Ranh giới / điều kiện xuyên suốt (phải giữ)

- **Owner Decision Gate:** Chỉ Owner phê duyệt. Không có quyết định nào khác được ngầm phê duyệt.
- **Không mở rộng MVP:** Không thêm biome/currency/expedition/hệ thống phụ ngoài D10-A'. Không full game.
- **Fusion-first, zoo hỗ trợ:** Không biến zoo thành sim sâu (D1/D5/D10).
- **Economy tối giản:** Chỉ Coins + RP; no new currency; no fail/loss state; diminishing returns (D4).
- **Không timer/energy gate:** pacing bằng tài nguyên/mục tiêu nội tại (D6).
- **Không nối học tập-game trong MVP:** và không ảnh hưởng judge/contest/submission (D8).
- **Độc lập trước, integration-ready:** không tích hợp thực tế A2OJ trong MVP (D7).
- **Titan chỉ ở mức progress + 1 cột mốc + reveal nhẹ:** không full reveal bắt buộc (D9/D10).

## 3) Chưa được Owner phê duyệt (còn mở / cần quyết định sau nếu có)

Các mục này **không** được tự ý coi là đã duyệt:

- **Thiết kế chi tiết / implementation:** UX flow cụ thể, UI layout, wireframe, màn hình, component spec, state machine, code architecture chi tiết, API/data schema, save format chi tiết.
- **Balancing chi tiết:** số RP/Coins cụ thể, công thức diminishing returns, DNA drop rates, pacing numbers, điều kiện mở goal, reward amounts.
- **Nội dung cụ thể ngoài OD-01:** công thức fusion (OD-02), wording/target/reward goals (OD-04), ngưỡng/reveal Titan (OD-05). *(Danh sách 10 DNA / 18 form entries / 17 recipe đã được duyệt ở OD-01; tên/lore/flavor vẫn PROVISIONAL.)*
- **D5 chi tiết:** wording contract/goal, UI goal panel, thứ tự mở 3 goals.
- **Visual/art chi tiết:** bảng màu, typography, iconography, UI style tokens, asset list, animation spec, VFX spec, cách trình diễn Titan cụ thể, style bible (mới là điều kiện cần đề xuất, chưa duyệt).
- **D9 chi tiết:** số cột mốc Titan cụ thể, công thức tiến độ, tên/lore Titan, asset reveal cụ thể.
- **D7 tương lai:** quyết định tích hợp thực tế A2OJ, route/deploy/auth/data sync/feature flag/technical audit/plan (cần Owner quyết định riêng).
- **D8 tương lai:** D8-B cosmetic-only opt-in (cần Owner quyết định riêng).
- **Hậu-MVP:** biome mới, expedition, currency mới, mutation-risk mode, deep zoo-sim, 2.5D/3D nâng cấp, live ops/events, full Titan reveal.

## 4) Kiểm tra nhất quán (D1-D10)

- D1 ↔ D5/D10: nhất quán (fusion-first, max 1-2 decision layers, zoo hỗ trợ). ✅
- D4 ↔ D5/D6/D9/D10: nhất quán (RP/Coins + Codex/Mastery, no new currency, no fail, no timer pressure, duplicate không vượt discovery). ✅
- D2 ↔ D3/D10: nhất quán (2D layered/parallax, illustration/sprite, scope nhỏ web-friendly). ✅
- D8 ↔ D7/D10: nhất quán (không nối reward học tập; MVP độc lập; không đụng judge/contest). ✅
- D9 ↔ D10/D2/D3: nhất quán (1 Titan progress, 1 cột mốc meaningful trong MVP, reveal nhẹ 2D/Specimen Card, không full asset bắt buộc). ✅
- D7 ↔ D8/D10: nhất quán (độc lập trước, local save, không phụ thuộc A2OJ systems, không tích hợp thực tế). ✅
- OD-01 ↔ D10-A'/D1-A'/D4-A/D5-A'/D9-A: nhất quán (10 DNA, 18 form entries, 17 recipe nằm trong 8–10 DNA / 12–18 forms; 3 goals; 1 Titan progress; không currency mới). ✅
- OD-02 ↔ OD-01/D1-A'/D4-A: nhất quán (không đổi matrix/recipe; resolver deterministic; mọi fusion có giá trị; không fail). ✅
- OD-03 ↔ OD-02/D4-A/D6-A: nhất quán (duplicate theo form; diminishing + floor; không currency mới; không timer; surplus chấp nhận theo D4-A/D6-A). ✅
- OD-04 ↔ OD-01/OD-03/D5-A'/D10-A': nhất quán (3 goals đúng scope; target dùng trait/element; reward 30/40/60 khớp economy; claim idempotent; C3 không cấp Titan step). ✅
- **Xung đột phát hiện:** Không có. K-1 đóng tại OD-02; K-3 đóng tại OD-03; K-2 đóng tại OD-04. T2-có-thể-trước-T1 là nợ chuyển OD-05, không phải xung đột.

## 5) Nguồn quyết định

- `tmp/dna-zoo-owner-decisions/OWNER_DECISION_LOG.md`
- `tmp/dna-zoo-owner-decisions/APPROVED_CORE_RULES.md`
- `tmp/dna-zoo-owner-decisions/UNRESOLVED_DECISIONS.md`
- `tmp/dna-zoo-owner-decisions/DECISION_DEPENDENCY_MAP.md`
- `tmp/dna-zoo-owner-decisions/OD-01_CONTENT_MATRIX_DECISION_RECORD.md`
- `tmp/dna-zoo-owner-decisions/OD-02_FUSION_RESOLUTION_DECISION_RECORD.md`
- `tmp/dna-zoo-owner-decisions/OD-03_ECONOMY_DECISION_RECORD.md`
- `tmp/dna-zoo-owner-decisions/OD-04_GOALS_DECISION_RECORD.md`

Bằng chứng/đánh giá nền (không phải quyết định): `tmp/dna-zoo-design/`, `tmp/dna-zoo-independent-review/`, `tmp/dna-zoo-decision-spec/`.
