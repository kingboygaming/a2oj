# A2OJ Phase 13 — Quick Problem Publishing E2E

## Trạng thái: PARTIAL (static/code + một số smoke runtime gián tiếp; browser E2E NOT RUN)

## Đã xác minh bằng code
- Tạo bài: `src/app/problems/new/page.tsx` dùng `ContributeForm`.
- Form hỗ trợ: slug/title/statement Markdown+KaTeX, PDF upload, tags, difficulty, time/memory, judge type (STANDARD/HEURISTIC/INTERACTIVE), scoring ICPC/VNOI, IO STDIO/FILE, sample/hidden tests, points, ZIP import, gacha/special card, heuristic badge. Preview markdown đã có.
- API POST `src/app/api/problems/route.ts`: validate Zod, verify PDF, check slug trùng, tạo Problem + nested testCases, set `published: canPublish(user.role)`.
- API PATCH `src/app/api/problems/[id]/route.ts`: auth owner-unpublished hoặc ADMIN; validate; transaction update + replace test cases.
- Draft/pending: student tạo => published=false; trang `/problems/new` liệt kê bài chờ duyệt của chính user.
- Admin: `src/app/admin/problems/page.tsx` có list/edit.

## Security check (code)
- GET problem API: hidden tests bị mask (`input/output="" , hidden:true`) cho non-staff/non-author. Interactor source cũng chỉ trả cho canViewAllTests.
- Problem detail page chỉ query `testCases where isSample:true`.
- Edit page chỉ cho ADMIN hoặc owner chưa publish.

## NOT RUN / BLOCKED
- Browser E2E tạo bài thật qua UI.
- Import ZIP thật qua UI (chỉ có code path `parseTestCaseZip`).
- Draft reopen/edit/publish flow runtime.
- API POST/PATCH runtime với auth session thật.
- Xác nhận judge compatibility bằng submission thật cho bài mới tạo.

## Kết luận
Quick Publish có đủ chức năng chính theo code; **không đủ bằng chứng E2E runtime/browser** để PASS.
