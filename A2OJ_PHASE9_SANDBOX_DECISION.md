# A2OJ Phase 9 — Safe Execution Sandbox Decision

Ngày: 2026-12-24
Ràng buộc: Không Docker, không chạy untrusted code trên server chính, không tự đăng ký dịch vụ trả phí.

## Trạng thái: BLOCKED — SAFE EXECUTION ENVIRONMENT NOT AVAILABLE

## 1) Kiểm tra hiện trạng code
- `src/lib/lesson/validator.ts`: dynamic validation chỉ qua docker (`runCodeOnSamples`) hoặc cloud runner (`runReferenceCodeWithFallback`, no local compile fallback). Nếu không cấu hình sandbox => UNVERIFIED.
- `src/lib/compiler.ts`/IDE path có local compiler (`g++`) cho IDE run — **không dùng** cho lesson validation; không an toàn cho untrusted submission/reference code.
- Lesson code không dùng `gradeWithCompiler`/`runTimed`.

## 2) Đánh giá phương án

| Phương án | Isolation | CPU/RAM/Timeout | Network/FS | Secret isolation | Hidden test protection | Pricing | Tích hợp | Quyết định |
|---|---|---|---|---|---|---|---|---|
| Docker/self-host container | Tốt nếu harden | Có | Có | Có | Tốt | hạ tầng | đã có code path | Loại (ràng buộc no-Docker) |
| Managed code execution API (VM/microVM) | Cần bằng chứng vendor | thường có | tùy vendor | phụ thuộc vendor | tốt nếu server giữ expected output | có phí/quota | cần adapter | Chưa chọn (không có env/quyền/phê duyệt chi phí) |
| Remote isolated worker (VM + nsjail/firecracker/gVisor) | tốt nếu đúng cấu hình | có | có | có | tốt | hạ tầng | cần service mới | Khả thi nhưng chưa có hạ tầng |
| External online judge API | thay đổi theo vendor | thay đổi | thay đổi | rủi ro | rủi ro lộ test/proble m | thay đổi | adapter | Không chọn khi chưa audit |
| WASM sandbox | tốt ở memory boundary | có thể | có thể | tốt | tốt | thấp | khó cho C++/Python đầy đủ | Không phù hợp hiện tại |
| Local child process/compiler | yếu | yếu | yếu | kém | kém | thấp | có | **Từ chối** |

## 3) Tiêu chí bắt buộc (chưa đạt)
- Isolation có bằng chứng: chưa.
- CPU/RAM/timeout cứng: chưa ở sandbox thực.
- Network egress deny: chưa.
- Filesystem cô lập: chưa.
- Không lộ hidden tests ra service ngoài: chưa có thiết kế triển khai được chứng minh.

## 4) Quyết định
- Không tích hợp sandbox mới trong Phase 9 vì không có sandbox được chứng minh + không có quyền/cấu hình/chấp thuận chi phí.
- Dynamic validation giữ BLOCKED/UNVERIFIED khi sandbox chưa cấu hình.
- Không chạy reference solution/user code không tin cậy trên server chính.

## 5) Kiến trúc đề xuất (khi được phê duyệt)
- Interface `ExecutionSandbox.run({language, source, stdin, timeLimitMs, memoryLimitMb, network:false}) -> {stdout, stderr, exitCode, timedOut, memoryKb}`.
- App server giữ hidden expected outputs; chỉ gửi stdin + source; so sánh stdout server-side.
- Adapter đầu tiên: remote worker có microVM/jail + deny-egress + ephemeral FS; secrets không mount.
- Log không chứa source/full hidden tests; audit id + verdict only.
