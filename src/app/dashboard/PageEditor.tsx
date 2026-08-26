"use client";

import { useState } from "react";

type LinkItem = { id: string; label: string; url: string };

type PageData = {
  id: string;
  slug: string;
  displayName: string;
  tagline: string;
  bio: string;
  phonePublic: string;
  emailPublic: string;
  whatsapp: string;
  themeColor: string;
  isPublished: boolean;
  links: LinkItem[];
};

export default function PageEditor({ page }: { page: PageData }) {
  const [form, setForm] = useState(page);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://app.beezcard.re";
  const publicUrl = `${baseUrl}/u/${form.slug}`;

  function update<K extends keyof PageData>(key: K, value: PageData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateLink(id: string, field: "label" | "url", value: string) {
    setForm((f) => ({
      ...f,
      links: f.links.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
    }));
  }

  function addLink() {
    setForm((f) => ({
      ...f,
      links: [...f.links, { id: `new-${Date.now()}`, label: "", url: "" }],
    }));
  }

  function removeLink(id: string) {
    setForm((f) => ({ ...f, links: f.links.filter((l) => l.id !== id) }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);

    const res = await fetch("/api/dashboard/page", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Échec de l'enregistrement");
      return;
    }

    setSavedAt(Date.now());
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-semibold text-2xl text-ink">Ta page pro</h1>
        <p className="mt-1 text-sm text-ink/60">
          Visible sur{" "}
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-honey-deep hover:underline"
          >
            {publicUrl}
          </a>
        </p>
        <a
          href={`/api/qr/${form.slug}`}
          className="mt-2 inline-block text-sm font-medium text-honey-deep hover:underline"
        >
          Télécharger le QR code (secours sans NFC)
        </a>
      </div>

      <section className="space-y-4 rounded-xl border border-ink/10 bg-white/60 p-5">
        <h2 className="font-medium text-ink">Informations</h2>

        <Field label="Nom affiché">
          <input
            value={form.displayName}
            onChange={(e) => update("displayName", e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Accroche (métier, spécialité...)">
          <input
            value={form.tagline}
            onChange={(e) => update("tagline", e.target.value)}
            placeholder="ex. Photographe — maternité, boudoir"
            className="input"
          />
        </Field>

        <Field label="Bio">
          <textarea
            value={form.bio}
            onChange={(e) => update("bio", e.target.value)}
            rows={4}
            className="input"
          />
        </Field>

        <Field label="Téléphone public">
          <input
            value={form.phonePublic}
            onChange={(e) => update("phonePublic", e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Email public">
          <input
            value={form.emailPublic}
            onChange={(e) => update("emailPublic", e.target.value)}
            className="input"
          />
        </Field>

        <Field label="WhatsApp">
          <input
            value={form.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value)}
            placeholder="+262 6XX XX XX XX"
            className="input"
          />
        </Field>
      </section>

      <section className="space-y-4 rounded-xl border border-ink/10 bg-white/60 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-ink">Liens</h2>
          <button
            onClick={addLink}
            type="button"
            className="text-sm font-medium text-honey-deep hover:underline"
          >
            + Ajouter un lien
          </button>
        </div>

        {form.links.length === 0 && (
          <p className="text-sm text-ink/50">Aucun lien pour l&apos;instant.</p>
        )}

        {form.links.map((link) => (
          <div key={link.id} className="flex gap-2">
            <input
              value={link.label}
              onChange={(e) => updateLink(link.id, "label", e.target.value)}
              placeholder="Label (ex. Instagram)"
              className="input flex-1"
            />
            <input
              value={link.url}
              onChange={(e) => updateLink(link.id, "url", e.target.value)}
              placeholder="https://..."
              className="input flex-1"
            />
            <button
              onClick={() => removeLink(link.id)}
              type="button"
              className="px-2 text-sm text-red-700 hover:underline"
            >
              Retirer
            </button>
          </div>
        ))}
      </section>

      <section className="flex items-center justify-between rounded-xl border border-ink/10 bg-white/60 p-5">
        <div>
          <h2 className="font-medium text-ink">Page publiée</h2>
          <p className="text-sm text-ink/60">
            Tant que c&apos;est désactivé, ta page n&apos;est visible que par toi.
          </p>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => update("isPublished", e.target.checked)}
            className="peer sr-only"
          />
          <div className="h-6 w-11 rounded-full bg-ink/20 peer-checked:bg-honey" />
          <div className="absolute left-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
        </label>
      </section>

      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          type="button"
          className="rounded-lg bg-honey px-4 py-2 text-sm font-medium text-white hover:bg-honey-deep disabled:opacity-60"
        >
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
        {savedAt && (
          <span className="text-sm text-ink/50">Enregistré ✓</span>
        )}
        {error && <span className="text-sm text-red-700">{error}</span>}
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgba(36, 29, 18, 0.15);
          background: white;
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: #b97a1e;
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

