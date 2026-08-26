import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const page = await prisma.page.findUnique({
    where: { slug: params.slug },
  });
  if (!page) {
    return NextResponse.json({ error: "Page introuvable" }, { status: 404 });
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://app.beezcard.re";
  const pageUrl = `${baseUrl}/u/${page.slug}?src=qr`;

  const png = await QRCode.toBuffer(pageUrl, {
    type: "png",
    width: 512,
    margin: 1,
    color: { dark: "#241d12", light: "#f2e9cd" },
  });

  // TypeScript n'accepte pas un Buffer Node.js directement comme BodyInit —
  // conversion explicite en Uint8Array (Buffer en est déjà un sous-type,
  // aucune perte, juste pour satisfaire le typage).
  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${page.slug}-qr.png"`,
    },
  });
}
