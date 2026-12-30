# DNA ZOO — Technical Architecture (Pre-production)

> **Trạng thái:** **PROPOSED — CHƯA ĐƯỢC OWNER PHÊ DUYỆT (OD-07).**
> **Ràng buộc bắt buộc:** D7-A (module độc lập, integration-ready nhưng không tích hợp A2OJ), D10-A' (local save, scope nhỏ), D2-A2 (2D layered, web performance/low-end), D6-A (không timer/energy server-side).
> **Mục tiêu:** Kiến trúc đủ rõ để bắt đầu M1 mà không tạo nợ kỹ thuật, không chạm A2OJ, và không phải viết lại khi thêm nội dung.

## 1. Nguyên tắc kiến trúc

1. **Độc lập vật lý:** game là app/package riêng, không import từ A2OJ, không dùng auth/DB/judge của A2OJ.
2. **Local-first:** toàn bộ gameplay chạy client; save trong `localStorage`; không network bắt buộc.
3. **Domain tách khỏi UI:** luật fusion/economy/goals/Titan là pure TypeScript, test được không cần render.
4. **Data-driven:** DNA, form, recipe, goal, reward, Titan step nằm trong data files có schema + validation; không hard-code trong component.
5. **Deterministic:** cùng input + cùng state → cùng output; MVP không random trong core.
6. **Nhỏ và rẻ:** không state library nặng, không backend, không 3D engine, không asset streaming phức tạp.
7. **Integration-ready, không integrated:** mọi điểm chạm nền tảng tương lai nằm sau interface `PlatformPort` với implementation `LocalPlatform` duy nhất.

## 2. Vị trí và cách ly (OD-07)

### 2.1. Đề xuất chính

```text
D:\a2clttoj\                 <- repo A2OJ hiện tại (KHÔNG sửa)
└── dna-zoo/                 <- app độc lập (đề xuất)
    ├── package.json         <- dependency riêng
    ├── index.html
    ├── src/
    │   ├── app/             <- screens, routing nội bộ
    │   ├── domain/          <- pure logic
    │   ├── content/         <- data + schema
    │   ├── state/           <- store + persistence
    │   ├── ui/              <- components, tokens
    │   └── platform/        <- PlatformPort + LocalPlatform
    ├── public/assets/
    └── tests/
```

- **Không** thêm route vào `src/app` của A2OJ trong MVP.
- **Không** dùng `next` của A2OJ; build tool độc lập.
- **Không** import chéo; chỉ có thể copy nội dung đã được duyệt nếu cần.
- Repo A2OJ chỉ thay đổi nếu Owner quyết định tích hợp sau này (quyết định riêng).

### 2.2. Phương án thay thế (nếu Owner muốn ở trong A2OJ repo)

| Phương án | Ưu | Nhược | Rủi ro D7-A |
|---|---|---|---|
| **A. App riêng `dna-zoo/` (đề xuất)** | Cách ly sạch; không ảnh hưởng A2OJ; build/test độc lập | Cần setup riêng | Thấp |
| B. Route cô lập trong A2OJ (`src/app/dna-zoo`) | Dùng chung toolchain Next.js | Chạm repo A2OJ; build/deploy chung; dễ import chéo | Trung bình–cao |
| C. Package trong monorepo, app riêng | Chia sẻ config | Cần cấu hình monorepo; phức tạp hơn MVP cần | Thấp–trung bình |

**Khuyến nghị:** A cho MVP. Nếu Owner chọn B/C, phải ghi rõ “không sửa module A2OJ khác” và thêm kiểm tra import boundary trong CI.

## 3. Stack đề xuất

| Lớp | Đề xuất | Lý do | Thay thế |
|---|---|---|---|
| Language | TypeScript (strict) | An toàn dữ liệu/schema | — |
| Build | Vite | Nhanh, nhẹ, không cần server | Next.js static export nếu Owner muốn |
| UI | React 19 + CSS Modules / vanilla CSS tokens | Quen thuộc, nhẹ, dễ accessible | Preact nếu cần cực nhẹ |
| State | Zustand (hoặc store tự viết ~100 dòng) | Nhỏ, không boilerplate | Redux Toolkit (nặng hơn) |
| Rendering zoo | DOM + CSS layered + sprite `<img>`; parallax bằng `transform` | Đủ D2-A2, rẻ, dễ responsive/reduced-motion | Canvas/PixiJS nếu cần VFX phức tạp (chưa cần) |
| Persistence | `localStorage` + versioned JSON | D10-A' local save | IndexedDB nếu save lớn (không cần) |
| Test | Vitest + Testing Library + Playwright (smoke) | Unit domain + e2e nhẹ | — |
| Lint/format | ESLint + Prettier | Nhất quán | — |
| Analytics | **Không có** | D7-A/D8-A, privacy | Quyết định riêng sau |

**Không dùng trong MVP:** backend, database, auth provider, WebSocket, service worker phức tạp, Three.js/R3F, physics engine, i18n framework nặng (copy tiếng Việt trực tiếp trước).

> **Lưu ý:** Sự tồn tại của `three`/`@react-three/*` trong A2OJ **không** phải lý do dùng 3D (D2-A2).

## 4. Phân lớp

```text
┌──────────────────────────────────────────────┐
│ UI (screens, components, tokens, a11y)        │
├──────────────────────────────────────────────┤
│ Application (use-cases: fuse, claim, place…) │
├──────────────────────────────────────────────┤
│ Domain (rules)                               │
│  fusion resolver · economy · goals · titan   │
│  validation · invariants                     │
├──────────────────────────────────────────────┤
│ Content (data + schema + loader)             │
├──────────────────────────────────────────────┤
│ State (store + selectors + persistence)      │
├──────────────────────────────────────────────┤
│ Platform (PlatformPort → LocalPlatform)      │
└──────────────────────────────────────────────┘
```

**Quy tắc phụ thuộc:** UI → Application → Domain/Content; Domain **không** import UI/React/state. Content **không** import state. Platform là leaf.

## 5. Domain model (tóm tắt)

```ts
// content
type Element = 'fire'|'water'|'earth'|'air'|'nature'|'crystal';
type Body = 'beast'|'avian'|'aquatic'|'reptile'|'plant'|'insectoid';
type Signature = 'swift'|'predator'|'armored'|'keenSight'|'regenerative'|'luminescent';

interface Dna { id: string; name: string; element: Element; body: Body; signature: Signature; unlock: {type:'starter'} | {type:'rp'; cost:number} }
interface Form { id: string; name: string; class: 'standard'|'variant'|'rare'|'titan'; elements: Element[]; body: Body; traits: Signature[]; duplicateCurrency: 'rp'|'coins' }
interface Recipe { id: string; inputs: [string,string]; output: string; requiresGoal?: string }
interface Goal { id: string; type: 'research'|'exhibit'; target: GoalTarget; reward: Reward; hintForm?: string }
interface TitanStep { id: 'T1'|'T2'|'T3'; condition: TitanCondition; revealLevel: 'silhouette'|'fragment'|'milestone' }
```

```ts
// state
interface GameState {
  version: number;
  createdAt: string;
  dna: { owned: string[] };
  forms: Record<string, { discovered: boolean; mastery: number; duplicateCount: number }>;
  zoo: { display: (string|null)[]; storage: string[] };
  goals: Record<string, { progress: number; completed: boolean; claimed: boolean }>;
  titan: { steps: Record<string, boolean>; milestoneReached: boolean };
  wallet: { coins: number; rp: number };
  onboarding: { completed: boolean };
  settings: { sound: boolean; reducedMotion: boolean };
}
```

**Quy ước:** `forms` chứa cả 18 entry kể cả chưa discovered (`discovered:false`), để Codex render ổn định và hint không phụ thuộc UI.

## 6. Fusion resolver (chi tiết kỹ thuật)

```ts
resolveFusion(state, dnaA, dnaB): FusionResult
```

Các bước:

1. Validate: 2 DNA khác nhau (self-fusion bị chặn — OD-02), đều sở hữu.
2. Tìm recipe exact (unordered pair) khớp và không bị goal-gate → trả form.
3. Nếu không: fallback scoring trên **candidate pool cố định**:
   - Pool = `F01–F15`. `F16`/`F17` **không** nằm trong pool (OD-02; chỉ đến từ exact recipe + goal gate).
   - `+2` mỗi element chung (so sánh element của 2 DNA với `form.elements`);
   - `+2` body trùng;
   - `+1` mỗi signature chung;
   - tie-break theo **ordinal `F01 → F17`**, độc lập thứ tự phần tử trong pool.
4. Phân loại: `new` | `duplicate` | `goalGatedBlocked` (chỉ internal).
5. Trả `{ formId, kind, score, candidates }` để UI hiện tendency/confidence.

**Bất biến (test bắt buộc):**

- 45 cặp DNA đều trả form thuộc F01–F17.
- Không random; gọi 2 lần cùng input ra cùng output.
- Recipe goal-gated không trả form khi goal chưa complete.
- **F16/F17 không bao giờ xuất hiện trong fallback** (OD-02, K-1 đã đóng).
- Kết quả không phụ thuộc thứ tự `dnaA`/`dnaB`.
- **Tie-break không phụ thuộc thứ tự/thành phần candidate pool** (ordinal F01→F17).
- Golden snapshot 45 cặp: chỉ `D01+D08` đổi kết quả so với trước OD-02.

## 7. Economy module (APPROVED — OD-03)

```ts
awardDiscovery(state, form): Transaction
awardDuplicate(state, form): Transaction
applyDiminishing(base: number, duplicateCount: number): number
canAfford(state, sink): boolean
purchaseSink(state, sinkId): Result
```

**Bất biến:**

- Không có transaction làm âm wallet.
- Discovery reward không bị diminishing.
- Duplicate luôn ≥ 1 currency + Mastery +1 (nếu Mastery < 5).
- Không có currency/path nào ngoài Coins/RP.
- `duplicateCurrency` cố định **theo form** (9 Coins / 8 RP), không theo cặp.
- Discovery > duplicate tại mọi multiplier; tổng **5 duplicate đầu** (toàn bộ dải multiplier) < discovery (18 Coins / 13 RP < 20). Từ duplicate #6: 1 đơn vị/lần, không cộng Mastery; duplicate farming vẫn không hiệu quả hơn discovery.

**Diminishing + rounding (APPROVED — OD-03):**

- Multiplier `1.0 → 0.6 → 0.4 → 0.25 → 0.15` theo `duplicateCount` của form, sau đó giữ `0.15`.
- **`floor` sau khi nhân multiplier, tối thiểu 1.** Không dùng `ceil` (phá bất biến discovery > duplicate).
- `applyDiminishing` phải là pure function, test được với bảng expected.

**K-3 (APPROVED — OD-03):** MVP là **generous-by-design**; RP là nhịp mở khoá sớm, không phải hard gate; **không** thêm sink chỉ để tiêu hết tài nguyên. Không có module scarcity/passive income.

**Idempotency:** mỗi reward gắn `rewardId` (ví dụ `discovery:F04`, `goal:C1`); nếu đã nhận thì không cộng lần 2 (chống double-click/reload).

## 8. Goals module (APPROVED — OD-04)

- `evaluateGoals(state)` chạy sau fusion + place/store.
- Goal chỉ **completed** khi target đạt; **claimed** khi người chơi bấm.
- Đúng **3 goals**: C1, C2, C3 (2 Research + 1 Exhibit); unlock C1 từ đầu, C2 sau discovery đầu, C3 sau 3 discoveries.
- Reward ID `goal:C1`, `goal:C2`, `goal:C3`; claim idempotent; reward một lần (reload/double-click không cộng trùng).
- Reward: 30 RP / 40 Coins / 60 Coins; C3 không cấp Titan step/currency.
- Không dùng thời gian thực; không cron; không expiry.

## 9. Titan module

- `evaluateTitan(state)` trả các step đạt được.
- T1/T2/T3 một chiều (không regress) trừ khi reset save.
- T3 set `milestoneReached:true`, mở Codex F18 + plaque.
- Không reset khi người chơi thay đổi display sau đó (điều kiện chỉ xét tại thời điểm đạt).

## 10. Persistence (OD-07)

### 10.1. Format

```json
{ "schemaVersion": 1, "savedAt": "...", "state": { ... } }
```

Keys:

- `dna-zoo:save:v1` — save chính.
- `dna-zoo:save:backup` — bản trước.
- `dna-zoo:meta` — settings nhẹ (có thể gộp).

### 10.2. Quy trình ghi

1. Validate state bằng schema (zod hoặc validator tự viết).
2. Ghi atomically: copy save hiện tại → backup; ghi save mới.
3. Chỉ ghi sau action hoàn tất (fusion đã commit, reward đã áp).
4. Debounce tối đa ~250 ms cho action liên tiếp; flush khi ẩn tab.

### 10.3. Quy trình đọc

1. Đọc save chính; parse + validate.
2. Nếu lỗi → thử backup; nếu vẫn lỗi → khởi tạo save mới **sau khi** hiện thông báo, không xóa âm thầm.
3. Migration theo `schemaVersion`; mỗi bước migrate là pure function + test.
4. Không lưu PII; không lưu dữ liệu A2OJ.

### 10.4. Reset

- Settings → Reset: confirm 2 bước, xóa cả save + backup.

## 11. PlatformPort (integration-ready)

```ts
interface PlatformPort {
  getIdentity(): Promise<{ kind: 'local'; playerId: string } | null>;
  save(state: GameState): Promise<void>;
  load(): Promise<GameState | null>;
  now(): number;
}
```

- MVP chỉ có `LocalPlatform` (localStorage, `now = Date.now`).
- **Không** implement A2OJ provider trong MVP.
- Tương lai (nếu Owner duyệt riêng): thêm `A2ojPlatform` mà **không** đổi Domain.
- Không có network call, không cookie A2OJ, không đọc session A2OJ.

## 12. UI architecture

### 12.1. Screens

| Screen | Route nội bộ | Thành phần |
|---|---|---|
| Lab | `lab` | DNA inventory, 2 fusion slots, preview, Fuse, goal strip |
| Zoo | `zoo` | layered scene, display slots, storage drawer, Titan plaque, goals |
| Codex | `codex` | grid 18, filter, detail card |
| Settings | modal | sound, reduced motion, reset, version |
| Result | overlay | Specimen Card, reward, Place/Store/Fuse again |
| Onboarding | overlay | 4–5 bước |

Không cần router thư viện; state `screen` là đủ. Deep-link không bắt buộc.

### 12.2. Rendering 2D layered (D2-A2)

- Zoo scene = 3–4 lớp `<img>`/`<div>` với `transform: translate3d`.
- Parallax theo pointer/scroll nhẹ; tắt khi `prefers-reduced-motion`.
- Không free camera; không WebGL bắt buộc.
- Sprite atlas theo family; lazy-load screen.
- Fallback: static layered image nếu asset animation thiếu.

### 12.3. Accessibility

- Semantic button/label; focus trap cho overlay; Esc đóng.
- Focus visible; keyboard hoàn thành mọi action.
- `aria-live` cho reward/discovery (polite).
- Không truyền tải chỉ bằng màu.
- Touch target ≥ 44 px.

## 13. Performance budgets (đề xuất — OD-13)

| Metric | Target | Ghi chú |
|---|---|---|
| First load JS (gzip) | ≤ 200 KB | Không tính asset ảnh |
| Initial screen interactive | ≤ 2.5 s trên mid-tier mobile, 4G | Đo local build |
| Frame budget zoo | 60 fps target; ≥ 30 fps low-end | Parallax nhẹ |
| Asset per screen | ≤ 1.5 MB tổng ảnh | WebP/AVIF |
| Memory | ≤ 150 MB | Không leak khi chuyển screen |
| Build size | ≤ 5 MB tổng asset MVP | Có thể điều chỉnh |

**Cách đo:** Lighthouse + `PerformanceObserver` thủ công trong QA; không thêm telemetry.

## 14. Testing strategy

| Lớp | Loại | Ví dụ |
|---|---|---|
| Domain | Unit | resolver 45 cặp, economy invariants, goal eval, titan eval |
| Content | Schema + snapshot | 10 DNA/18 forms/17 recipes hợp lệ, không trùng ID |
| Persistence | Unit | save/load, corrupt fallback, migration |
| Application | Integration | fuse → reward → save → reload giữ nguyên |
| UI | Component | preview, result overlay, goal claim |
| E2E | Playwright smoke | onboarding → fuse → place → claim → reload |

**Coverage mục tiêu:** domain ≥ 90% line; toàn bộ invariant có test.

## 15. Error handling

| Tình huống | Hành vi |
|---|---|
| Save corrupt | Thử backup; nếu fail hiện dialog, không auto-xóa |
| Asset lỗi | Fallback placeholder; không crash screen |
| Action invalid | Disable + tooltip/lý do; không throw ra UI |
| Storage full | Hiện thông báo, giữ state trong memory, cho export/reset |
| Reload giữa fusion | Fusion commit trước khi UI chuyển; reload an toàn |

**Error boundary** ở cấp app; log chỉ console ở dev.

## 16. Bảo mật / privacy

- Không network, không cookie, không PII, không telemetry.
- Không đọc/ghi dữ liệu A2OJ.
- Save là dữ liệu người chơi local; reset rõ ràng.
- Nếu sau này thêm analytics/cloud, cần quyết định Owner riêng (OD-16).

## 17. Rủi ro kỹ thuật

| ID | Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|---|
| TR-1 | Fallback scoring gây kết quả “vô lý” | Fun/readability | Test 45 cặp + playtest; cho phép chỉnh weight trước M2 |
| TR-2 | Save schema thay đổi giữa milestone | Mất tiến trình test | Version + migration từ M1; freeze schema trước M2 |
| TR-3 | Asset 2D layered quá nặng | Low-end | Budget + lazy-load + WebP; fallback static |
| TR-4 | UI mobile chật | Usability | Mobile-first cho Lab; test 360 px |
| TR-5 | Scope drift sang timer/3D/backend | Vi phạm D2/D6/D7 | Checklist review mỗi milestone |
| TR-6 | A2OJ repo bị chạm | Vi phạm D7-A | App riêng + import boundary check |
| TR-7 | Thiếu năng lực art | Delay M2 | Style test sớm; placeholder cho M1 |

## 18. Open decisions (OD-07)

- Chốt app root: `dna-zoo/` độc lập hay route trong A2OJ.
- Chốt build stack: Vite hay Next.js static.
- Chốt state library: Zustand hay store tự viết.
- Chốt save schema v1 + migration policy.
- Chốt performance/device matrix.
- Chốt mức đầu tư test/CI.
