# A2OJ Phase 9 — Browser QA

Ngày: 2026-12-24

## Trạng thái: BLOCKED / PARTIAL (limited real evidence)

## Môi trường chạy thử
- Dev server local: `next dev --port 3199` với DB tạm SQLite `tmp/qa-phase9-browser.db`, `SESSION_SECRET` tạm. (Không đụng DB production/user.)
- Browser automation: OpenCode browser tool (Code Mode `tools.browser.*`) mở được tab và chụp screenshot thật.

## Evidence thật đã thu
- Screenshot: `artifacts/qa-phase9/seasonal/home-desktop-default.png` (homepage desktop, có badge `MÙA LỄ · Noel`, trạng thái mặc định).
- Screenshot: `artifacts/qa-phase9/lesson-generator/generate-page-desktop.png` (`/lessons/generate`).
- Runtime API log (cùng phiên dev server): `/api/seasonal` 200; `/lessons/generate` page 200; `/api/lessons/config` 200.

## Kiểm tra đã làm
| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| Homepage render + seasonal badge hiển thị | PARTIAL PASS | screenshot home desktop |
| Lesson generator page render | PARTIAL PASS | screenshot generate page |
| Seasonal default Noel active (API) | PASS | `/api/seasonal` trả active noel (runtime local) |
| 8 viewport matrix bắt buộc | BLOCKED | chưa chụp đủ 8 viewport |
| Dark/light, reduced motion, theme switch, user pref | BLOCKED | chưa test tương tác đầy đủ |
| Generate/Preview/Edit/Save/Validate/Publish UI flow | BLOCKED | chỉ có trang generate + API smoke, không có flow browser đầy đủ |
| Monaco/problem shield/navigation regression visual | BLOCKED | chưa kiểm tra |
| Console/network errors đầy đủ | BLOCKED | chưa thu log browser console |

## Lý do chưa hoàn tất
- Browser automation khả dụng hạn chế trong phiên; không có Playwright browser suite cài sẵn; không đủ thời gian/độ ổn định để chạy matrix 8 viewport + interaction đầy đủ.
- Không tạo screenshot giả.

## Kết luận
Có bằng chứng render thực tối thiểu (2 screenshot thật + API runtime). **Không đủ để PASS browser QA / responsive matrix.**
