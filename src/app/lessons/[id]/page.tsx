import { getCurrentUser } from "@/lib/auth";
import { LessonEditorShell } from "@/components/lesson/LessonEditorShell";

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();

  return (
    <LessonEditorShell
      id={id}
      user={user ? { id: user.id, username: user.username, displayName: user.displayName, role: user.role } : null}
    />
  );
}
