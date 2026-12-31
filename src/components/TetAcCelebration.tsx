"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useSeasonalView } from "./SeasonalExperience";

function subscribeToPortalTarget(onStoreChange: () => void) {
  if (typeof document !== "undefined") onStoreChange();
  return () => {};
}

function getPortalTarget() {
  return document.body;
}

function getServerPortalTarget(): HTMLElement | null {
  return null;
}

export function TetSubmissionCelebration({ verdict }: { verdict: string }) {
  const { state } = useSeasonalView();
  const isAccepted = verdict === "AC";
  const isPartial = verdict === "PAC" || verdict === "PARTIAL";
  const outcome = isAccepted ? "rise" : "return";
  const title = isAccepted ? "Cá chép hóa rồng!" : isPartial ? "Còn một bước nữa!" : "Hẹn gặp lại ở Vũ Môn!";
  const description = isAccepted
    ? "Cá chép vượt thác — bài toán đã chinh phục."
    : isPartial
      ? "Cá chép trở về dòng nước; vẫn còn test chưa qua."
      : "Cá chép trở về chân thác. Chỉnh lời giải rồi thử lại nhé.";
  const signoff = isAccepted
    ? "Xuân mới, đỉnh cao mới."
    : isPartial
      ? "Thêm một chút nữa là tới đỉnh."
      : "Mỗi lần thử, gần đỉnh hơn một bước.";
  const portalTarget = useSyncExternalStore(
    subscribeToPortalTarget,
    getPortalTarget,
    getServerPortalTarget,
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed || state.themeId !== "tet-nguyen-dan") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissed(true);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissed, state.themeId]);

  if (!portalTarget || dismissed || state.themeId !== "tet-nguyen-dan") return null;

  return createPortal(
    <>
      <div className="a2-tet-ac-announcer sr-only" role="status" aria-live="polite">
        {isAccepted
          ? "Chúc mừng, bài được chấp nhận. Cá chép vàng vượt thác hóa rồng."
          : isPartial
            ? "Bài được chấp nhận một phần. Cá chép trở về dòng nước."
            : "Bài chưa được chấp nhận. Cá chép trở về chân thác."}
      </div>
      <div className="a2-tet-ac-popup-layer">
        <section
          className="a2-tet-ac-popup"
          role="dialog"
          aria-modal="false"
          aria-labelledby="a2-tet-ac-title"
          aria-describedby="a2-tet-ac-description"
        >
          <div className="a2-tet-ac-popup-header">
            <span className="a2-tet-ac-popup-kicker">TẾT ĐINH MÙI 2027 · VŨ MÔN</span>
            <button
              type="button"
              className="a2-tet-ac-close"
              aria-label="Đóng thông báo kết quả"
              onClick={() => setDismissed(true)}
            >
              <X aria-hidden="true" />
            </button>
          </div>

          <div className="a2-tet-ac-popup-content">
            <div className="a2-tet-ac-popup-copy">
              <span className="a2-tet-ac-seal">{isAccepted ? "AC · VƯỢT VŨ MÔN" : isPartial ? "PAC · CHƯA TRỌN VẸN" : "WA · THỬ LẠI"}</span>
              <h2 id="a2-tet-ac-title">{title}</h2>
              <p id="a2-tet-ac-description">{description}</p>
              <span className="a2-tet-ac-popup-signoff">{signoff}</span>
            </div>

            <svg
              className="a2-tet-ac-art"
              data-outcome={outcome}
              viewBox="0 0 360 230"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <ellipse className="a2-tet-ac-aura" cx="214" cy="102" rx="86" ry="72" />
              <path className="a2-tet-ac-gate" d="M126 213V97C126 54 157 25 196 25S266 54 266 97v116" />
              <path className="a2-tet-ac-gate-inner" d="M136 213V98C136 62 161 37 196 37S256 62 256 98v115" />
              <path className="a2-tet-ac-gate-water" d="M256 104c-9 14-5 23 1 35s7 23-1 36m-18-59c-6 10-4 17 0 26s5 17 0 26" />
              <circle className="a2-tet-ac-gate-seal" cx="196" cy="25" r="7" />
              <path className="a2-tet-ac-gate-seal-mark" d="M191 25h10m-5-5v10" />

              <path className="a2-tet-ac-waterfall" d="M171 45c12 10 8 25 14 39 6 15-3 28-6 42-5 17 7 29-1 46-5 10-8 19-7 29h53c-8-13-5-25 3-37 8-13 5-24-1-37-7-14 6-25 5-39-1-17-9-28-7-45Z" />
              <path className="a2-tet-ac-waterfall-flow a2-tet-ac-waterfall-flow-a" d="M184 53c8 16 1 27 6 41 6 16-3 27-5 40-2 14 5 26 0 40-2 8-5 16-3 25" />
              <path className="a2-tet-ac-waterfall-flow a2-tet-ac-waterfall-flow-b" d="M214 51c4 13 1 24-5 35-6 12 2 25 1 37-2 14-9 23-5 36 3 9 7 17 5 27" />
              <path className="a2-tet-ac-waterfall-flow a2-tet-ac-waterfall-flow-c" d="M198 67c-3 10-2 18 2 27m-3 18c-4 10-3 18 1 25m-3 19c-3 9-2 17 1 23" />

              <path className="a2-tet-ac-wave-back" d="M20 202c36-20 61-17 84-5m155 4c29-24 48-22 79-9" />
              <path className="a2-tet-ac-wave" d="M18 215c36-19 64-16 91-4 25 11 44 9 66-5 23-15 47-22 71-12 27 12 53 10 95-13" />
              <path className="a2-tet-ac-wave-glint" d="M31 218c30-13 54-12 77-2m95-12c20-12 37-16 54-8 24 11 48 9 70-1" />

              <g className="a2-tet-ac-koi">
                <path className="a2-tet-ac-koi-tail" d="M73 166c-23-19-38-20-52-17 9 13 10 24 2 38 17 1 33-5 50-21Z" />
                <path className="a2-tet-ac-koi-fin" d="M110 143c1-13 11-20 24-17-5 9-12 15-20 19Zm2 37c8 12 19 13 28 4-10-3-16-7-21-12Z" />
                <path className="a2-tet-ac-koi-body" d="M66 166c12-26 39-35 69-29 24 5 43 17 50 29-11 17-31 28-57 30-25 2-48-9-62-30Z" />
                <path className="a2-tet-ac-koi-mark" d="M91 139c-5 17-2 35 7 49 7 4 14 6 22 7-9-17-10-37-4-58-9 0-18 1-25 2Zm40-2c-5 14-2 32 7 46 7-2 13-5 18-9-8-11-9-22-5-32-6-3-13-4-20-5Z" />
                <path className="a2-tet-ac-koi-scales" d="M114 151c5-5 10-5 15 0-5 5-10 5-15 0Zm13 15c5-5 10-5 15 0-5 5-10 5-15 0Zm-14 13c5-5 10-5 15 0-5 5-10 5-15 0Z" />
                <path className="a2-tet-ac-koi-fin" d="M76 161c-7-8-11-14-11-20 11 2 17 7 20 15Zm2 10c-9 3-15 9-18 16 11 0 19-4 25-11Z" />
                <circle className="a2-tet-ac-koi-eye" cx="169" cy="155" r="4" />
                <circle className="a2-tet-ac-koi-eye-glint" cx="170" cy="154" r="1.2" />
                <path className="a2-tet-ac-koi-whisker" d="M177 162c9 3 13 8 15 14m-16-11c5 8 6 13 4 17" />
              </g>

              <g className="a2-tet-ac-dragon">
                <path className="a2-tet-ac-dragon-shadow" d="M48 196c-28-5-27-29-5-41 21-12 39 4 53 16 16 13 32 5 41-11 9-17-5-32-4-47-1-20 15-32 31-30 15 1 26 12 27 26" />
                <path className="a2-tet-ac-dragon-body" d="M48 196c-28-5-27-29-5-41 21-12 39 4 53 16 16 13 32 5 41-11 9-17-5-32-4-47-1-20 15-32 31-30 15 1 26 12 27 26" />
                <path className="a2-tet-ac-dragon-belly" d="M48 187c-17-4-18-18-4-26 17-10 32 4 46 16 19 15 39 7 50-10 9-15-3-29-3-44" />
                <path className="a2-tet-ac-dragon-scales" d="M43 157q5-7 10 0m-7 7q5-7 10 0m-5 8q5-7 10 0m8-17q5-7 10 0m-4 9q5-7 10 0m10-5q5-7 10 0m-5 9q5-7 10 0m10-10q5-8 10 0m-3 9q5-8 10 0m4-18q6-7 11 0m-6-12q6-7 11 0m-6-12q6-7 11 0m-3-13q6-7 12 0m4-12q6-7 12 0m5-10q6-6 12 1m7-8q6-6 12 1" />
                <path className="a2-tet-ac-dragon-ridge" d="M58 148q-4-11 3-18 2 10 8 15m10-1q-1-12 8-18 0 11 6 18m10 1q1-12 11-16-2 11 3 17m10-4q4-12 15-14-4 10-1 16m-7-33q-1-12 8-18 0 11 6 15m-3-18q2-12 12-15-2 11 3 15m4-19q5-11 15-12-5 9-3 14" />
                <path className="a2-tet-ac-dragon-leg" d="m96 171-7 16-11 5m9-3-3 9m10-11 3 8m39-24 7 12 12 2m-10 0 3 8m-9-9-1 8" />
                <path className="a2-tet-ac-dragon-tail" d="M51 194c-14-11-23-15-36-13 8 8 9 15 2 25 13-1 23-5 34-12Z" />
                <path className="a2-tet-ac-dragon-tail-fin" d="M25 184c-12-10-15-19-10-27 6 10 13 13 22 14m-24-2c-11-6-15-15-12-23 7 8 14 10 22 9" />
                <path className="a2-tet-ac-dragon-mane" d="M190 77c-15-2-23-9-27-19 11 5 18 5 25 3-10-7-14-15-11-23 9 9 16 11 25 11m-33 33c-15 1-25-4-32-13 12 3 19 1 26-4m-11 27c-13 4-23 1-31-6 11 1 17-2 22-7" />
                <path className="a2-tet-ac-dragon-head" d="M191 107c-7-5-9-13-6-21 3-8 10-12 20-11 8-7 19-7 28-1 7 4 11 10 12 17l22-3c13-1 25 3 34 9-9 7-20 10-32 8l-15 7c-5 6-13 8-22 6l-8 9-10-6c-10 1-19-2-25-8Z" />
                <path className="a2-tet-ac-dragon-horn" d="M203 75c-12-8-16-20-10-33 5 11 12 16 21 18m-14-9c-10-1-15-7-16-16m21 38c-1-16 7-30 22-37-4 14-2 23 6 30m-13-15c8-3 13-9 13-17" />
                <path className="a2-tet-ac-dragon-muzzle" d="M241 88c17-6 41-2 57 9-10 6-26 8-43 4-8-2-13-6-14-13Z" />
                <path className="a2-tet-ac-dragon-whisker" d="M294 96c13-6 24-3 33 4-12-1-20 3-26 11m-9-11c10 5 14 12 11 22-6-7-13-10-21-9" />
                <path className="a2-tet-ac-dragon-jaw" d="M248 99c12 6 26 6 42 1m-31 2c4 8 2 14-4 19" />
                <path className="a2-tet-ac-dragon-smile" d="M251 100c12 5 24 5 35 1m-19 1 4 5 4-5" />
                <path className="a2-tet-ac-dragon-beard" d="M232 106c8 9 7 20-3 27 14-1 22-10 23-22-7 3-14 1-20-5Z" />
                <path className="a2-tet-ac-dragon-eyelid" d="M218 84q8-7 16 0" />
                <path className="a2-tet-ac-dragon-eye" d="M220 85q7-5 14 0-7 7-14 0Z" />
                <circle className="a2-tet-ac-dragon-eye-glint" cx="227" cy="85" r="1.1" />
                <path className="a2-tet-ac-dragon-nostril" d="m288 91 4 1m-6 4 3 0" />
              </g>

              <g className="a2-tet-ac-cloud a2-tet-ac-cloud-a">
                <path d="M42 106c-7-9-21-6-22 4-9-2-16 3-16 10 0 8 7 12 16 9 5 10 19 11 24 2 10 2 17-4 15-12-1-8-10-12-17-9Z" />
              </g>
              <g className="a2-tet-ac-blossom a2-tet-ac-blossom-a" transform="translate(296 47)">
                <path d="M0-11c5-1 7 5 3 9 5-5 11-2 10 3s-7 7-11 2c5 5 2 11-3 10s-7-7-2-11c-5 5-11 2-10-3s7-7 11-2c-5-5-3-11 2-11Z" />
                <circle r="2.4" />
              </g>
              <g className="a2-tet-ac-blossom a2-tet-ac-blossom-b" transform="translate(77 78) scale(.7)">
                <path d="M0-11c5-1 7 5 3 9 5-5 11-2 10 3s-7 7-11 2c5 5 2 11-3 10s-7-7-2-11c-5 5-11 2-10-3s7-7 11-2c-5-5-3-11 2-11Z" />
                <circle r="2.4" />
              </g>
              <circle className="a2-tet-ac-spark a2-tet-ac-spark-a" cx="281" cy="127" r="3" />
              <circle className="a2-tet-ac-spark a2-tet-ac-spark-b" cx="102" cy="83" r="2.2" />
            </svg>
          </div>
        </section>
      </div>
    </>,
    portalTarget,
  );
}
