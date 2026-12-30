# MVP_PROPOSAL.md

## DNA ZOO — Đề xuất MVP (Draft)

> **Trạng thái:** Draft đề xuất. **PENDING Owner approval.**  
> **Mục tiêu MVP:** Chứng minh 2 thứ: (1) DNA fusion đủ thú vị để làm gameplay trung tâm, (2) cảm giác khám phá sinh vật + sở thú đủ hấp dẫn để người chơi quay lại.

---

## 1. MVP thesis

Nếu người chơi chỉ có 20 phút, MVP phải làm được điều này:
- Ghép DNA vài lần.
- Hiểu phần nào vì sao ra kết quả.
- Gặp ít nhất 1 bất ngờ (variant/mutant/rare).
- Đặt sinh vật vào sở thú và thấy sở thú "sống".
- Muốn quay lại để khám phá con tiếp theo.

Nếu MVP chưa làm được điều này, không nên mở rộng content.

## 2. Phạm vi MVP đề xuất

### 2.1. Essential (phải có)

| Hạng mục | Mô tả | Vì sao cần |
|---|---|---|
| 2-slot DNA Fusion | Chọn 2 DNA, ghép, ra kết quả | Core gameplay |
| DNA inventory cơ bản | Danh sách DNA có trait/element/tier | Đủ để quyết định ghép |
| Fusion result screen | Reveal sinh vật + trait + rarity | Khoảnh khắc "đã" |
| Trait-based rules (đơn giản) | Kết quả có logic đọc được | Tránh RNG thuần |
| Mutation preset nhẹ | Một số kết quả đột biến có điều kiện | Tạo bất ngờ |
| Creature Codex | Seen/discovered/silhouette/hint | Cảm giác khám phá |
| 1 màn hình Zoo cơ bản | 1–2 habitat, đặt/move/store sinh vật | Cho sinh vật có "nhà" |
| Economy tối giản | Coins + Research Points | Progression |
| Starter progression | Mở DNA/habitat qua milestone | Giữ người chơi |
| Save/load | Lưu tiến trình người chơi | Bắt buộc web game |
| Basic onboarding | Hướng dẫn ghép đầu tiên | First 5 minutes |

### 2.2. Important (nên có nếu còn budget)

| Hạng mục | Mô tả | Lợi ích |
|---|---|---|
| Visitor appeal abstract | Appeal -> income bonus | Nối zoo với progression |
| Duplicate -> shards | Tránh trùng vô ích | Giảm frustration |
| 1 Đại Thú (hoặc tiến trình rõ) | Mục tiêu dài hạn | Retention |
| Simple missions | 3–5 nhiệm vụ ngắn | Hướng dẫn mục tiêu |
| Sound/FX nhẹ | Feedback khi fusion/reveal | Cảm xúc |
| Rename/favorite creature | Cá nhân hóa | Gắn bó |

### 2.3. Future expansion

| Hạng mục | Ghi chú |
|---|---|
| 3-slot fusion | Cần cân bằng phức tạp |
| Multi-generation breeding | Tốn thiết kế |
| Expedition map | Thêm meta loop |
| Decoration grid tự do | Tốn UI/content |
| Social share/showcase | Cần quyền riêng tư/quyết định sản phẩm |
| Events/seasonal DNA | Live ops |
| Trading/market | Rủi ro cân bằng/lạm phát |
| NPC visitors đi lại | Tốn art/perf |
| 3D zoo camera | Chỉ sau khi chốt visual/tech |

### 2.4. Not recommended for MVP

| Hạng mục | Vì sao không nên |
|---|---|
| Full 3D world lớn | Cost/perf cao |
| Procedural creature generator tự do | Khó kiểm soát art/readability |
| Combat/PvP | Lệch core fantasy |
| Pay-to-win monetization | Rủi ro trải nghiệm, chưa được Owner yêu cầu |
| Nối reward học tập A2OJ | Rủi ro fairness/distraction, chưa chốt |
| Hàng trăm sinh vật | Không kịp asset |

## 3. Content scope MVP (đề xuất)

| Hạng mục | Số lượng gợi ý |
|---|---:|
| DNA sources | 12–16 |
| Elements | 4–6 |
| Habitats/biomes | 2 |
| Creature species base | 18–28 |
| Variants/mutants preset | 6–12 |
| Đại Thú | 1 |
| Missions | 5–10 |
| Starter DNA cho người chơi | 4–6 |

*PENDING: chốt sau khi chọn visual mode và budget.*

## 4. Trải nghiệm MVP mục tiêu

### First-time user flow (5 phút)
1. Vào DNA ZOO.
2. Nhận 4 DNA starter.
3. Tutorial ghép 1 lần.
4. Nhận sinh vật đầu tiên (đảm bảo đẹp/đáng nhớ).
5. Đặt vào habitat.
6. Nhận Coins/RP đầu tiên.

### Session flow (10 phút)
1. Dùng RP đổi 1 DNA pack.
2. Ghép 1–2 lần.
3. Thấy 1 kết quả trùng -> nhận shard (nếu có) hoặc resource.
4. Thấy 1 kết quả mới/variant.
5. Mở slot/habitat nhỏ.
6. Check Codex thấy tiến độ.

## 5. Đề xuất technical shape (không phải implementation)

### 5.1. Web feasibility
- Nền tảng web là khả thi nếu scope nhỏ.
- Ưu tiên 2D/2.5D.
- Asset lazy-load theo route và theo màn hình.
- Lưu state local trước (MVP) hoặc account-save sau (PENDING).

### 5.2. Nếu tích hợp A2OJ
- Module route riêng, code-split.
- Không đụng judge/contest.
- Dùng chung auth chỉ khi Owner chọn.
- Có thể tái dùng shell/layout, nhưng game canvas/UI phải cô lập.

### 5.3. Stack gợi ý (PENDING, chỉ định hướng)
- 2D/2.5D: Canvas/WebGL nhẹ hoặc React + renderer 2D.
- 3D hạn chế: có thể dùng three/r3f đã có trong repo, nhưng chỉ khi chốt 3D và scope nhỏ.
- Save: localStorage/IndexedDB cho prototype logic (future implementation), server persistence nếu tích hợp account.

## 6. KPI giả định cho MVP test (PENDING)

Không phải metric chốt, chỉ để đánh giá sau prototype/playtest:
- Người chơi hoàn thành first fusion trong < 2 phút.
- Người chơi thực hiện >= 3 fusion trong phiên đầu.
- Người chơi mở Codex ít nhất 1 lần.
- Người chơi hiểu "trait ảnh hưởng kết quả" ở mức cơ bản.
- Tỷ lệ người chơi quay lại phiên 2 (nếu có test).

## 7. Rủi ro MVP

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Chọn 3D quá sớm | Chậm, ít content | Chốt 2D/2.5D cho MVP |
| Quá nhiều sinh vật | Không hoàn thành asset | Giới hạn family + preset |
| Fusion chỉ random | Không giữ chân | Trait rules + codex hints |
| Zoo rỗng | Không có cảm giác game | Habitat có idle + income + placement |
| Tích hợp A2OJ sớm quá sâu | Rủi ro core app | Làm module độc lập, feature flag |

## 8. Đề xuất lộ trình quyết định (không phải lịch triển khai)

1. Owner chốt gameplay trụ cột (fusion-first).
2. Owner chốt visual mode (2D hoặc 2.5D).
3. Owner chốt art direction.
4. Owner chốt mức tích hợp A2OJ.
5. Lúc đó mới chuyển sang detailed design/spec.

## 9. Kết luận

MVP nên là một **"DNA Fusion Discovery Prototype" có lớp sở thú nhẹ**, không phải một zoo simulator đầy đủ và không phải game 3D lớn.

Công thức MVP đề xuất:
**12–16 DNA + 2-slot fusion + 20-30 sinh vật + 2 habitats + Codex + Coins/RP + 1 Đại Thú mục tiêu**.
