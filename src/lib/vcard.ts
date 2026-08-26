type VCardInput = {
  displayName: string;
  tagline?: string | null;
  phonePublic?: string | null;
  emailPublic?: string | null;
  companyName?: string | null;
  pageUrl: string;
};

// Génère un vCard 3.0 minimal — suffisant pour "Ajouter aux contacts" sur
// iOS/Android sans app dédiée, cœur de la fonctionnalité tap-to-share.
export function buildVCard(input: VCardInput): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(input.displayName)}`,
  ];

  if (input.companyName) {
    lines.push(`ORG:${escapeVCard(input.companyName)}`);
  }
  if (input.tagline) {
    lines.push(`TITLE:${escapeVCard(input.tagline)}`);
  }
  if (input.phonePublic) {
    lines.push(`TEL;TYPE=CELL:${escapeVCard(input.phonePublic)}`);
  }
  if (input.emailPublic) {
    lines.push(`EMAIL:${escapeVCard(input.emailPublic)}`);
  }
  lines.push(`URL:${escapeVCard(input.pageUrl)}`);
  lines.push("END:VCARD");

  return lines.join("\r\n");
}

function escapeVCard(value: string): string {
  return value.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
}
