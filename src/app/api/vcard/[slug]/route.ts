import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildVCard } from "@/lib/vcard";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const page = await prisma.page.findUnique({
    where: { slug: params.slug },
    include: { user: true },
  });

  if (!page || !page.isPublished) {
    return NextResponse.json({ error: "Page introuvable" }, { status: 404 });
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://app.beezcard.re";

  const vcard = buildVCard({
    displayName: page.displayName,
    tagline: page.tagline,
    phonePublic: page.phonePublic,
    emailPublic: page.emailPublic,
    companyName: page.user.companyName,
    pageUrl: `${baseUrl}/u/${page.slug}`,
  });

  return new NextResponse(vcard, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${page.slug}.vcf"`,
    },
  });
}
