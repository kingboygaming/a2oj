import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

function slugify(input: string) {
  return input.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const body = await req.json().catch(() => null) as {
    title?: string; slug?: string; description?: string; audience?: string; published?: boolean;
  } | null;
  const title = String(body?.title || "").trim();
  if (!title) return NextResponse.json({ error: "Tiêu đề là bắt buộc" }, { status: 400 });
  const slug = slugify(String(body?.slug || title)) || `track-${Date.now()}`;
  const existing = await prisma.studyTrack.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ error: "Slug đã tồn tại" }, { status: 409 });
  const track = await prisma.studyTrack.create({
    data: {
      title,
      slug,
      description: String(body?.description || "").trim(),
      audience: String(body?.audience || "").trim(),
      published: !!body?.published,
      createdById: user.id,
    },
  });
  return NextResponse.json({ track });
}
