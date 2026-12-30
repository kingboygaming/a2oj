const fs=require('fs');
const w=(n,c)=>fs.writeFileSync('docs/'+n,c,'utf8');
w('A2OJ_PHASE15_FEATURE_INVENTORY.md', `# A2OJ Phase 15 — Feature Inventory

Legend: **EXISTS** (có), **PARTIAL** (có nhưng thiếu), **MISSING** (chưa có), **RISK** (cần xác minh/regression).

## A. Contest Platform
| Feature | Status | Evidence | Notes |
|---|---|---|---|
| Tạo contest (title/slug/time/description/problems/password/scoring) | EXISTS | \`/contests/new\`, \`ContestForm\`, POST \`/api/contests\` | Cần QA runtime form đầy đủ |
| Sửa contest | EXISTS | \`/contests/[id]/edit\`, PATCH API | Có quyền author/admin |
| Quản lý contest admin | EXISTS/PARTIAL | \`/admin/contests\` | Có edit/export/delete; thiếu dashboard trạng thái vận hành |
| Đăng ký contest | EXISTS | \`RegisterContestButton\`, POST contest id action | Cần test E2E |
| Contest detail/password gate/time gate | EXISTS | \`contests/[id]/page.tsx\`, \`hasContestAccess\` | Đã có logic khóa/mở |
| Danh sách bài contest + contest-only | EXISTS | ContestProblem + problem visibility | Cần regression |
| Submissions/score/leaderboard | EXISTS/RISK | submissions/leaderboard pages, standings API | Judge E2E có blocker lịch sử; read-only UI tồn tại |
| Contest calendar/lịch thi | PARTIAL | contests list có start/end, countdown | Chưa có calendar view/tháng/nhắc lịch |
| Thông báo contest | MISSING | không thấy Notification model/UI | Cần thiết kế tối thiểu |
| Công cụ quản trị nâng cao (clone/template/announcement) | MISSING/PARTIAL | có export Themis/rejudge API | P1 |

## B. Programming Revision Platform
| Feature | Status | Evidence | Notes |
|---|---|---|---|
| Problem bank + tags/difficulty | EXISTS | Problem/Tag schema, problems list/filtering | Tái sử dụng được |
| Wiki/knowledge articles | EXISTS | \`/wiki\`, WikiArticle | Nội dung tham khảo |
| Roadmap/lộ trình | PARTIAL | \`RoadmapStage\` model + \`/wiki/roadmap\` | Chỉ cấu trúc nội dung; không có tiến độ user |
| Phân loại theo chủ đề/mức độ | PARTIAL | tags/difficulty có; roadmap topics có | Chưa liên kết thành learning path thực thi |
| Nhiệm vụ hằng tuần | MISSING | không có model/API/UI | P0 cho ôn tập học kỳ |
| Theo dõi tiến độ hoàn thành | MISSING | không có completion/progress model | P0 |
| Thống kê học tập | PARTIAL | profile/rank/submissions stats có | Chưa có dashboard học tập theo lộ trình |
| Gợi ý/feedback phù hợp | MISSING/PARTIAL | có judge verdict/submission history | Cần rule-based đơn giản, không AI bắt buộc |

## C. Integration
| Feature | Status | Evidence | Notes |
|---|---|---|---|
| Tái sử dụng problem cho contest | EXISTS | ContestProblem relation | OK |
| Tái sử dụng user/role/auth | EXISTS | User/Role/auth helpers | OK |
| Liên kết contest với ôn tập | MISSING | không có relation roadmap-task-contest | P0/P1 |
| Contest result -> progress report | MISSING/PARTIAL | submissions/standings tồn tại | Cần mapping rõ, không ghi đè dữ liệu contest |

## D. QA/Platform
| Feature | Status | Evidence | Notes |
|---|---|---|---|
| Quick publish | EXISTS/PARTIAL | Phase 14 runtime create PASS; ZIP/draft full NOT RUN | Cần QA bổ sung |
| Seasonal | EXISTS/PARTIAL | render PASS; clock injection/browser matrix thiếu | Không ưu tiên Phase 15 |
| Judge | EXISTS/RISK | dùng 3 contest thật; secure execution blocker lịch sử | Không rewrite |
`);
console.log('ok');
