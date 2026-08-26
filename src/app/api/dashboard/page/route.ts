import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const linkSchema = z.object({
  id: z.string(),
  label: z.string().min(1).max(80),
  url: z.string().url(),
});

const updateSchema = z.object({
  id: z.string(),
  displayName: z.string().min(1).max(120),
  tagline: z.string().max(160).optional().default(""),
  bio: z.string().max(2000).optional().default(""),
  phonePublic: z.string().max(30).optional().default(""),
  emailPublic: z.string().max(255).optional().default(""),
  whatsapp: z.string().max(30).optional().default(""),
  themeColor: z.string().max(7).optional().default("#b97a1e"),
  isPublished: z.boolean(),
  links: z.array(linkSchema).max(20),
});

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Données invalides" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const pageId = BigInt(data.id);

  // Vérifie que la page appartient bien à l'utilisateur connecté — jamais
  // se fier au fait que l'id est dans le payload envoyé par le client.
  const page = await prisma.page.findFirst({
    where: { id: pageId, userId: user.id },
  });
  if (!page) {
    return NextResponse.json({ error: "Page introuvable" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.page.update({
      where: { id: pageId },
      data: {
        displayName: data.displayName,
        tagline: data.tagline || null,
        bio: data.bio || null,
        phonePublic: data.phonePublic || null,
        emailPublic: data.emailPublic || null,
        whatsapp: data.whatsapp || null,
        themeColor: data.themeColor || null,
        isPublished: data.isPublished,
      },
    }),
    prisma.pageLink.deleteMany({ where: { pageId } }),
    ...(data.links.length > 0
      ? [
          prisma.pageLink.createMany({
            data: data.links.map((link, index) => ({
              pageId,
              label: link.label,
              url: link.url,
              sortOrder: index,
            })),
          }),
        ]
      : []),
  ]);

  return NextResponse.json({ ok: true });
}
