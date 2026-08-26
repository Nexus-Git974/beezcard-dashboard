# beezcard-dashboard

Dashboard client Beezcard (`app.beezcard.re`) — palier 1 : authentification,
édition de la page pro, export vCard, QR code de secours, analytics légères.

Voir `beezcard-schema.sql` et `beezcard-architecture.md` (livrés séparément)
pour le schéma complet et l'architecture de déploiement sur Hostinger.

## Démarrage local

```bash
npm install
cp .env.example .env   # puis renseigne DATABASE_URL, SESSION_SECRET
npm run prisma:generate
npm run prisma:push    # crée les tables dans la base MySQL (dev uniquement —
                        # en prod, utilise plutôt des migrations Prisma)
npm run dev
```

## Déploiement sur Hostinger

1. Pousse ce repo sur GitHub (`beezcard-dashboard`).
2. Dans hPanel : Sites web → Ajouter un site web → Déployer Application web →
   Importez un dépôt Git → sélectionne ce repo → domaine `app.beezcard.re`.
3. Renseigne les variables d'environnement (`DATABASE_URL` avec le compte
   MySQL `beezcard_app`, `SESSION_SECRET`, `COOKIE_DOMAIN=app.beezcard.re`,
   `NEXT_PUBLIC_BASE_URL=https://app.beezcard.re`) dans l'interface hPanel de
   l'app — jamais dans le code.
4. Build command : `npm run build` — start command : `npm run start`.

## Ce qui est fait (palier 1)

- Inscription / connexion (session cookie JWT, scopée à `app.beezcard.re`
  uniquement — voir `src/lib/auth.ts`)
- Édition de la page pro (bio, contact, liens) — `/dashboard`
- Page publique — `/u/[slug]`, avec bouton "Ajouter à mes contacts" (vCard)
- QR code de secours pour les téléphones sans NFC — `/api/qr/[slug]`
- Analytics légères par tap/scan (source nfc/qr/direct) — table `page_views`,
  IP jamais stockée en clair (hash SHA-256 uniquement)

## Ce qui n'est pas encore fait (paliers 2-4)

Capture de contact bidirectionnelle, tags d'événement, relances
automatisées, réservation, signature, paiement — voir
`beezcard-architecture.md` pour l'ordre de construction recommandé.
