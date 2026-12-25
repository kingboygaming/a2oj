import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const { id } = await params;
  const track = await prisma.studyTrack.findUnique({ where: { id } });
  if (!track) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role !== "ADMIN" && track.createdById !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const data: Record<string, unknown> = {};
  if (typeof body?.title === "string") data.title = body.title.trim();
  if (typeof body?.description === "string") data.description = body.description.trim();
  if (typeof body?.audience === "string") data.audience = body.audience.trim();
  if (typeof body?.published === "boolean") data.published = body.published;
  const updated = await prisma.studyTrack.update({ where: { id }, data });
  return NextResponse.json({ track: updated });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const { id } = await params;
  const track = await prisma.studyTrack.findUnique({ where: { id } });
  if (!track) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role !== "ADMIN" && track.createdById !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.studyTrack.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
