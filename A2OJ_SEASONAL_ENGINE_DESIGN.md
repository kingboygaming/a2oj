# A2OJ Seasonal Experience Engine — Thiết kế (Phase 1A + 2)

Trạng thái: ** Thiết kế đã đối chiếu repo ** · Ngày: 2026-12-24

## 1. Mục tiêu & Nguyên tắc

- Tự động nhận diện dịp lễ theo ngày/thời gian, chuyển **một lớp biểu cảm toàn cục** của A2OJ mà không reload trang, không mất trạng thái người dùng, không làm hỏng luồng luyện tập.
- **Config-driven, không hardcode từng lễ**: mọi sự kiện (tích hợp sẵn lẫn do admin tạo) là một bản ghi dữ liệu tuân cùng một schema và đi qua cùng một resolver.
- Tôn trọng `light | dark | lgbt` hiện có (`src/lib/background-theme.ts:2`), `data-led`, `prefers-reduced-motion`, và định hướng "một cuốn sổ thống nhất" (`A2OJ_CREATIVE_DIRECTION.md:141-162`).
- Không âm thanh tự động; không canvas/three.js cho trang trí; không ảnh hưởng `.problem-md`, Monaco, `<pre>`, 3D fullscreen.

## 2. Kiến trúc tổng thể

```
src/lib/seasonal/
  types.ts        — SeasonalEventConfig, DateRule, ThemeConfig, MotionConfig, ResolvedSeason
  calendar.ts     — resolveDateRule(rule, now, timezone) + TẾT_LUNAR_DATES (nguồn công bố)
  registry.ts     — BUILTIN_EVENTS (dữ liệu khai báo) + mergeOverrides(dbEvents)
  resolver.ts     — selectActiveEvent(events, now) theo priority/window/id; preview override
  preferences.ts  — localStorage 'a2oj:seasonal', event 'a2oj-seasonal-change', useSyncExternalStore
  theme-catalog.ts— danh mục themeId hợp lệ (allowlist cho admin, chặn CSS/JS tùy ý)
src/app/seasonal.css                      — lớp CSS cuối cùng, chỉ dưới :root[data-seasonal="..."]
src/components/SeasonalExperience.tsx     — client: áp data-seasonal, render decoration layer, tick định kỳ
src/components/SeasonalControl.tsx        — UI trong SettingsDropdown: Auto / Tắt / Xem trước
src/app/api/seasonal/route.ts             — GET event đang hoạt động + lịch sắp tới (public, cache ngắn)
src/app/api/admin/seasonal/route.ts       — GET/POST/PATCH admin event (ADMIN only)
```

### 2.1 Schema cấu hình sự kiện (thống nhất cho mọi dịp)

```ts
type DateRule =
  | { kind: "FIXED_SOLAR"; startMonth: number; startDay: number; endMonth: number; endDay: number } // hỗ trợ qua năm (12/24 → 01/05)
  | { kind: "LUNAR_TET"; eveOffsetDays: number; durationDays: number } // tra cứu bảng ngày công bố, Asia/Ho_Chi_Minh
  | { kind: "DATE_RANGE"; startAt: string; endAt: string }             // admin tự tạo, có timezone

interface SeasonalEventConfig {
  eventId: string;          // slug ổn định, ví dụ "noel", "valentine", "tet-nguyen-dan"
  name: string;             // tên hiển thị tiếng Việt
  rule: DateRule;
  timezone: string;         // IANA, mặc định "Asia/Ho_Chi_Minh"
  themeId: string;          // tham chiếu theme-catalog.ts
  priority: number;         // số lớn hơn thắng
  enabled: boolean;
  source: "BUILTIN" | "ADMIN";
  motionProfile: "snow" | "hearts" | "lantern" | "none";
}
```

### 2.2 Phân biệt rõ bốn loại ngày (Yêu cầu Phase 1A)

| Loại | Cơ chế | Ví dụ |
|---|---|---|
| Lễ cố định dương lịch | `FIXED_SOLAR` với tháng/ngày bắt đầu & kết thúc, xử lý khoảng qua đầu năm | Noel 24/12 → 26/12; Valentine 14/02 |
| Lễ âm lịch | `LUNAR_TET` tra **bảng ngày mùng 1 Tết đã công bố** cho các năm được hỗ trợ, cộng `eveOffsetDays`/`durationDays` theo `Asia/Ho_Chi_Minh` | Tết Nguyên Đán (Giao thừa → mùng 5) |
| Sự kiện khoảng thời gian kéo dài | `DATE_RANGE` với `startAt`/`endAt` ISO và timezone | "Mùa thi" do admin tạo |
| Sự kiện do admin tự tạo | Bản ghi `SeasonalEvent` trong Prisma, `rule.kind = DATE_RANGE`, `themeId` giới hạn trong catalog | bất kỳ |

**Tết Nguyên Đán — xác định ngày âm lịch đáng tin cậy (Verified Research):**
- Đã thử `Intl.DateTimeFormat('en-u-ca-chinese', {timeZone:'Asia/Ho_Chi_Minh'})`: cho **2027-02-07**, trong khi nguồn công bố của Việt Nam là **2027-02-06** (`https://www.timeanddate.com/holidays/vietnam/2027`: "6 Feb — Vietnamese New Year"). ⇒ **Không dùng `Intl` chinese calendar để suy đoán Tết Việt Nam.**
- Dùng bảng ngày mùng 1 Tết đã đối chiếu từ timeanddate.com (đã fetch trực tiếp 2024–2033):

| Năm | 2024 | 2025 | 2026 | 2027 | 2028 | 2029 | 2030 | 2031 | 2032 | 2033 |
|---|---|---|---|---|---|---|---|---|---|---|
| Mùng 1 | 02-10 | 01-29 | 02-17 | 02-06 | 01-26 | 02-13 | 02-03 | 01-23 | 02-11 | 01-31 |

- Ngoài phạm vi 2024–2033: **không đoán**, trả `UNSUPPORTED_YEAR` và event không kích hoạt (fallback giao diện mặc định) cho tới khi cập nhật bảng từ nguồn công bố. Mọi lần mở rộng bảng phải kèm nguồn & ngày đối chiếu trong code comment.

### 2.3 Timezone & lựa chọn khi trùng sự kiện

- Mọi so sánh ngày diễn ra theo `Intl.DateTimeFormat` với `timeZone` của sự kiện (`formatToParts`), không dùng `getMonth()/getDate()` của máy client (tránh lệch múi giờ).
- Khoảng `FIXED_SOLAR` cố định mỗi năm theo múi giờ sự kiện; `DATE_RANGE` so sánh epoch ms trực tiếp.
- `selectActiveEvent`:
  1. Lọc `enabled && isActive(rule, now, timezone)`.
  2. Sắp xếp: `priority DESC` → **khoảng thời gian dài hơn trước** (sự kiện bao quát thắng event ngắn trùng priority) → `eventId ASC` (deterministic).
  3. Không có sự kiện → `themeId = null`, gỡ `data-seasonal` → giao diện mặc định.
- `preview` của người dùng chỉ áp dụng trong phiên trình duyệt hiện tại, **không ghi đè lịch thực**; Auto khôi phục ngay.
- **Phán quyết điều phối (Agent Manager)**: resolver **client-side** là nguồn quyết định cho lễ tích hợp sẵn (tự đổi tại đúng ranh giới không cần `router.refresh()`/không mất Monaco buffer), và chồng thêm override `SeasonalEvent` từ `/api/seasonal` (server đọc DB). Không resolve thời gian trong `RootLayout` server render (tránh cảnh báo `next-prerender-current-time` của Next 16). Z-index: decoration `-1` < `.site-header`/`.a2-bg-menu` `200` (`restoration.css:363`, `integration.css:129`) < skip link `300`.

### 2.4 Dynamic design tokens & Theme configuration

`src/app/seasonal.css` tải **sau** `integration.css` (lớp cuối). Mỗi theme chỉ override các biến sau dưới `:root[data-seasonal="<id>"]` (đặc hiệu cao hơn `:root`, không cần `!important`) và có nhánh `[data-theme="light"]` riêng để đảm bảo tương phản:

| Nhóm token | Mục đích |
|---|---|
| `--season-accent`, `--season-accent-soft`, `--season-glow` | Sắc thái mùa lễ cho shell (header rule, badge, viền nhẹ) — **không** đổi `--ds-success/warning/danger` |
| `--season-atmosphere` | Gradient nền khí quyển cố định (`position:fixed; z-index:-1`) |
| `--season-display-accent` | Nhấn typography nhẹ cho tiêu đề shell, **không** đổi font của `.problem-md` / code |
| `--season-decor-opacity` | Độ mờ decoration, thấp hơn trên mobile |

Đảm bảo `--ds-text` / `--ds-text-strong` / `--ds-surface` giữ nguyên giá trị đã kiểm chứng tương phản của `restoration.css`; chỉ thêm lớp trang trí có opacity thấp phía sau nội dung. Fallback: nếu `data-seasonal` trỏ tới themeId không tồn tại trong catalog hoặc CSS không tải được → gỡ thuộc tính, dùng giao diện mặc định.

### 2.5 Ba theme mẫu — ngôn ngữ thiết kế khác biệt

Ba ngôn ngữ thiết kế **khác biệt về bố cục, họa tiết và nhịp chuyển động**, không chỉ đổi màu (mỗi theme khai báo token riêng cho cả 3 chế độ `dark | light | lgbt` dưới `:root[data-seasonal="<id>"][data-theme="…"]`; alpha trang trí thấp hơn trên light `0.04–0.08`, cao hơn trên dark `0.08–0.14` để cùng độ nhiễu thị giác):

| Theme | Không khí & bố cục | Typographic accent | Decoration (CSS/SVG tĩnh) | Motion (composite-only) |
|---|---|---|---|---|
| **Noel — "Sổ mùa đông"** (`noel`) | Hai vệt radial băng giá trên trái + ánh nến ấm dưới phải; đường kẻ "snowline" đứt nét với diamond tick; góc 180px họa tiết ruy băng 45° | `h1` gạch chân bằng SVG sao 4 cánh nhỏ; số chương có notch góc mảnh; badge viền kép kiểu sáp | Nhánh thông SVG ở hai góc dưới + ≤4 bông tuyết SVG | Vào: ruy băng trượt + 2 sao nhấp (460ms); sau: ≤4 tuyết trôi `translate3d(0,20px,0)`, opacity `0.25→0.05`, 12–18s |
| **Valentine — "Sổ tâm thư"** (`valentine`) | Vệt hồng chéo từ phải trên như nếp gấp phong bì; 6% dấu bưu điện chéo; răng tem bưu chính dọc lề phải | `h1` gạch chân nét vẽ tay SVG; `CH.xx` nằm trong vòng tròn đứt nét kiểu dấu bưu điện; **chỉ** `h1` dùng `--ds-display-accent` italic 650 | Đường tim liên tục bezier góc dưới trái + ≤2 tim viền mỏng + nếp chữ V phong bì | Vào: nếp phong bì lắng `-3deg` (340ms); sau: ≤2 tim thở `scale(1→1.04)` + opacity, 8s |
| **Tết — "Niên giám mới"** (`tet-nguyen-dan`) | Vệt sơn son đỏ trên trái + ánh vàng đồng dưới phải; ô vuông xoắn ốc cửa sổ SVG 5% alpha; vệt bụi vàng tĩnh | `h1` gạch kép vàng đồng (2px + 1px gradient); số chương nằm trong ô vuông son viền vàng; giữ nguyên Inter/JetBrains Mono để dấu tiếng Việt không vỡ | Cành mai/đào SVG góc phải trên + ≤3 đèn lồng có tua + chấm vàng tĩnh | Vào: gạch chương kéo trái→phải + đèn lồng mờ dần (460ms); sau: ≤3 đèn lồng `translateY(0→3px)` + opacity, 9–14s; **không** pháo hoa nháy |

Tất cả decoration nằm trong **một wrapper cố định duy nhất** `position:fixed; inset:0; z-index:-1; pointer-events:none; contain:strict; aria-hidden="true"`, không ghi vào `document.body.style.background` (giữ nguyên preset của `BackgroundRenderer`). Tự ẩn dưới `[data-seasonal-suppress]`, `[data-world-fullscreen]`, `:fullscreen`, `.world-fullscreen`, và khi `prefers-reduced-motion: reduce` hoặc `data-led="off"`.

### 2.6 Bảo vệ surface nhạy cảm, hiệu năng & Accessibility

- **Opaque shield** trên `.problem-md`, `.code-workspace`, `pre`, `.ds-mono`, `.monaco-editor`: `background: var(--ds-surface); background-image: none; text-shadow: none;` và `font-style: normal` cho code/`<pre>` (chặn italic Valentine lọt vào Monaco). Không tạo pseudo-element seasonal bên trong các selector này; decoration `z-index:-1` đứng sau mọi lá sổ/pagepanel đục.
- Chỉ animate `transform` và `opacity`; **không** `filter`, `box-shadow`, `background-position`; `will-change` chỉ trên node thực chuyển động; ≤1 wrapper + ≤5 node con, ≤4 animation đồng thời, ≤6 KB CSS + ≤8 KB inline SVG; không canvas, không three.js, không ảnh ngoài, không font mới, không audio tự động. Khi `data-led="on"` (đã có `a2-rgb-led` dùng `background-position`) giảm tối đa còn ≤2 node chuyển động.
- Auto-switch: `setTimeout` tới ranh giới `startAt`/`endAt` kế tiếp (tối đa 60s, re-arm trên `visibilitychange`/`focus`) + `setInterval` 60s dự phòng → đổi `data-seasonal` **tại chỗ**, không `router.refresh()`, không loss Monaco buffer/scroll/dropdown.
- `@media (prefers-reduced-motion: reduce)`: mọi seasonal animation `none`, họa tiết đứng yên ở opacity ≤0.06; tuân thủ `globals.css:1529-1538`.
- Contrast: text UI luôn dùng `--ds-text` / `--ds-text-strong` (≥4.5:1 trên cả dark/light/lgbt); `--season-accent` **chỉ** cho badge/viền/họa tiết, không đổi `--ds-accent` (focus/primary/nav) và không đổi `--ds-success/warning/danger`; control ≥44×44px; `:focus-visible` `2px solid var(--ds-accent)`; `radiogroup` với `aria-checked`, badge `aria-expanded`/`aria-controls`, thông báo `role="status" aria-live="polite"` một lần.

### 2.7 UX & Persistence (Chi tiết luồng ở Phase 2)

- **Tự động**: `data-seasonal` đổi trong effect; `<SeasonalBadge/>` kiểu `.ds-stamp` (≥44×44px) trong `.ds-header-tools` cạnh `ThemeToggle`, hiện `MÙA LỄ · NOEL` + `aria-label` mô tả và `aria-haspopup`; khi `off` hiện `MẶC ĐỊNH` trung tính, khi không có lễ thì ẩn.
- **Tắt / Xem trước**: `SettingsDropdown` → nhóm thứ 4 "Trải nghiệm mùa lễ" (sau Hình nền / Âm thanh / LED RGB), `radiogroup` `Tự động | Tắt hiệu ứng mùa lễ | Xem trước`, danh sách theme 44px/dòng + thanh cố định `Đang xem trước: Noel · [Về tự động]` (`Chỉ áp dụng trên thiết bị này`). Lưu `a2oj:seasonal = { mode: "auto"|"off"|"preview", previewThemeId? }`; `off` thắng mọi auto-switch tương lai.
- **Trạng thái**: Empty (badge ẩn, panel `.ds-empty` + danh sách xem trước) · Loading (`a2-skeleton` chỉ trong panel, không chặn trang, giữ season cũ) · Error (fallback token mặc định + `.ds-notice` `Không tải được lịch mùa lễ… [Thử lại]`, không toast spam) · Success (crossfade opacity ≤240ms, không đổi focus/scroll).
- **Xem trước**: chọn bất kỳ theme catalog nào (kể cả ngoài lịch) để đánh giá; không đổi lịch, nhấn "Về tự động" để khôi phục.
- **Admin**: `/admin/seasonal` (ADMIN only) tạo/sửa/bật/tắt `SeasonalEvent` (`DATE_RANGE` + `themeId` từ catalog + priority); không cho nhập CSS/JS tùy ý.
- **Fallback**: lỗi parse localStorage / themeId lạ / API lỗi → về `auto` + giao diện mặc định, không crash shell.

## 3. Tiêu chí nghiệm thu Module A

1. Kích hoạt đúng vào 24/12, 14/02, và ngày Tết từ bảng công bố (múi giờ `Asia/Ho_Chi_Minh`).
2. Tắt đúng sau khoảng; năm ngoài bảng Tết → không đoán, fallback mặc định.
3. Trùng lễ chọn đúng priority → window dài hơn → id.
4. Toggle tắt / xem trước / auto hoạt động không reload, không mất trạng thái form/editor.
5. Dark/light/lgbt + reduced-motion + `data-led="off"` tương thích.
6. Không ảnh hưởng submit bài, Monaco, `.problem-md`, 3D world; không console error; responsive 360–1920px.
