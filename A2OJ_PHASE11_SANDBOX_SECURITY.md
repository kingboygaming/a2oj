# A2OJ Phase 11 — Sandbox Security

## Trạng thái: BLOCKED (no proven non-Docker safe execution)

## Kiểm tra
- Host có `g++/clang++/python` local (phát hiện khi audit máy): `D:\CodeBlocks\MinGW\bin\g++.exe`, `clang++`, `D:\Python\python.exe`. Đây là thực thi host, **không cô lập**.
- `src/lib/judge.ts` dùng `spawn` local compiler/runtime khi không mock/cloud.
- `src/lib/ide-runner.ts` có Docker runner hardening (network none, read-only, cap-drop, no-new-privileges, pids/memory/cpu limits) nhưng **Docker bị cấm** trong phase này.
- Remote runner HMAC path tồn tại nhưng chưa có môi trường/credentials/bằng chứng isolation.

## Kết luận an toàn
- **Không chạy code học sinh không tin cậy trên Next.js server/host compiler.**
- Không dùng child_process compiler local như sandbox.
- Secure execution non-Docker chưa được chứng minh => **BLOCKED**.
- Có thể hoàn thiện API/queue/UI trạng thái, nhưng **judge E2E không PASS**.
