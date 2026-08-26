import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createHash } from "crypto";
import { headers } from "next/headers";

type ViewSource = "nfc" | "qr" | "direct" | "link";

function parseSource(value: string | undefined): ViewSource {
  if (value === "nfc" || value === "qr" || value === "link") return value;
  return "direct";
}

export default async function PublicPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { src?: string };
}) {
  const page = await prisma.page.findUnique({
    where: { slug: params.slug },
    include: { links: { orderBy: { sortOrder: "asc" } } },
  });

  if (!page || !page.isPublished) {
    notFound();
  }

  // Analytics légères — jamais l'IP en clair, seulement un hash (voir
  // beezcard-schema.sql, page_views.visitor_ip_hash).
  const headersList = headers();
  const ip = headersList.get("x-forwarded-for") ?? "unknown";
  const ipHash = createHash("sha256").update(ip).digest("hex");

  await prisma.pageView.create({
    data: {
      pageId: page.id,
      source: parseSource(searchParams.src),
      visitorIpHash: ipHash,
      userAgent: headersList.get("user-agent") ?? undefined,
      referrer: headersList.get("referer") ?? undefined,
    },
  });

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-12">
      <div className="text-center">
        <div
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-semibold text-white"
          style={{ backgroundColor: page.themeColor ?? "#b97a1e" }}
        >
          {initials(page.displayName)}
        </div>
        <h1 className="mt-4 font-semibold text-2xl text-ink">
          {page.displayName}
        </h1>
        {page.tagline && (
          <p className="mt-1 text-ink/60">{page.tagline}</p>
        )}
      </div>

      {page.bio && (
        <p className="mt-6 whitespace-pre-line text-center text-sm text-ink/80">
          {page.bio}
        </p>
      )}

      <div className="mt-8 space-y-2">
        <a
          href={`/api/vcard/${page.slug}`}
          className="block rounded-lg bg-honey px-4 py-3 text-center text-sm font-medium text-white hover:bg-honey-deep"
        >
          Ajouter à mes contacts
        </a>

        {page.whatsapp && (
          <a
            href={`https://wa.me/${page.whatsapp.replace(/[^0-9]/g, "")}`}
            target="_blank"
            rel="noreferrer"
            className="block rounded-lg border border-ink/15 bg-white px-4 py-3 text-center text-sm font-medium text-ink hover:border-honey"
          >
            WhatsApp
          </a>
        )}

        {page.phonePublic && (
          <a
            href={`tel:${page.phonePublic}`}
            className="block rounded-lg border border-ink/15 bg-white px-4 py-3 text-center text-sm font-medium text-ink hover:border-honey"
          >
            Appeler
          </a>
        )}

        {page.emailPublic && (
          <a
            href={`mailto:${page.emailPublic}`}
            className="block rounded-lg border border-ink/15 bg-white px-4 py-3 text-center text-sm font-medium text-ink hover:border-honey"
          >
            Envoyer un email
          </a>
        )}
      </div>

      {page.links.length > 0 && (
        <div className="mt-8 space-y-2">
          {page.links.map((link) => (
            <a
              key={link.id.toString()}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-lg border border-ink/15 bg-white px-4 py-3 text-center text-sm font-medium text-ink hover:border-honey"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}

      <p className="mt-12 text-center text-xs text-ink/40">
        Propulsé par Beezcard
      </p>
    </main>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
