const fs=require('fs');
const w=(n,c)=>fs.writeFileSync('docs/'+n,c,'utf8');
w('A2OJ_PHASE15_IMPLEMENTATION_PLAN.md', `# A2OJ Phase 15 — Implementation Plan

## Stage 0 (đã xong)
- Discovery/baseline/inventory/architecture. Không sửa code.

## P0 — Contest vận hành + ôn tập học kỳ (làm trước)
### WS-A Contest Platform (owner: contest pages/APIs/components)
1. Contest calendar view trên \`/contests\` (hoặc tab) dùng dữ liệu hiện có; filter trạng thái/sắp tới. (no schema)
2. Teacher/admin contest dashboard: danh sách contest của tôi + trạng thái + đăng ký + submissions count. (reuse admin/contest queries)
3. Contest detail UX: hiển thị rõ trạng thái đăng ký, lịch, đếm ngược, link bài nộp/kết quả; fix gaps phát hiện bằng QA.
4. QA read-only regression: list/detail/register/leaderboard/submissions.

### WS-B Revision Platform (owner: new study modules)
1. Schema đề xuất tối thiểu cho StudyTrack/Unit/Item + WeeklyAssignment + UserStudyProgress (migration additive, local/test only; không production).
2. Admin/teacher CRUD cho track + assignment (vertical slice nhỏ).
3. Student pages: xem lộ trình, nhiệm vụ tuần, đánh dấu hoàn thành tự động từ submission AC.
4. Progress summary trên profile/dashboard.

### WS-C Integration (owner: glue APIs/queries)
1. Gắn problem vào track/assignment (reuse Problem IDs).
2. Gắn contest vào track/assignment (reuse Contest IDs).
3. Progress aggregate đọc từ Submission hiện có.

## P1 — Cải thiện vận hành
- Contest announcements/notifications in-app.
- Clone contest/template.
- Class/cohort filter cho teacher.
- Export báo cáo tiến độ.

## P2 — Mở rộng
- Recommendation rule-based.
- Email notifications (chỉ khi có hạ tầng được duyệt).
- Public calendar ICS.

## Dependency / thứ tự
1. WS-A calendar/dashboard (no schema) có thể chạy song song với WS-B schema design.
2. WS-B schema cần chốt trước CRUD/progress.
3. WS-C phụ thuộc WS-B data model.
4. QA chạy sau mỗi vertical slice.

## File ownership dự kiến
- WS-A: \`src/app/contests/**\`, \`src/components/Contest*\`, \`src/app/api/contests/**\`, \`src/app/admin/contests/**\`.
- WS-B: \`prisma/schema.prisma\` (chỉ khi approved), \`src/app/study/**\` hoặc \`src/app/roadmap/**\`, \`src/app/api/study/**\`, components study.
- WS-C: queries/services \`src/lib/study-*\`, integration points ở contest/problem pages.
- QA: \`docs/A2OJ_PHASE15_*\`, scripts/artifacts tạm.

## Verification bắt buộc mỗi slice
- \`npx prisma validate\`
- \`npx tsc --noEmit\`
- targeted runtime smoke trên temp DB
- regression contest/judge không đụng pipeline

## Stop conditions
- Nếu phải sửa judge pipeline để pass: dừng, báo blocker.
- Nếu cần migration production: dừng, xin quyết định.
- Nếu thiếu env cho feature P1 (email): đánh BLOCKED, không fake.
`);
console.log('ok');
