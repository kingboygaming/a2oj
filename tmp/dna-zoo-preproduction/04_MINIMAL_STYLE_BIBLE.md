# DNA ZOO — Minimal Style Bible v0.1

> **Trạng thái:** **PROPOSED — CHƯA ĐƯỢC OWNER PHÊ DUYỆT (OD-10).**
> **Căn cứ:** D2-A2 (2D layered/parallax) + D3-A1 (Whimsical Bio-Lab + Specimen Card Identity).
> **Mục tiêu:** Đủ nhất quán để làm prototype/M2 asset mà không biến thành style guide nặng. Các palette/font/asset cụ thể vẫn cần Owner duyệt.
> **Không phải:** không phải art direction mới, không mở rộng sang 2 art direction độc lập, không yêu cầu 3D/realistic.

## 1. Identity statement

**“Một phòng thí nghiệm sinh học kỳ ảo, nơi mỗi sinh vật là một mẫu vật được phát hiện, phân loại và trưng bày.”**

- Lab/Fusion/Codex: cảm giác **specimen archive + playful bio-lab**.
- Zoo/Habitat: cảm giác **khu bảo tồn sinh thái nhẹ**, nhưng vẫn có dấu ấn DNA Bio-Lab (plaque, scan pylon, lab kiosk).
- Sinh vật: kỳ lạ nhưng đọc được; đáng yêu nhưng không baby; lai ghép nhìn thấy rõ.
- Titan: “cute-epic” — lớn, uy nghi, không đáng sợ; reveal bằng staging/card, không cần 3D.

## 2. Visual pillars

1. **Readable weirdness** — silhouette đọc được ở thumbnail; lai DNA nhìn thấy, không chỉ đổi màu.
2. **Specimen identity** — card, ID, scan line, stamp, trait chip, classification.
3. **Soft science** — vật liệu giấy/lab/kính/màn hình nhẹ; không neon sci-fi lạnh, không horror.
4. **Ecological warmth** — habitat có nắng, cây, nước, đom đóm; lab không lấn át zoo.
5. **Production-aware** — body archetype + part library; variant dùng preset; không vẽ mỗi con từ đầu.
6. **Calm discovery** — motion/feedback rõ nhưng không giật, không gây áp lực thời gian.

## 3. Shape language

| Thành phần | Quy tắc |
|---|---|
| Silhouette | Ưu tiên 1 shape cue + 1 material cue + 1 size cue; đọc được ở 64–96 px |
| Outline | Soft, hơi dày; 2–4 px ở 1x; không line mảnh khó thấy |
| Form | Hình khối tròn/mềm; tránh góc nhọn quá nhiều trừ khi trait là Armored/Spike |
| Eyes/expression | Mắt rõ, biểu cảm thân thiện; không mắt trống/kinh dị |
| Hybrid cue | 2–3 part từ 2 nguồn DNA; tối đa 2 accent đặc biệt |
| Texture | Stylized, đơn giản; không realistic fur/scale micro-detail |
| Color count | Tối đa 3–4 nhóm màu chính/sinh vật |
| Titan | Silhouette lớn, 1 core glow, 1 material cue, 1 size contrast cue |

## 4. Color tokens

> Hex là proposal; cần kiểm tra contrast thực tế khi implement. Không dùng màu làm tín hiệu duy nhất.

### 4.1. Core UI

| Token | Hex | Dùng cho |
|---|---|---|
| `--lab-cream` | `#F7F1E3` | Nền chính |
| `--lab-mint` | `#DFF3EA` | Nền panel/nhấn lab |
| `--card-white` | `#FFFDF8` | Card/specimen |
| `--ink` | `#1F2A2E` | Text chính |
| `--slate` | `#4A5A60` | Text phụ |
| `--line` | `#C9D6D2` | Border/divider |
| `--dna-violet` | `#7B61FF` | DNA/scan accent |
| `--discovery-amber` | `#F2B134` | Discovery/reward |
| `--cta-coral` | `#FF7A59` | CTA chính |
| `--success-teal` | `#2FAE8F` | Success/claim |
| `--danger` | `#D9534F` | Chỉ cho destructive/reset |

**Quy tắc dùng:**

- Text chính dùng `--ink` trên nền sáng; không dùng `--dna-violet`/`--cta-coral` làm body text.
- Nút CTA: nền `--cta-coral` + text `--ink` hoặc trắng đậm; kiểm tra contrast ≥ 4.5:1.
- Success/claim dùng icon + text, không chỉ màu.
- Rare/discovery dùng `--discovery-amber` + hiệu ứng, không chỉ đổi màu card.

### 4.2. Element palette

| Element | Hex | Ghi chú |
|---|---|---|
| Nature | `#5FAE6B` | Lá/rêu |
| Water | `#4C9BE8` | Nước/sông |
| Fire | `#E86A4A` | Lửa/ash |
| Earth | `#B98A4B` | Đá/đất |
| Air | `#7FD3E8` | Gió/trời |
| Crystal | `#C77DFF` | Tinh thể/scan |

**Không** dùng element color làm nền text lớn; dùng làm chip/icon/glow.

## 5. Typography

| Vai trò | Đề xuất | Size/weight |
|---|---|---|
| UI chính | Friendly geometric sans (ví dụ Nunito Sans/Inter nếu license phù hợp) | 14–16 px regular/600 |
| Heading | Cùng family, 700 | 20–28 px |
| Specimen data | Monospace (ví dụ IBM Plex Mono) | 11–13 px, uppercase cho ID/code |
| Số liệu/trait chip | Sans 600 | 12–14 px |
| Titan name | Sans 700 hoặc display nhẹ | 28–40 px |

**Quy tắc:**

- Không dùng font decorative cho body text.
- Line-height 1.4–1.6; không nhỏ hơn 12 px cho text quan trọng.
- Không viết hoa toàn bộ đoạn dài; chỉ ID/label ngắn.
- Font cuối cùng phụ thuộc license; cần Owner duyệt (OD-10).

## 6. Spacing / layout

- Grid 8 px; spacing 8/16/24/32/48.
- Card radius 12–16 px; button radius 10–12 px.
- Border 1 px `--line`; shadow mềm, không nặng.
- Desktop: 3 cột Lab (inventory / fusion / preview).
- Tablet: 2 cột; preview xuống dưới.
- Mobile: 1 cột; fusion slots cố định; inventory scroll; CTA sticky bottom nhưng không che nội dung.
- Touch target ≥ 44×44 px.
- Specimen Card tỷ lệ dọc 3:4 hoặc 4:5; trên mobile full-width.

## 7. Creature design rules

### 7.1. Body archetypes (6)

- Beast (quadruped)
- Avian
- Aquatic
- Reptile
- Plant
- Insectoid

Mỗi form chọn 1 body chính; part phụ lấy từ DNA nguồn.

### 7.2. Part slots

| Slot | Ví dụ |
|---|---|
| Head | fox, eagle, shark, frog, moth |
| Torso | fur, scale, shell, leaf, chitin |
| Limbs | paws, wings, fins, roots, legs |
| Tail | flame tail, vine tail, fin tail, crystal tail |
| Material | fur, feather, scale, leaf, rock, crystal |
| Accent | horn, spine, glow, ash, pollen |

### 7.3. Rules

- Tối đa 2–3 part từ mỗi nguồn DNA; giữ 1 signature cue mỗi nguồn.
- Tối đa 2 accent đặc biệt.
- Variant phải khác **hình thái/pattern/glow**, không chỉ palette swap.
- Rare phải có silhouette/feature riêng, không chỉ glow.
- Titan có 1 core glow + 1 material cue + size contrast; không cần full body asset trong MVP.
- Không gore, horror, răng quá hung dữ, mắt đáng sợ.
- Không dùng text trên hình để giải thích sinh vật; hình phải tự kể.

### 7.4. Animation tiers

| Tier | Áp dụng | Nội dung |
|---|---|---|
| A0 | Standard/Variant | Idle loop + tap reaction |
| A1 | Rare | Idle + reaction + reveal pose |
| A2 | Titan | Idle/reveal nhẹ + ambient effect; không bắt buộc full animation |

**MVP:** A0 là bắt buộc; A1/A2 có thể dùng static/card staging nếu budget thấp.

## 8. Environment (1 biome)

**Verdant Lab Grove (working name):**

- Background: bầu trời mềm, tán cây lớn, ánh sáng ấm.
- Midground: habitat chính, pond/rock/leaf platforms, display slots.
- Foreground: lá/đom đóm/scan pylon nhẹ.
- Lab kiosk/plaque: dấu ấn Bio-Lab, không lấn át thiên nhiên.
- Parallax 2–4%; camera drift 0–8 px; không free camera.
- Màu: Nature/Water/Earth làm chủ đạo; accent DNA violet/amber ở UI/scan.
- Không clutter: tối đa 3–4 lớp, không NPC đi lại, không decoration grid.

## 9. UI language — Specimen Card Identity

### 9.1. Specimen Card

- Khung card sáng, viền mảnh, góc bo.
- Header: ID + tên + class/rare stamp.
- Body: silhouette/art + element/body/trait chips.
- Footer: source DNA, discovery date, Mastery stamp.
- Scan line/hex pattern nhẹ; không rối.
- Unknown: silhouette + “???” + ID; Hinted: text hint + chip mờ.

### 9.2. Lab/Fusion UI

- Fusion chamber: 2 slot DNA, helix/scan visual, nút Fuse lớn.
- Inventory card: DNA icon + element/body/signature.
- Preview panel: tendency + confidence + goal match + hint.
- Không hiện % chính xác; không hiện form chưa khám phá.
- Result overlay: Specimen Card + reward + Place/Store/Fuse again.

### 9.3. Codex UI

- Grid 18 entries; filter element/body/status.
- Card states: Unknown/Hinted/Discovered.
- Detail view: full card + lore + known recipes (chỉ sau discovery).
- Titan entry: khóa bằng silhouette/progress.

### 9.4. Goal UI

- 3 goal cards, style “research contract/exhibit plaque”.
- Progress rõ: `1/3`, trait chip, reward icon.
- Claim button chỉ hiện khi đủ điều kiện.
- Không timer/expiry.

### 9.5. Iconography

- Stroke 2 px, rounded.
- Icon DNA helix, scan, element, trait, slot, storage, Titan.
- Không dùng icon không rõ nghĩa nếu không có label.

## 10. VFX / motion

| Hiệu ứng | Thời lượng | Ghi chú |
|---|---:|---|
| Button press | 80–120 ms | Nhẹ |
| Panel transition | 160–240 ms | Không bounce quá mức |
| Fuse charge | 800–1200 ms | Có thể skip sau lần đầu |
| Discovery reveal | 1200–2000 ms | Specimen Card + burst |
| Duplicate stamp | 600–900 ms | “Data logged” |
| Titan reveal | 2000–3000 ms | Silhouette/card; không cinematic dài |

**Reduced motion:** thay animation bằng fade/instant; không mất thông tin. Không dùng flashing nhanh > 3 Hz.

## 11. Accessibility targets (WCAG 2.2 AA)

- Contrast text ≥ 4.5:1; UI component ≥ 3:1.
- Không dùng màu làm tín hiệu duy nhất (element/trait/status có icon/label).
- Keyboard: Tab/Shift+Tab, Enter/Space, Esc; focus visible.
- Screen reader: label cho slot, DNA card, goal, reward, Titan progress.
- Touch target ≥ 44×44 px.
- Reduced motion + sound toggle.
- Text zoom 200% không vỡ layout (target).
- Không có timer/energy nên không có áp lực thời gian.

## 12. Asset budget (MVP)

| Hạng mục | Số lượng | Ghi chú |
|---|---:|---|
| DNA icon/card | 10 | Element/body/signature |
| Creature Specimen Card | 18 | F18 milestone card |
| Creature sprite/idle | 17 | F18 không bắt buộc |
| Biome layer | 3–4 | BG/mid/FG/parallax |
| Display slot marker | 8 | 6 + 2 khóa |
| UI kit | 1 bộ | Button/card/chip/panel/modal |
| Goal card | 3 | Contract/exhibit |
| Titan plaque | 1 | Sau T3 |
| VFX | 3–4 | Fuse/discovery/duplicate/Titan |
| SFX | 3–5 | Optional |

**Không có trong budget MVP:** full 3D model, cinematic Titan, NPC sprite, decoration library, multiple biomes, seasonal skins.

## 13. Production pipeline (proposal)

1. Style test: 1 DNA card + 1 creature card + 1 fusion screen + 1 zoo scene + 1 Titan card.
2. Owner duyệt style bible v0.1 + style test (OD-10).
3. Build part library theo 6 body archetypes.
4. Làm 17 creature sprites/cards theo family/part preset.
5. Làm biome layers + UI kit.
6. Làm VFX/SFX + accessibility pass.
7. QA readability ở thumbnail/mobile/low-end.

**Quy ước file:**

- `creature/{formId}_{state}.webp/png`
- `dna/{dnaId}_card.webp`
- `ui/{component}_{state}.svg/png`
- `biome/{layer}_{variant}.webp`
- Sprite atlas theo body/family; không load toàn bộ asset cùng lúc.

## 14. Do / Don't

### Do

- Giữ silhouette đọc được ở nhỏ.
- Dùng Specimen Card làm ngôn ngữ chung cho Lab/Codex/Goal/Titan.
- Dùng layer/parallax để tạo chiều sâu zoo.
- Dùng màu + icon + text cho trạng thái.
- Giữ Titan “cute-epic”, không horror.
- Dùng placeholder đúng token/style target cho M1.

### Don't

- Không realistic/3D asset trong MVP.
- Không neon sci-fi tối/lạnh làm chủ đạo.
- Không palette-swap-only rarity.
- Không quá nhiều part/accent gây rối.
- Không UI clutter, không text nhỏ, không icon mơ hồ.
- Không animation dài không skip.
- Không dùng 3D chỉ vì repo có Three.js/R3F.

## 15. Style QA checklist

- [ ] Silhouette đọc được ở 64 px?
- [ ] Có 1 shape cue + 1 material cue?
- [ ] Lai DNA nhìn thấy từ 2 nguồn?
- [ ] Tối đa 3–4 nhóm màu?
- [ ] Element/trait có icon/label, không chỉ màu?
- [ ] Specimen Card đúng template?
- [ ] Contrast text/UI đạt target?
- [ ] Touch target ≥ 44 px?
- [ ] Reduced motion có phương án?
- [ ] Không có chi tiết không cần thiết làm nặng asset?
- [ ] Titan khác biệt về scale/staging, không chỉ “to hơn”?
- [ ] Habitat vẫn giữ DNA Bio-Lab identity?

## 16. Open decisions (OD-10)

- Chốt palette/typography/font license.
- Chốt mức độ stylization (cute/epic ratio).
- Chốt Titan reveal level (silhouette/card/plaque vs static full-body).
- Chốt art budget/timeline/team.
- Chốt style test acceptance trước khi sản xuất hàng loạt.
- Chốt ngôn ngữ UI (mặc định tiếng Việt hay song ngữ).
