# Retrouver les chiffres du CV

Un recruteur retient mieux « 12 écrans Angular, 40 endpoints REST, équipe de 8 » que « développement full-stack ».
Tu n’as pas besoin de tout chiffrer : **3 à 5 chiffres bien choisis** suffisent.

Règle : ne jamais inventer. Si tu ne retrouves pas un chiffre, garde une formulation qualitative.

## 1. Sopra Steria — AeroWeb (2025–2026)

À retrouver :

- [ ] Nombre d’écrans / routes / composants Angular.
- [ ] Nombre d’endpoints REST ou de contrôleurs Spring Boot.
- [ ] Nombre de tables / entités JPA.
- [ ] Taille de l’équipe (dev, QA, PO, architecte).
- [ ] Nombre de sprints ou cadence.
- [ ] Nombre de tests / couverture avant-après.
- [ ] Amélioration de performance (temps de réponse, requête SQL, chargement d’écran).
- [ ] Nombre d’utilisateurs ou de requêtes par jour.
- [ ] Fréquence de déploiement / nombre de pipelines.

Où chercher :

- **Git** : `git log --oneline | wc -l`, `git shortlog -sn`, `git diff --stat`, nombre de pull requests.
- **Swagger / OpenAPI** : nombre de chemins et d’opérations.
- **SonarQube** : couverture, duplication, code smells.
- **Jira / Azure DevOps** : nombre de tickets, sprints, membres du projet.
- **Base de données** : nombre de tables, volumétrie.
- **Chrome DevTools / Lighthouse** : temps de chargement avant-après.
- **GitLab CI / Jenkins** : nombre de pipelines, fréquence de déploiement.

Exemple de bullet :

> Développement de **12 écrans Angular** et de **40 endpoints REST Spring Boot** pour AeroWeb ; réduction de **30 %** du temps de réponse sur l’écran de recherche.

## 2. ASP — Chèque énergie 2025 / gestion de crise (2024–2025)

À retrouver :

- [ ] Ta contribution exacte au Chèque énergie : écran, API, correctif, migration, test ?
- [ ] Volumétrie du dispositif (nombre de bénéficiaires, dossiers traités).
- [ ] Nombre d’agents utilisant l’application de gestion de crise.
- [ ] Nombre d’écrans / endpoints de l’application mobile.
- [ ] Taille de l’équipe.
- [ ] Contraintes de sécurité / disponibilité.

Où chercher : documentation projet, tickets Jira, spécifications, échanges avec l’équipe, rapports d’activité.

Exemple :

> Contribution au service **Chèque énergie 2025** (dispositif national, plusieurs millions de bénéficiaires) : développement de **X endpoints** et de **Y écrans** de suivi.

## 3. L&C Vins — sites clients (2023–2024)

À retrouver :

- [ ] Nombre de sites livrés.
- [ ] Trafic mensuel avant-après.
- [ ] Progression SEO (positions, impressions, clics).
- [ ] Nombre de produits / commandes / utilisateurs.
- [ ] Nombre d’endpoints REST.
- [ ] Score Lighthouse avant-après.

Où chercher : Google Search Console, Google Analytics, Lighthouse, tickets, factures, échanges client.

Exemple :

> Livraison de **3 sites** Node.js/React ; **+40 %** de trafic organique en 6 mois et score Lighthouse mobile porté de **62 à 91**.

## 4. Projets GitHub

- Lootopia : nombre de trésors / points d’intérêt, score Lighthouse, nombre d’utilisateurs.
- Bouleto Fishing : nombre d’endpoints, nombre de tests, méthode d’auth.
- Pokémon Pomodoro : nombre de téléchargements / utilisateurs, fonctionnalités clés.
- LC Blog : nombre d’endpoints, tests, déploiement.

Où chercher : README, issues, releases, analytics Vercel/Railway, `git log`, `npm test`.

## 5. Le minimum viable

Si tu ne trouves que trois chiffres, prends ceux-ci :

1. **Nombre d’écrans Angular** sur AeroWeb.
2. **Nombre d’endpoints REST** sur AeroWeb ou l’application de crise.
3. **Taille de l’équipe** ou **nombre de bénéficiaires** du Chèque énergie.

## 6. À me renvoyer

Copie ce bloc et remplis ce que tu peux :

```text
AeroWeb :
- écrans Angular :
- endpoints REST :
- tables/entités :
- équipe :
- sprints :
- tests/couverture :
- perf avant/après :
- utilisateurs/requêtes :

ASP :
- ma contribution :
- bénéficiaires / agents :
- écrans / endpoints :
- équipe :

L&C Vins :
- nombre de sites :
- trafic / SEO :
- endpoints :
- Lighthouse :

Projets :
- Lootopia :
- Bouleto :
- Pokémon Pomodoro :
- LC Blog :
```

Avec ces éléments, je remplace les `[X]` et je régénère les PDF.
