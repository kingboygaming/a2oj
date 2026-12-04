"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, Check, X, ImageUp } from "lucide-react";

type Props = {
  file: File;
  onSave: (blob: Blob) => Promise<void> | void;
  onCancel: () => void;
  onChooseAnother: () => void;
};

const OUTPUT = 512;
const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp"];

export function AvatarCropEditor({ file, onSave, onCancel, onChooseAnother }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  const [base, setBase] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const invalidReason = !ALLOWED.includes(file.type)
    ? "Định dạng không hỗ trợ. Dùng JPEG, PNG hoặc WebP."
    : file.size > MAX_BYTES
      ? "Ảnh tối đa 2 MB."
      : "";

  const src = useMemo(() => (invalidReason ? "" : URL.createObjectURL(file)), [file, invalidReason]);

  useEffect(() => {
    return () => { if (src) URL.revokeObjectURL(src); };
  }, [src]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) dlg.showModal();
    return () => { if (dlg?.open) dlg.close(); };
  }, []);

  useEffect(() => {
    function recompute() {
      const stage = stageRef.current?.getBoundingClientRect();
      if (!stage) return;
      setBase(Math.max(stage.width / natural.w, stage.height / natural.h) || 1);
    }
    recompute();
    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, [natural]);

  const clampScale = (s: number) => Math.min(5, Math.max(0.5, s));

  function onImgLoad() {
    const img = imgRef.current;
    if (!img) return;
    const n = { w: img.naturalWidth || 1, h: img.naturalHeight || 1 };
    setNatural(n);
    const stage = stageRef.current?.getBoundingClientRect();
    if (stage) setBase(Math.max(stage.width / n.w, stage.height / n.h) || 1);
    setPos({ x: 0, y: 0 }); setScale(1); setRotate(0);
  }

  function onPointerDown(e: React.PointerEvent) {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    dragStart.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
    setDragging(true);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPos({ x: dragStart.current.px + dx, y: dragStart.current.py + dy });
  }
  function onPointerUp() { dragStart.current = null; setDragging(false); }

  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    setScale((s) => clampScale(s - e.deltaY * 0.0015));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 16 : 4;
    if (e.key === "ArrowLeft") { e.preventDefault(); setPos((p) => ({ ...p, x: p.x + step })); }
    else if (e.key === "ArrowRight") { e.preventDefault(); setPos((p) => ({ ...p, x: p.x - step })); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setPos((p) => ({ ...p, y: p.y + step })); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setPos((p) => ({ ...p, y: p.y - step })); }
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); setScale((s) => clampScale(s + 0.1)); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); setScale((s) => clampScale(s - 0.1)); }
    else if (e.key === "Escape") { e.preventDefault(); onCancel(); }
  }

  async function save() {
    if (saving) return;
    setSaving(true); setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT; canvas.height = OUTPUT;
      const ctx = canvas.getContext("2d");
      const img = imgRef.current;
      const stage = stageRef.current?.getBoundingClientRect();
      if (!ctx || !img || !stage) throw new Error("no-canvas");

      const ratio = OUTPUT / stage.width;
      const drawScale = base * scale * ratio;
      ctx.translate(OUTPUT / 2, OUTPUT / 2);
      ctx.translate(pos.x * ratio, pos.y * ratio);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.scale(drawScale, drawScale);
      ctx.drawImage(img, -natural.w / 2, -natural.h / 2);

      const blob: Blob = await new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
      await onSave(blob);
    } catch {
      setError("Không tạo được ảnh đã cắt. Thử chọn ảnh khác.");
    } finally { setSaving(false); }
  }

  const transform = `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px)) scale(${base * scale}) rotate(${rotate}deg)`;
  const shownError = error || invalidReason;

  return (
    <dialog
      ref={dialogRef}
      className="a2-crop-dialog"
      aria-labelledby="a2-crop-title"
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
    >
      <h2 id="a2-crop-title" className="text-lg font-semibold">Cắt ảnh đại diện</h2>
      <p className="mt-1 text-xs text-[var(--ds-muted,var(--muted))]">
        Kéo để di chuyển · +/- hoặc nút để zoom · mũi tên để chỉnh · xoay 90°. Lưu sẽ tải ảnh thật.
      </p>

      {shownError ? <p role="alert" className="mt-2 rounded-lg border border-[var(--ds-danger,#c02525)]/30 bg-[var(--ds-danger,#c02525)]/10 p-2 text-xs text-[var(--ds-danger,#c02525)]">{shownError}</p> : null}

      <div
        ref={stageRef}
        className="a2-crop-stage"
        data-dragging={dragging}
        tabIndex={0}
        role="application"
        aria-label="Khung cắt ảnh tròn. Kéo hoặc dùng mũi tên; +/- để zoom."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={imgRef} src={src} alt="Ảnh đã chọn để cắt" className="a2-crop-img" style={{ transform }} onLoad={onImgLoad} draggable={false} />
        ) : null}
        <span className="a2-crop-thirds" aria-hidden="true" />
      </div>

      <div className="a2-crop-controls">
        <button type="button" aria-label="Thu nhỏ" onClick={() => setScale((s) => clampScale(s - 0.1))}><ZoomOut aria-hidden="true" /></button>
        <input
          className="a2-crop-zoom"
          type="range" min={0.5} max={5} step={0.01} value={scale}
          aria-label="Zoom"
          onChange={(e) => setScale(clampScale(Number(e.target.value)))}
        />
        <button type="button" aria-label="Phóng to" onClick={() => setScale((s) => clampScale(s + 0.1))}><ZoomIn aria-hidden="true" /></button>
        <button type="button" aria-label="Xoay 90 độ" onClick={() => setRotate((r) => (r + 90) % 360)}><RotateCw aria-hidden="true" />90°</button>
        <button type="button" onClick={onChooseAnother}><ImageUp aria-hidden="true" />Chọn ảnh khác</button>
      </div>

      <div className="a2-crop-actions">
        <button type="button" onClick={onCancel}><X aria-hidden="true" />Huỷ (không đổi ảnh)</button>
        <button type="button" className="a2-primary" disabled={saving || !src} onClick={save}>
          <Check aria-hidden="true" />{saving ? "Đang lưu..." : "Lưu ảnh đại diện"}
        </button>
      </div>
    </dialog>
  );
}
