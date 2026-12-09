# guce-ef

guce-ef - Application GUCE

> Généré par `@guce/generator-guce` v1.2.50. Régénérable depuis `guce-config.yml` via `guce generate -c guce-config.yml`.

## Stack

- **Backend** — Spring Boot 4.0 + Groovy 4 + Java 21 (Spring Framework 7, Hibernate 7, Jakarta EE 11), packaging `jar`
- **Base de données** — `postgresql` (override profil dev : `postgresql`)
- **Sécurité** — `oidc` via `keycloak` · modèle `rbac` · realm `guce`
- **Cache L2** — `none`
- **Frontend** — Next.js 16 (App Router, RSC + Cache Components) · React 19 · Material UI 7 (`@mui/material-nextjs`) · TanStack Query 5 · next-intl · TypeScript 5.7
- **Authentification** — Keycloak via ROPC en prod (formulaire React → backend → Keycloak `/token`) · profil `dev-auth` en local (JWT signé en mémoire). Cookie httpOnly côté backend, **pas de NextAuth/Auth.js** côté frontend.

## Démarrage rapide

### Backend

Deux modes de démarrage selon votre setup local :

**Mode 1 — avec Keycloak** (le plus proche de la prod)

```bash
# Depuis la racine (raccourci pnpm)
pnpm backend:run

# Ou directement
cd guce-ef-backend
./gradlew bootRun --args='--spring.profiles.active=dev'
```

Profil `dev` seul : le backend valide les JWT signés par Keycloak (issuer pointé par `application-dev.yml`). Nécessite un Keycloak démarré et accessible. Le formulaire de connexion React `/auth/signin` POSTe vers `/api/v1/auth/login`, qui forwarde les identifiants à Keycloak en mode ROPC et écrit le JWT dans un cookie httpOnly — le navigateur ne voit jamais le token.

**Mode 2 — avec dev-auth** (sans Keycloak, pour développer hors-ligne)

```bash
# Générer les artefacts dev-auth (backend + frontend)
guce dev-auth

# Backend + frontend ensemble (le frontend exporte NEXT_PUBLIC_DEV_AUTH=true)
pnpm dev:all:dev-auth

# Ou backend seul
pnpm backend:run:dev-auth

# Ou directement
cd guce-ef-backend
./gradlew bootRun --args='--spring.profiles.active=dev,dev-auth'
```

Profils `dev` + `dev-auth` : le backend ajoute un `JwtDecoder` factice (clé RSA en mémoire) et expose `POST /api/v1/auth/login` + `GET /api/v1/auth/users` qui authentifient les comptes factices définis dans `application-dev-auth.yml`. Le même formulaire React `/auth/signin` fonctionne sans modification — c'est le profil Spring actif qui décide qui répond à `/api/v1/auth/login`.

Côté frontend (RFC GUCE-015), quand `NEXT_PUBLIC_DEV_AUTH=true` :

- la page `/auth/signin` affiche les **comptes seed cliquables** : un clic **pré-remplit** le formulaire (`username` + mot de passe ≡ utilisateur), puis on valide avec le bouton **Connexion** — jamais de connexion directe en un clic ;
- une **bannière d'environnement** persistante rappelle qu'on est en auth factice.

Tout ce module est éliminé du bundle de production (le flag n'est jamais défini en prod) et l'autorité finale reste le backend : la liste reste vide hors profil `dev-auth`. **Jamais en prod.**

Endpoints communs aux deux modes :

- Backend sur `http://localhost:8080/guce-ef`
- Swagger UI sur `http://localhost:8080/guce-ef/swagger-ui/index.html`
- Health sur `http://localhost:8080/guce-ef/actuator/health`

### Frontend (Next.js 16)

Le projet utilise **pnpm en mode workspace** (toutes les commandes se lancent depuis la racine, pas depuis `guce-ef-frontend/`).

```bash
# Première fois — active Corepack pour utiliser le pnpm pinné dans package.json
corepack enable

# Install à la racine — un seul lockfile (pnpm-lock.yaml) pour tout le workspace
pnpm install

# Configurer les variables d'environnement Next.js
cp guce-ef-frontend/.env.example guce-ef-frontend/.env.local
# La seule variable obligatoire est BACKEND_INTERNAL_URL — l'authentification
# se règle entièrement côté backend (profil Spring + application.yml).

# Démarrage du dev server avec Turbopack
pnpm dev
```

- Frontend sur `http://localhost:3000`
- **Accès protégé par défaut** : toutes les pages exigent une session. Une URL
  anonyme est redirigée vers `/auth/signin`. La racine `/` redirige vers
  `/dashboard` (pas de page publique ; seule `/auth/**` est accessible sans cookie).

Autres commandes utiles depuis la racine :

```bash
pnpm build            # next build (output standalone)
pnpm start            # next start sur le bundle prod
pnpm lint             # next lint
pnpm test             # tests unitaires Vitest
pnpm dev:dev-auth     # dev server avec NEXT_PUBLIC_DEV_AUTH=true (UI dev-auth active)
pnpm backend:run      # ./gradlew bootRun --args='--spring.profiles.active=dev'
pnpm backend:build    # ./gradlew clean build
```

#### Architecture Next.js — où va quoi

| Chemin | Rôle |
|---|---|
| `app/page.tsx` | Racine — redirige vers `/dashboard` (accès protégé par défaut) |
| `app/(authenticated)/layout.tsx` | Coquille du back-office (gate côté serveur via cookie + `/api/v1/auth/me`) |
| `app/(authenticated)/dashboard/page.tsx` | Tableau de bord, RSC |
| `app/auth/signin/page.tsx` | Formulaire de connexion (POST `/api/v1/auth/login`) |
| `proxy.ts` | Filtre Edge — vérifie la présence du cookie de session (renommé depuis `middleware.ts` en Next.js 16) |
| `hooks/useAuth.ts` | `useMe` / `useLogin` / `useLogout` (TanStack Query) |
| `lib/api-client.ts` | Fetch côté serveur (RSC + Server Actions) — cookie forwardé |
| `lib/api-client-browser.ts` | Axios côté client — `withCredentials: true` (cookie httpOnly) |
| _theme_ | Importé depuis `@guce/ui/theme` — palette GUCE + Emotion cache (RFC GUCE-009) |
| `messages/fr.json` | Strings i18n (next-intl) |
| `next.config.ts` | `output: 'standalone'` + rewrite `/api/*` → backend Spring |

#### Routes par entité

Pour chaque entité déclarée dans `guce-config.yml`, le générateur émet quatre routes App Router :

| Chemin | Composant émis |
|---|---|
| `app/(authenticated)/<entité-kebab>s/page.tsx` | Liste paginée + recherche (`<Entity>ListPage.tsx`) |
| `app/(authenticated)/<entité-kebab>s/new/page.tsx` | Formulaire de création (`<Entity>FormPage.tsx`) |
| `app/(authenticated)/<entité-kebab>s/[id]/page.tsx` | Détail (`<Entity>DetailPage.tsx`) |
| `app/(authenticated)/<entité-kebab>s/[id]/edit/page.tsx` | Formulaire d'édition (mêmes sources que `new/`) |

Le composant unique est dans `components/<entité-kebab>/` ; les `page.tsx` sous `app/` sont des wrappers d'une ligne (`export { default } from '...'`). Modifier le composant suffit à corriger les deux routes (création et édition) en même temps.

### Stack complète via Docker Compose

```bash
cp .env.example .env       # éditer si besoin (ports, passwords)
docker compose up -d
docker compose logs -f backend
```

### Publier les images sur Nexus

Construit et pousse l'image backend et l'image frontend vers un registre Docker Nexus, en réutilisant les mêmes Dockerfiles et contextes de build que `docker-compose.yml`. Le registre et les identifiants se passent par variables d'environnement (rien n'est codé en dur) :

```bash
# 1. Renseigner le registre (host[:port] du connecteur Docker Nexus)
export NEXUS_DOCKER_REGISTRY=nexus.guce.gouv.ci:8083
export NEXUS_DOCKER_NAMESPACE=guce        # optionnel : segment après le host
export IMAGE_TAG=$(node -p "require('./package.json').version")   # optionnel (défaut : version du package.json)

# 2a. S'authentifier une fois (poste de dev)
docker login $NEXUS_DOCKER_REGISTRY

# 2b. …ou laisser le script le faire en CI (login non interactif)
export NEXUS_USERNAME=ci-user
export NEXUS_PASSWORD=*****

# 3. Build + push des deux images
pnpm docker:publish
```

| Commande | Effet |
|---|---|
| `pnpm docker:build` | Construit les images en local (`--no-push`) — ne nécessite pas `NEXUS_DOCKER_REGISTRY` |
| `pnpm docker:push` | Pousse des images déjà construites (`--no-build`) |
| `pnpm docker:publish` | Build **puis** push (le flux complet) |

Options passables au script : `--backend-only` / `--frontend-only`, `--tag <t>`, `--no-latest` (ne pas pousser aussi le tag `latest`), `--dry-run` (affiche les commandes `docker` sans rien exécuter). Exemple : `pnpm docker:publish --backend-only --tag rc1`.

Les images sont taguées `<registry>/<namespace>/guce-ef-backend:<tag>` et `…/guce-ef-frontend:<tag>` ; le tag `latest` est poussé en plus par défaut.

## Endpoints clés (backend)

| Endpoint | Description |
|----------|-------------|
| `GET /actuator/health` | Healthcheck global |
| `GET /actuator/health/liveness` | Pour `livenessProbe` Kubernetes |
| `GET /actuator/health/readiness` | Pour `readinessProbe` Kubernetes |
| `GET /actuator/info` | Version et info build |
| `GET /actuator/prometheus` | Métriques au format Prometheus |
| `GET /swagger-ui.html` | Swagger UI interactif (Springdoc) |
| `GET /v3/api-docs` | OpenAPI 3 JSON |
| `GET /api/v1/exchange` | Liste paginée de `Exchange` |

## Entités générées (1)

- **`Exchange`** (`exchange`) — Exchange

Pour ajouter une entité, éditer le bloc `entities` de `guce-config.yml` puis lancer `guce generate -c guce-config.yml`.

## Configuration

| Fichier | Rôle |
|---------|------|
| `guce-config.yml` | **Source de vérité du domaine.** À versionner. |
| `guce-ef-backend/src/main/resources/application.yml` | Config Spring commune |
| `guce-ef-backend/src/main/resources/application-dev.yml` | Override profil dev |
| `guce-ef-backend/src/main/resources/application-prod.yml` | Override profil prod |
| `guce-ef-backend/src/main/resources/application-dev-auth.yml` | Profil `dev-auth` (auth factice) |
| `guce-ef-frontend/public/config.js` | Runtime config (`window.__APP_CONFIG__` + envsubst) |
| `guce-ef-frontend/.env.local` | Override dev frontend (Vite). Git-ignored. |
| `.env` | Variables Docker Compose. Git-ignored, voir `.env.example`. |

### Variables d'environnement critiques en prod

Backend :

```bash
SPRING_PROFILES_ACTIVE=prod
SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:<port>/gucedb
SPRING_DATASOURCE_USERNAME=<user>
SPRING_DATASOURCE_PASSWORD=<secret>           # via secret manager
SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_ISSUER_URI=https://keycloak.<env>/realms/guce
```

## Régénération

Le projet est entièrement **régénérable** depuis `guce-config.yml`. Toute évolution du domaine passe par ce fichier.

```bash
# Aperçu des changements à venir, sans écrire :
guce generate -c guce-config.yml --dry-run

# Régénération réelle :
guce generate -c guce-config.yml

# Ajouter une entité interactivement :
guce entity <NomEntité>

# Scaffolder une règle métier auto-câblée :
guce rule <NomRule> --entity <NomEntité>

# Régénérer un changelog Liquibase isolément :
guce migration <NomEntité>
```

### Commandes par module (scaffold, workflow, migrations, field-rules, RIMM)

Les modules transverses sont normalement composés automatiquement par `guce generate`. Les commandes ci-dessous les **(re)génèrent isolément** — pratique pour ajouter un module à un projet existant ou rejouer un seul template après édition (le 3-way merge préserve vos modifications). Toutes acceptent `-c <config>` (défaut `guce-config.yml`), `-o <dir>` (répertoire projet) et `--dry-run` ; ajoutez `--help` pour le détail (ex. `guce scaffold --help`).

| Commande | Rôle |
|----------|------|
| `guce scaffold <Entité>` | CRUD d'une entité **et de son agrégat** (enfants composition + pièce jointe synthétisée) — picker interactif des artefacts |
| `guce workflow` | Moteur de workflow générique (`WorkflowEngine` + `SideEffectHandler`), idempotent |
| `guce migration <Entité>` | Régénérer un changelog Liquibase isolé (`--mode createTable\|addColumn\|both`) |
| `guce fields <Entité>` | Régénérer le JSON runtime de mandatoriness dynamique (`src/main/resources/fields/<Entité>.json`) |
| `guce request-number [<Entité>]` | Numéro de demande unique, multi-instance safe (RFC GUCE-014) |
| `guce rimm` | Module RIMM consommateur (proxy + AOP d'hydratation + cache + autocomplete) |
| `guce rimm-local <Entité>` | Exposer une entité du projet comme source RIMM locale |

```bash
# ── Scaffold : entité + agrégat. Source : guce-config.yml puis schema-model.json ──
guce scaffold <Entité>                              # picker interactif (backend + frontend)
guce scaffold <Entité> --all                        # tout l'agrégat possédé, sans prompt (CI)
guce scaffold <Entité> --skip-frontend              # backend seul (alias --backend-only)
guce scaffold <Table> --as-attachment-of <Parent>  # attacher la table comme pièce jointe

# ── Workflow : moteur d'états/transitions (re-jouable sans perdre vos edits) ──
guce workflow

# ── Migrations Liquibase ──
guce migration <Entité> --mode addColumn            # changelog isolé : createTable | addColumn | both
guce migration:status                               # lister les changelogs générés + conflits
guce migration:sql "Backfill STATUS column on ALERT"   # scaffolder un changeSet SQL brut (sql: + rollback: vides)

# ── Field-rules : JSON runtime de mandatoriness dynamique ──
guce fields <Entité>                                # régénérer src/main/resources/fields/<Entité>.json
guce fields <Entité> --from-yaml                    # extraire le bloc fields inline du YAML → ./field-rules/<Entité>.json
guce fields:status                                  # lister les entités + conflits (YAML inline vs JSON externe)

# ── Request Number : numéro de demande unique (RFC GUCE-014) ──
guce request-number                                 # module générique
guce request-number <Entité>                        # rattaché à une entité

# ── RIMM : référentiels externes (no-op si rimm.enabled absent du YAML) ──
guce rimm                                           # (re)générer le module consommateur
guce rimm-local <Entité> --alias REF_REG            # exposer une entité du projet comme source RIMM locale
guce rimm-local --list                              # lister les sources RIMM locales enregistrées
guce rimm-local <Entité> --remove                   # désinscrire l'alias de cette entité
```

> **Note — `guce fields` exige un workflow.** Les field-rules (mandatoriness dynamique) sont indexées par statut, donc l'entité doit déclarer un bloc `workflow:` dans `guce-config.yml`. Sur une entité sans workflow, la commande échoue (« l'entité n'a pas de bloc `workflow:` »).

#### Exemple de configuration `workflow`

Le workflow d'une entité se déclare **dans `guce-config.yml`** sous `entities.<Entité>.workflow` (c'est `guce workflow` qui consomme ces blocs pour générer le moteur). Il est ensuite mirroré en JSON dans `.guce/<Entité>.json` — voici cette forme JSON, à recopier comme modèle (`guce-config.yml` étant en YAML, transposez l'indentation, ou collez le JSON tel quel puisque YAML accepte la syntaxe JSON) :

```json
{
  "statusField": "statut",
  "states": [
    { "name": "BROUILLON" },
    { "name": "SOUMISE" },
    { "name": "VALIDEE" },
    { "name": "REJETEE" }
  ],
  "transitions": [
    { "from": "BROUILLON", "to": "SOUMISE", "action": "soumettre", "label": "Soumettre",
      "roles": ["ROLE_USER"], "buttonStyle": "primary" },
    { "from": "SOUMISE", "to": "VALIDEE", "action": "valider", "label": "Valider",
      "roles": ["ROLE_ADMIN"], "buttonStyle": "success", "confirm": true },
    { "from": "SOUMISE", "to": "REJETEE", "action": "rejeter", "label": "Rejeter",
      "roles": ["ROLE_ADMIN"], "buttonStyle": "danger", "requireComment": true, "skipValidation": true }
  ],
  "locking": "optimistic",
  "rollback": true
}
```

Champs clés :

- **`statusField`** — le champ de l'entité qui porte le statut courant (doit exister dans `fields:`).
- **`states[].name`** — les statuts possibles (référencés par `from` / `to` et par les field-rules).
- **`transitions[]`** — une transition = `from` → `to` déclenchée par une `action` (l'unique endpoint `POST /api/v1/<entité>/{id}/transition` la résout par nom). Options par transition : `roles` (autorisation), `label` / `buttonStyle` / `icon` / `group` (rendu du bouton React), `confirm` / `doubleConfirm` (dialogue de confirmation), `requireComment` (commentaire obligatoire), `skipValidation` (bypass `@Valid`, typique des flux reject/cancel), `when` (prédicat SpEL : `#user`, `#entity`, `#previousStatus`).
- **`locking: optimistic`** (optionnel) — ajoute une colonne `@Version` pour la concurrence.
- **`rollback: true`** (optionnel) — expose `POST /{id}/rollback` (admin).

#### Exemple de configuration `fieldRules`

Les field-rules pilotent l'**obligation/visibilité de chaque champ selon le statut, l'action, le rôle ou un discriminant**. Elles se déclarent **dans `guce-config.yml`** sous `entities.<Entité>.fieldRules` (ou, externalisées, via `fieldRulesFile:`) et sont mirrorées en JSON dans `.guce/<Entité>.json`. Voici cette forme JSON « source » (les statuts/actions/rôles reprennent l'exemple workflow ci-dessus) :

```json
{
  "enforceOnServer": true,
  "rules": {
    "montant": {
      "default": "optional",
      "SOUMISE": "mandatory",
      "VALIDEE": "readOnly"
    },
    "motifRejet": {
      "default": "hidden",
      "REJETEE": "readOnly",
      "onAction": { "rejeter": "mandatory" }
    },
    "reference": {
      "default": "readOnly",
      "byRole": { "ROLE_ADMIN": "optional" }
    }
  }
}
```

Champs clés :

- **`enforceOnServer`** (défaut `false`) — quand `true`, le backend **refuse** la transition/update si un champ `mandatory` est vide ou si un champ `readOnly` a changé ; sinon seul le front applique les règles.
- **`discriminatorField`** (optionnel, niveau racine) — champ de l'entité lu au runtime pour choisir une branche `byDiscriminator` (entités polymorphes).
- **`rules.<champ>`** — clé = nom de champ camelCase **déclaré dans `fields:`**. À l'intérieur du bloc :
  - une clé **= nom de statut** (ex. `SOUMISE`) → règle quand l'entité est dans ce statut (doit matcher `workflow.states[].name`) ;
  - **`onAction.<action>`** → règle quand l'utilisateur exécute cette action (matche `workflow.transitions[].action`) ;
  - **`byRole.<ROLE>`** → règle selon un rôle Spring Security du user ;
  - **`byDiscriminator.<valeur>`** → règle selon la valeur du `discriminatorField` ;
  - **`default`** → repli (sinon `optional`).
- Valeurs possibles : `mandatory` (requis) · `readOnly` (lecture seule) · `optional` · `hidden` (masqué).
- Précédence (la plus forte d'abord) : `onAction` → `byRole` → `byDiscriminator` → statut → `default` → `optional`.

`guce fields <Entité>` **normalise** ce bloc en `src/main/resources/fields/<Entité>.json` (chargé au boot Spring, indexé par `entityType`), où les clés ambiguës sont éclatées en `byStatus` / `byAction` :

```json
{
  "entityType": "Demande",
  "enforceOnServer": true,
  "rules": {
    "montant": {
      "default": "optional",
      "byStatus": { "SOUMISE": "mandatory", "VALIDEE": "readOnly" },
      "byAction": {},
      "byRole": {},
      "byDiscriminator": {}
    }
  }
}
```

### Migration depuis un projet généré avant le passage à pnpm workspace

Si votre projet a été généré avec une version antérieure du générateur (npm + lockfile par sous-dossier), une régénération créera les fichiers root manquants (`package.json`, `pnpm-workspace.yaml`, `.npmrc`, `.nvmrc`). Pour finir la migration, exécuter une fois :

```bash
# Supprimer les anciens artefacts npm du frontend
rm -rf guce-ef-frontend/node_modules guce-ef-frontend/package-lock.json

# Activer Corepack et installer depuis la racine
corepack enable
pnpm install
```

Le 3-way merge préserve vos éditions sur `package.json` du frontend ; seules les sections que vous n'avez pas touchées sont mises à jour.

### Vos éditions à la main sont préservées

Le générateur applique un **3-way merge** à chaque régénération : il compare le contenu sur disque, ce qui avait été généré précédemment (`.guce/snapshots/`) et ce qui doit l'être maintenant. Cinq résultats possibles : `unchanged`, `take-new`, `keep-current`, `merged`, `conflict`. Les conflits sont marqués avec `<<<<<<< / ======= / >>>>>>>` et listés en fin de run.

→ Vous pouvez éditer le code généré à la main (custom logic, ajustements UI, optimisations) sans craindre de tout perdre à la prochaine régénération.

## Documentation

| Sujet | Référence |
|-------|-----------|
| Référence des champs YAML | `docs/fr/reference/yaml-schema.md` du générateur |
| Anatomie du projet généré | `docs/fr/projet-genere/arborescence.md` |
| Conventions backend (`Rule<T>`, `WorkflowEngine`, `GlobalExceptionHandler`) | `docs/fr/projet-genere/backend-conventions.md` |
| Conventions frontend (`useFormErrors`, `EntityFormPage`) | `docs/fr/projet-genere/frontend-conventions.md` |
| Workflows (états, transitions, side-effects) | `docs/fr/guide-utilisateur/workflows.md` |
| Field-rules (mandatoriness dynamique) | `docs/fr/guide-utilisateur/field-rules.md` |
| Migrations Liquibase | `docs/fr/guide-utilisateur/migrations-liquibase.md` |
| Opérations en prod (env vars, healthchecks, logs) | `docs/fr/projet-genere/operations.md` |

Toute commande `guce` accepte `--help` pour l'aide intégrée :

```bash
guce --help
guce --version
```

## Audit de génération

| Chemin | Rôle |
|--------|------|
| `.guce/generation-manifest.json` | Audit des fichiers générés (sha256 + template source + date) |
| `.guce/snapshots/<sha[:2]>/<sha[2:]>` | Contenus BASE pour le 3-way merge |
| `.guce/<NomEntité>.json` | Configs JHipster-style par entité (lues par `--regenerate`) |

À versionner avec le code — garantit la stabilité des régénérations cross-machine.

---

_Projet `guce-ef` v1.0.0, Group ID `ci.guce.app`, base package `ci.guce.app.guceef`._
