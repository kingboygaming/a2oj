# A2OJ Data Model — Bổ sung cho Seasonal Engine & Lesson Generator

Ngày: 2026-12-24 · Nguyên tắc: **additive-only**, không sửa/xóa bảng hoặc cột cũ, không dùng `Json` (SQLite connector hiện tại không hỗ trợ; toàn bộ schema phải giữ identical giữa `prisma/schema.prisma` và `prisma/schema.postgresql.prisma` do `scripts/prepare-postgres-schema.mjs` chỉ thay datasource).

## 1. Mô hình mới

### 1.1 `SeasonalEvent` (Module A — cấu hình admin, không bắt buộc cho core)

```prisma
model SeasonalEvent {
  id          String   @id @default(cuid())
  eventId     String   @unique          // slug ổn định; trùng built-in => override
  name        String
  timezone    String   @default("Asia/Ho_Chi_Minh")
  ruleType    String   @default("DATE_RANGE") // FIXED_SOLAR | LUNAR_TET | DATE_RANGE
  startMonth  Int?
  startDay    Int?
  endMonth    Int?
  endDay      Int?
  startAt     DateTime?
  endAt       DateTime?
  themeId     String                    // allowlist trong theme-catalog.ts
  priority    Int      @default(0)
  enabled     Boolean  @default(true)
  createdById String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

- Built-in events (`noel`, `valentine`, `tet-nguyen-dan`) nằm trong `src/lib/seasonal/registry.ts` dạng dữ liệu; DB chỉ lưu **override/tắt/sự kiện mới**. Không seed hàng loạt, không xóa dữ liệu cũ.
- Rollback: `DROP TABLE "SeasonalEvent";` (không có FK tới bảng hiện có).

### 1.2 `LessonDraft` (Module B)

```prisma
model LessonDraft {
  id                String    @id @default(cuid())
  authorId          String
  author            User      @relation("LessonDrafts", fields: [authorId], references: [id], onDelete: Cascade)
  topic             String
  title             String    @default("")
  language          Language  @default(CPP)
  difficulty        Difficulty?
  mode              String    @default("QUICK")      // QUICK | GUIDED
  generationMethod  String    @default("TEMPLATE")   // TEMPLATE | LLM
  provider          String?
  status            String    @default("DRAFT")      // DRAFT | PUBLISHED
  validationStatus  String    @default("UNVERIFIED") // UNVERIFIED | FAILED | SAMPLE_VERIFIED | VERIFIED
  content           String                           // JSON string: LessonContent (KHÔNG chứa hidden tests)
  validationReport  String?                          // JSON string: ValidationReport
  problemId         String?   @unique
  problem           Problem?  @relation(fields: [problemId], references: [id], onDelete: SetNull)
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt

  @@index([authorId, createdAt])
}
```

### 1.3 `LessonHiddenTest` (tách biệt vật lý để chống lộ hidden tests)

```prisma
model LessonHiddenTest {
  id         String     @id @default(cuid())
  draftId    String
  draft      LessonDraft @relation(fields: [draftId], references: [id], onDelete: Cascade)
  input      String
  output     String
  kind       String     @default("random") // edge | random | stress
  points     Int        @default(100)
  order      Int        @default(0)

  @@index([draftId, order])
}
```

- `LessonDraft.content` **không chứa** hidden input/output; chỉ bảng `LessonHiddenTest` (server-only) lưu. Mọi API trả `hiddenTestCount`, và chỉ trả input/output thật cho `owner || TEACHER || ADMIN`.
- Khi publish: tạo `Problem` + `TestCase` (`isSample: true` cho sample, `false` cho hidden) trong `$transaction`; `LessonDraft.problemId` liên kết → tận dụng cơ chế ẩn hidden có sẵn của `/api/problems/[id]`.

## 2. Thay đổi tối thiểu trên model hiện có (chỉ thêm relation, không đổi cột)

- `User`: thêm `lessonDrafts LessonDraft[] @relation("LessonDrafts")`
- `Problem`: thêm `lessonDraft LessonDraft?`

Không thêm cột vào `User` cho seasonal preference (client-side localStorage theo kiến trúc hiện hữu).

## 3. Migration & Rollback

| Hạng mục | Giá trị |
|---|---|
| Migration PostgreSQL | `prisma/migrations/2026-12-24T0000_seasonal_lesson_generator/migration.sql` (CREATE TABLE + CREATE INDEX + ADD CONSTRAINT, additive-only, theo mẫu `2026-11-26T0000_civilization_foundation`) |
| SQLite dev | `npx prisma db push --schema prisma/schema.prisma` (không xóa dữ liệu; nếu CLI báo cần reset thì **dừng** và báo cáo, không `--accept-data-loss`) |
| Postgres schema sync | `npm run db:generate:postgres` → kiểm tra diff chỉ còn datasource block |
| Generate client | `npm run db:generate` |
| Rollback | `DROP TABLE "LessonHiddenTest"; DROP TABLE "LessonDraft"; DROP TABLE "SeasonalEvent";` + bỏ 2 dòng relation trong schema; **không đụng** `Problem`/`TestCase`/`User` dữ liệu cũ |

## 4. Bảng trạng thái & Ràng buộc

| Trường | Giá trị hợp lệ | Mặc định |
|---|---|---|
| `LessonDraft.status` | `DRAFT`, `PUBLISHED` | `DRAFT` |
| `LessonDraft.validationStatus` | `UNVERIFIED`, `FAILED`, `SAMPLE_VERIFIED`, `VERIFIED` | `UNVERIFIED` |
| `LessonDraft.generationMethod` | `TEMPLATE`, `LLM` | `TEMPLATE` |
| `LessonDraft.mode` | `QUICK`, `GUIDED` | `QUICK` |
| `SeasonalEvent.ruleType` | `FIXED_SOLAR`, `LUNAR_TET`, `DATE_RANGE` | `DATE_RANGE` |

Mọi giá trị enum dạng string được validate bằng Zod tại API; Prisma SQLite/Postgres không dùng Prisma enum mới để tránh lệch migration giữa 2 provider.
