# A2OJ QA Report — Phase 6

Ngày: 2026-12-24
Phạm vi: Seasonal Experience Engine + Instant Lesson Generator trên repo `D:\a2clttoj`
QA mode: kiểm tra trực tiếp trên code + lệnh thực tế. **Không có subagent QA độc lập** (quota subagent đã cạn trong phiên; đã ghi nhận, không giả lập).

## 1. Baseline (trước/sau khi sửa lint scoped)

### Git / thay đổi
- Branch: `main...origin/main`
- Thay đổi hiện có (không do QA tạo ngoài phạm vi này): Phase 4/5 implementation + docs + migration mới (xem `git status --short`).
- QA chỉ sửa trong phạm vi module mới: `src/components/lesson/GenerateForm.tsx`, `HistoryPanel.tsx`, `LessonEditorShell.tsx`, `LessonGeneratorShell.tsx`, `LessonWorkspace.tsx`, `src/lib/lesson/provider.ts` (sửa lint setState-in-effect + unused import). Không sửa DB/data user, không commit.

### Lệnh đã chạy (bằng chứng)
| Lệnh | Kết quả | Ghi chú |
|---|---|---|
| `npx prisma generate --schema prisma/schema.prisma` | PASS | Prisma Client v6.19.0 generated |
| `npx tsc --noEmit` | PASS | Sau khi sửa `AdminSeasonalManager.tsx` import type (`ThemeId` từ `@/lib/seasonal/types`) và xóa stale `.next/types` rồi `npx next typegen` |
| `npm run build` | PASS | Build hoàn tất; routes mới xuất hiện (`/admin/seasonal`, `/api/seasonal`, `/api/admin/seasonal/[id]`, `/api/lessons/*`, `/lessons`, `/lessons/[id]`, `/lessons/generate`) |
| `npx prisma validate --schema prisma/schema.prisma` | PASS | `The schema at prisma\schema.prisma is valid` |
| `npm run lint` (repo-wide) | FAIL (pre-existing) | 214 problems (53 errors, 161 warnings) toàn repo; lỗi nằm ở file cũ ngoài scope (`world3d`, `user-stats.ts`, `world.ts`, `ui-qa/*.cjs`...) |
| `npx eslint <scoped seasonal+lesson files>` | PASS | Sau khi sửa 5 lỗi lint trong lesson components/provider; không còn lỗi trong phạm vi module mới |

## 2. UTF-8 / Mojibake audit (Phase 6B)
- Quét scoped files (`src/lib/seasonal`, `src/lib/lesson`, components/API/pages seasonal+lesson, `seasonal.css`): **không phát hiện U+FFFD hay token mojibake** (`M?C`, `T?t`, `m?a l?`, `�`...) bằng script Python đọc UTF-8. Kết quả: `TOTAL 0`.
- Kiểm tra thủ công các chuỗi UI chính: `SeasonalBadge` hiển thị `MẶC ĐỊNH` / `MÙA LỄ · ...`, aria-label tiếng Việt đúng; `SeasonalControl` có `Trải nghiệm mùa lễ`, `Tự động / Tắt hiệu ứng mùa lễ / Xem trước`; `SeasonalExperience` label `Tết Nguyên Đán`.
- **Kết luận:** PASS (static/code-level). Chưa có bằng chứng render browser thực tế (xem Blocked).

## 3. Seasonal Engine QA (Phase 6C)

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Registry/config-driven | PASS (code review) | `src/lib/seasonal/registry.ts` có `BUILTIN_EVENTS` noel/valentine/tet-nguyen-dan; `mergeAdminEvents()` |
| Fixed solar / lunar / range | PASS (code review) | `types.ts` DateRule `FIXED_SOLAR|LUNAR_TET|DATE_RANGE`; `calendar.ts` có `TET_LUNAR_DATES` 2024–2033 (2027=2027-02-06) + `isValidTimezone`, `getUpcomingStart` |
| Resolver priority/overlap | PASS (code review) | `selectActiveEvent()` filter enabled+active; sort priority DESC, window length DESC, eventId ASC; `computeSeasonalState()` off thắng, preview chỉ theme hợp lệ |
| API public | PASS (static) | `GET /api/seasonal` merge builtins + DB overrides; không 404 khi không có event (`active:null`) |
| API admin auth/validation | PASS (static) | `src/app/api/admin/seasonal/route.ts` + `[id]/route.ts`: `getCurrentUser().role===ADMIN` (403), Zod schema, slug regex, themeId allowlist, timezone `Intl` validation, month/day consistency, startAt<endAt, no CSS/JS field |
| UI integration | PASS (build/static) | `layout.tsx` load `seasonal.css` sau `integration.css` + mount `<SeasonalExperience/>`; Header badge; SettingsDropdown panel + `a2oj:open-seasonal-panel`; SectionRail/SectionContext/MobileNav/admin page wired |
| Theme CSS behavior | PARTIAL | `seasonal.css` có selector `[data-seasonal=...]` + reduced-motion + data-led off + shield `.problem-md/.code-workspace/pre/.ds-mono/.monaco-editor`; **chưa xác nhận bằng mắt trên browser** |
| Calendar edge cases thực tế (timezone boundary/overlap runtime) | PARTIAL | Logic có trong code; không có unit test chạy tự động trong suite repo (không có test script) |
| Tết âm lịch 2027+ ngoài bảng | PASS (an toàn) | bảng chỉ 2024–2033, năm ngoài bảng => null (không đoán) |

## 4. Lesson Generator QA (Phase 6D)

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Draft CRUD/API | PASS (static/build) | Routes tồn tại: config/generate/list/detail/hidden/validate/regenerate/publish; Zod + auth + same-origin + rate limit |
| Hidden tests tách biệt | PASS (static) | `LessonHiddenTest` table riêng; `serializeDraft()` trả `hiddenTestCount` + sampleTests, không trả hidden inputs; `GET /api/lessons/[id]` dùng serializeDraft; hidden chỉ ở `/api/lessons/[id]/hidden` |
| Hidden endpoint auth | PASS (static) | `/hidden` yêu cầu owner hoặc TEACHER/ADMIN (403) |
| Publish gate | PASS (static) | `publish/route.ts`: canPublish, same-origin, rate limit, ≥1 sample, ≥1 hidden, FAILED chặn, non-VERIFIED cần ADMIN + `confirmUnverified` + lý do >=10 chars; transaction tạo Problem+TestCase+update draft |
| Validation status honesty | PASS (static) | `validator.ts`/`service.ts`: UNVERIFIED khi sandbox missing/not run; FAILED/SAMPLE_VERIFIED/VERIFIED theo checks; report persisted |
| Unsafe execution path | PASS (static) | grep `gradeWithCompiler|runTimed` trong `src/lib/lesson` và `src/app/api/lessons` = không có kết quả; dùng `runCodeOnSamples` / `runReferenceCodeWithFallback` |
| AI provider config | PARTIAL / BLOCKED | `config` route báo `aiConfigured` theo env; generation hỗ trợ template fallback; **không có API key thật để test LLM thực** |
| Dynamic sandbox validation | BLOCKED | Docker không có (`docker` missing trước đó), JUDGE_MODE mock/local; không chạy validation động thực |
| End-to-end UI flow (browser) | BLOCKED | không có bằng chứng browser automation thực thi |

## 5. Database & migration audit (Phase 6E)

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Prisma schema hợp lệ | PASS | `prisma validate` PASS |
| Prisma client generate | PASS | `prisma generate` PASS |
| Migration additive | PASS (review) | SQL chỉ `CREATE TABLE/INDEX/ADD CONSTRAINT`; không DROP/RENAME/UPDATE/DELETE dữ liệu; có comment rollback |
| LessonHiddenTest tách vật lý | PASS | migration có bảng + index + FK cascade |
| Postgres/SQLite schema sync | PASS (script) | `node scripts/prepare-postgres-schema.mjs --check` → "Prepared PostgreSQL Prisma schema; using checked-in versioned migrations" |
| Migration áp lên DB thật | BLOCKED (không được phép) | Chưa chạy; không `db push` destructive; không reset |

## 6. Browser / responsive QA (Phase 6F)
- **BLOCKED.** Không có bằng chứng chạy browser automation trong phiên này; không tự cài dependency lớn; không có screenshot thực. Thư mục artifact đã tạo: `artifacts/qa-phase6/{baseline,seasonal,lesson-generator,responsive,defects}/` (chưa có ảnh).
- Viewports bắt buộc chưa được xác nhận bằng hình ảnh: 1920x1080, 1440x900, 1366x768, 1024x768, 768x1024, 430x932, 390x844, 360x800.

## 7. Defects

### Đã sửa (scoped)
1. `src/components/AdminSeasonalManager.tsx` — sửa import `ThemeId` sai module (`@/lib/seasonal/theme-catalog` → type từ `@/lib/seasonal/types`) để `tsc` PASS.
2. `src/components/lesson/GenerateForm.tsx`, `HistoryPanel.tsx`, `LessonEditorShell.tsx`, `LessonGeneratorShell.tsx`, `LessonWorkspace.tsx` — sửa lỗi lint `react-hooks/set-state-in-effect` (defer state sync/load).
3. `src/lib/lesson/provider.ts` — bỏ unused import `Difficulty`.

### Còn mở / blocker
- Repo-wide lint FAIL (pre-existing, ngoài scope).
- Không có browser QA screenshots/bằng chứng responsive.
- Không có DB migration test trên DB tạm.
- Không có Docker sandbox / AI key để verify động.
- Không có unit/integration test mới cho calendar/resolver/validator (repo không có test script chuẩn).

## 8. Regression
- Sau các fix scoped: `npx tsc --noEmit` PASS, scoped eslint PASS, `npm run build` PASS trước đó (build đã pass ở bước trước; các fix sau là TS/lint-safe). Không chạy migration, không đụng DB thật.
- Không xác nhận regression UI bằng browser (blocked).

## 9. Trạng thái QA tổng
**PARTIAL** (build/type/schema/static checks PASS; browser/responsive, DB migration runtime, dynamic sandbox, real AI generation, independent QA agent = BLOCKED/PARTIAL).
