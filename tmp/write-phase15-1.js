const fs=require('fs'); fs.mkdirSync('docs',{recursive:true});
const w=(n,c)=>fs.writeFileSync('docs/'+n,c,'utf8');
w('A2OJ_PHASE15_BASELINE.md', `# A2OJ Phase 15 — Baseline (Stage 1 Discovery)

Ngày: 2026-12-25
Phạm vi: Discovery only. **Không sửa code.**

## Nguồn baseline đã đọc
- \`docs/A2OJ_PHASE14_FINAL_ACCEPTANCE.md\` (PARTIAL, có bằng chứng runtime/browser cho quick publish + seasonal render; judge/secure execution vẫn là blocker cũ ngoài Phase 14).
- \`docs/A2OJ_PHASE14_BASELINE.md\`.
- \`docs/A2OJ_PHASE13_FINAL_ACCEPTANCE.md\`.

## Trạng thái Git/working tree
- Branch: \`main...origin/main\` (dirty, nhiều thay đổi pre-existing/uncommitted từ các phase trước). Không reset/checkout/commit/push/ghi đè.

## Kiểm tra kỹ thuật hiện tại (đã xác nhận các phase trước, không chạy lại tác vụ phá hủy)
- TypeScript: PASS (Phase 13/14).
- Prisma validate: PASS.
- Judge C++: đã được dùng thành công 3 contest thực tế (theo baseline dự án). Không được viết lại pipeline.

## Khả năng đã tồn tại (code audit)
### Contest Platform
- Contest list/detail/problems/leaderboard/submissions pages: \`src/app/contests/*\`.
- Contest create/edit: \`src/app/contests/new\`, \`src/app/contests/[id]/edit\`, \`src/components/ContestForm.tsx\`.
- Admin contest management: \`src/app/admin/contests/page.tsx\` (sửa, export Themis zip, xóa).
- API: \`/api/contests\`, \`/api/contests/[id]\`, password, standings, generate-output.
- Data: \`Contest\`, \`ContestProblem\`, \`ContestRegistration\`, \`Submission\` trong Prisma.
- Auth/role: \`getCurrentUser\`, \`canManageContests\`, admin/teacher/student roles.
- Chống lộ đề: password gate, thời gian mở, contest-only problems.

### Problem/Publishing
- Quick publish đã có: \`/problems/new\`, \`/problems/[slug]/edit\`, \`ContributeForm\`, POST/PATCH/GET problem APIs, ZIP import, PDF, sample/hidden tests.

### Revision/Learning hiện có (nền tảng)
- Wiki articles + resources: \`/wiki\`.
- Roadmap: \`/wiki/roadmap\` + \`RoadmapStage\` model (sortOrder, parentId, topics/resources JSON strings, content/checkpoint). Admin CRUD pages tồn tại.
- Lessons/lesson generator: \`/lessons\` và \`LessonDraft\` (đã có từ phase trước), nhưng chưa tích hợp thành lộ trình ôn tập học kỳ.

### Thiếu/giới hạn chính
- Không có Contest Calendar chuyên dụng (chỉ list theo startAt).
- Không có Notification system (in-app/email) cho contest/schedule.
- Không có Weekly Tasks/Assignments, progress tracking theo học sinh, learning path enrollment, completion analytics.
- Roadmap chưa gắn problem sets/bài tập bắt buộc, chưa có tiến độ theo user.
- Không có dashboard teacher/admin cho tiến độ ôn tập; contest admin có nhưng còn cơ bản.
- Submission/judge E2E secure execution vẫn có blocker lịch sử (Phase 10/11) — ngoài phạm vi sửa pipeline Phase 15 trừ bug xác minh.

## Rủi ro
- Dirty working tree lớn: mọi thay đổi phải nhỏ, có owner file.
- Không chạm judge pipeline.
- Không dùng production DB cho QA.
- Một số model đang lưu JSON dạng string (RoadmapStage topics/resources) — cần cẩn thận khi mở rộng.
`);
console.log('ok');
