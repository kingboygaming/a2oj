"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export function StudyProgressToggle({ assignmentProblemId, initialDone, disabled }: { assignmentProblemId: string; initialDone: boolean; disabled?: boolean }) {
  const [done, setDone] = useState(initialDone);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  if (disabled) return <span className="text-xs text-[var(--ds-muted)]">Tự động từ AC</span>;
  return (
    <button
      type="button"
      className={`ds-btn ds-btn-sm ${done ? "ds-btn-secondary" : "ds-btn-primary"}`}
      disabled={pending}
      onClick={() => {
        const next = !done;
        setDone(next);
        startTransition(async () => {
          const res = await fetch("/api/study/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ assignmentProblemId, completed: next }),
          });
          if (!res.ok) {
            setDone(!next);
            return;
          }
          router.refresh();
        });
      }}
    >
      {pending ? "..." : done ? "Bỏ đánh dấu" : "Đánh dấu xong"}
    </button>
  );
}
