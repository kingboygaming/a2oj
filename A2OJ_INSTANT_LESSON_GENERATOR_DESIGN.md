# A2OJ Instant Lesson Generator — Thiết kế (Phase 1B + 2)

Trạng thái: ** Thiết kế đã đối chiếu repo ** · Ngày: 2026-12-24

## 1. Mục tiêu & Ranh giới trung thực

- Nhập **một câu chủ đề ngắn** → tạo gói bài học có cấu trúc (lý thuyết, mục tiêu, đề bài, I/O, sample, constraints, hidden tests, lời giải, giải thích, độ khó, tags) → xem trước/chỉnh sửa → kiểm chứng → lưu nháp → (staff) xuất bản thành `Problem` + `TestCase` thật.
- **Không giả lập AI**: repo hiện không có LLM/key. Hệ thống hỗ trợ 2 nguồn sinh có nhãn rõ ràng:
  - `LLM` chỉ khi cấu hình `A2OJ_AI_API_KEY` (server-side) và provider trả về output hợp lệ.
  - `TEMPLATE` (deterministic) luôn sẵn sàng, dùng `src/lib/test-generator.ts` + mẫu đề bài theo chủ đề; **ghi rõ `generationMethod: "TEMPLATE"`**, không bao giờ gắn nhãn "AI đã tạo".
- Trạng thái xác thực phản ánh đúng bằng chứng: **không có sandbox → không được hiển thị `Verified`** (`validation_status = "UNVERIFIED"`).

## 2. So sánh hướng tiếp cận (Research)

| Hướng | Ưu điểm | Nhược điểm | Đánh giá cho A2OJ |
|---|---|---|---|
| Template-based | Deterministic, 0 chi phí, off-line, kiểm soát schema 100% | Nội dung hạn chế, không hiểu chủ đề tự do | **Chọn làm fallback + bộ sinh test input** |
| LLM-based | Phủ chủ đề rộng, ngôn ngữ tự nhiên | Chi phí/độ trễ, output không ổn định, test do LLM dễ sai, rủi ro bảo mật | **Chọn làm nguồn chính khi có key**, qua provider abstraction |
| Hybrid (chọn) | LLM soạn nội dung + deterministic sinh/kiểm chứng test + sandbox chạy reference solution | Cần thiết kế validator chặt | **Kiến trúc được chọn** |

**Provider & chi phí**: dùng `fetch` tới endpoint tương thích OpenAI (`A2OJ_AI_BASE_URL`, `A2OJ_AI_MODEL`, `A2OJ_AI_API_KEY`), không thêm dependency SDK, **không tự đăng ký dịch vụ trả phí**, không đưa key vào frontend. Khi thiếu key: `/api/lessons/config` trả `{ aiConfigured: false, sandboxConfigured: false, fallbackAvailable: true }`, UI hiển thị trạng thái "Chưa cấu hình AI — dùng chế độ mẫu (Template)" rõ ràng. Có thể mở rộng sang self-host (Ollama/vLLM) chỉ bằng đổi `A2OJ_AI_BASE_URL`.

## 3. Quy trình sinh & kiểm chứng (11 bước)

```
1. Input (topic, language, difficulty?, mode QUICK|GUIDED, lessonType?)
2. Parse & normalize (zod, độ dài, ngôn ngữ, tùy chọn)
3. Xác định mục tiêu & kiến thức tiên quyết (LLM structured JSON hoặc template topic-map)
4. Sinh nội dung lý thuyết + ví dụ + đề bài + I/O + constraints + reference solution
5. Sinh sample tests (có thể chạy reference trong sandbox để lấy output)
6. Sinh hidden tests: deterministic generateTestInputs (random/edge/mixed) + output từ sandbox
7. Validator tĩnh: schema Zod, dedup test, ràng buộc constraints, độ dài input/output, từ khóa đề bài
8. Validator động (chỉ khi sandbox sẵn sàng): chạy reference solution trên sample + hidden → so sánh
9. Chấm độ khó thực tế: thời gian chạy trên hidden lớn nhất + số test edge qua được
10. Gắn validation_status trung thực + báo cáo chi tiết từng check
11. Lưu nháp → người dùng xem/preview/chỉnh sửa/regenerate từng phần → (staff) publish
```

### 3.1 Schema dữ liệu bài học (mở rộng từ đề xuất, khớp Prisma hiện có)

| Trường | Kiểu / Nguồn | Ghi chú |
|---|---|---|
| `title`, `description` | string | `Problem.title`, mô tả ngắn |
| `learning_objectives` | string[] | mục tiêu học tập |
| `difficulty` | `EASY \| MEDIUM \| HARD \| null` | map thẳng `enum Difficulty`; `null` = để hệ thống đề xuất |
| `topics`, `prerequisites` | string[] | tags & kiến thức tiên quyết |
| `lesson_content` | string (Markdown) | render bằng `Markdown.tsx` (KaTeX) |
| `examples` | `{ title, code, explanation }[]` | ví dụ minh họa |
| `problem_statement` | string (Markdown) | `Problem.statement` |
| `input_format`, `output_format`, `constraints` | string | phần trong statement + lưu riêng để chỉnh sửa |
| `sample_tests` | `{ input, output, explanation? }[]` | lưu cả vào `TestCase(isSample: true)` |
| `hidden_tests` | `{ input, output, kind: "edge"\|"random"\|"stress" }[]` | **chỉ phía server**, lưu bảng `LessonHiddenTest` → `TestCase(isSample: false)` |
| `reference_solution` | `{ language: Language, source: string }` | chỉ owner/staff xem được |
| `solution_explanation` | string (Markdown) | giải thích thuật toán + độ phức tạp |
| `time_limit`, `memory_limit` | number (ms, MB) | map `Problem.timeLimitMs`, `Problem.memoryLimitMb` (lưu khai báo; xem lưu ý bộ nhớ §5) |
| `validation_status` | `UNVERIFIED \| FAILED \| SAMPLE_VERIFIED \| VERIFIED` | của `LessonDraft`, **không** phải dữ liệu do LLM tự khai |

### 3.2 Structured output & fallback an toàn

- LLM buộc trả JSON theo `lessonOutputSchema` (Zod v4), `temperature` thấp, `maxTokens` giới hạn, timeout (AbortController) và 1 lần retry khi sai schema/timeout.
- Nếu provider lỗi/timeout/sai schema → trả lỗi rõ ràng kèm nút "Thử chế độ mẫu" (không âm thầm đổi nguồn).
- Template fallback tạo nội dung **có thật, hữu ích** cho chủ đề đã nhận diện (ví dụ: tổng hai số, tìm max, đảo chuỗi, đếm tần suất, tổng mảng, số nguyên tố, Fibonacci, tìm kiếm nhị phân, BFS/DFS cơ bản) kèm lời giải C++/Python tương ứng và test do `generateTestInputs` + reference solution sinh ra; chủ đề không khớp mẫu → tạo bản nháp khung với `validation_status = UNVERIFIED` và hướng dẫn người dùng tự điền, **không bịa đề bài vô nghĩa**.

### 3.3 Kiểm chứng chất lượng bộ test (không tin LLM mặc định)

| Check | Cách thực hiện | Ảnh hưởng trạng thái |
|---|---|---|
| Schema & trường bắt buộc | Zod parse mọi trường, độ dài, số lượng test | fail → `FAILED` |
| Statement ↔ sample consistency | chạy reference solution trên sample (khi có sandbox) + kiểm tra sample có xuất hiện trong statement | fail → `FAILED` |
| Reference solution biên dịch/chạy đúng | runner sandbox (`OK`, không `CE`/`RTE`/`TLE`) | fail → `FAILED` |
| Sample output khớp reference | `normalize` + `compareOutput` (`src/lib/judge.ts:33-61`) | fail → `FAILED` |
| Hidden output khớp reference | chạy từng lô ≤20 test qua `runCodeOnSamples` | fail → `FAILED` |
| Test trùng lặp | hash input đã normalize; loại bỏ trùng | cảnh báo + loại |
| Edge cases | sinh test `edge` (min/max/rỗng/1 phần tử) qua `generateTestInputs` | thiếu → cảnh báo |
| Giới hạn input/output | mỗi input ≤24KB, output ≤24KB, tổng hidden ≤20 test cho lần kiểm chứng | vượt → `FAILED` |
| Phân biệt đúng/sai (discriminative power) | so sánh tối thiểu 1 biến thể sai (mutation đơn giản của reference: đổi toán tử/điều kiện) trên bộ test; nếu vẫn AC → cảnh báo "bộ test chưa phân biệt" | cảnh báo (không tự nâng Verified) |
| Độ khó thực tế | ước lượng từ runtime max trên hidden + số edge case | gợi ý, cho phép người dùng đổi |

**Ma trận trạng thái (nghiêm ngặt):**
- `UNVERIFIED`: chưa chạy được sandbox (mặc định khi `ENABLE_IDE_DOCKER_RUN !== "true"` và cloud judge không bật), hoặc chỉ có kiểm tra tĩnh. **Không bao giờ hiển thị "Verified"**.
- `FAILED`: có ít nhất một check bắt buộc fail (kể cả khi không có sandbox, nếu check tĩnh fail).
- `SAMPLE_VERIFIED`: sandbox chạy OK và khớp toàn bộ sample; hidden chưa kiểm chứng hết.
- `VERIFIED`: sandbox chạy OK và khớp **mọi sample + mọi hidden** trong giới hạn kiểm chứng, không có check bắt buộc fail.

### 3.4 Sandbox & Bảo mật (xem chi tiết `A2OJ_SECURITY_REVIEW.md`)

- **Ưu tiên 1**: `ENABLE_IDE_DOCKER_RUN === "true"` → `runCodeOnSamples` (`src/lib/ide-runner.ts:287-311`) qua runner HMAC/Docker cô lập (`--network=none`, `--memory=768m`, `--cpus=1`, `--pids-limit=64`, `--read-only`, `--cap-drop=ALL`, uid 65534, timeout 1–3s, output 2MB).
- **Ưu tiên 2**: `JUDGE_MODE ∈ {cloud, judge0, wandbox}` hoặc `VERCEL === "1"` → `runReferenceCodeWithFallback(..., false)` (`src/lib/judge.ts:1186`) chạy trên Wandbox/Judge0.
- **Không cấu hình**: **không thực thi bất kỳ code nào**, trả `UNVERIFIED` với lý do `SANDBOX_NOT_CONFIGURED`.
- **Tuyệt đối không** dùng `gradeWithCompiler`/`runTimed` (`src/lib/judge.ts:114-222`, spawn trực tiếp trên server chính) cho nội dung do máy sinh ra.

## 4. UX & Luồng giao diện (Phase 2)

Route mới: `/lessons` (danh sách nháp/lịch sử của người dùng), `/lessons/generate` (trình tạo), `/lessons/[id]` (xem/chỉnh sửa/kiểm chứng/xuất bản). Đăng ký vào `SectionRail.tsx` + `SectionContext.tsx` theo `A2OJ_DESIGN_SYSTEM.md:284-290`.

| Chế độ | Trường bắt buộc | Hành vi |
|---|---|---|
| **Quick Generate** | 1 ô chủ đề + chọn ngôn ngữ (`CPP`/`PYTHON`) | Difficulty để auto; không bắt điền thêm |
| **Guided Generate** | chủ đề + độ khó + loại bài + mục tiêu/bối cảnh tùy chọn | Thêm hướng dẫn cho LLM/template |
| **Customize** | mở editor từng phần (statement, sample, constraints, solution, explanation) | Chỉnh tay, đánh dấu `ĐÃ CHỈNH SỬA` |
| **Regenerate Section** | nút "Tạo lại" riêng cho statement / sample / tests / explanation | Giữ nguyên các phần khác; regenerate tests không xóa hidden đã duyệt trừ khi xác nhận |

**Điều hướng** (Agent Manager chốt, kế thừa `SectionRail.tsx:28-60` + `SectionContext.tsx` + `MobileNav.tsx`): nhóm `01 Học` thêm `{ href: "/lessons", label: "Tạo bài học", meta: "05" }`; `SectionContext` thêm nhánh `/lessons` → breadcrumb `CH.05 / Lộ trình / Tạo bài học`; `MobileNav` nhóm Học thêm mục tương ứng. Không đụng `PrimaryNav`/`MobileTabBar` để tránh chen 68px header. `/admin/seasonal` và `/admin/lessons` là card bổ sung trên `/admin/page.tsx` (ADMIN only).

**Cấu trúc component** (toàn `--ds-*`, không dùng `--season-*` trong báo cáo kiểm chứng): `LessonGeneratorShell` (`idle|generating|reviewing|saving|publishing|error|not-configured`) → `ModeTabs` (`Tạo nhanh | Hướng dẫn | Biên tập | Lịch sử`, `role=tablist`, 44px) → `QuickGenerateForm` / `GuidedGenerateForm` / `HistoryPanel` → `LessonWorkspace` (2 cột ≥1180px) gồm `SectionLedger` (mỗi phần có `Đã chỉnh tay` + `Tạo lại` inline, không modal) và `LessonPreview` (`<Markdown>` `.problem-md`, `<CodeEditor>` Monaco có shield đục, `<pre>` sample) → `ValidationReport` (`.ds-stamp` + bảng `Mục / Trạng thái / Kiểm tra / Thời điểm / Hành động`, aggregate = **trạng thái yếu nhất**, không làm tròn lên) → `PublishBar` + `NoticeBanner`.

Trạng thái giao diện đầy đủ:
- **Empty**: `.ds-empty` + 2 CTA `Tạo nhanh`/`Hướng dẫn`, ghi rõ nội dung sinh ra bắt đầu `CHƯA KIỂM CHỨNG`.
- **Loading**: per-block `a2-skeleton` + 4 bước (`Soạn đề mục → Viết nội dung → Sinh lời giải → Kiểm tra ví dụ`) + `Dừng tạo` (AbortController); regenerate giữ các block khác tương tác được.
- **Error / Timeout / Not configured**: thông báo tiếng Việt cụ thể kèm `[Thử lại] [Chuyển sang nhập tay]`; `NOT_CONFIGURED` hiện `.ds-notice` + `aria-disabled` trên nút sinh tự động nhưng Customize/lưu nháp/kiểm chứng vẫn dùng được; không lộ secret, không đổi nguồn sinh âm thầm.
- **Success**: badge `.ds-stamp` trung thực (`VERIFIED` xanh, `SAMPLE_VERIFIED` info, `UNVERIFIED` vàng, `FAILED` đỏ) + bảng check PASS/WARN/FAIL; lưu nháp `Ctrl/Cmd+S` kèm crash-recovery localStorage `a2oj:lesson-draft:<id>`; lịch sử tối đa 20 bản, khôi phục không phá hủy (tạo bản mới).
- **Publish gate (chốt thống nhất với `A2OJ_API_SPECIFICATION.md`)**: đăng nhập + `canPublish(role)` + ≥1 sample + ≥1 hidden + slug hợp lệ + `validationStatus !== "FAILED"` + checkbox xác nhận trách nhiệm nội dung. Mặc định **yêu cầu `VERIFIED`**; chỉ `ADMIN` được xuất bản khi chưa verified với `confirmUnverified: true` + `overrideReason` được ghi lại, và bài hiển thị nhãn `Đã xuất bản · CHƯA KIỂM CHỨNG`. `PublishBar` luôn liệt kê điều kiện chưa đạt qua `aria-describedby`, không làm mờ nút vô cớ.

## 5. Tích hợp & Giới hạn đã biết

- Publish gọi transaction: tạo `Problem` (`published` chỉ khi user là `TEACHER`/`ADMIN`, nếu không thì lưu nháp chờ duyệt) + `TestCase` sample/hidden + cập nhật `LessonDraft.status/problemId`. Slug sinh từ title + short id, kiểm tra trùng.
- `Problem.memoryLimitMb` trong judge hiện tại **chưa được áp dụng** (`A2OJ_EXISTING_CAPABILITIES.md:C`) → trong UI ghi rõ "Giới hạn bộ nhớ khai báo" và không dùng làm bằng chứng `VERIFIED`; runner Docker áp 768m cố định.
- Hidden test protection kế thừa `src/app/api/problems/[id]/route.ts:73-87`.
- Lịch sử sinh: `GET /api/lessons` trả danh sách nháp của chính người dùng (hoặc tất cả nếu staff), **không** trả nội dung hidden test.

## 6. Tiêu chí nghiệm thu Module B

1. Nhập câu ngắn → tạo gói có đủ các trường schema; không bắt điền nhiều field.
2. Có statement, sample, constraints, test cases; tách sample/hidden rõ ràng.
3. Validator chạy được (tĩnh luôn; động khi có sandbox); `UNVERIFIED` khi không có sandbox.
4. Lưu nháp, chỉnh sửa, regenerate từng phần không mất phần khác.
5. Hidden test không lộ qua API/public page.
6. Publish tạo `Problem` + `TestCase` thật, không làm hỏng problemset/judge cũ.
