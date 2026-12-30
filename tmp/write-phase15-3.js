const fs=require('fs');
const w=(n,c)=>fs.writeFileSync('docs/'+n,c,'utf8');
w('A2OJ_PHASE15_ARCHITECTURE.md', `# A2OJ Phase 15 — Architecture Proposal (No code yet)

## Nguyên tắc
- Tái sử dụng Problem/Contest/Submission/User/Role hiện có.
- Không chạm judge pipeline.
- Mở rộng bằng bảng/quan hệ bổ sung nhỏ, backward-compatible.
- Vertical slice: mỗi tính năng có UI + API + data + QA.

## Trụ cột 1: Contest Platform (hoàn thiện vận hành)
### Giữ nguyên
- \`Contest\`, \`ContestProblem\`, \`ContestRegistration\`, \`Submission\`, standings logic.
- Contest create/edit/list/detail/leaderboard/submissions.

### Bổ sung tối thiểu (P0/P1)
- **Contest calendar view**: dùng dữ liệu Contest hiện có (\`startAt/endAt\`), không schema mới.
- **Contest announcements/notices** (P1): bảng \`ContestAnnouncement\` (contestId, title, body, createdBy, createdAt, pinned) hoặc tái dùng News với scope; ưu tiên bảng riêng để tránh ô nhiễm News.
- **Registration status/visibility**: dùng counts hiện có; thêm filter "sắp diễn ra/đang diễn ra/đã kết thúc/đã đăng ký" (query only).
- **Teacher dashboard**: trang tổng hợp contest do teacher tạo + số đăng ký/submission/trạng thái.

## Trụ cột 2: Programming Revision Platform
### Mô hình đề xuất (tối thiểu)
- \`StudyTrack\` (id, slug, title, description, audience, published, createdById).
- \`StudyTrackUnit\` (trackId, order, title, description) — map với chủ đề.
- \`StudyTrackItem\` (unitId, order, problemId nullable, wikiArticleId nullable, contestId nullable, title, type, required).
- \`WeeklyAssignment\` (trackId, title, weekStart, weekEnd, published, createdById).
- \`WeeklyAssignmentItem\` (assignmentId, problemId/trackItemId, order, requiredPoints?).
- \`UserStudyProgress\` (userId, trackItemId/problemId, status, completedAt, source=submission|manual|contest).

### Cách tính tiến độ (không duplicate judge)
- Read-only aggregation từ \`Submission\` (AC/best score) + optional completion record.
- Contest result đóng góp qua mapping problemId đã có trong contest/submission.

## Integration
- Problem là đơn vị trung tâm.
- Roadmap/Wiki cung cấp nội dung; StudyTrack cung cấp cấu trúc học tập có thể theo dõi.
- Contest có thể gắn vào track/assignment bằng \`contestId\` reference.

## Quyền truy cập
- Student: xem track/assignment, xem tiến độ cá nhân, đăng ký contest.
- Teacher/Admin: tạo contest, tạo track/assignment, xem tiến độ lớp (chỉ aggregate), quản lý nội dung.
- Admin: toàn quyền quản trị.

## Không làm
- Không rewrite judge/submission.
- Không thêm AI chấm điểm.
- Không thay DB production.
`);
console.log('ok');
