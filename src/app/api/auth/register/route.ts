import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { createSessionCookie } from "@/lib/auth";
import { slugify, randomSuffix } from "@/lib/slug";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "8 caractères minimum"),
  name: z.string().min(1).max(120),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? "Données invalides" },
      { status: 400 }
    );
  }

  const { email, password, name } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "Un compte existe déjà avec cet email" },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(password);

  // Slug de départ dérivé du nom ; on ajoute un suffixe aléatoire en cas de
  // collision plutôt que de bloquer l'inscription.
  let baseSlug = slugify(name) || "membre";
  let slug = baseSlug;
  for (let attempt = 0; attempt < 5; attempt++) {
    const taken = await prisma.page.findUnique({ where: { slug } });
    if (!taken) break;
    slug = `${baseSlug}-${randomSuffix()}`;
  }

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name,
      pages: {
        create: {
          slug,
          displayName: name,
          isPublished: false,
        },
      },
    },
  });

  await createSessionCookie(user.id);

  return NextResponse.json({ ok: true });
}
