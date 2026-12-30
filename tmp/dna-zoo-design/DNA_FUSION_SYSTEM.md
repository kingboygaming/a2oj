# DNA_FUSION_SYSTEM.md

## DNA ZOO — Hệ thống DNA Fusion (Draft)

> **Trạng thái:** Draft khám phá.  
> **Nguyên tắc:** Fusion phải tạo cảm giác **khám phá có cơ sở**, không phải quay xổ số thuần túy.

---

## 1. Mục tiêu thiết kế

1. Người chơi có thể **suy luận một phần** kết quả từ DNA đã chọn.
2. Vẫn có **bất ngờ** nhờ mutation/rare outcome.
3. Mỗi lần ghép có giá trị (kể cả không ra sinh vật mới).
4. Hệ thống đủ sâu để tạo meta "săn công thức" nhưng đủ dễ hiểu cho casual player.
5. Có thể mở rộng content mà không phá luật cũ.

## 2. Mô hình DNA đề xuất: "Trait Core + Element + Tier"

Mỗi mẫu DNA là một "gene pack" gồm:

| Thuộc tính | Mô tả | Ví dụ |
|---|---|---|
| **Species/Source** | Nguồn gốc DNA | Hổ, Cá mập, Xương rồng, Sấm sét (fantasy source) |
| **Tier** | Độ hiếm/cấp độ | T1 Common → T5 Mythic |
| **Elements** | 1–2 yếu tố | Nature, Water, Fire, Earth, Air, Electric, Crystal, Shadow (PENDING danh sách) |
| **Body Traits** | Đặc điểm thân | Fur, Scale, Feather, Shell, Leaf, Rock |
| **Ability Traits** | Đặc điểm hành vi/năng lực | Predator, Swift, Armored, Luminescent, Regenerative |
| **Size Class** | Cỡ cơ bản | Tiny / Small / Medium / Large / Huge |
| **Stability** | Độ ổn định khi ghép | 0–100 (placeholder) |
| **Rarity Weight** | Ảnh hưởng xác suất hiếm | nội bộ, không hiển thị raw % |

### Ví dụ DNA mẫu (minh họa)

```text
DNA: Tiger (T1)
Elements: Nature
Body: Fur, Feline
Ability: Predator, Agile
Size: Medium
Stability: 80
```

```text
DNA: Eagle (T1)
Elements: Air
Body: Feather, Wing
Ability: Swift, KeenSight
Size: Small
Stability: 78
```

```text
DNA: Cactus (T2)
Elements: Nature, Earth
Body: Leaf/Spine, Plant
Ability: Armored, Regenerative
Size: Small
Stability: 65
```

## 3. Luật ghép (Fusion Rules) — đề xuất

### 3.1. Quy tắc di truyền trait (đọc được)

Khi ghép DNA A + B:

1. **Chọn khung thân (Body Frame):** lấy từ DNA có Size Class lớn hơn hoặc theo "dominant body trait".
2. **Kế thừa trait:** mỗi nhóm trait lấy 1 trait từ A, 1 từ B, có thể cộng 1 trait ẩn nếu tương thích.
3. **Element:** hợp nhất element; nếu trùng thì tăng cường, nếu khác thì tạo hybrid element.
4. **Size:** trung bình có lệch theo mutation/stability.
5. **Đột biến:** nếu stability thấp hoặc combo đặc biệt, có thể thêm/bẻ trait.

Điều này cho phép người chơi dự đoán hướng: Hổ + Đại bàng sẽ nghiêng về "mèo có cánh/lông vũ/săn mồi nhanh", không thể ra... cá voi biển.

### 3.2. Compatibility (tương thích)

Không cấm ghép ngẫu nhiên, nhưng có mức tương thích:

| Mức | Ý nghĩa | Kết quả |
|---|---|---|
| High | Cùng/khớp hệ sinh thái hoặc trait tương đồng | Ổn định, dễ ra hybrid "đẹp" |
| Medium | Khác biệt vừa phải | Có thể ra biến thể thú vị |
| Low | Rất khác biệt | Tỉ lệ mutation cao hơn, có thể ra kỳ dị hoặc thất bại có giá trị |
| Special | Combo bí mật | Có thể mở khóa sinh vật hiếm/Đại Thú |

**Quan trọng:** "Low compatibility" không nên đồng nghĩa "phế". Nó nên là con đường có rủi ro nhưng phần thưởng cao.

### 3.3. Bảng kết quả (Outcome Types)

| Outcome | Mô tả | Khi nào xảy ra | Giá trị |
|---|---|---|---|
| **Standard Hybrid** | Sinh vật lai đúng luật trait | Phổ biến | Lấp Codex, sinh tài nguyên |
| **Variant** | Cùng loài lai nhưng khác biểu hiện (màu, pattern, size) | Phổ biến | Collection depth |
| **Mutant** | Trait bị bẻ/đổi bất ngờ | Stability thấp / combo đặc biệt | Hiếm, hấp dẫn |
| **Rare Discovery** | Sinh vật hiếm có công thức đặc biệt | Combo đúng + điều kiện | Mục tiêu săn |
| **Đại Thú** | Sinh vật cực hiếm, cỡ lớn, đặc biệt | Điều kiện nhiều lớp | Milestone |
| **Fusion Byproduct** (đề xuất) | Không ra sinh vật mới nhưng nhận DNA shard/material | Khi trùng/unstable | Tránh cảm giác "mất lượt vô ích" |

**PENDING:** Có cho "thất bại hoàn toàn" không? Khuyến nghị: **không** ở MVP. Thay bằng Byproduct để tôn trọng thời gian người chơi.

## 4. Cơ chế khám phá công thức (Discovery)

### 4.1. Codex 3 lớp thông tin

| Trạng thái | Người chơi thấy gì |
|---|---|
| Unknown | Silhouette + dấu hỏi + gợi ý element/biome |
| Hint unlocked | "Có liên quan đến nhóm Feather + Predator" |
| Discovered | Tên, hình, trait, nguồn gốc công thức, variant đã thấy |

### 4.2. Cách mở hint (không spoil toàn bộ)

- Ghép đúng nhóm trait lần đầu.
- Đạt level Lab.
- Hoàn thành Research Mission.
- Gặp sinh vật đó trong event/expedition (future).
- "Pity clue" sau nhiều lần thử gần đúng (PENDING).

### 4.3. Recipe không phải đáp án duy nhất

Một sinh vật có thể có:
- **Primary recipe:** công thức chuẩn.
- **Alternate recipe:** công thức khác cho cùng species (variant khác).
- **Mutation path:** chỉ xuất hiện khi stability thấp/điều kiện đặc biệt.

Ví dụ minh họa:

```text
Tiger (Nature/Fur/Predator) + Eagle (Air/Feather/Swift)
= Gryphon Cub (Standard Hybrid)
Traits: Fur+Feather, Wing, Predator, Swift
Outcome: có thể dự đoán được "mèo/chim săn mồi có cánh"
```

```text
Shark (Water/Scale/Predator) + Cactus (Nature-Earth/Spine/Armored)
= Thornjaw (Mutant Hybrid)
Traits: Scale+Spine, Armored, Predator, Regenerative
Outcome: bất ngờ nhưng vẫn "đọc" được từ trait
```

## 5. Đột biến (Mutation System)

### 5.1. Nguồn gây mutation

| Nguồn | Cơ chế | Người chơi kiểm soát? |
|---|---|---|
| Low stability | DNA kém ổn định làm tăng biến thể | Có (chọn DNA) |
| Element clash | 2 element đối lập tạo biến dị | Có |
| Over-fusion | Ghép sinh vật đã lai nhiều thế hệ | Có (PENDING) |
| Mutation Catalyst | Vật phẩm tăng mutation | Có (future/optional) |
| Lab environment | Biome/lab mode ảnh hưởng | Có (future) |
| Rare random spike | Xác suất nhỏ tạo "surprise" | Không hoàn toàn |

### 5.2. Mutation nên thay đổi gì?

Không chỉ đổi màu. Mutation có thể ảnh hưởng:

- **Visual:** hoa văn, phần thân thêm/bớt, kích thước, phát sáng, hiệu ứng particle nhẹ.
- **Trait:** thêm 1 trait hiếm, đổi 1 trait thường.
- **Behavior:** idle animation khác (bay thấp, ngủ nhiều, hung hăng).
- **Zoo value:** appeal cao hơn, sinh RP nhiều hơn.
- **Rarity tier:** nâng từ Common lên Uncommon/Rare trong một số trường hợp.

### 5.3. Mutation boundaries (để không vỡ art pipeline)

Cần rule cho art/tech:
- Mutation chỉ chọn từ **mutation slot** đã định nghĩa cho species family.
- Không tự sinh hình dạng hoàn toàn tự do ở runtime (quá tốn asset/logic).
- MVP dùng mutation preset (palette/pattern/part swap/scale aura), không dùng procedural mesh phức tạp.

## 6. Đại Thú (Titan/Great Beast)

### 6.1. Đại Thú là gì?

Đại Thú là sinh vật đặc biệt có:
- **Điều kiện khám phá nhiều lớp** (không chỉ 1 lần ghép may).
- **Kích thước/hiện diện vượt trội** trong sở thú.
- **Bản sắc rõ** (tên, lore ngắn, animation đặc biệt).
- **Giá trị progression** (mở khu vực, buff nhẹ cho sở thú, milestone).

### 6.2. Điều kiện mở Đại Thú (đề xuất)

Không dùng 1 công thức đơn giản. Dùng "Discovery Chain":

```text
Bước 1: Khám phá đủ N sinh vật trong cùng biome/element family
Bước 2: Sở hữu DNA lõi hiếm (Core DNA)
Bước 3: Hoàn thành Research Contract liên quan
Bước 4: Fusion đặc biệt tại Lab cấp đủ cao
Bước 5: Kết quả có thể là Đại Thú hoặc "Titan Fragment" (tiến gần hơn)
```

Điều này biến Đại Thú thành mục tiêu có kế hoạch, không phải chỉ may mắn.

### 6.3. Ví dụ minh họa (concept)

**Mossback Colossus** (Đại Thú Nature/Earth)
- Body: Mai rùa + rừng rêu + sừng đá.
- Cỡ: Huge, chiếm habitat lớn.
- Điều kiện: hoàn thành nhóm Nature/Earth, có DNA Turtle + Ancient Tree + Stone Core.
- Giá trị: tăng appeal biome rừng, mở khu "Ancient Grove".

*Chỉ là ví dụ minh họa, không phải content chốt.*

## 7. Anti-frustration & fairness

| Vấn đề | Cơ chế đề xuất |
|---|---|
| Ghép mãi ra trùng | Duplicate chuyển thành DNA Shard/Research XP; sau N trùng tăng cơ hội variant |
| Không biết mình đang tiến gần gì | Stability meter, compatibility hint, Codex silhouette |
| Đại Thú quá xa | Titan Fragment/progress bar rõ ràng |
| Quá dễ meta hóa | Không công bố full recipe table; cho hint theo tầng |
| Người chơi mới thua đau | Starter recipes được bảo đảm, first fusion curated |

**Không tự chốt tỷ lệ %**. Cần bảng cân bằng riêng ở giai đoạn detailed design/prototyping.

## 8. Data model khái niệm (để team sau implement)

```text
DNA {
  id, name, tier, elements[], bodyTraits[], abilityTraits[],
  sizeClass, stability, sourceType, unlockCondition
}

CreatureSpecies {
  id, name, family, rarity, elements[], traits[],
  sizeClass, habitatType, appealValue, incomeValue,
  discoveryState, recipeHints[], isTitan
}

FusionRecipeRule {
  inputs: trait/element conditions,
  outputs: species/variant/mutation pool,
  constraints: labLevel/biome/quest,
  discoveryWeightClass (not final %)
}

PlayerDiscovery {
  discoveredSpeciesIds, seenHints, fusionHistory,
  titanProgress, codexCompletion
}
```

## 9. Scope MVP cho Fusion

**MVP nên có:**
- 2-slot fusion.
- 12–20 DNA cơ bản.
- 20–40 sinh vật có thể khám phá (bao gồm variant nhỏ).
- 1–2 Đại Thú (hoặc 1 Đại Thú + 1 tiến trình).
- Mutation preset đơn giản.
- Codex + hint cơ bản.

**Không nên có ở MVP:**
- 3-slot fusion phức tạp.
- Gene editor tự do.
- Procedural creature generation runtime.
- Marketplace/trao đổi DNA.

## 10. Câu hỏi mở

1. Fusion luôn tạo sinh vật, hay có Byproduct?
2. Có cho ghép sinh vật đã lai với DNA mới không (multi-generation)?
3. Có giới hạn số lần ghép/ngày không?
4. Đại Thú có thể "nuôi lớn" từ giai đoạn nhỏ hay xuất hiện luôn ở dạng lớn?
5. Người chơi có thể đặt tên sinh vật khám phá đầu tiên không?
