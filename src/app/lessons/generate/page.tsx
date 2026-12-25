import { getCurrentUser } from "@/lib/auth";
import { LessonGeneratorShell } from "@/components/lesson/LessonGeneratorShell";

export default async function LessonGeneratePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[]; mode?: string | string[] }>;
}) {
  const params = await searchParams;
  const from = Array.isArray(params.from) ? params.from[0] : params.from;
  const mode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const user = await getCurrentUser();

  return (
    <LessonGeneratorShell
      fromId={from ?? null}
      user={user ? { id: user.id, username: user.username, displayName: user.displayName, role: user.role } : null}
      initialMode={mode === "guided" ? "guided" : "quick"}
    />
  );
}
