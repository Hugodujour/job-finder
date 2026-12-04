# Projet portfolio — Cap 17 en Spring Boot + Angular

## Pourquoi ce projet

Tes expériences parlent de Java/Angular, mais tes projets GitHub visibles sont surtout React/Node/Electron.
Pour les offres de Niort (AIS, Infotel, Amiltone, CGI, Gedivote), il te manque **un projet Java/Spring + Angular visible**.
Transformer Cap 17 en application full-stack règle ce problème et te donne une démo à mettre sur le CV.

## Périmètre MVP (à garder petit)

1. **Authentification** : inscription, connexion, JWT.
2. **Offres** : CRUD (titre, entreprise, ville, trajet, contrat, salaire, télétravail, niveau, stack, URL, notes).
3. **Candidatures** : statut, checklist, lettre générée, date de relance, notes.
4. **Recherche / filtres** : contrat, télétravail, niveau, texte.
5. **Tableau de bord** : nombre d’offres, dossiers, relances dues.
6. **Export JSON** des candidatures.

Pas de chat, pas de scraping, pas de multi-utilisateur compliqué. Un seul utilisateur suffit.

## Stack

**Backend**
- Java 17, Spring Boot 3
- Spring Web, Spring Data JPA, Spring Security + JWT
- PostgreSQL + Flyway
- Bean Validation
- OpenAPI / Swagger
- JUnit 5, Mockito, Testcontainers
- Maven

**Frontend**
- Angular 17+ (standalone components)
- TypeScript, RxJS
- Tailwind ou Angular Material (au choix, rester simple)
- Interceptor JWT, guards de route

**Infra**
- Docker Compose (API + PostgreSQL)
- GitHub Actions (build + tests)
- Déploiement : Railway/Render/Fly.io pour l’API, Vercel/Netlify pour le front

## Modèle de données

```text
User        id, email, passwordHash, displayName, createdAt
Offer       id, userId, title, company, location, commuteMinutes, contract,
            salary, remote, level, stack, url, notes, createdAt
Application id, offerId, userId, status, checklistJson, motivation,
            letter, followUpDate, notes, sentAt, createdAt, updatedAt
```

Statuts : `A_PREPARER`, `ENVOYEE`, `RELANCE`, `ENTRETIEN`, `OFFRE`, `REFUS`.

## API (exemples)

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/me

GET    /api/offers?contract=CDI&level=JUNIOR&q=java
POST   /api/offers
GET    /api/offers/{id}
PUT    /api/offers/{id}
DELETE /api/offers/{id}

GET    /api/applications
POST   /api/applications
GET    /api/applications/{id}
PUT    /api/applications/{id}
DELETE /api/applications/{id}

GET    /api/dashboard
GET    /api/export
```

## Écrans Angular

- `/login`, `/register`
- `/offers` : liste, filtres, recherche, ajout
- `/offers/:id` : détail + bouton « préparer »
- `/applications` : registre, statuts, relances
- `/applications/:id` : dossier, checklist, lettre
- `/profile` : nom, email, pitch, lien CV

## Étapes

1. **Setup** (2–3 h)
   - Spring Initializr, dépendances, Docker Compose PostgreSQL, Flyway.
   - Angular CLI, structure `core/shared/features`.
2. **Auth** (4–5 h)
   - Entité User, register/login, JWT, filtre de sécurité, guards Angular.
3. **Offres** (6–8 h)
   - Entité, repository, service, controller, DTO, validation, Swagger.
   - CRUD Angular + filtres.
4. **Candidatures** (6–8 h)
   - Entité, statuts, checklist, lettre, relance.
   - Écran dossier.

5. **Tests / CI / Docker** (4–6 h)
   - Tests service + controller, Testcontainers pour PostgreSQL.
   - GitHub Actions : `mvn test`, `npm test`, build.
   - Dockerfile API + docker-compose.
6. **Déploiement + README** (3–4 h)
   - API sur Railway/Render, front sur Vercel.
   - README avec captures, architecture, endpoints, démo.

Total réaliste : **30–40 h**, soit 4–6 week-ends.

## Ce qu’il faut mettre sur le CV

```text
Cap 17 — API REST Spring Boot + Angular
• Authentification JWT, CRUD offres/candidatures, PostgreSQL, Flyway.
• Tests JUnit 5 / Mockito / Testcontainers, CI GitHub Actions, Docker Compose.
• Front Angular 17 (standalone), guards/interceptors, déploiement Vercel + Railway.
Démo : [URL] · Code : github.com/Hugodujour/job-finder
```

## Conseils

- Commence par l’API et Swagger ; l’UI Angular vient après.
- Écris 10–15 tests utiles, pas 100 tests de getters.
- Soigne le README : captures, schéma d’architecture, endpoints, commandes.
- Déploie tôt, même une version minimale : une démo live vaut mieux qu’un projet parfait en local.
- Ne mets pas ce projet sur le CV tant que l’API et la démo ne tournent pas.
