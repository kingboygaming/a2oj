# A2OJ Sandbox Alternatives Research — Phase 8B

Ngày: 2026-12-24
Ràng buộc: **Không Docker, không cài Docker, không chạy code không đáng tin cậy trên server chính.**

## Trạng thái: PARTIAL (research only, no safe production sandbox configured)

## Bối cảnh hiện tại (đã đọc code)
- Dynamic validation hiện có: `src/lib/lesson/validator.ts` dùng `runCodeOnSamples` (docker path) hoặc `runReferenceCodeWithFallback` (cloud path, chỉ cloud, không local compile fallback khi `allowLocalCompileFallback=false`).
- `src/app/api/ide/run` và `src/lib/compiler.ts` cho thấy local compiler path (`runCodeWithCompiler`/g++) tồn tại cho IDE run — **không an toàn cho untrusted code** và không được dùng cho lesson validation (đúng).
- Lesson generator không dùng `gradeWithCompiler`/`runTimed` (đã xác nhận Phase 6).

## Phương án đánh giá

| Phương án | Isolation | CPU/Mem/Timeout | Network/FS | Secret isolation | Hidden-test protection | Chi phí | Tích hợp A2OJ | Kết luận |
|---|---|---:|---|---|---|---:|---|---|
| Docker local/remote sandbox | Tốt nếu cấu hình đúng (namespace/cgroup/seccomp) | Tốt | Tốt (no-net) | Tốt nếu không mount secrets | Tốt (server chạy test, chỉ trả verdict) | Hạ tầng/self-host | Đã có đường code | **Bị loại bởi ràng buộc Phase 8 (không Docker)** |
| Managed code execution sandbox (vendor API) | Tùy vendor (thường VM/microVM/container) | Thường có quota/timeout | Tùy vendor | Phụ thuộc vendor | Tốt nếu chỉ gửi source+stdin, không gửi expected hidden output ngoài cần thiết | Có phí/limit | Cần adapter mới trong compiler/validator | **Khả thi nhất nếu chọn vendor có isolation rõ ràng**; cần security review hợp đồng/API |
| External judge service (self-hosted, không Docker) | Phụ thuộc triển khai (VM/bare metal jail) | Có thể cấu hình | Có thể cấu hình | Có nếu tách host | Tốt | Hạ tầng | Tương thích kiểu `IDE_RUNNER_URL`/cloud runner | Khả thi nhưng cần hạ tầng riêng; không có sẵn |
| Isolated remote worker (VM + OS sandbox: nsjail/firejail/gVisor/Firecracker) | Tốt khi cấu hình đúng | Tốt | Tốt | Tốt | Tốt | Hạ tầng | Cần service mới | Khả thi kỹ thuật, ngoài phạm vi thay đổi code hiện tại; không chứng minh được ở môi trường này |
| WASM sandbox (Wasmtime/Wasmer) | Tốt cho memory model; syscall bị hạn chế | Có limit | Có thể chặn | Tốt | Tốt nếu host điều phối | thấp/trung bình | Khó với C++/Python thực dụng | **Không phù hợp ngay** cho CPP/Python reference solutions hiện tại (toolchain/runtime/phụ thuộc stdin/process) |
| Local compiler/interpreter trên server chính | Kém | yếu | yếu | kém | kém | thấp | đã có | **Không chấp nhận** cho untrusted code |

## Đánh giá theo tiêu chí bắt buộc
- **Isolation:** chỉ chấp nhận managed sandbox/remote worker có VM/microVM/container isolation được chứng minh. WASM chỉ cho subset ngôn ngữ.
- **CPU/Memory/Execution timeout:** phải có limit cứng phía sandbox; không dựa vào timeout JS alone.
- **Network restriction:** phải deny egress mặc định.
- **Filesystem restriction:** read-only/ephemeral workspace.
- **Secret isolation:** không mount env secrets; API key Gemini chỉ ở app server.
- **Rate limit:** app-level đã có `checkRateLimit`; sandbox cũng cần quota.
- **Khả năng tích hợp:** dễ nhất là adapter qua interface hiện tại (`runCodeOnSamples`-like) hoặc cloud runner endpoint có contract rõ.
- **Bảo vệ hidden tests:** chỉ server giữ hidden expected outputs; sandbox chỉ nhận stdin/source, trả stdout/stderr/exit/time/memory.

## Quyết định an toàn
- **Không chọn sandbox** trong Phase 8 vì không có cấu hình/credentials/hạ tầng đã được chứng minh.
- **Dynamic validation giữ BLOCKED** khi sandbox chưa cấu hình.
- **Không thực thi code không đáng tin cậy** trên server chính.
- **Không đánh dấu VERIFIED** nếu chưa chạy sandbox thực.

## Những gì được phép ở trạng thái hiện tại
- Static validation: schema/Zod, required fields, test shape/size/count, duplicate normalized input checks, sample/hidden presence.
- Template generation + lưu draft + edit + publish gate logic (code-level).
- Cấu hình AI chỉ cho generation; generation không đồng nghĩa verification.

## Khuyến nghị triển khai tiếp (khi được phép)
1. Thêm provider `SANDBOX_PROVIDER=managed|remote` với interface chung (submit source+language+stdin+limits, nhận stdout/stderr/exit/time/memory).
2. Chạy reference solution trong sandbox, so sánh output server-side; hidden tests không gửi ra ngoài dưới dạng “expected output” nếu không cần.
3. Log audit (không có source/secret trong log public), rate limit chặt, timeout kép (app + sandbox).
4. Chỉ bật VERIFIED khi sandbox run thực tế pass.
