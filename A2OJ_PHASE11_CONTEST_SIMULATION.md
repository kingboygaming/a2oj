# A2OJ Phase 11 — Contest Simulation

## Trạng thái: PARTIAL / BLOCKED

## Đã chạy (local temp DB)
- Seed contest + users + problem: PASS.
- Register participant: PASS.
- Submit với `JUDGE_MODE=mock`: PASS (201, submission record lưu, verdict AC, reward object). Đây là bằng chứng pipeline API+DB+status ở mock mode.

## Chưa đạt E2E thật
- Không chạy judge thật trong môi trường cô lập an toàn (no Docker, local compiler không an toàn).
- Không xác minh verdict thật từ compile/run sandbox.
- Không xác minh queue worker production (QStash/remote runner) với env thật.
- Không xác minh UI participant/admin end-to-end.

## Kết luận
Contest simulation E2E thật: **BLOCKED**. Mock-mode submission path: PASS.
