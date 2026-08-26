import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageEditor from "./PageEditor";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null; // le layout redirige déjà vers /login

  const page = await prisma.page.findFirst({
    where: { userId: user.id },
    include: { links: { orderBy: { sortOrder: "asc" } } },
  });

  if (!page) {
    return (
      <p className="text-ink/60">
        Aucune page trouvée pour ton compte — contacte le support.
      </p>
    );
  }

  return (
    <PageEditor
      page={{
        id: page.id.toString(),
        slug: page.slug,
        displayName: page.displayName,
        tagline: page.tagline ?? "",
        bio: page.bio ?? "",
        phonePublic: page.phonePublic ?? "",
        emailPublic: page.emailPublic ?? "",
        whatsapp: page.whatsapp ?? "",
        themeColor: page.themeColor ?? "#b97a1e",
        isPublished: page.isPublished,
        links: page.links.map((l) => ({
          id: l.id.toString(),
          label: l.label,
          url: l.url,
        })),
      }}
    />
  );
}
