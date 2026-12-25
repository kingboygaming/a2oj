# A2OJ Phase 13 — Seasonal E2E

## Trạng thái: PARTIAL (calendar logic PASS bằng smoke thực tế; browser/visual NOT RUN)

## Smoke runtime đã chạy
Command: `npx -y tsx tmp/phase13-seasonal-smoke.mjs`
Kết quả:
- 2026-12-23T12:00:00+07:00 => null (trước Giáng sinh) PASS
- 2026-12-24T00:00:00+07:00 => noel PASS
- 2026-12-25T23:59:00+07:00 => noel PASS
- 2026-12-26T00:00:00+07:00 => null PASS
- 2026-12-30T12:00:00+07:00 => null PASS
- 2026-12-31T00:00:00+07:00 => new-year PASS
- 2027-01-01T12:00:00+07:00 => new-year PASS
- 2027-01-02T00:00:00+07:00 => null PASS
- 2027-02-14 => valentine PASS
- 2027-03-08 => intl-womens-day PASS
- 2027-04-01 => april-fools PASS
- 2027-05-01 => labor-day PASS
- 2027-09-02 => vn-national-day PASS
- 2027-10-31 => halloween PASS
- 2027-02-06 (Tết 2027 published) => tet-nguyen-dan PASS
- 2026-02-17 (Tết 2026) => tet-nguyen-dan PASS

## Code checks
- Timezone mặc định Asia/Ho_Chi_Minh.
- Tết dùng bảng ngày 2024–2033 (không suy đoán Intl lunar).
- Priority: Tết 130, New Year 125, Noel 120, Quốc khánh 115, Valentine 110, Halloween 105, 8/3 100, 1/5 95, 1/4 90.
- Auto/Off/Preview có trong `SeasonalControl` + localStorage.
- Admin CRUD có API/UI; merge override theo eventId.

## NOT RUN / BLOCKED
- Browser screenshot/evidence cho default/Christmas/New Year/Valentine/8/3/Halloween.
- Kiểm tra responsive/contrast/reduced motion trên browser thật.
- Admin CRUD runtime smoke.
- Clock injection trong UI (chỉ smoke ở resolver).

## Gaps
- Không có nút bật/tắt riêng cho built-in events trong UI (có thể override bằng DB event cùng eventId).
- Cần cập nhật bảng Tết khi vượt 2033.
